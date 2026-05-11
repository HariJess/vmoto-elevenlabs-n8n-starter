"use client";

import clsx from "clsx";
import { forwardRef, type InputHTMLAttributes } from "react";

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, Props>(function Input(
  { label, hint, error, id, className, ...rest },
  ref
) {
  const inputId = id ?? rest.name;
  return (
    <label htmlFor={inputId} className="block text-sm">
      {label ? (
        <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-white/50">
          {label}
        </span>
      ) : null}
      <input
        ref={ref}
        id={inputId}
        aria-invalid={Boolean(error) || undefined}
        className={clsx(
          "h-12 w-full rounded-2xl border bg-white/[0.03] px-4 text-[15px] text-white outline-none transition placeholder:text-white/30",
          "border-white/10 focus:border-brand-300/60 focus:bg-white/[0.05]",
          error && "border-rose-500/60 focus:border-rose-400",
          className
        )}
        {...rest}
      />
      {error ? (
        <span className="mt-1.5 block text-xs text-rose-300">{error}</span>
      ) : hint ? (
        <span className="mt-1.5 block text-xs text-white/40">{hint}</span>
      ) : null}
    </label>
  );
});
