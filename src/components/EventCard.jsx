import Image from "next/image";
import Link from "next/link";
import {
  FaArrowRight,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaTicketAlt,
} from "react-icons/fa";
import {
  formatEventCapacity,
  formatEventDate,
  formatEventPrice,
} from "@/utils/eventDisplay";

const getBannerUrl = (value) => {
  if (typeof value !== "string") return null;

  const trimmed = value.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }

  try {
    const url = new URL(trimmed);
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
};

export default function EventCard({ event, buttonText = "View Details" }) {
  const title =
    typeof event?.title === "string" && event.title.trim()
      ? event.title.trim()
      : "Untitled event";
  const category =
    typeof event?.category === "string" && event.category.trim()
      ? event.category.trim()
      : "Event";
  const location =
    typeof event?.location === "string" && event.location.trim()
      ? event.location.trim()
      : "Location to be announced";

  const eventId = event?._id ? String(event._id) : null;
  const detailsHref = eventId
    ? `/events/${encodeURIComponent(eventId)}`
    : "/events";

  const bannerUrl = getBannerUrl(event?.banner);
  const priceText = formatEventPrice(event?.price);
  const dateText = formatEventDate(event?.date);
  const capacityText = formatEventCapacity(event?.capacity);
  const isSoldOut = capacityText === "Sold out";

  const parsedDate = event?.date ? new Date(event.date) : null;
  const dateTime =
    parsedDate && !Number.isNaN(parsedDate.getTime())
      ? parsedDate.toISOString()
      : undefined;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-900/50 shadow-lg shadow-black/10 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-pink-500/30 hover:shadow-pink-500/5">
      <Link
        href={detailsHref}
        tabIndex={-1}
        aria-hidden="true"
        className="relative block h-48 w-full overflow-hidden bg-slate-900"
      >
        {bannerUrl ? (
          <Image
            src={bannerUrl}
            alt=""
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-700 group-hover:scale-110"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_top_left,_rgba(236,72,153,0.25),_rgba(15,23,42,0.9)_60%)] text-pink-400/70">
            <FaTicketAlt size={44} />
          </div>
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/10 to-transparent"
        />
        <span className="absolute left-4 top-4 z-10 max-w-[62%] truncate rounded-full border border-pink-500/20 bg-slate-950/85 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-pink-300 backdrop-blur-md">
          {category}
        </span>
        {isSoldOut && (
          <span className="absolute right-4 top-4 z-10 rounded-full border border-red-400/20 bg-red-500/15 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-red-200 backdrop-blur-md">
            Sold out
          </span>
        )}
      </Link>

      <div className="flex flex-grow flex-col p-6">
        <h3 className="text-xl font-bold leading-snug tracking-tight text-white">
          <Link
            href={detailsHref}
            className="line-clamp-2 break-words transition-colors hover:text-pink-400 focus-visible:text-pink-400 focus-visible:outline-none"
          >
            {title}
          </Link>
        </h3>

        <div className="mt-4 space-y-2.5 text-sm text-slate-400">
          <div className="flex items-center gap-2.5">
            <FaCalendarAlt
              size={13}
              aria-hidden="true"
              className="shrink-0 text-pink-400/80"
            />
            <time dateTime={dateTime}>{dateText}</time>
          </div>
          <div className="flex items-center gap-2.5">
            <FaMapMarkerAlt
              size={13}
              aria-hidden="true"
              className="shrink-0 text-pink-400/80"
            />
            <span className="truncate" title={location}>
              {location}
            </span>
          </div>
          {capacityText && (
            <div className="flex items-center gap-2.5">
              <FaTicketAlt
                size={13}
                aria-hidden="true"
                className="shrink-0 text-pink-400/80"
              />
              <span className={isSoldOut ? "font-semibold text-red-300" : ""}>
                {capacityText}
              </span>
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/5 pt-5">
          <span className="text-lg font-extrabold text-pink-400">
            {priceText}
          </span>
          <Link
            href={detailsHref}
            className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-xs font-bold text-white transition-colors hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
          >
            {buttonText}
            <FaArrowRight size={10} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
