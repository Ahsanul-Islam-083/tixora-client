export default function EventDetailsLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto w-full max-w-7xl space-y-8 px-6 py-10 sm:py-14"
    >
      <span className="sr-only">Loading event details...</span>

      <div className="h-9 w-36 animate-pulse rounded-xl bg-slate-800/80" />
      <div className="h-64 w-full animate-pulse rounded-3xl border border-white/10 bg-slate-900/60 sm:h-80 lg:h-[400px]" />

      <div className="animate-pulse space-y-4">
        <div className="h-3 w-24 rounded-full bg-pink-500/20" />
        <div className="h-10 w-full max-w-2xl rounded-xl bg-slate-800" />
        <div className="flex flex-wrap gap-4">
          <div className="h-4 w-44 rounded-lg bg-slate-800/80" />
          <div className="h-4 w-36 rounded-lg bg-slate-800/80" />
          <div className="h-4 w-24 rounded-lg bg-slate-800/80" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-10">
        <div className="space-y-8">
          <div className="h-56 animate-pulse rounded-3xl border border-white/10 bg-slate-900/40" />
          <div className="h-44 animate-pulse rounded-3xl border border-white/10 bg-slate-900/40" />
        </div>
        <div className="h-96 animate-pulse rounded-3xl border border-white/10 bg-slate-900/50" />
      </div>
    </div>
  );
}
