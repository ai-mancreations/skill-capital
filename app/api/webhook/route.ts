import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

// ── Stripe SDK init ────────────────────────────────────────────────────────

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? "", {
  apiVersion: "2024-06-20",
  typescript: true,
});

// ── Types ──────────────────────────────────────────────────────────────────

interface EnrollmentRecord {
  enrollmentId: string;
  stripeSessionId: string;
  stripePaymentIntentId: string;
  customerId: string;
  customerEmail: string;
  customerName: string;
  phone: string;
  courseId: string;
  courseName: string;
  batchId: string;
  amountPaid: number;
  currency: string;
  paymentStatus: string;
  enrolledAt: string;
  source: string;
}

// ── Mock DB operations ─────────────────────────────────────────────────────
// In production: replace with your DB (Prisma, Drizzle, Supabase, etc.)

async function saveEnrollmentToDatabase(
  enrollment: EnrollmentRecord
): Promise<void> {
  // ── PRODUCTION EXAMPLE (Prisma) ──
  // await prisma.enrollment.create({ data: enrollment });
  //
  // ── PRODUCTION EXAMPLE (Supabase) ──
  // const { error } = await supabase.from("enrollments").insert(enrollment);
  // if (error) throw new Error(error.message);

  // Development: log to console
  console.info(
    "[webhook] Enrollment saved:",
    JSON.stringify(enrollment, null, 2)
  );
}

async function updateCourseEnrollmentCount(courseId: string): Promise<void> {
  // ── PRODUCTION EXAMPLE ──
  // await prisma.course.update({
  //   where: { id: courseId },
  //   data: { enrolledCount: { increment: 1 } },
  // });

  console.info(`[webhook] Enrollment count incremented for course: ${courseId}`);
}

async function sendEnrollmentConfirmationEmail(
  email: string,
  name: string,
  courseName: string,
  enrollmentId: string
): Promise<void> {
  const sendgridKey = process.env.SENDGRID_API_KEY;
  if (!sendgridKey) {
    console.warn("[webhook] SENDGRID_API_KEY not set; skipping confirmation email");
    return;
  }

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
            to: [{ email, name }],
            dynamic_template_data: {
              firstName: name.split(" ")[0],
              courseName,
              enrollmentId,
              dashboardUrl: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard`,
              supportEmail: "support@skill-capital.in",
            },
          },
        ],
        from: {
          email: process.env.FROM_EMAIL ?? "noreply@skill-capital.in",
          name: "Skill-Capital",
        },
        template_id: process.env.SENDGRID_ENROLLMENT_TEMPLATE_ID ?? "",
      }),
      signal: AbortSignal.timeout(8000),
    });

    console.info(`[webhook] Enrollment confirmation email sent to ${email}`);
  } catch (err) {
    console.error("[webhook] Failed to send enrollment email:", err);
    // Non-fatal: enrollment already saved
  }
}

async function notifyAdminSlack(enrollment: EnrollmentRecord): Promise<void> {
  const slackWebhook = process.env.SLACK_WEBHOOK_URL;
  if (!slackWebhook) return;

  try {
    await fetch(slackWebhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        blocks: [
          {
            type: "header",
            text: { type: "plain_text", text: "🎓 New Enrollment!" },
          },
          {
            type: "section",
            fields: [
              { type: "mrkdwn", text: `*Student:*\n${enrollment.customerName}` },
              { type: "mrkdwn", text: `*Email:*\n${enrollment.customerEmail}` },
              { type: "mrkdwn", text: `*Course:*\n${enrollment.courseName}` },
              { type: "mrkdwn", text: `*Amount:*\n₹${(enrollment.amountPaid / 100).toLocaleString("en-IN")}` },
              { type: "mrkdwn", text: `*Enrollment ID:*\n${enrollment.enrollmentId}` },
              { type: "mrkdwn", text: `*Time:*\n${new Date(enrollment.enrolledAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST` },
            ],
          },
        ],
      }),
      signal: AbortSignal.timeout(5000),
    });
  } catch (err) {
    console.error("[webhook] Slack notification failed:", err);
  }
}

// ── Generate enrollment ID ────────────────────────────────────────────────

function generateEnrollmentId(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `SC-${timestamp}-${random}`;
}

// ── Handle checkout.session.completed ─────────────────────────────────────

async function handleCheckoutSessionCompleted(
  session: Stripe.Checkout.Session
): Promise<void> {
  const {
    id: sessionId,
    customer_email,
    customer_details,
    payment_intent,
    metadata,
    amount_total,
    currency,
    payment_status,
  } = session;

  // ── Extract metadata (set when creating the Checkout Session) ──
  // Example: { courseId, courseName, batchId, phone }
  const courseId = metadata?.courseId ?? "unknown";
  const courseName = metadata?.courseName ?? "Skill-Capital Program";
  const batchId = metadata?.batchId ?? "default";
  const phone = metadata?.phone ?? customer_details?.phone ?? "";

  const customerEmail =
    customer_email ?? customer_details?.email ?? "unknown@unknown.com";
  const customerName = customer_details?.name ?? "Student";
  const customerId =
    typeof session.customer === "string"
      ? session.customer
      : session.customer?.id ?? sessionId;

  const paymentIntentId =
    typeof payment_intent === "string"
      ? payment_intent
      : payment_intent?.id ?? "unknown";

  const enrollmentId = generateEnrollmentId();

  const enrollment: EnrollmentRecord = {
    enrollmentId,
    stripeSessionId: sessionId,
    stripePaymentIntentId: paymentIntentId,
    customerId,
    customerEmail,
    customerName,
    phone,
    courseId,
    courseName,
    batchId,
    amountPaid: amount_total ?? 0,
    currency: currency ?? "inr",
    paymentStatus: payment_status ?? "paid",
    enrolledAt: new Date().toISOString(),
    source: metadata?.source ?? "stripe_checkout",
  };

  // ── Run all side effects in parallel ──
  await Promise.allSettled([
    saveEnrollmentToDatabase(enrollment),
    updateCourseEnrollmentCount(courseId),
    sendEnrollmentConfirmationEmail(
      customerEmail,
      customerName,
      courseName,
      enrollmentId
    ),
    notifyAdminSlack(enrollment),
  ]);

  console.info(
    `[webhook] checkout.session.completed fully processed. Enrollment ID: ${enrollmentId}`
  );
}

// ── Handle payment_intent.payment_failed ──────────────────────────────────

async function handlePaymentFailed(
  paymentIntent: Stripe.PaymentIntent
): Promise<void> {
  console.warn(
    `[webhook] Payment failed for PaymentIntent: ${paymentIntent.id}`,
    {
      amount: paymentIntent.amount,
      currency: paymentIntent.currency,
      lastError: paymentIntent.last_payment_error?.message,
    }
  );

  // In production: notify student, flag in DB, send retry email
  const slackWebhook = process.env.SLACK_WEBHOOK_URL;
  if (slackWebhook) {
    await fetch(slackWebhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: `⚠️ Payment failed for PI: ${paymentIntent.id} | Amount: ₹${(paymentIntent.amount / 100).toLocaleString("en-IN")} | Error: ${paymentIntent.last_payment_error?.message ?? "Unknown"}`,
      }),
    }).catch(() => {});
  }
}

// ── Handle customer.subscription.* (for EMI/subscription plans) ───────────

async function handleSubscriptionEvent(
  event: Stripe.Event
): Promise<void> {
  const subscription = event.data.object as Stripe.Subscription;
  console.info(
    `[webhook] Subscription event: ${event.type} | ID: ${subscription.id} | Status: ${subscription.status}`
  );

  // Add your subscription management logic here
  // e.g., update DB, pause/resume access, send reminders
}

// ── Main webhook route ─────────────────────────────────────────────────────

export async function POST(request: NextRequest): Promise<NextResponse> {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    console.error("[webhook] Missing stripe-signature header");
    return NextResponse.json(
      { error: "Missing stripe-signature header" },
      { status: 400 }
    );
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error("[webhook] STRIPE_WEBHOOK_SECRET not configured");
    return NextResponse.json(
      { error: "Webhook secret not configured" },
      { status: 500 }
    );
  }

  // ── Verify Stripe signature ──
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error(`[webhook] Signature verification failed: ${message}`);
    return NextResponse.json(
      { error: `Webhook signature verification failed: ${message}` },
      { status: 400 }
    );
  }

  console.info(`[webhook] Received event: ${event.type} | ID: ${event.id}`);

  // ── Route events ──
  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        await handleCheckoutSessionCompleted(session);
        break;
      }

      case "checkout.session.expired": {
        const expiredSession = event.data.object as Stripe.Checkout.Session;
        console.info(`[webhook] Checkout session expired: ${expiredSession.id}`);
        // In production: clean up pending order, send abandoned cart email
        break;
      }

      case "payment_intent.payment_failed": {
        const failedPI = event.data.object as Stripe.PaymentIntent;
        await handlePaymentFailed(failedPI);
        break;
      }

      case "payment_intent.succeeded": {
        const succeededPI = event.data.object as Stripe.PaymentIntent;
        console.info(
          `[webhook] PaymentIntent succeeded: ${succeededPI.id} | ₹${(succeededPI.amount / 100).toLocaleString("en-IN")}`
        );
        break;
      }

      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        await handleSubscriptionEvent(event);
        break;
      }

      case "invoice.payment_succeeded": {
        const invoice = event.data.object as Stripe.Invoice;
        console.info(
          `[webhook] Invoice paid: ${invoice.id} | Customer: ${invoice.customer}`
        );
        break;
      }

      case "invoice.payment_failed": {
        const failedInvoice = event.data.object as Stripe.Invoice;
        console.warn(
          `[webhook] Invoice payment failed: ${failedInvoice.id} | Customer: ${failedInvoice.customer}`
        );
        // In production: send dunning email, suspend access after N failures
        break;
      }

      case "charge.refunded": {
        const refund = event.data.object as Stripe.Charge;
        console.info(
          `[webhook] Charge refunded: ${refund.id} | Amount: ₹${((refund.amount_refunded ?? 0) / 100).toLocaleString("en-IN")}`
        );
        // In production: revoke course access, update DB
        break;
      }

      default:
        console.info(`[webhook] Unhandled event type: ${event.type}`);
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error(
      `[webhook] Error handling event ${event.type}: ${message}`
    );
    // Return 500 so Stripe will retry this event
    return NextResponse.json(
      { error: "Internal error processing webhook event" },
      { status: 500 }
    );
  }

  return NextResponse.json(
    { received: true, eventId: event.id, eventType: event.type },
    { status: 200 }
  );
}
