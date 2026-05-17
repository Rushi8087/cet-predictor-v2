import type { ProbabilityLevel } from "@/types";

interface ProbabilityBadgeProps {
  level: ProbabilityLevel;
  size?: "sm" | "md";
}

const config = {
  Safe: { label: "Safe ✅", className: "badge-safe" },
  Moderate: { label: "Moderate ⚠️", className: "badge-moderate" },
  Ambitious: { label: "Ambitious 🎯", className: "badge-ambitious" },
};

export default function ProbabilityBadge({
  level,
  size = "md",
}: ProbabilityBadgeProps) {
  const { label, className } = config[level];
  return (
    <span
      className={`${className} ${size === "sm" ? "text-xs px-2 py-0.5" : ""}`}
    >
      {label}
    </span>
  );
}
