"use client";

import React, { useState } from "react";
import {
  Clock,
  Users,
  ArrowRight,
  Download,
  Zap,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Star,
} from "lucide-react";

// ── Types ──────────────────────────────────────────────────────────────────

export interface CourseData {
  id: string;
  title: string;
  subtitle: string;
  duration: string;
  students: string;
  level: "Beginner" | "Intermediate" | "Advanced" | "All Levels";
  category: string;
  rating: number;
  reviews: number;
  price: number;
  originalPrice: number;
  highlights: string[];
  modules: string[];
  curriculumUrl: string;
  enrollUrl: string;
  badge?: string;
  accentColor: string;
  icon: React.ReactNode;
}

interface CourseCardProps {
  course: CourseData;
  onEnroll: (course: CourseData) => void;
  onDownloadCurriculum: (course: CourseData) => void;
}

// ── Level Badge ────────────────────────────────────────────────────────────

function LevelBadge({ level }: { level: CourseData["level"] }) {
  const colors: Record<CourseData["level"], string> = {
    Beginner: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
    Intermediate: "text-blue-400 bg-blue-400/10 border-blue-400/20",
    Advanced: "text-orange-400 bg-orange-400/10 border-orange-400/20",
    "All Levels": "text-purple-400 bg-purple-400/10 border-purple-400/20",
  };
  return (
    <span
      className={`text-[10px] font-semibold tracking-widest uppercase px-2 py-0.5 rounded border ${colors[level]}`}
      style={{ fontFamily: "var(--font-mono)" }}
    >
      {level}
    </span>
  );
}

// ── Star Rating ────────────────────────────────────────────────────────────

function StarRating({ rating, reviews }: { rating: number; reviews: number }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            size={11}
            className={
              i < Math.floor(rating)
                ? "fill-[#e8ff00] text-[#e8ff00]"
                : "fill-transparent text-[#a1a1aa]"
            }
          />
        ))}
      </div>
      <span
        className="text-[11px] text-slate-500"
        style={{ fontFamily: "var(--font-mono)" }}
      >
        {rating.toFixed(1)} ({reviews.toLocaleString()})
      </span>
    </div>
  );
}

// ── Main CourseCard ────────────────────────────────────────────────────────

export default function CourseCard({
  course,
  onEnroll,
  onDownloadCurriculum,
}: CourseCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [enrollLoading, setEnrollLoading] = useState(false);
  const [curriculumLoading, setCurriculumLoading] = useState(false);

  const categoryType = course.category.toLowerCase().includes("full")
    ? "t-eng"
    : course.category.toLowerCase().includes("data")
    ? "t-data"
    : course.category.toLowerCase().includes("cloud")
    ? "t-sn"
    : "t-data";

  const discount = Math.round(
    ((course.originalPrice - course.price) / course.originalPrice) * 100
  );

  const handleEnroll = async () => {
    setEnrollLoading(true);
    await new Promise((r) => setTimeout(r, 500));
    onEnroll(course);
    setEnrollLoading(false);
  };

  const handleDownload = async () => {
    setCurriculumLoading(true);
    await new Promise((r) => setTimeout(r, 600));
    onDownloadCurriculum(course);
    setCurriculumLoading(false);
  };

  return (
    <article
      className={`prog-card course-card-hover ${categoryType} relative flex flex-col overflow-hidden shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-2xl`}
    >
      {/* ── Top accent line ── */}
      <div
        className="h-0.5 w-full"
        style={{
          background: `linear-gradient(90deg, transparent, ${course.accentColor}80, ${course.accentColor}, ${course.accentColor}80, transparent)`,
        }}
      />

      {/* ── Badge ── */}
      {course.badge && (
        <div className="absolute top-4 right-4 z-10">
          <span
            className="text-[10px] font-bold tracking-widest uppercase px-2.5 py-1 rounded"
            style={{
              background: course.accentColor,
              color: "#0a0a0a",
              fontFamily: "var(--font-mono)",
            }}
          >
            {course.badge}
          </span>
        </div>
      )}

      {/* ── Header ── */}
      <div className="p-6 pb-4">
        {/* Category & Level */}
        <div className="flex items-center gap-2 mb-4">
          <span
            className="text-[10px] font-semibold tracking-widest uppercase text-slate-500"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            {course.category}
          </span>
          <span className="text-slate-300">·</span>
          <LevelBadge level={course.level} />
        </div>

        {/* Icon + Title */}
        <div className="flex items-start gap-3 mb-2">
          <div
            className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center"
            style={{
              background: `${course.accentColor}15`,
              border: `1px solid ${course.accentColor}30`,
            }}
          >
            <span style={{ color: course.accentColor }}>{course.icon}</span>
          </div>
          <div>
            <h3
              className="text-lg font-bold text-slate-950 leading-tight"
              style={{ fontFamily: "var(--font-rajdhani)" }}
            >
              {course.title}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">{course.subtitle}</p>
          </div>
        </div>

        {/* Rating */}
        <div className="mt-3">
          <StarRating rating={course.rating} reviews={course.reviews} />
        </div>
      </div>

      {/* ── Stats Row ── */}
      <div
        className="mx-6 mb-4 rounded-xl flex divide-x divide-slate-200"
        style={{
          background: "#f8fafc",
          border: "1px solid rgba(148,163,184,0.16)",
        }}
      >
        <div className="flex-1 flex flex-col items-center py-3 gap-1">
          <Clock size={13} className="text-slate-400" />
          <span
            className="text-xs font-semibold text-slate-700"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            {course.duration}
          </span>
          <span className="text-[10px] text-slate-500">Duration</span>
        </div>
        <div className="flex-1 flex flex-col items-center py-3 gap-1 border-l border-slate-200">
          <Users size={13} className="text-slate-400" />
          <span
            className="text-xs font-semibold text-slate-700"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            {course.students}
          </span>
          <span className="text-[10px] text-slate-500">Enrolled</span>
        </div>
        <div className="flex-1 flex flex-col items-center py-3 gap-1 border-l border-slate-200">
          <Zap size={13} className="text-slate-400" />
          <span
            className="text-xs font-semibold text-slate-700"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            Live
          </span>
          <span className="text-[10px] text-slate-500">Mentorship</span>
        </div>
      </div>

      {/* ── Highlights ── */}
      <div className="px-6 mb-4">
        <ul className="space-y-2">
          {course.highlights.map((highlight, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <CheckCircle
                size={13}
                className="flex-shrink-0 mt-0.5"
                style={{ color: course.accentColor }}
              />
              <span className="text-xs text-slate-600 leading-relaxed">
                {highlight}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* ── Expandable Modules ── */}
      <div className="px-6 mb-4">
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1.5 text-xs text-slate-700 hover:text-slate-900 transition-colors focus-ring rounded"
        >
          {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          <span style={{ fontFamily: "var(--font-mono)" }}>
            {expanded ? "Hide" : "Show"} curriculum ({course.modules.length}{" "}
            modules)
          </span>
        </button>

        {expanded && (
          <div className="mt-3 space-y-1.5">
            {course.modules.map((module, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <span
                  className="text-[10px] font-bold text-slate-500 w-5 text-right"
                  style={{ fontFamily: "var(--font-mono)" }}
                >
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <div
                  className="flex-1 h-px"
                  style={{ background: "rgba(148,163,184,0.16)" }}
                />
                <span className="text-xs text-slate-500 max-w-[180px] text-right">
                  {module}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Spacer to push footer down ── */}
      <div className="flex-1" />

      {/* ── Price + CTAs ── */}
      <div
        className="p-6 pt-4"
        style={{ borderTop: "1px solid rgba(148,163,184,0.16)" }}
      >
        {/* Price row */}
        <div className="flex items-center gap-3 mb-4">
          <span
            className="text-2xl font-bold text-slate-950"
            style={{ fontFamily: "var(--font-rajdhani)" }}
          >
            ₹{course.price.toLocaleString("en-IN")}
          </span>
          <span className="text-sm text-slate-500 line-through">
            ₹{course.originalPrice.toLocaleString("en-IN")}
          </span>
          <span
            className="text-xs font-bold px-2 py-0.5 rounded text-[#0a0a0a]"
            style={{ background: course.accentColor }}
          >
            {discount}% OFF
          </span>
        </div>

        {/* CTA buttons */}
        <div className="flex flex-col gap-2">
          <button
            onClick={handleEnroll}
            disabled={enrollLoading}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-semibold text-sm transition-all focus-ring disabled:opacity-70"
            style={{
              background: course.accentColor,
              color: "#0a0a0a",
              fontFamily: "var(--font-rajdhani)",
              letterSpacing: "0.05em",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background =
                "#d4eb00";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background =
                course.accentColor;
            }}
          >
            {enrollLoading ? (
              <span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
            ) : (
              <>
                Enroll Now <ArrowRight size={15} />
              </>
            )}
          </button>

          <button
            onClick={handleDownload}
            disabled={curriculumLoading}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-medium text-slate-700 hover:text-slate-900 transition-all focus-ring disabled:opacity-70"
            style={{
              background: "#f8fafc",
              border: "1px solid rgba(148,163,184,0.24)",
              fontFamily: "var(--font-rajdhani)",
            }}
          >
            {curriculumLoading ? (
              <span className="w-3 h-3 border border-white/30 border-t-white/80 rounded-full animate-spin" />
            ) : (
              <>
                <Download size={14} /> Download Curriculum
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
