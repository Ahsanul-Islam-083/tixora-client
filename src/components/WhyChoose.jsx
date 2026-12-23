import { FaAward, FaChartLine, FaShieldAlt } from "react-icons/fa";

const REASONS = [
  {
    title: "Admin-vetted events",
    description:
      "Every event is reviewed by a Tixora administrator before it reaches the catalog, so attendees can book with confidence and organizers earn trust.",
    icon: FaAward,
    iconClass: "bg-pink-500/10 text-pink-400",
  },
  {
    title: "Secure Stripe checkout",
    description:
      "Ticket payments and organizer upgrades run through Stripe Checkout, with payments verified server-side before bookings or benefits are confirmed.",
    icon: FaShieldAlt,
    iconClass: "bg-indigo-500/10 text-indigo-400",
  },
  {
    title: "Organizer analytics",
    description:
      "Organizers get a dedicated dashboard with attendee lists, ticket sales, revenue totals, and event moderation status in one place.",
    icon: FaChartLine,
    iconClass: "bg-purple-500/10 text-purple-400",
  },
];

export default function WhyChoose() {
  return (
    <section
      id="why-tixora"
      aria-labelledby="why-tixora-heading"
      className="w-full border-y border-white/5 bg-slate-950/40 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto mb-12 max-w-2xl text-center sm:mb-16">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-indigo-400">
            Built for trust
          </p>
          <h2
            id="why-tixora-heading"
            className="mt-2 text-3xl font-extrabold tracking-tight text-white md:text-4xl"
          >
            Why Choose Tixora
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            A focused event platform for attendees who value great experiences
            and organizers who want clear, reliable tools.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-8">
          {REASONS.map(({ title, description, icon: Icon, iconClass }) => (
            <article
              key={title}
              className="group rounded-2xl border border-white/10 bg-slate-900/50 p-8 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-pink-500/30"
            >
              <div
                className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${iconClass} transition-transform duration-300 group-hover:scale-110`}
              >
                <Icon size={22} aria-hidden="true" />
              </div>
              <h3 className="mt-6 text-xl font-bold text-white">{title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-400">
                {description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
