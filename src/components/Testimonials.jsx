const TESTIMONIALS = [
  {
    quote:
      "Creating events with Tixora has transformed how our organization connects with our community. Setting up ticket pricing and tracking seat availability takes seconds, and Stripe handles checkout seamlessly.",
    name: "Sarah Jenkins",
    role: "Director, TechVibe Events",
    initials: "SJ",
    accentClass: "from-pink-500/30 to-indigo-500/30 text-pink-200",
  },
  {
    quote:
      "As an attendee, I appreciate the modern, clean interface. Finding events by category or location is effortless, and my dashboard keeps my tickets and payment history organized in one place.",
    name: "Marcus Brody",
    role: "Tixora Attendee",
    initials: "MB",
    accentClass: "from-indigo-500/30 to-purple-500/30 text-indigo-200",
  },
];

export default function Testimonials() {
  return (
    <section
      aria-labelledby="testimonials-heading"
      className="w-full border-t border-white/5 bg-slate-950/40 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto mb-12 max-w-2xl text-center sm:mb-16">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-pink-400">
            Community stories
          </p>
          <h2
            id="testimonials-heading"
            className="mt-2 text-3xl font-extrabold tracking-tight text-white md:text-4xl"
          >
            Loved by organizers and attendees
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            Don&apos;t just take our word for it. Here is what using Tixora
            feels like on both sides of the ticket.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
          {TESTIMONIALS.map(
            ({ quote, name, role, initials, accentClass }) => (
              <figure
                key={name}
                className="flex h-full flex-col rounded-2xl border border-white/10 bg-slate-900/50 p-8 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-pink-500/30"
              >
                <blockquote className="text-sm italic leading-relaxed text-slate-300">
                  &ldquo;{quote}&rdquo;
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-4">
                  <span
                    aria-hidden="true"
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/10 bg-gradient-to-br text-xs font-extrabold ${accentClass}`}
                  >
                    {initials}
                  </span>
                  <span>
                    <span className="block text-sm font-bold text-white">
                      {name}
                    </span>
                    <span className="mt-0.5 block text-xs font-semibold text-pink-400">
                      {role}
                    </span>
                  </span>
                </figcaption>
              </figure>
            )
          )}
        </div>
      </div>
    </section>
  );
}
