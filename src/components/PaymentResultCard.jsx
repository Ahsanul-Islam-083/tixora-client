import Link from "next/link";
import {
  FaArrowRight,
  FaCheckCircle,
  FaCrown,
  FaExclamationTriangle,
  FaInfoCircle,
  FaTimesCircle,
} from "react-icons/fa";

const toneStyles = {
  success: {
    Icon: FaCheckCircle,
    iconClass:
      "border-green-500/25 bg-green-500/10 text-green-400 shadow-green-500/10",
    eyebrowClass: "text-green-400",
    glowClass: "bg-green-500/15",
  },
  warning: {
    Icon: FaExclamationTriangle,
    iconClass:
      "border-amber-500/25 bg-amber-500/10 text-amber-300 shadow-amber-500/10",
    eyebrowClass: "text-amber-300",
    glowClass: "bg-amber-500/15",
  },
  error: {
    Icon: FaExclamationTriangle,
    iconClass:
      "border-red-500/25 bg-red-500/10 text-red-300 shadow-red-500/10",
    eyebrowClass: "text-red-300",
    glowClass: "bg-red-500/15",
  },
  premium: {
    Icon: FaCrown,
    iconClass:
      "border-yellow-500/25 bg-yellow-500/10 text-yellow-300 shadow-yellow-500/10",
    eyebrowClass: "text-yellow-300",
    glowClass: "bg-yellow-500/15",
  },
  neutral: {
    Icon: FaTimesCircle,
    iconClass:
      "border-indigo-400/25 bg-indigo-500/10 text-indigo-300 shadow-indigo-500/10",
    eyebrowClass: "text-indigo-300",
    glowClass: "bg-indigo-500/15",
  },
};

const actionStyles = {
  primary:
    "bg-gradient-to-r from-pink-500 to-indigo-600 text-white shadow-lg shadow-pink-500/15 hover:shadow-pink-500/30",
  secondary:
    "border border-white/10 bg-white/[0.03] text-slate-200 hover:border-white/20 hover:bg-white/[0.07]",
};

export default function PaymentResultCard({
  tone = "neutral",
  icon: CustomIcon,
  eyebrow,
  title,
  description,
  details = [],
  actions = [],
  children,
}) {
  const styles = toneStyles[tone] || toneStyles.neutral;
  const Icon = CustomIcon || styles.Icon;
  const headingId = "payment-result-heading";

  return (
    <div className="relative isolate flex min-h-[65vh] w-full items-center justify-center overflow-hidden px-1 py-8 sm:px-6 sm:py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_rgba(99,102,241,0.12),_transparent_58%)]"
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute left-1/2 top-8 -z-10 h-56 w-56 -translate-x-1/2 rounded-full blur-3xl ${styles.glowClass}`}
      />

      <section
        aria-labelledby={headingId}
        className="w-full max-w-2xl rounded-3xl border border-white/10 bg-slate-950/75 p-6 shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-8"
      >
        <div className="flex flex-col items-center text-center">
          <div
            className={`flex h-20 w-20 items-center justify-center rounded-full border shadow-lg ${styles.iconClass}`}
          >
            <Icon size={38} aria-hidden="true" />
          </div>
          {eyebrow && (
            <p
              className={`mt-5 text-[11px] font-bold uppercase tracking-[0.24em] ${styles.eyebrowClass}`}
            >
              {eyebrow}
            </p>
          )}
          <h1
            id={headingId}
            className="mt-2 break-words text-3xl font-extrabold tracking-tight text-white sm:text-4xl"
          >
            {title}
          </h1>
          {description && (
            <p className="mt-3 max-w-lg break-words text-sm leading-relaxed text-slate-400">
              {description}
            </p>
          )}
        </div>

        {details.length > 0 && (
          <dl className="mt-7 divide-y divide-white/5 rounded-2xl border border-white/5 bg-slate-900/45 px-5">
            {details.map((item, index) => (
              <div
                key={`${item.label}-${index}`}
                className="flex flex-col gap-1 py-3.5 text-sm sm:flex-row sm:items-start sm:justify-between sm:gap-6"
              >
                <dt className="shrink-0 text-slate-400">{item.label}</dt>
                <dd
                  className={`min-w-0 font-semibold sm:text-right ${
                    item.breakAll ? "break-all" : "break-words"
                  } ${item.valueClass || "text-white"}`}
                >
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        )}

        {children}

        {actions.length > 0 && (
          <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:flex-wrap sm:justify-center">
            {actions.map((action) => (
              <Link
                key={`${action.label}-${action.href}`}
                href={action.href}
                className={`inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold transition-shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400 ${
                  actionStyles[action.variant] || actionStyles.secondary
                }`}
              >
                {action.label}
                {action.variant === "primary" && (
                  <FaArrowRight size={11} aria-hidden="true" />
                )}
              </Link>
            ))}
          </div>
        )}

        <p className="mt-6 flex items-center justify-center gap-2 text-center text-xs text-slate-500">
          <FaInfoCircle size={11} aria-hidden="true" className="shrink-0" />
          <span>Payment status is verified securely with Tixora.</span>
        </p>
      </section>
    </div>
  );
}
