export default function EventsCatalogLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto w-full max-w-7xl space-y-10 px-6 py-14 sm:py-16"
    >
      <span className="sr-only">Loading events...</span>

      <div className="max-w-3xl animate-pulse space-y-4">
        <div className="h-3 w-40 rounded-full bg-pink-500/20" />
        <div className="h-11 w-full max-w-md rounded-xl bg-slate-800" />
        <div className="h-4 w-full max-w-2xl rounded-lg bg-slate-800/70" />
        <div className="h-4 w-4/5 max-w-xl rounded-lg bg-slate-800/70" />
      </div>

      <div className="h-64 animate-pulse rounded-3xl border border-white/10 bg-slate-900/40" />

      <div
        aria-hidden="true"
        className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8"
      >
        {Array.from({ length: 6 }, (_, index) => (
          <div
            key={index}
            className="animate-pulse overflow-hidden rounded-2xl border border-white/10 bg-slate-900/50"
          >
            <div className="h-48 bg-slate-800" />
            <div className="space-y-4 p-6">
              <div className="h-6 w-4/5 rounded-lg bg-slate-800" />
              <div className="h-4 w-3/5 rounded-lg bg-slate-800/80" />
              <div className="h-4 w-2/5 rounded-lg bg-slate-800/80" />
              <div className="flex items-center justify-between border-t border-white/5 pt-5">
                <div className="h-6 w-20 rounded-lg bg-slate-800" />
                <div className="h-9 w-28 rounded-xl bg-slate-800" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
