export default function RouteLoading({ label = "Loading..." }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[60vh] w-full flex-col items-center justify-center gap-4 px-6 py-16 text-center"
    >
      <span className="h-10 w-10 animate-spin rounded-full border-2 border-pink-500/20 border-t-pink-500" />
      <p className="text-sm font-medium text-slate-400">{label}</p>
    </div>
  );
}
