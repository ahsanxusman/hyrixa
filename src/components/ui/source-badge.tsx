"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const SOURCE_CONFIG = {
  INTERNAL: {
    label: "Platform",
    icon: "🏢",
    className: "bg-gray-100 text-gray-800 border-gray-300",
  },
  LINKEDIN: {
    label: "LinkedIn",
    icon: "💼",
    className: "bg-blue-100 text-blue-800 border-blue-300",
  },
  INDEED: {
    label: "Indeed",
    icon: "🔍",
    className: "bg-indigo-100 text-indigo-800 border-indigo-300",
  },
  GLASSDOOR: {
    label: "Glassdoor",
    icon: "🚪",
    className: "bg-green-100 text-green-800 border-green-300",
  },
  ZIPRECRUITER: {
    label: "ZipRecruiter",
    icon: "⚡",
    className: "bg-purple-100 text-purple-800 border-purple-300",
  },
  OTHER: {
    label: "External",
    icon: "🌐",
    className: "bg-gray-100 text-gray-800 border-gray-300",
  },
};

interface SourceBadgeProps {
  source: keyof typeof SOURCE_CONFIG;
  showIcon?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function SourceBadge({
  source,
  showIcon = true,
  size = "md",
  className,
}: SourceBadgeProps) {
  const config = SOURCE_CONFIG[source] || SOURCE_CONFIG.OTHER;

  const sizeClasses = {
    sm: "text-xs px-2 py-0.5",
    md: "text-sm px-2.5 py-1",
    lg: "text-base px-3 py-1.5",
  };

  return (
    <Badge
      variant="outline"
      className={cn(
        config.className,
        sizeClasses[size],
        "font-medium",
        className
      )}
    >
      {showIcon && <span className="mr-1">{config.icon}</span>}
      {config.label}
    </Badge>
  );
}
