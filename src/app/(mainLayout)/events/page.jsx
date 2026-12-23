import Link from "next/link";
import {
  FaExclamationTriangle,
  FaRegCalendarTimes,
  FaTimes,
} from "react-icons/fa";
import EventCard from "@/components/EventCard";
import FilterPanel from "@/components/FilterPanel";
import Pagination from "@/components/Pagination";
import { fetchEvents } from "@/lib/api/events/data";
import {
  buildEventCatalogHref,
  buildEventCatalogQuery,
  hasActiveEventFilters,
  parseEventCatalogSearchParams,
} from "@/utils/eventCatalog";
import { formatEventPrice } from "@/utils/eventDisplay";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Browse Events | Tixora",
  description:
    "Discover approved upcoming concerts, conferences, festivals, and community events on Tixora. Filter by category, location, price, and date, then book securely.",
};

const getActiveFilterItems = (filters) => {
  const items = [];

  if (filters.search) {
    items.push({
      key: "search",
      label: "Search",
      value: `"${filters.search}"`,
    });
  }
  if (filters.category) {
    items.push({
      key: "category",
      label: "Category",
      value: filters.category,
    });
  }
  if (filters.location) {
    items.push({
      key: "location",
      label: "Location",
      value: filters.location,
    });
  }
  if (filters.minPrice !== "") {
    items.push({
      key: "minPrice",
      label: "Min price",
      value: formatEventPrice(filters.minPrice),
    });
  }
  if (filters.maxPrice !== "") {
    items.push({
      key: "maxPrice",
      label: "Max price",
      value: formatEventPrice(filters.maxPrice),
    });
  }
  if (filters.dateFrom) {
    items.push({
      key: "dateFrom",
      label: "From",
      value: filters.dateFrom,
    });
  }
  if (filters.dateTo) {
    items.push({
      key: "dateTo",
      label: "To",
      value: filters.dateTo,
    });
  }

  return items;
};

export default async function BrowseEventsPage({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const { filters, errors } = parseEventCatalogSearchParams(
    resolvedSearchParams
  );

  const activeFilters = hasActiveEventFilters(filters);
  const activeFilterItems = getActiveFilterItems(filters);

  let events = [];
  let pagination = null;
  let unavailable = false;

  if (errors.length === 0) {
    try {
      const query = buildEventCatalogQuery(filters);
      if (!filters.dateFrom) {
        const now = new Date();
        const today = now.toISOString().slice(0, 10);
        if (!filters.dateTo || filters.dateTo >= today) {
          query.set("dateFrom", now.toISOString());
        }
      }
      const catalog = await fetchEvents(query);
      events = catalog.events;
      pagination = catalog.pagination;
    } catch (error) {
      console.error(
        "Events catalog unavailable:",
        error?.message || error
      );
      unavailable = true;
    }
  }

  const page = pagination?.page ?? filters.page;
  const pages = pagination?.pages ?? 0;
  const total = pagination?.total ?? 0;
  const hasResults = events.length > 0;
  const rangeStart = hasResults ? (page - 1) * pagination.limit + 1 : 0;
  const rangeEnd = hasResults ? rangeStart + events.length - 1 : 0;
  const isOutOfRange =
    !unavailable &&
    errors.length === 0 &&
    pagination &&
    total > 0 &&
    !hasResults &&
    page > pages;

  const resultSummary = hasResults
    ? `Showing ${rangeStart}–${rangeEnd} of ${total} ${
        total === 1 ? "event" : "events"
      }`
    : null;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-10 px-6 py-14 sm:py-16">
      <section className="max-w-3xl">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-pink-400">
          Find your next experience
        </p>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
          Browse Events
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
          Explore approved upcoming concerts, conferences, festivals, and
          community experiences. Search by keyword or narrow results by
          category, location, price, and date.
        </p>
      </section>

      <FilterPanel key={JSON.stringify(filters)} filters={filters} />

      {errors.length > 0 ? (
        <section
          role="alert"
          className="flex flex-col items-center rounded-3xl border border-amber-500/20 bg-amber-500/[0.04] px-6 py-14 text-center"
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-500/20 bg-amber-500/10 text-amber-300">
            <FaExclamationTriangle size={22} aria-hidden="true" />
          </div>
          <h2 className="mt-5 text-xl font-bold text-white">
            Some filters need attention
          </h2>
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-slate-400">
            We couldn&apos;t apply this events link because some filter values
            are invalid. Fix the values below or reset your filters.
          </p>
          <ul className="mt-4 max-w-lg list-disc space-y-1 pl-5 text-left text-sm text-amber-200">
            {errors.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
          <Link
            href="/events"
            className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-pink-500 to-indigo-600 px-5 text-sm font-bold text-white shadow-lg shadow-pink-500/15 transition-shadow hover:shadow-pink-500/30"
          >
            Reset filters
          </Link>
        </section>
      ) : unavailable ? (
        <section
          role="status"
          className="flex flex-col items-center rounded-3xl border border-amber-500/20 bg-amber-500/[0.04] px-6 py-16 text-center"
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-500/20 bg-amber-500/10 text-amber-300">
            <FaExclamationTriangle size={22} aria-hidden="true" />
          </div>
          <h2 className="mt-5 text-xl font-bold text-white">
            Events are temporarily unavailable
          </h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-400">
            We couldn&apos;t load the events catalog right now. Please try again
            in a moment.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={buildEventCatalogHref(filters)}
              className="inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-pink-500 to-indigo-600 px-5 text-sm font-bold text-white shadow-lg shadow-pink-500/15 transition-shadow hover:shadow-pink-500/30"
            >
              Try again
            </Link>
            <Link
              href="/events"
              className="inline-flex h-11 items-center justify-center rounded-xl border border-white/10 px-5 text-sm font-semibold text-slate-200 transition-colors hover:border-white/20 hover:bg-white/5"
            >
              Reset filters
            </Link>
          </div>
        </section>
      ) : isOutOfRange ? (
        <section
          role="status"
          className="flex flex-col items-center rounded-3xl border border-white/10 bg-slate-900/40 px-6 py-16 text-center"
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-pink-500/20 bg-pink-500/10 text-pink-400">
            <FaRegCalendarTimes size={22} aria-hidden="true" />
          </div>
          <h2 className="mt-5 text-xl font-bold text-white">
            This page is out of range
          </h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-400">
            There {total === 1 ? "is" : "are"} {total}{" "}
            {total === 1 ? "event" : "events"} across {pages}{" "}
            {pages === 1 ? "page" : "pages"}, so page {page} has no results.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={buildEventCatalogHref(filters, { page: 1 })}
              className="inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-pink-500 to-indigo-600 px-5 text-sm font-bold text-white shadow-lg shadow-pink-500/15 transition-shadow hover:shadow-pink-500/30"
            >
              Go to first page
            </Link>
            <Link
              href={buildEventCatalogHref(filters, { page: pages })}
              className="inline-flex h-11 items-center justify-center rounded-xl border border-white/10 px-5 text-sm font-semibold text-slate-200 transition-colors hover:border-white/20 hover:bg-white/5"
            >
              Go to last page
            </Link>
          </div>
        </section>
      ) : hasResults ? (
        <section aria-labelledby="events-results-heading" className="space-y-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 id="events-results-heading" className="sr-only">
                Event results
              </h2>
              <p className="text-sm text-slate-400">{resultSummary}</p>
            </div>
            {activeFilters && (
              <Link
                href="/events"
                className="shrink-0 text-sm font-semibold text-pink-400 transition-colors hover:text-pink-300"
              >
                Clear all filters
              </Link>
            )}
          </div>

          {activeFilterItems.length > 0 && (
            <div
              aria-label="Active filters"
              className="flex flex-wrap items-center gap-2"
            >
              {activeFilterItems.map((item) => (
                <Link
                  key={item.key}
                  href={buildEventCatalogHref(filters, {
                    [item.key]: "",
                    page: 1,
                  })}
                  aria-label={`Remove ${item.label} filter: ${item.value}`}
                  className="inline-flex items-center gap-2 rounded-full border border-pink-500/20 bg-pink-500/10 px-3 py-1.5 text-xs font-medium text-pink-200 transition-colors hover:border-pink-500/40 hover:bg-pink-500/15"
                >
                  <span>
                    <span className="text-pink-300/80">{item.label}:</span>{" "}
                    {item.value}
                  </span>
                  <FaTimes size={9} aria-hidden="true" />
                </Link>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {events.map((event, index) => (
              <EventCard
                key={event?._id || index}
                event={event}
                buttonText="View Details"
              />
            ))}
          </div>

          <Pagination
            page={pagination.page}
            pages={pagination.pages}
            buildHref={(pageNumber) =>
              buildEventCatalogHref(filters, { page: pageNumber })
            }
            ariaLabel="Events catalog pagination"
          />
        </section>
      ) : (
        <section
          role="status"
          className="flex flex-col items-center rounded-3xl border border-white/10 bg-slate-900/40 px-6 py-16 text-center"
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-pink-500/20 bg-pink-500/10 text-pink-400">
            <FaRegCalendarTimes size={22} aria-hidden="true" />
          </div>
          <h2 className="mt-5 text-xl font-bold text-white">
            {activeFilters
              ? "No events match your filters"
              : "No approved events yet"}
          </h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-400">
            {activeFilters
              ? "We couldn't find any approved events for your current search and filters. Try broadening your criteria or clear your filters to browse everything."
              : "New events appear here as soon as organizers submit them and our team approves them. Check back soon or host your own event."}
          </p>
          {activeFilters ? (
            <Link
              href="/events"
              className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-pink-500 to-indigo-600 px-5 text-sm font-bold text-white shadow-lg shadow-pink-500/15 transition-shadow hover:shadow-pink-500/30"
            >
              Clear all filters
            </Link>
          ) : (
            <Link
              href="/register?role=organizer"
              className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-pink-500 to-indigo-600 px-5 text-sm font-bold text-white shadow-lg shadow-pink-500/15 transition-shadow hover:shadow-pink-500/30"
            >
              Become an organizer
            </Link>
          )}
        </section>
      )}
    </div>
  );
}
