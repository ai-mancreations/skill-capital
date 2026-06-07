const PARTNER_LOGOS: Record<string, { accent: string; bg: string; text: string; initials: string }> = {
  Google: { accent: "#4285f4", bg: "#edf2ff", text: "#172554", initials: "G" },
  Microsoft: { accent: "#f25022", bg: "#fff3ed", text: "#7c2d12", initials: "M" },
  Amazon: { accent: "#ff9900", bg: "#fff7e6", text: "#783f04", initials: "A" },
  IBM: { accent: "#006699", bg: "#e8f1fb", text: "#0f172a", initials: "IBM" },
  Infosys: { accent: "#172f6a", bg: "#e2e8f0", text: "#0f172a", initials: "I" },
  TCS: { accent: "#1f2937", bg: "#f8fafc", text: "#0f172a", initials: "TCS" },
  Wipro: { accent: "#0075c9", bg: "#eff6ff", text: "#0f172a", initials: "W" },
  Accenture: { accent: "#a800ff", bg: "#f5f3ff", text: "#1f2937", initials: "A" },
  Deloitte: { accent: "#0f766e", bg: "#ecfdf5", text: "#064e3b", initials: "D" },
  HCL: { accent: "#0f172a", bg: "#f8fafc", text: "#0f172a", initials: "HCL" },
  Capgemini: { accent: "#0068b3", bg: "#eff6ff", text: "#0f172a", initials: "C" },
  Cognizant: { accent: "#2f855a", bg: "#ecfdf5", text: "#0f172a", initials: "C" },
};

function getPartnerLogo(name: string) {
  return (
    PARTNER_LOGOS[name] ?? {
      accent: "#64748b",
      bg: "#f8fafc",
      text: "#0f172a",
      initials: name
        .split(/\s+/)
        .map((segment) => segment[0]?.toUpperCase() ?? "")
        .slice(0, 3)
        .join(""),
    }
  );
}

export default function PartnerLogo({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const logo = getPartnerLogo(name);

  return (
    <div
      className={`flex min-w-[140px] items-center gap-3 rounded-full bg-white px-4 py-3 shadow-sm ${className ?? ""}`}
      style={{
        border: `1px solid ${logo.accent}20`,
      }}
    >
      <div
        className="flex h-10 w-10 items-center justify-center rounded-full"
        style={{ background: logo.accent }}
      >
        <span className="text-sm font-semibold text-white">{logo.initials}</span>
      </div>
      <span
        className="text-sm font-semibold text-slate-900"
        style={{ fontFamily: "var(--font-mono)" }}
      >
        {name}
      </span>
    </div>
  );
}
