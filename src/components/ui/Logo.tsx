import clsx from "clsx";

export function Logo({ className, withWordmark = true }: { className?: string; withWordmark?: boolean }) {
  return (
    <div className={clsx("flex items-center gap-2.5", className)}>
      <span className="relative inline-flex h-9 w-9 items-center justify-center">
        <span className="absolute inset-0 rounded-2xl brand-gradient opacity-90 blur-[6px]" />
        <span className="relative inline-flex h-9 w-9 items-center justify-center rounded-2xl brand-gradient shadow-glow">
          <span className="h-3 w-3 rounded-full bg-bg" />
        </span>
      </span>
      {withWordmark ? (
        <span className="text-[15px] font-semibold tracking-[0.18em] text-white/90">
          VMOTO<span className="text-white/40">·VOICE</span>
        </span>
      ) : null}
    </div>
  );
}
