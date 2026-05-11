"use client";

import clsx from "clsx";
import type { CSSProperties } from "react";

interface SonarRingProps {
  active: boolean;
  intense?: boolean;
  className?: string;
}

const palette = [
  "border-brand-300/75",
  "border-accent/65",
  "border-brand-200/70",
  "border-accent/55",
];

/**
 * Continuous radar-style ripples that emanate from the central call button.
 * Four staggered rings constantly expand outward, like a sonar pulse.
 *
 * Speed shifts with the call state:
 *   idle        → slow but always animating (so you see something is alive)
 *   active call → medium
 *   intense     → fast (used while the assistant is speaking)
 *
 * Negative animation-delays are used so every ring is already at a different
 * phase on the very first paint — there is no warm-up gap.
 */
export function SonarRing({ active, intense = false, className }: SonarRingProps) {
  const { duration, stagger } = intense
    ? { duration: 2.2, stagger: 0.55 }
    : active
      ? { duration: 3.0, stagger: 0.75 }
      : { duration: 4.4, stagger: 1.1 };

  return (
    <span
      aria-hidden="true"
      className={clsx("pointer-events-none absolute inset-0", className)}
    >
      {palette.map((color, i) => {
        const style: CSSProperties & { "--sonar-duration"?: string } = {
          "--sonar-duration": `${duration}s`,
          animationDelay: `-${i * stagger}s`,
        };
        return (
          <span
            key={i}
            className={clsx(
              "absolute inset-0 rounded-full border-2 will-change-transform animate-sonar",
              color
            )}
            style={style}
          />
        );
      })}
    </span>
  );
}
