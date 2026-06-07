# Skill-Capital — Tech Training Institute Website

> Premium dark-mode tech academy website built with **Next.js 14 App Router**, **TypeScript**, **Tailwind CSS**, and **Framer Motion**.

---

## 🗂 Project Structure

```
skill-capital/
├── app/
│   ├── layout.tsx              # Root layout — fonts, metadata, ChatBot wrapper
│   ├── page.tsx                # Homepage — Hero, Stats, Programs, Ticker, Form, Footer
│   ├── globals.css             # Global styles, CSS variables, animations
│   └── api/
│       ├── leads/route.ts      # POST /api/leads — Lead capture → Google Sheets
│       ├── webhook/route.ts    # POST /api/webhook — Stripe payment webhook
│       └── chat/route.ts       # POST /api/chat — AI chatbot (Anthropic/OpenAI SSE)
├── components/
│   ├── ImageFallback.tsx       # Robust image wrapper with error fallback
│   ├── LeadForm.tsx            # Lead capture form — validation, state, API call
│   ├── CourseCard.tsx          # Premium course cards with expand/enroll/download
│   └── ChatBot.tsx             # Floating AI assistant (Kai) with streaming chat
├── public/                     # Static assets (add og-image.png, favicon, etc.)
├── .env.example                # All required environment variables (template)
├── next.config.js
├── tailwind.config.js
├── tsconfig.json
└── package.json
```

---

## ⚡ Quick Start

### 1. Install dependencies

```bash
npm install
# or
yarn install
# or
pnpm install
```

### 2. Set up environment variables

```bash
cp .env.example .env.local
```

Then open `.env.local` and fill in your keys (see **Environment Variables** below).

### 3. Run development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 4. Build for production

```bash
npm run build
npm run start
```

---

## 🔑 Environment Variables

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_APP_URL` | ✅ | Your domain e.g. `https://skill-capital.in` |
| `ANTHROPIC_API_KEY` | ✅* | Claude API key for AI chatbot |
| `OPENAI_API_KEY` | ✅* | OpenAI fallback for chatbot |
| `STRIPE_SECRET_KEY` | ✅ | Stripe secret key (from Stripe Dashboard) |
| `STRIPE_WEBHOOK_SECRET` | ✅ | Stripe webhook signing secret |
| `GOOGLE_SHEETS_WEBHOOK_URL` | ✅ | Zapier/Make/Apps Script webhook URL |
| `SENDGRID_API_KEY` | ⚙️ | For welcome + enrollment emails |
| `SLACK_WEBHOOK_URL` | ⚙️ | For admin enrollment notifications |

*One of `ANTHROPIC_API_KEY` or `OPENAI_API_KEY` is required for the chatbot.

---

## 🔗 Integrations Setup

### Google Sheets — Lead Capture

**Option A: Zapier (Recommended)**
1. Create a Zap: Trigger = **Webhooks by Zapier (Catch Hook)**
2. Action = **Google Sheets → Create Spreadsheet Row**
3. Map fields: Name, Email, Phone, Course, Message, Timestamp, UTM data
4. Copy the webhook URL → paste into `GOOGLE_SHEETS_WEBHOOK_URL`

**Option B: Google Apps Script**
1. Open your Google Sheet → Extensions → Apps Script
2. Paste this script:
```javascript
function doPost(e) {
  const data = JSON.parse(e.postData.contents);
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  sheet.appendRow([
    data.Timestamp, data.Name, data.Email, data.Phone,
    data.Course, data.Message, data.Source,
    data.UTM_Source, data.UTM_Medium, data.UTM_Campaign
  ]);
  return ContentService.createTextOutput(JSON.stringify({ status: "ok" }))
    .setMimeType(ContentService.MimeType.JSON);
}
```
3. Deploy → New deployment → Web App → Anyone → Deploy
4. Copy the Web App URL → paste into `GOOGLE_SHEETS_WEBHOOK_URL`

---

### Stripe — Payment Webhook

1. Install Stripe CLI: `brew install stripe/stripe-cli/stripe`
2. Login: `stripe login`
3. Forward events locally:
```bash
stripe listen --forward-to localhost:3000/api/webhook
```
4. Copy the webhook signing secret → paste into `STRIPE_WEBHOOK_SECRET`
5. In production, add your webhook URL at [dashboard.stripe.com/webhooks](https://dashboard.stripe.com/webhooks)

**Events to subscribe to:**
- `checkout.session.completed`
- `checkout.session.expired`
- `payment_intent.payment_failed`
- `payment_intent.succeeded`
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.payment_succeeded`
- `invoice.payment_failed`
- `charge.refunded`

---

### AI Chatbot

The chatbot (`/api/chat`) uses **streaming SSE**:
- **Primary**: Anthropic Claude Haiku (fast, cost-effective)
- **Fallback**: OpenAI GPT-4o-mini
- **Last resort**: Graceful static fallback message with contact info

Set at least one of `ANTHROPIC_API_KEY` or `OPENAI_API_KEY`.

---

## 🚀 Deployment

### Vercel (Recommended)

```bash
npm install -g vercel
vercel --prod
```

Add all environment variables in the Vercel dashboard under **Settings → Environment Variables**.

### Docker (Self-hosted)

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
EXPOSE 3000
CMD ["node", "server.js"]
```

---

## 🎨 Customisation

### Brand colours
Edit CSS variables in `app/globals.css`:
```css
--color-accent: #e8ff00;        /* Neon yellow — change to your brand */
--color-bg: #0a0a0a;            /* Background */
--color-surface: #111111;       /* Card surfaces */
```

### Courses
Edit the `COURSES` array in `app/page.tsx` — add/remove/modify programs.

### Chatbot personality
Edit `SYSTEM_PROMPT` in `app/api/chat/route.ts` — full control over Kai's knowledge, tone, and behaviour.

### Partners ticker
Edit the `PARTNERS` array in `app/page.tsx` with your actual hiring partner logos.

---

## 📦 Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS + CSS Variables |
| Fonts | Rajdhani (display), Space Mono (code), Inter (body) |
| Icons | Lucide React |
| Payments | Stripe SDK v16 |
| AI Chat | Anthropic Claude / OpenAI GPT-4o-mini |
| Email | SendGrid (optional) |
| Deploy | Vercel / Docker |

---

## 📄 License

MIT — build your empire.
