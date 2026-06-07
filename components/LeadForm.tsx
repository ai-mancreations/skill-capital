"use client";

import React, { useState, useCallback, useRef, useEffect } from "react";
import {
  User,
  Mail,
  Phone,
  BookOpen,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
} from "lucide-react";

// ── Types ──────────────────────────────────────────────────────────────────

interface FormData {
  name: string;
  email: string;
  phone: string;
  course: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  course?: string;
  message?: string;
}

type SubmitStatus = "idle" | "loading" | "success" | "error";

interface LeadFormProps {
  preselectedCourse?: string;
  variant?: "page" | "modal" | "inline";
  onSuccess?: () => void;
  onClose?: () => void;
  title?: string;
  subtitle?: string;
}

// ── Courses ────────────────────────────────────────────────────────────────

const COURSES = [
  { value: "ai-engineering", label: "AI Engineering" },
  { value: "full-stack", label: "Full-Stack Development" },
  { value: "data-analytics", label: "Data Analytics" },
  { value: "devops", label: "DevOps & Cloud Engineering" },
  { value: "cybersecurity", label: "Cybersecurity & Ethical Hacking" },
  { value: "product-management", label: "Product Management" },
  { value: "other", label: "Not Sure / Help Me Decide" },
];

// ── Validation ─────────────────────────────────────────────────────────────

function validateForm(data: FormData): FormErrors {
  const errors: FormErrors = {};

  if (!data.name.trim()) {
    errors.name = "Full name is required";
  } else if (data.name.trim().length < 2) {
    errors.name = "Name must be at least 2 characters";
  } else if (!/^[a-zA-Z\s.'-]+$/.test(data.name)) {
    errors.name = "Please enter a valid name";
  }

  if (!data.email.trim()) {
    errors.email = "Email address is required";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = "Please enter a valid email address";
  }

  if (!data.phone.trim()) {
    errors.phone = "Phone number is required";
  } else if (!/^[6-9]\d{9}$/.test(data.phone.replace(/[\s-]/g, ""))) {
    errors.phone = "Please enter a valid 10-digit Indian mobile number";
  }

  if (!data.course) {
    errors.course = "Please select a course of interest";
  }

  return errors;
}

// ── Field Component ────────────────────────────────────────────────────────

interface FieldProps {
  label: string;
  error?: string;
  children: React.ReactNode;
  required?: boolean;
}

function Field({ label, error, children, required }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-semibold text-slate-700 tracking-wider uppercase flex items-center gap-1">
        {label}
        {required && <span className="text-[#5d3cff]">*</span>}
      </label>
      {children}
      {error && (
        <div className="flex items-center gap-1.5 text-xs text-red-500">
          <AlertCircle size={11} />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}

// ── Input style helper ─────────────────────────────────────────────────────

const inputClass = (hasError: boolean) =>
  `w-full rounded-xl px-4 py-3 text-sm text-slate-950 bg-white placeholder:text-slate-400 outline-none border transition-all duration-200 focus-ring input-de
   ${hasError
    ? "border-red-500/60 focus:border-red-500"
    : "border-slate-200 focus:border-[#5d3cff]/40 hover:border-slate-300"
  }`;

// ── Main LeadForm ──────────────────────────────────────────────────────────

export default function LeadForm({
  preselectedCourse = "",
  variant = "inline",
  onSuccess,
  onClose,
  title = "Book Free Career Counselling",
  subtitle = "Get a personalised roadmap from our expert mentors — completely free.",
}: LeadFormProps) {
  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    phone: "",
    course: preselectedCourse,
    message: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof FormData, boolean>>>({});
  const [submitStatus, setSubmitStatus] = useState<SubmitStatus>("idle");
  const [submitError, setSubmitError] = useState<string>("");
  const nameRef = useRef<HTMLInputElement>(null);

  // Auto-focus name on mount if modal
  useEffect(() => {
    if (variant === "modal" && nameRef.current) {
      nameRef.current.focus();
    }
  }, [variant]);

  // Update preselectedCourse if it changes
  useEffect(() => {
    if (preselectedCourse) {
      setFormData((prev) => ({ ...prev, course: preselectedCourse }));
    }
  }, [preselectedCourse]);

  const handleChange = useCallback(
    (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >
    ) => {
      const { name, value } = e.target;
      setFormData((prev) => ({ ...prev, [name]: value }));

      // Clear error when user types
      if (touched[name as keyof FormData]) {
        const newData = { ...formData, [name]: value };
        const newErrors = validateForm(newData);
        setErrors((prev) => ({ ...prev, [name]: newErrors[name as keyof FormErrors] }));
      }
    },
    [formData, touched]
  );

  const handleBlur = useCallback(
    (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const { name } = e.target;
      setTouched((prev) => ({ ...prev, [name]: true }));
      const newErrors = validateForm(formData);
      setErrors((prev) => ({ ...prev, [name]: newErrors[name as keyof FormErrors] }));
    },
    [formData]
  );

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      // Mark all fields as touched
      const allTouched: Partial<Record<keyof FormData, boolean>> = {
        name: true,
        email: true,
        phone: true,
        course: true,
      };
      setTouched(allTouched);

      const validationErrors = validateForm(formData);
      setErrors(validationErrors);

      if (Object.keys(validationErrors).length > 0) {
        return;
      }

      setSubmitStatus("loading");
      setSubmitError("");

      try {
        const response = await fetch("/api/leads", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: formData.name.trim(),
            email: formData.email.trim().toLowerCase(),
            phone: formData.phone.trim(),
            course: formData.course,
            message: formData.message.trim(),
            source: "website_lead_form",
            timestamp: new Date().toISOString(),
            utm_source: typeof window !== "undefined"
              ? new URLSearchParams(window.location.search).get("utm_source") ?? ""
              : "",
            utm_medium: typeof window !== "undefined"
              ? new URLSearchParams(window.location.search).get("utm_medium") ?? ""
              : "",
            utm_campaign: typeof window !== "undefined"
              ? new URLSearchParams(window.location.search).get("utm_campaign") ?? ""
              : "",
          }),
        });

        if (!response.ok) {
          const data = await response.json().catch(() => ({}));
          throw new Error(data.error ?? "Submission failed. Please try again.");
        }

        setSubmitStatus("success");
        onSuccess?.();

        // Reset form after 5s
        setTimeout(() => {
          setFormData({ name: "", email: "", phone: "", course: "", message: "" });
          setTouched({});
          setErrors({});
          setSubmitStatus("idle");
        }, 5000);
      } catch (err: unknown) {
        setSubmitStatus("error");
        setSubmitError(
          err instanceof Error
            ? err.message
            : "Something went wrong. Please try again or call us directly."
        );
      }
    },
    [formData, onSuccess]
  );

  // ── Success State ──────────────────────────────────────────────────────

  if (submitStatus === "success") {
    return (
      <div
        className={`rounded-2xl p-8 text-center ${
          variant === "modal" ? "" : "border border-slate-200"
        }`}
        style={{ background: "rgba(93, 60, 255, 0.08)", border: "1px solid rgba(93,60,255,0.16)" }}
      >
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 rounded-full flex items-center justify-center"
            style={{ background: "rgba(93,60,255,0.12)" }}>
            <CheckCircle2 size={32} className="text-[#5d3cff]" />
          </div>
        </div>
        <h3
          className="text-xl font-bold text-slate-950 mb-2"
          style={{ fontFamily: "var(--font-rajdhani)" }}
        >
          You're all set! 🎉
        </h3>
        <p className="text-sm text-slate-600 mb-1">
          Our career counsellor will reach out to you within{" "}
          <span className="text-slate-950 font-semibold">2 hours</span>.
        </p>
        <p className="text-xs text-slate-500">
          Check your email at <span className="text-slate-600">{formData.email}</span> for confirmation.
        </p>
        {onClose && (
          <button
            onClick={onClose}
            className="mt-6 text-xs text-slate-500 hover:text-slate-950 transition-colors"
          >
            Close window
          </button>
        )}
      </div>
    );
  }

  // ── Form ───────────────────────────────────────────────────────────────

  return (
    <div className="relative">
      {/* Modal close button */}
      {variant === "modal" && onClose && (
        <button
          onClick={onClose}
          className="absolute -top-2 -right-2 z-10 w-8 h-8 rounded-full flex items-center justify-center text-slate-500 hover:text-slate-950 hover:bg-slate-100 transition-all"
        >
          <X size={16} />
        </button>
      )}

      {/* Header */}
      {(title || subtitle) && (
        <div className="mb-6">
          {title && (
            <h2
              className="text-2xl font-bold text-slate-950 mb-1"
              style={{ fontFamily: "var(--font-rajdhani)" }}
            >
              {title}
            </h2>
          )}
          {subtitle && (
            <p className="text-sm text-slate-600">{subtitle}</p>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Name */}
        <Field label="Full Name" error={touched.name ? errors.name : undefined} required>
          <div className="relative">
            <User
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/25 pointer-events-none"
            />
            <input
              ref={nameRef}
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Arjun Sharma"
              autoComplete="name"
              className={`${inputClass(!!(touched.name && errors.name))} pl-10`}
            />
          </div>
        </Field>

        {/* Email */}
        <Field label="Email Address" error={touched.email ? errors.email : undefined} required>
          <div className="relative">
            <Mail
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/25 pointer-events-none"
            />
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="arjun@gmail.com"
              autoComplete="email"
              className={`${inputClass(!!(touched.email && errors.email))} pl-10`}
            />
          </div>
        </Field>

        {/* Phone */}
        <Field label="Phone Number" error={touched.phone ? errors.phone : undefined} required>
          <div className="relative">
            <Phone
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/25 pointer-events-none"
            />
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="9876543210"
              autoComplete="tel"
              maxLength={10}
              className={`${inputClass(!!(touched.phone && errors.phone))} pl-10`}
            />
          </div>
        </Field>

        {/* Course */}
        <Field label="Course Interest" error={touched.course ? errors.course : undefined} required>
          <div className="relative">
            <BookOpen
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/25 pointer-events-none z-10"
            />
            <select
  name="course"
  value={formData.course}
  onChange={handleChange}
  onBlur={handleBlur}
  className={`${inputClass(
    !!(touched.course && errors.course)
  )} pl-10 appearance-none cursor-pointer`}
  style={{ color: formData.course ? "#0f172a" : "#94a3b8" }}
>
              <option value="" disabled>Select a program</option>
              {COURSES.map((c) => (
                <option key={c.value} value={c.value} className="bg-white text-slate-950">
                  {c.label}
                </option>
              ))}
            </select>
            <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
              <svg width="12" height="7" viewBox="0 0 12 7" fill="none">
                <path d="M1 1L6 6L11 1" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
          </div>
        </Field>

        {/* Optional message */}
        <Field label="Any questions? (optional)">
          <textarea
            name="message"
            value={formData.message}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="What are your career goals? Anything specific you'd like to discuss..."
            rows={3}
            className={`${inputClass(false)} resize-none`}
          />
        </Field>

        {/* Error message */}
        {submitStatus === "error" && (
          <div
            className="flex items-start gap-2.5 p-3 rounded-xl text-sm"
            style={{ background: "rgba(255,68,68,0.08)", border: "1px solid rgba(255,68,68,0.2)" }}
          >
            <AlertCircle size={15} className="text-red-400 flex-shrink-0 mt-0.5" />
            <span className="text-red-400">{submitError}</span>
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={submitStatus === "loading"}
          className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl font-bold text-sm tracking-wide focus-ring disabled:opacity-70 form-button"
          style={{
            fontFamily: "var(--font-rajdhani)",
            letterSpacing: "0.06em",
          }}
        >
          {submitStatus === "loading" ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Submitting...
            </>
          ) : (
            <>
              Book Free Counselling
              <ArrowRight size={16} />
            </>
          )}
        </button>

        <p className="text-center text-[11px] text-slate-500">
          No spam. No credit card. Just a friendly call. 🤝
        </p>
      </form>
    </div>
  );
}
