import { cache } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  FaArrowLeft,
  FaCalendarAlt,
  FaEnvelope,
  FaExclamationTriangle,
  FaMapMarkerAlt,
  FaTag,
  FaTicketAlt,
} from "react-icons/fa";
import BookingWidget from "@/components/BookingWidget";
import { fetchEventById } from "@/lib/api/events/data";
import {
  getSafeImageUrl,
  getEventBookingAvailability,
  isValidEventId,
} from "@/utils/eventDetails";
import {
  formatEventCapacity,
  formatEventDate,
  formatEventPrice,
} from "@/utils/eventDisplay";
import { getUserInitials } from "@/utils/userDisplay";

export const dynamic = "force-dynamic";

const getEvent = cache((id) => fetchEventById(id));

const EVENT_NOT_FOUND_METADATA = {
  title: "Event Not Found | Tixora",
  description:
    "The event you are looking for does not exist or is no longer available on Tixora.",
};

const safeText = (value, fallback) =>
  typeof value === "string" && value.trim() ? value.trim() : fallback;

const getMetadataDescription = (event) => {
  const description = safeText(
    event?.description,
    "View event details, availability, and secure ticket checkout on Tixora."
  );
  const compact = description.replace(/\s+/g, " ").trim();
  return compact.length > 155 ? `${compact.slice(0, 152).trimEnd()}...` : compact;
};

export async function generateMetadata({ params }) {
  const { id } = await params;
  if (!isValidEventId(id)) return EVENT_NOT_FOUND_METADATA;

  try {
    const event = await getEvent(id);
    const title = safeText(event.title, "Event Details");
    const description = getMetadataDescription(event);

    return {
      title: `${title} | Tixora`,
      description,
      openGraph: {
        title: `${title} | Tixora`,
        description,
      },
    };
  } catch (error) {
    if (error?.status === 404 || error?.status === 400) {
      return EVENT_NOT_FOUND_METADATA;
    }
    return {
      title: "Event Details | Tixora",
      description:
        "View event details, availability, and secure ticket checkout on Tixora.",
    };
  }
}

function EventUnavailable({ eventId }) {
  return (
    <div className="mx-auto w-full max-w-3xl px-6 py-16 sm:py-20">
      <section
        role="status"
        className="flex flex-col items-center rounded-3xl border border-amber-500/20 bg-amber-500/[0.04] px-6 py-14 text-center"
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-500/20 bg-amber-500/10 text-amber-300">
          <FaExclamationTriangle size={22} aria-hidden="true" />
        </div>
        <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-white">
          Event details are temporarily unavailable
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-400">
          We couldn&apos;t load this event right now. Please try again in a
          moment, or browse other upcoming events.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href={`/events/${encodeURIComponent(eventId)}`}
            className="inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-pink-500 to-indigo-600 px-5 text-sm font-bold text-white shadow-lg shadow-pink-500/15 transition-shadow hover:shadow-pink-500/30"
          >
            Try again
          </Link>
          <Link
            href="/events"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-white/10 px-5 text-sm font-semibold text-slate-200 transition-colors hover:border-white/20 hover:bg-white/5"
          >
            Browse Events
          </Link>
        </div>
      </section>
    </div>
  );
}

export default async function EventDetailsPage({ params }) {
  const { id } = await params;
  if (!isValidEventId(id)) notFound();

  let event;
  try {
    event = await getEvent(id);
  } catch (error) {
    if (error?.status === 404 || error?.status === 400) {
      notFound();
    }
    console.error("Event details unavailable:", error?.message || error);
    return <EventUnavailable eventId={id} />;
  }

  const title = safeText(event.title, "Untitled event");
  const category = safeText(event.category, "Event");
  const location = safeText(event.location, "Location to be announced");
  const description = safeText(
    event.description,
    "No description was provided for this event. Check back later or contact the organizer for more details."
  );
  const organizationName = safeText(
    event.organizationName,
    safeText(event.organizationEmail, "Tixora Organizer")
  );
  const organizationEmail = safeText(event.organizationEmail, "");
  const bannerUrl = getSafeImageUrl(event.banner);
  const availability = getEventBookingAvailability({
    date: event.date,
    capacity: event.capacity,
  });

  const parsedDate = event.date ? new Date(event.date) : null;
  const dateTime =
    parsedDate && !Number.isNaN(parsedDate.getTime())
      ? parsedDate.toISOString()
      : undefined;
  const dateText = formatEventDate(event.date, { includeTime: true });
  const priceText = formatEventPrice(event.price);
  const capacityText = formatEventCapacity(event.capacity);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-6 py-10 sm:py-14">
      <Link
        href="/events"
        className="inline-flex items-center gap-2 rounded-xl px-2 py-2 text-sm font-semibold text-slate-400 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400"
      >
        <FaArrowLeft size={12} aria-hidden="true" />
        Back to Browse Events
      </Link>

      <section
        aria-label="Event banner"
        className="relative h-64 w-full overflow-hidden rounded-3xl border border-white/10 bg-slate-900 shadow-2xl shadow-black/30 sm:h-80 lg:h-[400px]"
      >
        {bannerUrl ? (
          <Image
            src={bannerUrl}
            alt={`${title} banner`}
            fill
            priority
            sizes="(max-width: 1280px) 100vw, 1216px"
            className="object-cover"
          />
        ) : (
          <div
            role="img"
            aria-label={`${title} banner placeholder`}
            className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_top_left,_rgba(236,72,153,0.28),_rgba(15,23,42,0.95)_62%)] text-pink-400/70"
          >
            <FaTicketAlt size={72} aria-hidden="true" />
          </div>
        )}

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/25 to-transparent"
        />

        <span className="absolute left-5 top-5 z-10 max-w-[60%] truncate rounded-full border border-pink-500/25 bg-slate-950/80 px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-pink-300 shadow-lg backdrop-blur-md sm:left-6 sm:top-6">
          {category}
        </span>

        {availability.isEnded ? (
          <span className="absolute right-5 top-5 z-10 rounded-full border border-slate-400/20 bg-slate-950/85 px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-slate-300 shadow-lg backdrop-blur-md sm:right-6 sm:top-6">
            Event ended
          </span>
        ) : availability.isSoldOut ? (
          <span className="absolute right-5 top-5 z-10 rounded-full border border-red-400/25 bg-red-500/20 px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-red-200 shadow-lg backdrop-blur-md sm:right-6 sm:top-6">
            Sold out
          </span>
        ) : null}
      </section>

      <section className="max-w-4xl space-y-5">
        <h1 className="break-words text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
          {title}
        </h1>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-slate-300">
          <div className="flex items-center gap-2">
            <FaCalendarAlt
              size={14}
              aria-hidden="true"
              className="shrink-0 text-pink-400"
            />
            <time dateTime={dateTime}>{dateText}</time>
          </div>
          <div className="flex max-w-full items-center gap-2">
            <FaMapMarkerAlt
              size={14}
              aria-hidden="true"
              className="shrink-0 text-pink-400"
            />
            <span className="break-words">{location}</span>
          </div>
          <div className="flex items-center gap-2">
            <FaTag
              size={14}
              aria-hidden="true"
              className="shrink-0 text-pink-400"
            />
            <span>{priceText}</span>
          </div>
          {!availability.isEnded && capacityText && (
            <div className="flex items-center gap-2">
              <FaTicketAlt
                size={14}
                aria-hidden="true"
                className="shrink-0 text-pink-400"
              />
              <span
                className={
                  availability.isSoldOut
                    ? "font-semibold text-red-300"
                    : undefined
                }
              >
                {capacityText}
              </span>
            </div>
          )}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-10">
        <div className="min-w-0 space-y-8">
          <section
            aria-labelledby="event-description-heading"
            className="rounded-3xl border border-white/10 bg-slate-900/40 p-6 shadow-lg shadow-black/10 backdrop-blur-xl sm:p-8"
          >
            <h2
              id="event-description-heading"
              className="text-2xl font-bold tracking-tight text-white"
            >
              About this event
            </h2>
            <p className="mt-4 whitespace-pre-line break-words text-sm leading-7 text-slate-300 sm:text-base">
              {description}
            </p>
          </section>

          <section
            aria-labelledby="event-organizer-heading"
            className="rounded-3xl border border-white/10 bg-slate-900/40 p-6 shadow-lg shadow-black/10 backdrop-blur-xl sm:p-8"
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-pink-400">
              Hosted by
            </p>
            <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
              <div
                aria-hidden="true"
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-indigo-400/20 bg-gradient-to-br from-pink-500/20 to-indigo-600/20 text-xl font-extrabold text-pink-200"
              >
                {getUserInitials({ name: organizationName })}
              </div>
              <div className="min-w-0">
                <h2
                  id="event-organizer-heading"
                  className="break-words text-xl font-bold text-white"
                >
                  {organizationName}
                </h2>
                {organizationEmail && (
                  <p className="mt-1 flex items-start gap-2 text-sm text-slate-400">
                    <FaEnvelope
                      size={13}
                      aria-hidden="true"
                      className="mt-1 shrink-0 text-pink-400/80"
                    />
                    <span className="break-all">{organizationEmail}</span>
                  </p>
                )}
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              This event is organized and hosted by{" "}
              <span className="font-semibold text-slate-200">
                {organizationName}
              </span>{" "}
              on Tixora.
            </p>
          </section>
        </div>

        <BookingWidget
          ticketPrice={event.price}
          availableSeats={event.capacity}
          eventId={String(event._id)}
          eventDate={event.date || null}
          isEnded={availability.isEnded}
        />
      </div>
    </div>
  );
}
