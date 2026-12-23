"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FaChevronDown,
  FaHistory,
  FaSearch,
  FaSlidersH,
} from "react-icons/fa";
import {
  DEFAULT_EVENT_SORT,
  EVENT_CATEGORIES,
  EVENT_LOCATIONS,
  EVENT_PRICE_MAX,
  EVENT_SORT_OPTIONS,
} from "@/utils/eventCatalog";

const fieldClass =
  "h-12 w-full rounded-xl border border-white/10 bg-slate-900/60 px-3.5 text-sm text-white outline-none transition-colors placeholder:text-slate-500 focus:border-pink-500/60 focus:ring-2 focus:ring-pink-500/10";
const labelClass =
  "text-[11px] font-bold uppercase tracking-wider text-slate-400";

const getSelectOptions = (currentValue, options) => {
  if (!currentValue || options.includes(currentValue)) return options;
  return [...options, currentValue];
};

export default function FilterPanel({ filters = {} }) {
  const router = useRouter();
  const current = {
    search: filters.search || "",
    category: filters.category || "",
    location: filters.location || "",
    minPrice: filters.minPrice ?? "",
    maxPrice: filters.maxPrice ?? "",
    dateFrom: filters.dateFrom || "",
    dateTo: filters.dateTo || "",
    sort: filters.sort || DEFAULT_EVENT_SORT,
  };
  const categoryOptions = getSelectOptions(
    current.category,
    EVENT_CATEGORIES
  );
  const locationOptions = getSelectOptions(
    current.location,
    EVENT_LOCATIONS
  );

  const handleSubmit = (event) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const params = new URLSearchParams();

    for (const [name, rawValue] of formData.entries()) {
      if (typeof rawValue !== "string") continue;

      const value = rawValue.trim();
      if (!value) continue;
      if (name === "sort" && value === DEFAULT_EVENT_SORT) continue;

      params.set(name, value);
    }

    const queryString = params.toString();
    router.push(queryString ? `/events?${queryString}` : "/events");
  };

  return (
    <form
      action="/events"
      method="get"
      role="search"
      aria-label="Filter events"
      onSubmit={handleSubmit}
      style={{ colorScheme: "dark" }}
      className="relative overflow-hidden rounded-3xl border border-white/10 bg-slate-950/40 p-6 shadow-2xl shadow-black/20 backdrop-blur-2xl sm:p-8"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 -z-10 h-64 w-64 rounded-full bg-pink-500/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 -left-16 -z-10 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl"
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-2 sm:col-span-2">
          <label htmlFor="search-title" className={labelClass}>
            Search Events
          </label>
          <div className="relative">
            <FaSearch
              size={13}
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-pink-400"
            />
            <input
              id="search-title"
              name="search"
              type="search"
              maxLength={100}
              defaultValue={current.search}
              placeholder="Search titles, organizers, categories, or locations"
              className={`${fieldClass} pl-10`}
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="filter-category" className={labelClass}>
            Category
          </label>
          <div className="relative">
            <select
              id="filter-category"
              name="category"
              defaultValue={current.category}
              className={`${fieldClass} cursor-pointer appearance-none pr-10`}
            >
              <option value="">All Categories</option>
              {categoryOptions.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            <FaChevronDown
              size={11}
              aria-hidden="true"
              className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-500"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="filter-location" className={labelClass}>
            Location
          </label>
          <div className="relative">
            <select
              id="filter-location"
              name="location"
              defaultValue={current.location}
              className={`${fieldClass} cursor-pointer appearance-none pr-10`}
            >
              <option value="">All Locations</option>
              {locationOptions.map((location) => (
                <option key={location} value={location}>
                  {location}
                </option>
              ))}
            </select>
            <FaChevronDown
              size={11}
              aria-hidden="true"
              className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-500"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="events-min-price" className={labelClass}>
            Min Price (USD)
          </label>
          <input
            id="events-min-price"
            name="minPrice"
            type="number"
            inputMode="decimal"
            min="0"
            max={EVENT_PRICE_MAX}
            step="0.01"
            defaultValue={current.minPrice}
            placeholder="0"
            className={fieldClass}
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="events-max-price" className={labelClass}>
            Max Price (USD)
          </label>
          <input
            id="events-max-price"
            name="maxPrice"
            type="number"
            inputMode="decimal"
            min="0"
            max={EVENT_PRICE_MAX}
            step="0.01"
            defaultValue={current.maxPrice}
            placeholder="Any price"
            className={fieldClass}
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="events-date-from" className={labelClass}>
            From Date
          </label>
          <input
            id="events-date-from"
            name="dateFrom"
            type="date"
            defaultValue={current.dateFrom}
            className={fieldClass}
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="events-date-to" className={labelClass}>
            To Date
          </label>
          <input
            id="events-date-to"
            name="dateTo"
            type="date"
            defaultValue={current.dateTo}
            className={fieldClass}
          />
        </div>

        <div className="flex flex-col gap-2 sm:col-span-2">
          <label htmlFor="events-sort" className={labelClass}>
            Sort By
          </label>
          <div className="relative">
            <select
              id="events-sort"
              name="sort"
              defaultValue={current.sort}
              className={`${fieldClass} cursor-pointer appearance-none pr-10`}
            >
              {EVENT_SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <FaChevronDown
              size={11}
              aria-hidden="true"
              className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-500"
            />
          </div>
        </div>

        <div className="flex items-end gap-3 sm:col-span-2">
          <button
            type="submit"
            className="inline-flex h-12 flex-1 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-pink-500 via-fuchsia-500 to-indigo-600 px-5 text-sm font-bold text-white shadow-lg shadow-pink-500/25 transition-all hover:shadow-pink-500/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400"
          >
            <FaSlidersH size={12} aria-hidden="true" />
            Apply Filters
          </button>
          <Link
            href="/events"
            className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl border border-white/10 px-5 text-sm font-semibold text-slate-300 transition-colors hover:border-white/20 hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400"
          >
            <FaHistory size={12} aria-hidden="true" />
            Reset
          </Link>
        </div>
      </div>
    </form>
  );
}
