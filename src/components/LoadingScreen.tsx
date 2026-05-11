export function LoadingScreen({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-bg text-white">
      <div className="relative h-12 w-12">
        <span className="absolute inset-0 rounded-full border-2 border-white/10" />
        <span className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-brand-300" />
      </div>
      <p className="text-sm text-white/60">{label}</p>
    </div>
  );
}
