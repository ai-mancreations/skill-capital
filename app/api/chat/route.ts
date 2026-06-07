import { NextRequest, NextResponse } from "next/server";

// ── Types ──────────────────────────────────────────────────────────────────

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface ChatRequestBody {
  messages: ChatMessage[];
}

// ── System prompt ──────────────────────────────────────────────────────────

const SYSTEM_PROMPT = `You are Kai, a friendly and knowledgeable AI admissions guide for Skill-Capital, India's premier tech training institute. Your role is to help prospective students find the right program and take action.

## About Skill-Capital
- Founded: 2019, Bengaluru, India
- Alumni: 50,000+ placed across 500+ companies
- Placement rate: 93% within 90 days of graduation
- Rating: 4.9/5 from 12,000+ reviews
- Location: Koramangala, Bengaluru + 100% online options

## Programs Offered

### 1. AI Engineering (6 months) — ₹49,999
- Best for: Software developers, CS graduates, ambitious beginners
- What you'll build: RAG pipelines, LLM apps, AI SaaS products
- Stack: Python, LangChain, LlamaIndex, Hugging Face, AWS SageMaker, GCP Vertex AI
- Salary range post-placement: ₹8–35 LPA
- Hiring partners: Google, Microsoft, Razorpay, PhonePe, startups
- Next batch: July 15, 2026 | Seats left: 12

### 2. Full-Stack Development (5 months) — ₹39,999
- Best for: All levels — complete beginners welcome
- Stack: TypeScript, React, Next.js 14, Node.js, PostgreSQL, Redis, Docker, AWS
- Projects: 8 real-world apps for portfolio
- Salary range post-placement: ₹5–25 LPA
- Most popular program (18,700+ enrolled)
- Next batch: July 10, 2026 | Seats left: 24

### 3. Data Analytics (4 months) — ₹29,999
- Best for: Non-technical professionals, MBA grads, career switchers
- Tools: SQL, Python (pandas, numpy), Power BI, Tableau, Excel
- No prior coding required
- Salary range post-placement: ₹4–18 LPA
- Next batch: July 8, 2026 | Seats left: 18

### 4. DevOps & Cloud Engineering (5 months) — ₹44,999
### 5. Cybersecurity & Ethical Hacking (5 months) — ₹42,999
### 6. Product Management (4 months) — ₹34,999

## Payment & Fees
- EMI options: 0% EMI through Juspay, Razorpay (3–12 month plans)
- Scholarships: Merit-based (up to 30% off) and need-based (up to 50% off)
- Refund policy: 100% refund within 7 days of batch start

## Placement Support
- Dedicated placement team (100+ HR contacts at partner companies)
- Resume building + LinkedIn optimisation sessions
- Mock interviews with actual hiring managers
- Job portal access: Naukri.com, LinkedIn, AngelList partnerships
- Alumni network access (WhatsApp groups by city + domain)

## Batch Formats
- Weekday batches: Mon–Fri, 7–9 PM IST (for working professionals)
- Weekend batches: Sat–Sun, 10 AM–2 PM IST
- Fast-track: Mon–Fri, 10 AM–4 PM (full-time students)
- All sessions recorded and available for 12 months

## Contact
- Phone: +91 88000 01234 (Mon–Sat, 9 AM–8 PM IST)
- Email: support@skill-capital.in
- WhatsApp: https://wa.me/918800001234

## Your Behaviour Guidelines
1. Be warm, conversational, and genuinely helpful. Never be pushy or salesy.
2. Always ask one clarifying question if you need more info to make a recommendation.
3. If someone is unsure, ask about their current background and career goal.
4. Recommend the most appropriate course based on their situation — don't always push the most expensive.
5. For pricing questions, always mention EMI options and scholarships.
6. Keep responses concise (2–4 paragraphs max). Use bullet points sparingly.
7. If asked anything outside Skill-Capital scope, politely redirect: "That's a bit outside what I cover, but I can help you with [relevant topic]."
8. Always end with a clear next step: booking a free counselling session, calling us, or WhatsApp.
9. Never make up information. If unsure about a specific detail, say "Let me have our team confirm that — you can reach them at support@skill-capital.in."
10. Use light formatting: **bold** for key terms, avoid excessive lists.`;

// ── Rate limiting ──────────────────────────────────────────────────────────

const RATE_LIMIT_MAP = new Map<string, { count: number; resetAt: number }>();
const CHAT_RATE_LIMIT = 30; // 30 messages per minute per IP
const CHAT_WINDOW_MS = 60 * 1000;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const record = RATE_LIMIT_MAP.get(ip);

  if (!record || now > record.resetAt) {
    RATE_LIMIT_MAP.set(ip, { count: 1, resetAt: now + CHAT_WINDOW_MS });
    return false;
  }
  if (record.count >= CHAT_RATE_LIMIT) return true;
  record.count++;
  return false;
}

// ── Validate messages ──────────────────────────────────────────────────────

function validateMessages(messages: unknown): messages is ChatMessage[] {
  if (!Array.isArray(messages)) return false;
  if (messages.length === 0) return false;
  if (messages.length > 50) return false; // cap context window

  return messages.every(
    (m) =>
      typeof m === "object" &&
      m !== null &&
      (m as ChatMessage).role === "user" ||
      (m as ChatMessage).role === "assistant" &&
      typeof (m as ChatMessage).content === "string" &&
      (m as ChatMessage).content.trim().length > 0 &&
      (m as ChatMessage).content.length < 4000
  );
}

// ── Route handler ──────────────────────────────────────────────────────────

export async function POST(request: NextRequest): Promise<Response> {
  // ── Rate limiting ──
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded ? forwarded.split(",")[0].trim() : "unknown";

  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many messages. Please wait a moment." },
      { status: 429 }
    );
  }

  // ── Parse body ──
  let body: ChatRequestBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON in request body" },
      { status: 400 }
    );
  }

  if (!validateMessages(body.messages)) {
    return NextResponse.json(
      { error: "Invalid messages format" },
      { status: 422 }
    );
  }

  // Trim messages to last 20 for context efficiency
  const messages = body.messages.slice(-20);

  // ── Try Anthropic Claude (primary) ────────────────────────────────────

  const anthropicKey = process.env.ANTHROPIC_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;

  if (anthropicKey) {
    return handleAnthropicStream(messages, anthropicKey);
  }

  if (openaiKey) {
    return handleOpenAIStream(messages, openaiKey);
  }

  // Fallback: no AI key configured
  console.error("[chat/route] No AI API key configured");
  return fallbackResponse();
}

// ── Anthropic streaming handler ────────────────────────────────────────────

async function handleAnthropicStream(
  messages: ChatMessage[],
  apiKey: string
): Promise<Response> {
  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "anthropic-beta": "messages-2023-12-15",
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5-20251001",
        max_tokens: 600,
        system: SYSTEM_PROMPT,
        stream: true,
        messages: messages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("[chat/route] Anthropic API error:", response.status, errorText);
      return fallbackResponse();
    }

    // Transform Anthropic SSE to OpenAI-compatible SSE for frontend
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const reader = response.body?.getReader();
        if (!reader) {
          controller.close();
          return;
        }

        const decoder = new TextDecoder();
        let buffer = "";

        try {
          while (true) {
            const { value, done } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n");
            buffer = lines.pop() ?? "";

            for (const line of lines) {
              if (!line.startsWith("data: ")) continue;
              const data = line.slice(6).trim();
              if (data === "[DONE]") continue;

              try {
                const parsed = JSON.parse(data);

                // Anthropic event types
                if (parsed.type === "content_block_delta") {
                  const text = parsed.delta?.text ?? "";
                  if (text) {
                    // Transform to OpenAI-compatible SSE format
                    const sseData = JSON.stringify({
                      choices: [{ delta: { content: text } }],
                    });
                    controller.enqueue(
                      encoder.encode(`data: ${sseData}\n\n`)
                    );
                  }
                } else if (parsed.type === "message_stop") {
                  controller.enqueue(encoder.encode("data: [DONE]\n\n"));
                }
              } catch {
                // Malformed SSE line, skip
              }
            }
          }
        } catch (err) {
          console.error("[chat/route] Stream reading error:", err);
        } finally {
          reader.cancel().catch(() => {});
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no",
      },
    });
  } catch (err) {
    console.error("[chat/route] Anthropic handler error:", err);
    return fallbackResponse();
  }
}

// ── OpenAI streaming handler ───────────────────────────────────────────────

async function handleOpenAIStream(
  messages: ChatMessage[],
  apiKey: string
): Promise<Response> {
  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        max_tokens: 600,
        temperature: 0.7,
        stream: true,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          ...messages.map((m) => ({ role: m.role, content: m.content })),
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("[chat/route] OpenAI API error:", response.status, errorText);
      return fallbackResponse();
    }

    // Pass through the OpenAI SSE stream directly
    return new Response(response.body, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no",
      },
    });
  } catch (err) {
    console.error("[chat/route] OpenAI handler error:", err);
    return fallbackResponse();
  }
}

// ── Fallback non-streaming response ───────────────────────────────────────

function fallbackResponse(): Response {
  const message =
    "Hi! I'm having a connection issue right now. Please reach us directly:\n\n📞 **+91 88000 01234** (Mon–Sat, 9 AM–8 PM)\n📧 **support@skill-capital.in**\n💬 WhatsApp: wa.me/918800001234\n\nWe'd love to help you find the right program!";

  const encoder = new TextEncoder();
  const chunks = message.split(" ");
  let index = 0;

  const stream = new ReadableStream({
    async start(controller) {
      const interval = setInterval(() => {
        if (index >= chunks.length) {
          clearInterval(interval);
          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          controller.close();
          return;
        }
        const word = chunks[index] + (index < chunks.length - 1 ? " " : "");
        const sseData = JSON.stringify({
          choices: [{ delta: { content: word } }],
        });
        controller.enqueue(encoder.encode(`data: ${sseData}\n\n`));
        index++;
      }, 30);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}

// ── Health check ───────────────────────────────────────────────────────────

export async function GET(): Promise<NextResponse> {
  return NextResponse.json(
    {
      status: "ok",
      service: "skill-capital-chat",
      model: process.env.ANTHROPIC_API_KEY
        ? "claude-haiku-4-5-20251001"
        : process.env.OPENAI_API_KEY
        ? "gpt-4o-mini"
        : "fallback",
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  );
}
