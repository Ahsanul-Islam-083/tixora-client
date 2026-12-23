const numberFormatter = new Intl.NumberFormat("en-US");

const getStatItems = (stats) => [
  {
    key: "totalEvents",
    label: "Approved events",
    value: stats?.totalEvents,
  },
  {
    key: "totalAttendees",
    label: "Registered attendees",
    value: stats?.totalAttendees,
  },
  {
    key: "totalOrganizations",
    label: "Active organizations",
    value: stats?.totalOrganizations ?? stats?.totalOrgs,
  },
  {
    key: "ticketsSold",
    label: "Tickets sold",
    value: stats?.ticketsSold,
  },
];

export default function Statistics({ stats = null, unavailable = false }) {
  const statItems = getStatItems(stats);

  return (
    <section
      aria-labelledby="platform-stats-heading"
      className="w-full border-b border-white/5 bg-gradient-to-r from-pink-900/10 via-indigo-900/10 to-transparent py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-pink-400">
              Live on Tixora
            </p>
            <h2
              id="platform-stats-heading"
              className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl"
            >
              Platform at a glance
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            {unavailable
              ? "Live counts are temporarily unavailable."
              : "Updated live from the Tixora platform."}
          </p>
        </div>

        <dl className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
          {statItems.map(({ key, label, value }) => {
            const hasValue = Number.isFinite(value);

            return (
              <div
                key={key}
                className="flex flex-col-reverse gap-2 rounded-2xl border border-white/10 bg-slate-950/50 px-5 py-6 text-center backdrop-blur-sm sm:px-6 sm:py-7"
              >
                <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {label}
                </dt>
                <dd className="bg-gradient-to-r from-pink-400 to-indigo-400 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent sm:text-4xl">
                  {hasValue ? numberFormatter.format(value) : "—"}
                </dd>
              </div>
            );
          })}
        </dl>
      </div>
    </section>
  );
}
