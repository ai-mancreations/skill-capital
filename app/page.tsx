"use client";

import React, { useState, useRef } from "react";
import {
  ArrowRight,
  Brain,
  Code2,
  BarChart3,
  Shield,
  Cloud,
  Layers,
  Play,
  ChevronDown,
  Award,
  Users,
  TrendingUp,
  Globe,
  CheckCircle,
  Star,
  Zap,
  BookOpen,
  Calendar,
  Headphones,
} from "lucide-react";
import CourseCard, { CourseData } from "@/components/CourseCard";
import LeadForm from "@/components/LeadForm";
import { LogoImageFallback } from "@/components/ImageFallback";

// ── Partner logos data ─────────────────────────────────────────────────────

const PARTNERS = [
  { name: "Microsoft", logo: "/logos/microsoft.webp" },
  { name: "Salesforce", logo: "/logos/salesforce.webp" },
  { name: "Deloitte", logo: "/logos/deloitte.webp" },
  { name: "Infosys", logo: "/logos/infosys.svg" },
  { name: "ServiceNow", logo: "/logos/servicenow.webp" },
  { name: "Accenture", logo: "/logos/accenture.svg" },
  { name: "TCS", logo: "/logos/tcs.svg" },
  { name: "PepsiCo", logo: "/logos/pepsico.ico" },
  { name: "Wipro", logo: "/logos/wipro.svg" },
  { name: "Capgemini", logo: "/logos/capgemini.ico" },
  { name: "Cognizant", logo: "/logos/cognizant.ico" },
  { name: "HCL", logo: "/logos/hcl.webp" },
];

// ── Stats data ─────────────────────────────────────────────────────────────

const STATS = [
  { icon: <Users size={20} />, value: "100K+", label: "Alumni Transformed" },
  { icon: <TrendingUp size={20} />, value: "1,000+", label: "Hiring Partners" },
  { icon: <Globe size={20} />, value: "4.8/5", label: "Avg Class Rating" },
  { icon: <Award size={20} />, value: "15+", label: "Programs Live" },
];

// ── Course data ────────────────────────────────────────────────────────────

const COURSES: CourseData[] = [
  {
    id: "servicenow-ai-agents",
    title: "ServiceNow & AI Agents",
    subtitle: "Build enterprise workflows with Now Assist, Virtual Agent and Agent Studio.",
    duration: "3 Months",
    students: "Hiring now",
    level: "Advanced",
    category: "Enterprise AI",
    rating: 4.8,
    reviews: 1723,
    price: 69999,
    originalPrice: 129999,
    badge: "Hiring now",
    accentColor: "#6b46c1",
    icon: <Layers size={18} />,
    highlights: [
      "Deploy AI-driven ServiceNow workflows with Agent Studio",
      "Create Virtual Agents, Now Assist automation and chatbot experiences",
      "Hands-on projects for ITSM, HRSD, and customer service automation",
      "Placement pipeline into ServiceNow partner firms",
    ],
    modules: [
      "ServiceNow platform fundamentals",
      "Virtual Agent & Flow Designer",
      "Now Assist AI automation",
      "Agent Studio and custom agent design",
      "Integration with Salesforce and Workday",
      "Enterprise deployment best practices",
      "Agent monitoring & observability",
      "Career-ready enterprise project",
    ],
    curriculumUrl: "/curricula/servicenow-ai-agents.pdf",
    enrollUrl: "/enroll/servicenow-ai-agents",
  },
  {
    id: "workday-ai-agents",
    title: "WorkDay & AI Agents",
    subtitle: "Build HR, payroll and finance automations using Workday AI agents.",
    duration: "3 Months",
    students: "Hiring now",
    level: "Advanced",
    category: "Enterprise AI",
    rating: 4.7,
    reviews: 1489,
    price: 64999,
    originalPrice: 119999,
    badge: "3 mo",
    accentColor: "#3b82f6",
    icon: <Cloud size={18} />,
    highlights: [
      "Create Workday AI agents for onboarding and payroll workflows",
      "Build automated approvals, analytics and workforce insights",
      "Integrate HR, finance, and planning modules with AI",
      "Career-ready portfolio for enterprise HCM hiring",
    ],
    modules: [
      "Workday business process fundamentals",
      "AI agent design for HR and finance",
      "Workday integration patterns",
      "Automated approvals and chatbot workflows",
      "Workday Prism Analytics",
      "Security and governance in HCM automation",
      "Production-grade agent deployment",
    ],
    curriculumUrl: "/curricula/workday-ai-agents.pdf",
    enrollUrl: "/enroll/workday-ai-agents",
  },
  {
    id: "salesforce-agentforce",
    title: "Salesforce & Agentforce",
    subtitle: "Build AI sales, service and support agents on the Agentforce platform.",
    duration: "3 Months",
    students: "Hiring now",
    level: "Advanced",
    category: "Enterprise AI",
    rating: 4.8,
    reviews: 1526,
    price: 67999,
    originalPrice: 124999,
    accentColor: "#f97316",
    icon: <Globe size={18} />,
    highlights: [
      "Build intelligent Salesforce agents with Agentforce and Atlas",
      "Enable AI-led lead scoring, service routing and case automation",
      "Deploy conversational workflows for sales and support",
      "Placement advantage with Salesforce Elite partner hiring",
    ],
    modules: [
      "Salesforce CRM fundamentals",
      "Agentforce AI agent design",
      "Sales automation and service workflows",
      "Einstein GPT and data automation",
      "Omni-channel bot deployment",
      "Sales analytics and reporting",
      "Enterprise portfolio project",
    ],
    curriculumUrl: "/curricula/salesforce-agentforce.pdf",
    enrollUrl: "/enroll/salesforce-agentforce",
  },
  {
    id: "powerbi-ai-agents",
    title: "PowerBI & AI Agents",
    subtitle: "Build AI dashboards, analytics and agent-assisted business intelligence.",
    duration: "3 Months",
    students: "Hiring now",
    level: "Intermediate",
    category: "Data & AI",
    rating: 4.7,
    reviews: 1384,
    price: 59999,
    originalPrice: 109999,
    accentColor: "#10b981",
    icon: <BarChart3 size={18} />,
    highlights: [
      "Build Power BI dashboards with Copilot and DAX automation",
      "Create AI agents that generate insights and monitor KPIs",
      "Connect Microsoft Fabric data and business reports",
      "Real-world BI projects for analytics hiring",
    ],
    modules: [
      "Power BI fundamentals",
      "DAX and advanced analytics",
      "Copilot for business intelligence",
      "AI-driven anomaly detection",
      "Data modeling and governance",
      "Dashboard storytelling",
      "Deploying analytics agents",
    ],
    curriculumUrl: "/curricula/powerbi-ai-agents.pdf",
    enrollUrl: "/enroll/powerbi-ai-agents",
  },
  {
    id: "ai-product-owner",
    title: "AI Product Owner",
    subtitle: "Lead AI product strategy, roadmaps and agentic feature delivery.",
    duration: "3 Months",
    students: "3 mo",
    level: "All Levels",
    category: "Product & Strategy",
    rating: 4.9,
    reviews: 1078,
    price: 54999,
    originalPrice: 99999,
    accentColor: "#7c3aed",
    icon: <Award size={18} />,
    highlights: [
      "Scope and prioritize AI features for enterprise impact",
      "Build product roadmaps for GenAI and agentic workflows",
      "Work with design, engineering and GTM teams",
      "Deliver a hire-ready AI product strategy portfolio",
    ],
    modules: [
      "AI product fundamentals",
      "Agentic use case discovery",
      "Roadmapping and prioritization",
      "Stakeholder alignment",
      "Metrics and experiment design",
      "MVP planning for AI products",
      "Go-to-market and product launch",
    ],
    curriculumUrl: "/curricula/ai-product-owner.pdf",
    enrollUrl: "/enroll/ai-product-owner",
  },
  {
    id: "genai-ai-agents",
    title: "GenAI & AI Agents",
    subtitle: "Build production GenAI systems with LangGraph, function calling, and agents.",
    duration: "3 Months",
    students: "3 mo",
    level: "Advanced",
    category: "AI Engineering",
    rating: 4.9,
    reviews: 1650,
    price: 69999,
    originalPrice: 129999,
    accentColor: "#4338ca",
    icon: <Brain size={18} />,
    highlights: [
      "Build RAG systems and GenAI agents with LangGraph/MCP",
      "Design function calls, prompts, and agent orchestration",
      "Deploy production-grade AI services and agent apps",
      "Enterprise-ready capstone with real data workflows",
    ],
    modules: [
      "GenAI fundamentals",
      "Prompt engineering and function calling",
      "Vector search and RAG architectures",
      "Agent orchestration patterns",
      "LLM deployment and monitoring",
      "Security and governance",
      "Agentic product capstone",
    ],
    curriculumUrl: "/curricula/genai-ai-agents.pdf",
    enrollUrl: "/enroll/genai-ai-agents",
  },
  {
    id: "python-ai-agents",
    title: "Python & AI Agents",
    subtitle: "Master Python, LangGraph and agentic automation with real applications.",
    duration: "3 Months",
    students: "3 mo",
    level: "Intermediate",
    category: "AI Engineering",
    rating: 4.8,
    reviews: 1327,
    price: 54999,
    originalPrice: 99999,
    accentColor: "#2563eb",
    icon: <Code2 size={18} />,
    highlights: [
      "Learn Python with agent-powered automation use cases",
      "Build LangGraph apps, pipelines and job bots",
      "Ship deployable AI services with clean architecture",
      "Portfolio projects for developer hiring",
    ],
    modules: [
      "Python programming essentials",
      "APIs, web scraping, and automation",
      "LangGraph & agent pipelines",
      "AI pair-programming workflows",
      "Cloud deployment with Docker",
      "Observability and testing",
      "Python AI capstone",
    ],
    curriculumUrl: "/curricula/python-ai-agents.pdf",
    enrollUrl: "/enroll/python-ai-agents",
  },
  {
    id: "data-analyst-ai-agents",
    title: "Data Analyst & AI Agents",
    subtitle: "Combine SQL, Power BI, Python and AI assistants for analytics delivery.",
    duration: "3 Months",
    students: "Hiring now",
    level: "Intermediate",
    category: "Data & AI",
    rating: 4.7,
    reviews: 1184,
    price: 52999,
    originalPrice: 93999,
    accentColor: "#22c55e",
    icon: <BarChart3 size={18} />,
    highlights: [
      "Build dashboards and AI analyst agents for real business data",
      "Automate SQL queries, insights, and report generation",
      "Deliver Power BI stories with AI-driven narratives",
      "Project-ready portfolio for analytics hiring",
    ],
    modules: [
      "Excel and SQL foundations",
      "Python for analytics",
      "Power BI dashboarding",
      "AI-assisted data storytelling",
      "Business KPI modeling",
      "A/B testing and experimentation",
      "Analytics project capstone",
    ],
    curriculumUrl: "/curricula/data-analyst-ai-agents.pdf",
    enrollUrl: "/enroll/data-analyst-ai-agents",
  },
  {
    id: "fullstack-ai-agents",
    title: "FullStack & AI Agents",
    subtitle: "Modern web, cloud, and AI-driven backends for agent-powered products.",
    duration: "3 Months",
    students: "3 mo",
    level: "All Levels",
    category: "Full Stack",
    rating: 4.8,
    reviews: 1420,
    price: 56999,
    originalPrice: 104999,
    accentColor: "#0ea5e9",
    icon: <Code2 size={18} />,
    highlights: [
      "Build React, Node and AI-enabled product backends",
      "Ship agentic user experiences from day one",
      "Connect LLMs, databases, and cloud services",
      "Showcase deployed full-stack projects in portfolios",
    ],
    modules: [
      "Modern frontend with React",
      "Backend APIs and database design",
      "AI-enabled application logic",
      "Cloud deployment with serverless patterns",
      "Performance and security",
      "Agentic UX and conversational flows",
      "Production portfolio build",
    ],
    curriculumUrl: "/curricula/fullstack-ai-agents.pdf",
    enrollUrl: "/enroll/fullstack-ai-agents",
  },
  {
    id: "multicloud-devops-ai-agents",
    title: "Multi Cloud DevOps & AI Agents",
    subtitle: "AWS, Azure, Kubernetes and AI ops automation for modern pipelines.",
    duration: "3 Months",
    students: "3 mo",
    level: "Advanced",
    category: "Cloud & DevOps",
    rating: 4.8,
    reviews: 1261,
    price: 62999,
    originalPrice: 114999,
    accentColor: "#7c3aed",
    icon: <Cloud size={18} />,
    highlights: [
      "Build multi-cloud pipelines with AI-enabled observability",
      "Automate deployment, monitoring, and incident response",
      "Create AI ops agents that triage alerts and open PRs",
      "Enterprise-ready DevOps portfolio projects",
    ],
    modules: [
      "Cloud basics for AWS and Azure",
      "Kubernetes and container orchestration",
      "CI/CD automation",
      "Cloud security and governance",
      "AI-enabled operational tooling",
      "Infrastructure as code",
      "DevOps project delivery",
    ],
    curriculumUrl: "/curricula/multicloud-devops-ai-agents.pdf",
    enrollUrl: "/enroll/multicloud-devops-ai-agents",
  },
  {
    id: "testing-ai-agents",
    title: "Testing & AI Agents",
    subtitle: "Automation testing with AI-generated test plans and regression agents.",
    duration: "3 Months",
    students: "3 mo",
    level: "Intermediate",
    category: "QA & Automation",
    rating: 4.7,
    reviews: 1128,
    price: 49999,
    originalPrice: 94999,
    accentColor: "#f97316",
    icon: <Shield size={18} />,
    highlights: [
      "Build Playwright and automation test suites",
      "Create AI agents that detect bugs and write test cases",
      "Accelerate release quality with agentic QA workflows",
      "Project portfolio for QA and engineering roles",
    ],
    modules: [
      "Manual and automation testing fundamentals",
      "Playwright and end-to-end scripts",
      "AI-assisted test planning",
      "Regression and performance testing",
      "Continuous test pipelines",
      "Quality engineering best practices",
      "Agentic QA capstone",
    ],
    curriculumUrl: "/curricula/testing-ai-agents.pdf",
    enrollUrl: "/enroll/testing-ai-agents",
  },
  {
    id: "business-analyst-ai-agents",
    title: "Business Analyst & AI Agents",
    subtitle: "Requirements, BPMN and AI analysis workflows for modern teams.",
    duration: "3 Months",
    students: "3 mo",
    level: "All Levels",
    category: "Business & Analytics",
    rating: 4.8,
    reviews: 1189,
    price: 52999,
    originalPrice: 98999,
    accentColor: "#16a34a",
    icon: <CheckCircle size={18} />,
    highlights: [
      "Build AI-enabled business analysis workflows",
      "Use BPMN, process maps and agentic documentation",
      "Automate stakeholder discovery and requirement validation",
      "Portfolio-ready BA projects for digital transformation",
    ],
    modules: [
      "Business analysis fundamentals",
      "Process modeling with BPMN",
      "AI-assisted stakeholder research",
      "Data-driven requirement definition",
      "Tooling for BA and stakeholder communication",
      "Change management and delivery",
      "BA portfolio project",
    ],
    curriculumUrl: "/curricula/business-analyst-ai-agents.pdf",
    enrollUrl: "/enroll/business-analyst-ai-agents",
  },
  {
    id: "ai-engineer-agentic-ai",
    title: "AI Engineer (Gen AI & AgenticAI)",
    subtitle: "Design and ship production AI systems, agents and generative experiences.",
    duration: "3 Months",
    students: "3 mo",
    level: "Advanced",
    category: "AI Engineering",
    rating: 4.9,
    reviews: 1592,
    price: 72999,
    originalPrice: 139999,
    accentColor: "#7c3aed",
    icon: <Brain size={18} />,
    highlights: [
      "Build enterprise GenAI and agentic systems end to end",
      "Create scalable production pipelines and deployment workflows",
      "Master function-calling, vector search and agent orchestration",
      "High-impact capstone for hiring into AI engineering teams",
    ],
    modules: [
      "Agentic AI architectures",
      "GenAI pipelines and model ops",
      "Vector retrieval and RAG",
      "LLM deployment strategies",
      "Agent orchestration and monitoring",
      "Security and enterprise readiness",
      "Production AI portfolio",
    ],
    curriculumUrl: "/curricula/ai-engineer-agentic-ai.pdf",
    enrollUrl: "/enroll/ai-engineer-agentic-ai",
  },
  {
    id: "cybersecurity-ai-agents",
    title: "Cybersecurity & AI Agents",
    subtitle: "Secure AI operations and smart detection with agentic security workflows.",
    duration: "3 Months",
    students: "3 mo",
    level: "Advanced",
    category: "Security",
    rating: 4.7,
    reviews: 1043,
    price: 57999,
    originalPrice: 104999,
    accentColor: "#0f766e",
    icon: <Shield size={18} />,
    highlights: [
      "Build AI-driven security monitoring and incident response agents",
      "Understand threat detection for cloud and enterprise systems",
      "Automate security workflows with intelligent automation",
      "Portfolio projects for cybersecurity and AI hiring",
    ],
    modules: [
      "Cybersecurity fundamentals",
      "AI threat detection workflows",
      "Security automation and SOAR",
      "Cloud security operations",
      "Agentic incident response",
      "Governance and compliance",
      "Security project capstone",
    ],
    curriculumUrl: "/curricula/cybersecurity-ai-agents.pdf",
    enrollUrl: "/enroll/cybersecurity-ai-agents",
  },
  {
    id: "ai-strategy-consulting",
    title: "AI Strategy & Consulting",
    subtitle: "Build roadmaps, business cases and enterprise AI adoption plans.",
    duration: "3 Months",
    students: "3 mo",
    level: "All Levels",
    category: "Strategy",
    rating: 4.8,
    reviews: 892,
    price: 49999,
    originalPrice: 94999,
    accentColor: "#f43f5e",
    icon: <Zap size={18} />,
    highlights: [
      "Build AI adoption strategy for enterprise transformation",
      "Create business cases, ROI models and stakeholder alignment",
      "Design responsible AI frameworks and operating models",
      "Consulting-ready portfolio for strategic roles",
    ],
    modules: [
      "AI strategy fundamentals",
      "Business case development",
      "Technology evaluation",
      "Change management for AI",
      "Governance and ethics",
      "Operational readiness",
      "Strategy capstone",
    ],
    curriculumUrl: "/curricula/ai-strategy-consulting.pdf",
    enrollUrl: "/enroll/ai-strategy-consulting",
  },
];

// ── Why Choose Us features ─────────────────────────────────────────────────

const FEATURES = [
  {
    icon: <Zap size={18} />,
    title: "AI-native learning",
    desc: "Live mentor-led classes, real enterprise projects, and agentic workflows built from day one.",
  },
  {
    icon: <Headphones size={18} />,
    title: "Enterprise AI programs",
    desc: "15 specialized tracks across ServiceNow, Salesforce, Workday, Power BI, DevOps, and AI engineering.",
  },
  {
    icon: <BookOpen size={18} />,
    title: "Agentic portfolios",
    desc: "Build production-ready AI agents, dashboards, and workflows that showcase real employer outcomes.",
  },
  {
    icon: <Calendar size={18} />,
    title: "Fast batches",
    desc: "3-month immersive cohorts, live online and campus-ready with flexible weekday and weekend timings.",
  },
  {
    icon: <Shield size={18} />,
    title: "Placement support",
    desc: "Resume rewrite, mock interviews, recruiter intros and hiring support across 1,000+ partner companies.",
  },
  {
    icon: <Star size={18} />,
    title: "Verified outcomes",
    desc: "100K+ alumni, 4.8/5 average rating, and industry placements at top enterprise employers.",
  },
];

// ── Alumni and FAQ data ─────────────────────────────────────────────────────

const ALUMNI = [
  {
    name: "Spandana Bala",
    role: "Senior Front-End Engineer",
    location: "Hyderabad · India",
    company: "Microsoft",
    initials: "SB",
  },
  {
    name: "Naveen Vedala",
    role: "Software Development Engineer",
    location: "Hyderabad · India",
    company: "Infosys",
    initials: "NV",
  },
  {
    name: "Tejashwini Addla",
    role: "Software Engineer",
    location: "Hyderabad · India",
    company: "GlobalAppz",
    initials: "TA",
  },
  {
    name: "Riya Sharma",
    role: "AI Analyst",
    location: "Bengaluru · India",
    company: "Accenture",
    initials: "RS",
  },
  {
    name: "Arjun Patel",
    role: "ServiceNow Developer",
    location: "Hyderabad · India",
    company: "Cognizant",
    initials: "AP",
  },
  {
    name: "Meera Joshi",
    role: "Data Engineer",
    location: "Pune · India",
    company: "Amazon",
    initials: "MJ",
  },
  {
    name: "Samir Khan",
    role: "Salesforce Consultant",
    location: "Mumbai · India",
    company: "Capgemini",
    initials: "SK",
  },
  {
    name: "Priyanka Verma",
    role: "AI Product Manager",
    location: "Delhi · India",
    company: "Deloitte",
    initials: "PV",
  },
  {
    name: "Nikhil Rao",
    role: "DevOps Engineer",
    location: "Hyderabad · India",
    company: "TCS",
    initials: "NR",
  },
];

const FAQ_ITEMS = [
  "What is Skill Capital?",
  "Where is Skill Capital located?",
  "What courses does Skill Capital offer?",
  "Does Skill Capital provide placement support?",
  "What are AI agent courses?",
  "Which course should I choose?",
  "Do students work on real projects?",
  "Is Skill Capital available online?",
  "Can freshers join the courses?",
  "How many hiring partners do you have?",
];

// ── Modal wrapper ──────────────────────────────────────────────────────────

function CounsellingModal({
  isOpen,
  onClose,
  preselectedCourse,
}: {
  isOpen: boolean;
  onClose: () => void;
  preselectedCourse?: string;
}) {
  if (!isOpen) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.85)", backdropFilter: "blur(4px)" }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-md rounded-2xl p-6"
        style={{
          background: "#0e0e0e",
          border: "1px solid rgba(255,255,255,0.1)",
          boxShadow: "0 40px 80px rgba(0,0,0,0.8), 0 0 0 1px rgba(232,255,0,0.08)",
        }}
      >
        <LeadForm
          preselectedCourse={preselectedCourse}
          variant="modal"
          onSuccess={() => {}}
          onClose={onClose}
        />
      </div>
    </div>
  );
}

// ── NavBar ─────────────────────────────────────────────────────────────────

function NavBar({ onBookCounselling }: { onBookCounselling: () => void }) {
  return (
    <nav className="fixed inset-x-0 top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-xl shadow-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <a href="/" className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-[#5d3cff] to-[#cf45ff] text-white shadow-lg shadow-[#5d3cff]/20">
            <Layers size={18} />
          </div>
          <span className="text-lg font-bold text-slate-950" style={{ fontFamily: "var(--font-rajdhani)", letterSpacing: "0.03em" }}>
            Skill <span className="text-[#5d3cff]">Capital</span>
          </span>
        </a>
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-700">
          <a href="#programs" className="transition hover:text-slate-950">
            Programs
          </a>
          <a href="#projects" className="transition hover:text-slate-950">
            Projects
          </a>
          <a href="#placement" className="transition hover:text-slate-950">
            Placement
          </a>
          <a href="#alumni" className="transition hover:text-slate-950">
            Alumni
          </a>
          <a href="#locations" className="transition hover:text-slate-950">
            Locations
          </a>
        </div>
        <button
          onClick={onBookCounselling}
          className="rounded-full bg-slate-950 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-slate-950/10 transition hover:bg-slate-800"
        >
          Book Demo
        </button>
      </div>
    </nav>
  );
}

// ── Main Page ──────────────────────────────────────────────────────────────

export default function HomePage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<string>("");
  const programsRef = useRef<HTMLDivElement>(null);

  const openCounselling = (course?: string) => {
    setSelectedCourse(course ?? "");
    setModalOpen(true);
  };

  const handleEnroll = (course: CourseData) => {
    openCounselling(course.id);
  };

  const handleDownloadCurriculum = (course: CourseData) => {
    // In production: track event + download PDF
    const link = document.createElement("a");
    link.href = course.curriculumUrl;
    link.download = `${course.id}-curriculum.pdf`;
    link.click();
  };

  const scrollToPrograms = () => {
    programsRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <NavBar onBookCounselling={() => openCounselling()} />

      {/* ════════════════════════════════════════════════════════════════════
          HERO SECTION
      ════════════════════════════════════════════════════════════════════ */}
      <section
        className="relative overflow-hidden pt-28 pb-24"
        style={{ background: "linear-gradient(180deg, #f8f5ff 0%, #ffffff 100%)" }}
      >
        <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-[#f8f5ff] to-transparent" />
        <div className="pointer-events-none absolute left-[-72px] top-24 h-80 w-80 rounded-full bg-[#5d3cff]/10 blur-3xl" />
        <div className="pointer-events-none absolute right-[-80px] top-16 h-72 w-72 rounded-full bg-[#f472b6]/15 blur-3xl" />
        <div className="relative max-w-7xl mx-auto px-6">
          <div className="grid gap-12 lg:grid-cols-[1.45fr_1fr] items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/90 px-4 py-2 text-xs font-semibold uppercase tracking-[0.32em] text-slate-600 shadow-sm">
                <span className="h-2 w-2 rounded-full bg-[#5d3cff]" />
                India’s first AI-native training institute · Est. 2016
              </span>

              <h1
                className="mt-8 text-5xl font-bold leading-tight tracking-tight text-slate-950 sm:text-6xl lg:text-7xl"
                style={{ fontFamily: "var(--font-rajdhani)" }}
              >
                Learn <span className="text-[#5d3cff]">AI.</span>
                <br />
                Build <span className="text-[#8853ff]">Agents.</span>
                <br />
                Lead <span className="text-[#cf45ff]">Future.</span>
              </h1>

              <p className="mt-6 text-base leading-8 text-slate-700 sm:text-lg" style={{ fontFamily: "var(--font-inter)" }}>
                India’s first AI-native institute training engineers and enterprise teams to build, deploy, and run production <strong>AI agents</strong> on <strong>ServiceNow, Salesforce, Workday, and Power BI</strong> — with placements across 1,000+ partner companies.
              </p>

              <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
                <button
                  onClick={() => openCounselling()}
                  className="inline-flex items-center justify-center rounded-full bg-slate-950 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-950/10 transition hover:bg-slate-800"
                >
                  Book Free Career Counselling
                  <ArrowRight size={16} className="ml-2" />
                </button>
                <button
                  onClick={scrollToPrograms}
                  className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-50"
                >
                  Talk to advisor
                </button>
              </div>

              <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4">
                {STATS.map((stat, i) => (
                  <div key={i} className="rounded-3xl border border-slate-200 bg-white px-4 py-5 text-center shadow-sm">
                    <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-[#5d3cff]">
                      {stat.icon}
                    </div>
                    <p className="text-xl font-semibold text-slate-950" style={{ fontFamily: "var(--font-rajdhani)" }}>
                      {stat.value}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative overflow-hidden rounded-[32px] border border-slate-200 bg-white p-6 shadow-2xl shadow-slate-600/10">
              <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#5d3cff]/10 to-transparent" />
              <div className="relative">
                <div className="mb-8 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.32em] text-slate-500">Enrolling · June ’26</p>
                    <h2 className="mt-2 text-2xl font-semibold text-slate-950" style={{ fontFamily: "var(--font-rajdhani)" }}>
                      Live programs starting soon
                    </h2>
                  </div>
                  <a href="#programs" className="text-sm font-semibold text-[#5d3cff] transition hover:text-[#472de6]">
                    see all 15
                  </a>
                </div>

                <div className="space-y-4">
                  {COURSES.slice(0, 5).map((course) => (
                    <button
                      key={course.id}
                      onClick={() => openCounselling(course.id)}
                      className="w-full rounded-3xl border border-slate-200 bg-slate-50 p-4 text-left transition hover:border-[#5d3cff]/30 hover:bg-white"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-sm font-semibold text-slate-950">{course.title}</p>
                          <p className="mt-1 text-sm text-slate-500">{course.subtitle}</p>
                        </div>
                        {course.badge ? (
                          <span className="rounded-full bg-[#ede7ff] px-3 py-1 text-[11px] font-semibold text-[#5d3cff]">
                            {course.badge}
                          </span>
                        ) : null}
                      </div>
                      <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-500">
                        <span>{course.duration}</span>
                        <span>{course.level}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-col items-center gap-4 text-center">
            <p className="text-[11px] uppercase tracking-[0.35em] text-slate-500" style={{ fontFamily: "var(--font-mono)" }}>
              Alumni working at
            </p>
            <div className="inline-flex items-center gap-3 rounded-full border border-slate-200 bg-slate-50 px-4 py-3">
              <span className="rounded-full bg-slate-950 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.32em] text-white">
                Verified
              </span>
              <span className="text-sm font-semibold text-slate-950">100K+ hires</span>
            </div>
          </div>

          <div className="mt-10 grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {PARTNERS.slice(0, 12).map((partner) => (
              <div
                key={partner.name}
                className="flex items-center justify-center rounded-[1.75rem] border border-slate-200 bg-white px-4 py-3 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-md"
              >
                <LogoImageFallback
                  src={partner.logo}
                  alt={partner.name}
                  fallbackText={partner.name}
                  width={120}
                  height={36}
                  className="h-10 w-auto object-contain"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="why-us" className="py-24 bg-slate-50">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center mb-16">
            <p className="text-[11px] uppercase tracking-[0.35em] text-slate-500" style={{ fontFamily: "var(--font-mono)" }}>
              Why Skill Capital
            </p>
            <h2 className="mt-4 text-4xl font-bold text-slate-950 sm:text-5xl" style={{ fontFamily: "var(--font-rajdhani)" }}>
              Why Skill Capital for AI training in Hyderabad?
            </h2>
            <p className="mx-auto mt-6 max-w-3xl text-base leading-8 text-slate-600" style={{ fontFamily: "var(--font-inter)" }}>
              Skill Capital is an AI-native training institute in Hyderabad helping students, freshers, and working professionals build job-ready skills in Generative AI & Agentic AI, ServiceNow, Salesforce, Workday, Power BI, Security, and Business Analytics. Every program combines mentor-led classes, real-time projects, AI tools, portfolio building, and placement support — taught from our Hitech City campus and live online for IST and PST timezones.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {[
              {
                title: "Live mentor-led training",
                description: "Daily live sessions, project sprints, and direct feedback from working industry mentors.",
              },
              {
                title: "Career-first projects",
                description: "Build real enterprise workflows, AI agents, dashboards, and automation solutions for your portfolio.",
              },
              {
                title: "Placement-focused support",
                description: "Resume rewrites, mock interviews, recruiter introductions, and role-specific hiring guidance.",
              },
            ].map((item) => (
              <div key={item.title} className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
                <h3 className="text-xl font-semibold text-slate-950 mb-3">{item.title}</h3>
                <p className="text-sm leading-7 text-slate-600">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════
          PROGRAMS SECTION
      ════════════════════════════════════════════════════════════════════ */}
      <section
        id="programs"
        ref={programsRef}
        className="relative py-24 px-6 bg-slate-50"
      >
        <div className="relative max-w-7xl mx-auto">
          {/* Section header */}
          <div className="section-head mb-16">
            <div>
              <div className="kicker">
                <span className="text-[#1f3fcf]">01</span> Explore the Skill Capital way · Learn
              </div>
              <h2
                className="text-4xl md:text-5xl font-bold text-slate-950 mb-4"
                style={{ fontFamily: "var(--font-rajdhani)" }}
              >
                15 programs, every one <span className="grad-text">built for the agentic era.</span>
              </h2>
            </div>
            <p className="max-w-xl text-base text-slate-600">
              Industry-designed curricula built with hiring managers from the top 500 companies.
              Not certificates — careers.
            </p>
          </div>

          {/* Course grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {COURSES.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                onEnroll={handleEnroll}
                onDownloadCurriculum={handleDownloadCurriculum}
              />
            ))}
          </div>

          {/* Bottom CTA */}
          <div className="text-center mt-12">
            <p className="text-sm text-slate-500 mb-4">
              Not sure which program fits your goals?
            </p>
            <button
              onClick={() => openCounselling()}
              className="btn-de-primary"
            >
              Get a personalised recommendation <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </section>

      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="section-head mb-12">
            <div>
              <div className="kicker">Real-time projects · Hands-on</div>
              <h2
                className="text-4xl md:text-5xl font-bold text-slate-950 mb-4"
                style={{ fontFamily: "var(--font-rajdhani)" }}
              >
                You don't watch videos here. You ship software.
              </h2>
            </div>
            <p className="max-w-xl text-base text-slate-600">
              Every class ships three full production projects — an LMS, HRMS, and CRM — each wired up with the AI agents you learned to build.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="project-card">
              <p className="text-sm uppercase tracking-[0.24em] font-semibold text-[#5d3cff] mb-3">
                Flagship · 6 weeks
              </p>
              <h3 className="text-2xl font-semibold text-slate-950 mb-4">
                LMS Project
              </h3>
              <p className="text-sm text-slate-600 mb-6">
                A full learning-management platform: course authoring, content versioning, learner tracking, assessments, and an AI tutor agent that adapts to each student's pace.
              </p>
              <div className="space-y-3 text-sm text-slate-600">
                <p><span className="project-step">01</span><strong> Course Builder</strong> — drag-and-drop curriculum, video chunks, downloadable handouts, version history.</p>
                <p><span className="project-step">02</span><strong> Adaptive Quiz Engine</strong> — question banks, randomized order, AI-generated rephrasings.</p>
                <p><span className="project-step">03</span><strong> Cohort Manager</strong> — batch dashboards, attendance, certification flow, role-based access.</p>
              </div>
            </div>

            <div className="project-card">
              <p className="text-sm uppercase tracking-[0.24em] font-semibold text-[#5d3cff] mb-3">
                Enterprise · 4 weeks
              </p>
              <h3 className="text-2xl font-semibold text-slate-950 mb-4">
                HRMS Project
              </h3>
              <p className="text-sm text-slate-600 mb-6">
                Employee data, payroll, recruitment, and performance — with an onboarding agent that auto-provisions access and schedules first-week intros.
              </p>
              <div className="space-y-3 text-sm text-slate-600">
                <p><span className="project-step">01</span><strong> Onboarding agent</strong> — provisions IDs, books intros, and runs day-1 checklists end-to-end.</p>
                <p><span className="project-step">02</span><strong> Payroll & benefits</strong> — bulk runs, exception flagging, tax compliance hooks.</p>
                <p><span className="project-step">03</span><strong> Performance reviews</strong> — 360° feedback, OKR scoring, manager-coach prompts.</p>
              </div>
            </div>

            <div className="project-card">
              <p className="text-sm uppercase tracking-[0.24em] font-semibold text-[#5d3cff] mb-3">
                Customer · 4 weeks
              </p>
              <h3 className="text-2xl font-semibold text-slate-950 mb-4">
                CRM Project
              </h3>
              <p className="text-sm text-slate-600 mb-6">
                Sales, support, productivity — plus an escalation agent that reads tickets, drafts replies, and fires refund transactions.
              </p>
              <div className="space-y-3 text-sm text-slate-600">
                <p><span className="project-step">01</span><strong> Sales pipeline</strong> — leads, deals, forecasts, with AI scoring for win-probability.</p>
                <p><span className="project-step">02</span><strong> Support desk</strong> — ticket triage, SLA tracking, AI-drafted replies for L1.</p>
                <p><span className="project-step">03</span><strong> Escalation agent</strong> — autonomous refund / credit issuance up to a configurable cap.</p>
              </div>
            </div>
          </div>

          <div className="mt-12 rounded-[2rem] border border-slate-200 bg-slate-50 p-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-2xl text-sm text-slate-600">
              Download the real world project full scope, sample partner orgs, weekly milestones, and grading rubric — PDF, 14 pages.
            </div>
            <a href="#" className="btn-de-primary inline-flex items-center justify-center">
              Download project
            </a>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4 text-sm text-slate-400">
            <span>2026 projects: 180+ deployed</span>
            <span className="inline-flex items-center gap-2">•</span>
            <span>78% → placement offers</span>
          </div>
        </div>
      </section>

      <section id="certifications" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="section-head mb-12">
            <div>
              <div className="kicker">Program certifications</div>
              <h2 className="text-4xl md:text-5xl font-bold text-slate-950 mb-4" style={{ fontFamily: "var(--font-rajdhani)" }}>
                An Agent‑Ready credential, not a participation trophy.
              </h2>
            </div>
            <p className="max-w-xl text-base text-slate-600">
              Every program concludes with a production-ready certificate that reflects your AI agent deployment, technical design, and real business outcomes.
            </p>
          </div>

          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] items-center">
            <div>
              <p className="text-base text-slate-600 leading-relaxed mb-8">
                Present your training as a real production milestone. Certificates are issued for completed agent projects, portfolio delivery, and workplace-ready assessments.
              </p>
              <ul className="space-y-4 text-sm text-slate-600">
                <li>• Agent‑ready engineer certification for enterprise AI hiring.</li>
                <li>• Project evaluation by working industry mentors.</li>
                <li>• Real deployment artefacts mapped to hiring partner standards.</li>
              </ul>
            </div>
            <div className="cert-card">
              <div className="cert-badge">Institute Certificate</div>
              <div className="mt-8 p-8 rounded-[2rem] bg-white shadow-sm border border-slate-200">
                <p className="text-xs uppercase tracking-[0.32em] text-slate-500">Agent‑Ready Engineer</p>
                <h3 className="mt-4 text-2xl font-semibold text-slate-950">Presented to</h3>
                <p className="mt-4 text-3xl font-bold text-slate-950">Spandana Bala</p>
                <p className="mt-3 text-sm text-slate-500">For the successful design, build, and production deployment of an AI agent on the Salesforce Agentforce platform.</p>
                <div className="mt-8 flex items-center justify-between text-xs text-slate-500">
                  <span>Issued by Skill Capital</span>
                  <span>June 2026</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="placement" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="section-head mb-12">
            <div>
              <div className="kicker">Job placement support</div>
              <h2 className="text-4xl md:text-5xl font-bold text-slate-950 mb-4" style={{ fontFamily: "var(--font-rajdhani)" }}>
                Your first offer isn't a lottery ticket. It's a built process.
              </h2>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {[
              {
                title: "A portfolio, not a graveyard.",
                description:
                  "Guidance on building a GitHub that showcases your agent deployments, project code, and technical voice — reviewed 1:1, not via template.",
              },
              {
                title: "Rewrite, don't proofread.",
                description:
                  "A one-page resume rebuilt around the project you shipped, the agent you deployed, and the business outcome. Reviewed by engineers who've read 10,000+ resumes.",
              },
              {
                title: "Where most opportunities actually live.",
                description:
                  "Profile tuning plus direct warm introductions to our 1,000+ hiring partners. You leave with recruiter contacts, not a generic 'good luck.'",
              },
            ].map((item) => (
              <div key={item.title} className="placement-card">
                <h3 className="text-xl font-semibold text-slate-950 mb-3" style={{ fontFamily: "var(--font-rajdhani)" }}>
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="stack" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="section-head mb-12">
            <div>
              <div className="kicker">Tools & technologies</div>
              <h2 className="text-4xl md:text-5xl font-bold text-slate-950 mb-4" style={{ fontFamily: "var(--font-rajdhani)" }}>
                The stack our graduates actually ship with.
              </h2>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { title: "AWS", subtitle: "Cloud infrastructure & AI services" },
              { title: "GitHub", subtitle: "Version control & Copilot" },
              { title: "Slack", subtitle: "Workflow & agent channels" },
              { title: "Notion", subtitle: "Docs & Notion AI" },
              { title: "Salesforce", subtitle: "Agentforce platform" },
              { title: "ServiceNow", subtitle: "AI Agent workflows" },
              { title: "Power BI", subtitle: "Analytics and dashboards" },
              { title: "Python", subtitle: "Agentic automation and scripting" },
            ].map((tool) => (
              <div key={tool.title} className="stack-card">
                <div className="stack-pill">{tool.title}</div>
                <p className="mt-4 text-sm text-slate-600 leading-relaxed">{tool.subtitle}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════
          WHY SKILL-CAPITAL
      ════════════════════════════════════════════════════════════ */}
      <section
        id="outcomes"
        className="relative py-24 px-6 bg-slate-50"
      >
        <div className="max-w-7xl mx-auto">
          <div className="section-head mb-16">
            <div>
              <div className="kicker">Why Choose Us</div>
              <h2
                className="text-4xl md:text-5xl font-bold text-slate-950 mb-4"
                style={{ fontFamily: "var(--font-rajdhani)" }}
              >
                Training built for outcomes, <span className="grad-text">not just certificates.</span>
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f, i) => (
              <div
                key={i}
                className="group p-6 rounded-2xl border border-slate-200 bg-white shadow-sm transition-all"
              >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4 transition-all group-hover:scale-110 bg-[#ecfccb] border border-[#fef9c3]">
                  <span className="text-[#a3e635]">{f.icon}</span>
                </div>
                <h3
                  className="text-base font-bold text-slate-950 mb-2"
                  style={{ fontFamily: "var(--font-rajdhani)" }}
                >
                  {f.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════
          ALUMNI
      ════════════════════════════════════════════════════════════════════ */}
      <section id="alumni" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 mb-4">
              <div className="h-px w-8 bg-[#5d3cff]" />
              <span
                className="text-[11px] font-semibold text-[#5d3cff] tracking-widest uppercase"
                style={{ fontFamily: "var(--font-mono)" }}
              >
                Our alumni
              </span>
              <div className="h-px w-8 bg-[#5d3cff]" />
            </div>
            <h2
              className="text-4xl md:text-5xl font-bold text-slate-950"
              style={{ fontFamily: "var(--font-rajdhani)" }}
            >
              100,000 careers transformed — here are nine.
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {ALUMNI.map((alum, index) => (
              <div key={index} className="alumni-card">
                <div className="alumni-avatar">{alum.initials}</div>
                <p className="text-lg font-semibold text-slate-950" style={{ fontFamily: "var(--font-rajdhani)" }}>
                  {alum.name}
                </p>
                <p className="text-sm text-slate-600 mt-2">{alum.role}</p>
                <p className="text-sm text-slate-500 mt-2">{alum.location}</p>
                <div className="mt-6 rounded-2xl bg-slate-100 px-4 py-4 text-sm text-slate-700">
                  Now at <span className="font-semibold text-slate-950">{alum.company}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="locations" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="section-head mb-12">
            <div>
              <div className="kicker">Our locations</div>
              <h2 className="text-4xl md:text-5xl font-bold text-slate-950 mb-4" style={{ fontFamily: "var(--font-rajdhani)" }}>
                Come chat with us — over coffee, or over Zoom.
              </h2>
            </div>
            <p className="max-w-xl text-base text-slate-600">
              One flagship campus in Hyderabad, plus online classes running on Indian and US timezones.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="location-card">
              <h3 className="text-xl font-semibold text-slate-950 mb-3">Flagship campus</h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                2nd Floor, Hitech City Road · Above Domino's · Opp. Cyber Towers, Jai Hind Enclave · Hyderabad, Telangana
              </p>
              <p className="text-sm text-slate-500">Walk-ins welcome on Mon–Sat between 9am and 9pm.</p>
            </div>
            <div className="location-card">
              <h3 className="text-xl font-semibold text-slate-950 mb-3">Live Online</h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                Built for engineers and working professionals across India (IST) and the United States (PST). Mentor-led live sessions, the same project experience, and the same partner placement pipeline.
              </p>
              <p className="text-sm text-slate-500">Online batches with flexible weekend and evening timings.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="faq" className="py-24 bg-slate-50 text-slate-950">
        <div className="max-w-7xl mx-auto px-6">
          <div className="section-head mb-12">
            <div>
              <div className="kicker">Frequently asked</div>
              <h2 className="text-4xl md:text-5xl font-bold text-slate-950 mb-4" style={{ fontFamily: "var(--font-rajdhani)" }}>
                Answers to the questions most learners ask first.
              </h2>
            </div>
            <p className="max-w-xl text-base text-slate-600">
              From course fit to placement support, these are the questions learners ask before they decide.
            </p>
          </div>

          <div className="faq-grid">
            {FAQ_ITEMS.map((question) => (
              <div key={question} className="faq-card">
                <p className="font-semibold text-slate-950">{question}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="final-cta" className="py-24 bg-white text-slate-950">
        <div className="max-w-7xl mx-auto px-6">
          <div className="cta-banner">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-[#5d3cff] mb-4" style={{ fontFamily: "var(--font-mono)" }}>
                One million AI-native professionals by 2027.
              </p>
              <h2 className="text-4xl md:text-5xl font-bold text-slate-950" style={{ fontFamily: "var(--font-rajdhani)" }}>
                Let us put you in that number.
              </h2>
              <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-600">
                Book a 20-minute advisor call. We will map your current role to the right program, talk honestly about timelines, and walk you through a real class project.
              </p>
            </div>
            <div className="mt-8 grid gap-4 sm:flex sm:items-center">
              <button onClick={() => openCounselling()} className="btn-de-primary">
                Book an advisor call
              </button>
              <a href="#" className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-slate-50 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-100">
                Download brochure
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════
          LEAD FORM / COUNSELLING SECTION
      ════════════════════════════════════════════════════════════════════ */}
      {/* ════════════════════════════════════════════════════════════════════
          LEAD FORM / COUNSELLING SECTION
      ════════════════════════════════════════════════════════════════════ */}
      <section
        id="about"
        className="relative py-24 px-6 bg-slate-50"
        style={{ borderTop: "1px solid rgba(15,23,42,0.08)" }}
      >
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
            {/* Left: Copy */}
            <div>
              <div className="inline-flex items-center gap-2 mb-6">
                <div className="h-px w-8 bg-[#5d3cff]" />
                <span
                  className="text-[11px] font-semibold text-[#5d3cff] tracking-widest uppercase"
                  style={{ fontFamily: "var(--font-mono)" }}
                >
                  Free Counselling
                </span>
              </div>

              <h2
                className="text-4xl md:text-5xl font-bold text-slate-950 mb-6 leading-tight"
                style={{ fontFamily: "var(--font-rajdhani)" }}
              >
                Not sure where
                <br />
                to start? Let us help.
              </h2>

              <p className="text-base text-slate-600 mb-8 leading-relaxed">
                Book a free, no-pressure 30-minute call with one of our senior mentors.
                They&apos;ll understand your background, goals, and suggest the exact learning
                path that gets you hired fastest.
              </p>

              {/* What you get */}
              <div className="feature-list">
                {[
                  "Personalised course recommendation",
                  "Salary benchmarks in your target role",
                  "Live Q&A with a working industry professional",
                  "Fee waiver options & EMI planning",
                ].map((item, i) => (
                  <div key={i} className="feature-list-item">
                    <CheckCircle size={16} className="feature-icon" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              {/* Trust row */}
              <div className="flex items-center gap-4 mt-10 pt-8 border-t border-slate-200">
                <div className="flex -space-x-2">
                  {["AK", "RJ", "SM", "PV"].map((init, i) => (
                    <div
                      key={i}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold border-2 border-slate-200"
                      style={{
                        background: i % 2 === 0 ? "#5d3cff" : "#e2e8f0",
                        color: i % 2 === 0 ? "#fff" : "#0f172a",
                      }}
                    >
                      {init}
                    </div>
                  ))}
                </div>
                <p className="text-xs text-slate-500">
                  <span className="text-slate-700 font-semibold">240+</span> students booked this week
                </p>
              </div>
            </div>

            {/* Right: Form */}
            <div className="form-card">
              <LeadForm
                variant="page"
                title="Book Free Counselling"
                subtitle="Get a personalised roadmap in 30 minutes — no cost, no commitment."
              />
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════
          FOOTER
      ════════════════════════════════════════════════════════════════════ */}
      <footer className="footer-de relative py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-14">
            {/* Brand */}
            <div className="md:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ background: "#5d3cff" }}
                >
                  <Layers size={16} className="text-white" />
                </div>
                <span
                  className="text-lg font-bold text-slate-950"
                  style={{ fontFamily: "var(--font-rajdhani)" }}
                >
                  Skill-<span style={{ color: "#5d3cff" }}>Capital</span>
                </span>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed mb-4">
                India&apos;s most career-focused tech training institute. Building the
                engineers of tomorrow, today.
              </p>
              <div className="flex items-center gap-3">
                {["𝕏", "in", "yt", "ig"].map((s) => (
                  <a
                    key={s}
                    href="#"
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-xs text-slate-500 hover:text-slate-950 transition-colors"
                    style={{ background: "#eef2ff", border: "1px solid #e2e8f0" }}
                  >
                    {s}
                  </a>
                ))}
              </div>
            </div>

            {/* Programs */}
            <div className="foot-col">
              <h4 className="footer-heading">Programs</h4>
              <ul className="footer-list">
                {["AI Engineering", "Full-Stack Dev", "Data Analytics", "DevOps & Cloud", "Cybersecurity"].map((p) => (
                  <li key={p}>
                    <a href="#programs">{p}</a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Company */}
            <div className="foot-col">
              <h4 className="footer-heading">Company</h4>
              <ul className="footer-list">
                {["About Us", "Careers", "Blog", "Press", "Partner With Us"].map((p) => (
                  <li key={p}>
                    <a href="#">{p}</a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div className="foot-col">
              <h4 className="footer-heading">Contact</h4>
              <ul className="footer-list">
                <li>+91 88000 01234</li>
                <li>support@skill-capital.in</li>
                <li>
                  3rd Floor, Nexus Hub,
                  <br />
                  Koramangala, Bengaluru 560034
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="footer-bottom">
            <p className="text-xs text-slate-500">
              © {new Date().getFullYear()} Skill-Capital Pvt. Ltd. All rights reserved.
            </p>
            <div className="flex items-center gap-6 flex-wrap">
              {["Privacy Policy", "Terms of Service", "Refund Policy"].map((l) => (
                <a key={l} href="#" className="text-slate-600">{l}</a>
              ))}
            </div>
          </div>
        </div>
      </footer>

      {/* ── Counselling Modal ── */}
      <CounsellingModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        preselectedCourse={selectedCourse}
      />
    </>
  );
}
