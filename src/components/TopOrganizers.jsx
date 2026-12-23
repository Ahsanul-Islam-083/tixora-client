import Image from "next/image";
import Link from "next/link";
import {
  FaBuilding,
  FaCalendarCheck,
  FaExclamationTriangle,
  FaExternalLinkAlt,
} from "react-icons/fa";
import { getSafeExternalUrl } from "@/utils/eventDisplay";

const getLogoUrl = (value) => {
  if (typeof value !== "string") return null;

  const trimmed = value.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }

  return getSafeExternalUrl(trimmed);
};

const getOrganizationInitials = (name) => {
  const words = String(name || "Tixora")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) return "TX";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();

  return `${words[0][0]}${words[1][0]}`.toUpperCase();
};

const getEventCountLabel = (value) => {
  const count = Number(value);
  if (!Number.isFinite(count) || count < 0) return null;

  const normalized = Math.trunc(count);
  return `${normalized.toLocaleString("en-US")} approved ${
    normalized === 1 ? "event" : "events"
  }`;
};

export default function TopOrganizers({
  organizations = [],
  unavailable = false,
}) {
  return (
    <section
      id="top-organizers"
      aria-labelledby="top-organizers-heading"
      className="mx-auto w-full max-w-7xl px-6 py-20 sm:py-24"
    >
      <div className="mx-auto mb-12 max-w-2xl text-center sm:mb-16">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-indigo-400">
          The people behind the events
        </p>
        <h2
          id="top-organizers-heading"
          className="mt-2 text-3xl font-extrabold tracking-tight text-white md:text-4xl"
        >
          Top Organizers
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-400">
          Meet active organizations on Tixora, ranked by the number of
          approved events they have brought to the platform.
        </p>
      </div>

      {unavailable ? (
        <div
          role="status"
          className="flex flex-col items-center rounded-3xl border border-amber-500/20 bg-amber-500/[0.04] px-6 py-16 text-center"
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-500/20 bg-amber-500/10 text-amber-300">
            <FaExclamationTriangle size={22} aria-hidden="true" />
          </div>
          <h3 className="mt-5 text-xl font-bold text-white">
            Organizers are temporarily unavailable
          </h3>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-400">
            We couldn&apos;t load the organizer directory right now. Please
            check back in a moment.
          </p>
        </div>
      ) : organizations.length === 0 ? (
        <div className="flex flex-col items-center rounded-3xl border border-white/10 bg-slate-900/40 px-6 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-300">
            <FaBuilding size={22} aria-hidden="true" />
          </div>
          <h3 className="mt-5 text-xl font-bold text-white">
            No featured organizers yet
          </h3>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-400">
            Organizer profiles appear here once they are active on Tixora.
            Create your organization and start hosting.
          </p>
          <Link
            href="/register?role=organizer"
            className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-pink-500 to-indigo-600 px-5 text-sm font-bold text-white shadow-lg shadow-pink-500/15 transition-shadow hover:shadow-pink-500/30"
          >
            Become an organizer
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {organizations.map((organization, index) => {
            const orgId = organization?._id || index;
            const name =
              typeof organization?.organizationName === "string" &&
              organization.organizationName.trim()
                ? organization.organizationName.trim()
                : "Tixora Organizer";
            const description =
              typeof organization?.description === "string" &&
              organization.description.trim()
                ? organization.description.trim()
                : "This organizer has not added a description yet.";
            const logoUrl = getLogoUrl(organization?.logo);
            const websiteUrl = getSafeExternalUrl(organization?.website);
            const websiteLabel = websiteUrl
              ? new URL(websiteUrl).hostname.replace(/^www\./i, "")
              : null;
            const eventCountLabel = getEventCountLabel(
              organization?.eventCount
            );

            return (
              <article
                key={orgId}
                className="group flex h-full flex-col items-center rounded-2xl border border-white/10 bg-slate-900/50 p-6 text-center backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-indigo-500/30"
              >
                <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-indigo-500/50 bg-gradient-to-br from-indigo-500/20 to-pink-500/20 shadow-lg shadow-indigo-500/15">
                  {logoUrl ? (
                    <Image
                      src={logoUrl}
                      alt={`${name} logo`}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  ) : (
                    <span className="text-xl font-extrabold text-indigo-200">
                      {getOrganizationInitials(name)}
                    </span>
                  )}
                </div>

                <h3 className="mt-4 line-clamp-2 break-words text-base font-bold text-white">
                  {name}
                </h3>

                {eventCountLabel && (
                  <span className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-indigo-300">
                    <FaCalendarCheck size={10} aria-hidden="true" />
                    {eventCountLabel}
                  </span>
                )}

                <p className="mt-3 line-clamp-3 break-words text-xs leading-relaxed text-slate-400">
                  {description}
                </p>

                {websiteUrl && (
                  <a
                    href={websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-auto inline-flex max-w-full items-center gap-1.5 break-all pt-5 text-center text-xs font-semibold text-indigo-300 underline decoration-indigo-500/30 underline-offset-4 transition-colors hover:text-indigo-200"
                  >
                    {websiteLabel || "Visit website"}
                    <FaExternalLinkAlt size={9} aria-hidden="true" />
                  </a>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
