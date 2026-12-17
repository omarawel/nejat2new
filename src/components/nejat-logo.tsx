"use client";

import { useTheme } from "@/components/theme-provider";
import { cn } from "@/lib/utils";

type LogoTheme = "light" | "dark" | "teal" | "rose" | "blue" | "black";

interface NejatLogoProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

const VALID_THEMES = new Set<LogoTheme>([
  "light",
  "dark",
  "teal",
  "rose",
  "blue",
  "black",
]);

const SIZE_CLASSES: Record<NonNullable<NejatLogoProps["size"]>, string> = {
  sm: "h-[1.15rem] max-h-[18px] w-auto",
  md: "h-[1.25rem] max-h-[20px] w-auto",
  lg: "h-[1.25rem] max-h-[20px] w-auto",
};

export function NejatLogo({ size = "md", className }: NejatLogoProps) {
  const { theme } = useTheme();
  const resolvedTheme: LogoTheme = VALID_THEMES.has(theme as LogoTheme)
    ? (theme as LogoTheme)
    : "dark";

  return (
    <span className={cn("inline-flex items-center select-none", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/brand/nejat-logo-${resolvedTheme}.png?v=2`}
        alt="NejatPro"
        draggable={false}
        className={cn(
          "object-contain shrink-0 transition-opacity duration-200",
          SIZE_CLASSES[size]
        )}
      />
    </span>
  );
}
