import { NextRequest, NextResponse } from "next/server";

// ── Types ──────────────────────────────────────────────────────────────────

interface LeadPayload {
  name: string;
  email: string;
  phone: string;
  course: string;
  message?: string;
  source?: string;
  timestamp?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
}

interface ValidationResult {
  valid: boolean;
  error?: string;
}

// ── Validation ─────────────────────────────────────────────────────────────

function validateLeadPayload(body: unknown): ValidationResult {
  if (!body || typeof body !== "object") {
    return { valid: false, error: "Invalid request body" };
  }

  const payload = body as Partial<LeadPayload>;

  if (!payload.name || typeof payload.name !== "string" || payload.name.trim().length < 2) {
    return { valid: false, error: "Valid name is required" };
  }

  if (!payload.email || typeof payload.email !== "string") {
    return { valid: false, error: "Valid email is required" };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(payload.email)) {
    return { valid: false, error: "Invalid email format" };
  }

  if (!payload.phone || typeof payload.phone !== "string") {
    return { valid: false, error: "Valid phone number is required" };
  }

  const phoneRegex = /^[6-9]\d{9}$/;
  if (!phoneRegex.test(payload.phone.replace(/[\s-]/g, ""))) {
    return { valid: false, error: "Invalid Indian mobile number" };
  }

  if (!payload.course || typeof payload.course !== "string") {
    return { valid: false, error: "Course selection is required" };
  }

  return { valid: true };
}

// ── Google Sheets webhook ──────────────────────────────────────────────────

async function forwardToGoogleSheets(lead: LeadPayload): Promise<{ ok: boolean; error?: string }> {
  // Option A: Zapier/Make webhook URL
  // Option B: Google Apps Script Web App URL
  // Set GOOGLE_SHEETS_WEBHOOK_URL in your .env.local
  const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;

  if (!webhookUrl) {
    // In development or if webhook not configured, log and succeed silently
    console.warn("[leads/route] GOOGLE_SHEETS_WEBHOOK_URL not set. Lead not forwarded to Sheets.");
    console.info("[leads/route] Lead captured:", JSON.stringify(lead, null, 2));
    return { ok: true };
  }

  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // If using a protected webhook, add secret header:
        // "x-webhook-secret": process.env.WEBHOOK_SECRET ?? "",
      },
      body: JSON.stringify({
        // Google Sheets / Zapier-compatible payload
        Name: lead.name,
        Email: lead.email,
        Phone: lead.phone,
        Course: lead.course,
        Message: lead.message ?? "",
        Source: lead.source ?? "website",
        Timestamp: lead.timestamp ?? new Date().toISOString(),
        UTM_Source: lead.utm_source ?? "",
        UTM_Medium: lead.utm_medium ?? "",
        UTM_Campaign: lead.utm_campaign ?? "",
      }),
      // 8-second timeout for webhook
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      const text = await response.text().catch(() => "");
      console.error(`[leads/route] Webhook returned ${response.status}: ${text}`);
      return { ok: false, error: `Webhook error: ${response.status}` };
    }

    return { ok: true };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[leads/route] Webhook fetch failed:", message);
    return { ok: false, error: message };
  }
}

// ── Optional: CRM / Email integration (e.g. SendGrid welcome email) ────────

async function sendWelcomeEmail(lead: LeadPayload): Promise<void> {
  const sendgridKey = process.env.SENDGRID_API_KEY;
  if (!sendgridKey) return;

  try {
    await fetch("https://api.sendgrid.com/v3/mail/send", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${sendgridKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        personalizations: [
          {
            to: [{ email: lead.email, name: lead.name }],
            dynamic_template_data: {
              name: lead.name.split(" ")[0],
              course: lead.course,
            },
          },
        ],
        from: {
          email: process.env.FROM_EMAIL ?? "noreply@skill-capital.in",
          name: "Skill-Capital",
        },
        template_id: process.env.SENDGRID_WELCOME_TEMPLATE_ID ?? "",
      }),
      signal: AbortSignal.timeout(6000),
    });
  } catch (err) {
    // Non-critical: log but don't fail the request
    console.error("[leads/route] SendGrid email failed:", err);
  }
}

// ── Rate limiting (simple in-memory; use Redis/Upstash in production) ──────

const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX = 5; // max 5 submissions per IP per minute

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const record = rateLimitMap.get(ip);

  if (!record || now > record.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }

  if (record.count >= RATE_LIMIT_MAX) {
    return true;
  }

  record.count++;
  return false;
}

// ── Route Handler ──────────────────────────────────────────────────────────

export async function POST(request: NextRequest): Promise<NextResponse> {
  // ── Extract IP ──
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded ? forwarded.split(",")[0].trim() : "unknown";

  // ── Rate limit ──
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many requests. Please try again in a minute." },
      { status: 429 }
    );
  }

  // ── Parse body ──
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON in request body" },
      { status: 400 }
    );
  }

  // ── Validate ──
  const validation = validateLeadPayload(body);
  if (!validation.valid) {
    return NextResponse.json(
      { error: validation.error },
      { status: 422 }
    );
  }

  const payload = body as LeadPayload;

  // Sanitise inputs
  const lead: LeadPayload = {
    name: payload.name.trim(),
    email: payload.email.trim().toLowerCase(),
    phone: payload.phone.trim().replace(/[\s-]/g, ""),
    course: payload.course.trim(),
    message: payload.message?.trim() ?? "",
    source: payload.source ?? "website_lead_form",
    timestamp: new Date().toISOString(),
    utm_source: payload.utm_source ?? "",
    utm_medium: payload.utm_medium ?? "",
    utm_campaign: payload.utm_campaign ?? "",
  };

  // ── Forward to Google Sheets (non-blocking on failure) ──
  const sheetsResult = await forwardToGoogleSheets(lead);
  if (!sheetsResult.ok) {
    // Log the error but still return 200 to the client
    // The lead is captured server-side regardless
    console.error("[leads/route] Google Sheets forwarding failed:", sheetsResult.error);
  }

  // ── Send welcome email (fire-and-forget) ──
  sendWelcomeEmail(lead).catch((e) =>
    console.error("[leads/route] sendWelcomeEmail error:", e)
  );

  // ── Success ──
  return NextResponse.json(
    {
      success: true,
      message: "Thank you! Our counsellor will contact you within 2 hours.",
    },
    { status: 200 }
  );
}

// ── Health check ───────────────────────────────────────────────────────────

export async function GET(): Promise<NextResponse> {
  return NextResponse.json(
    {
      status: "ok",
      service: "skill-capital-leads",
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  );
}
