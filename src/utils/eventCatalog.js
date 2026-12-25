export const EVENT_CATALOG_PAGE_SIZE = 9;
export const DEFAULT_EVENT_SORT = "date_asc";
export const EVENT_PRICE_MAX = 100000;

export const EVENT_CATEGORIES = Object.freeze([
  "Music",
  "Tech",
  "Sports",
  "Arts",
  "Business",
  "Food",
  "Other",
]);

export const EVENT_LOCATIONS = Object.freeze([
  "New York",
  "San Francisco",
  "London",
  "Dhaka",
  "Tokyo",
  "Berlin",
  "Online",
]);

export const EVENT_SORT_OPTIONS = [
  { value: "date_asc", label: "Date: Soonest first" },
  { value: "date_desc", label: "Date: Latest first" },
  { value: "price_asc", label: "Price: Low to high" },
  { value: "price_desc", label: "Price: High to low" },
  { value: "title_asc", label: "Title: A to Z" },
  { value: "newest", label: "Recently added" },
];

const EVENT_SORT_VALUES = EVENT_SORT_OPTIONS.map((option) => option.value);
const FILTER_KEYS = [
  "search",
  "category",
  "location",
  "minPrice",
  "maxPrice",
  "dateFrom",
  "dateTo",
];

const asString = (value) => {
  if (Array.isArray(value)) return asString(value[0]);
  return typeof value === "string" ? value : "";
};

const hasText = (value) =>
  value !== undefined &&
  value !== null &&
  String(value).trim().length > 0;

const canonicalizeOption = (value, options) => {
  const lowerValue = value.toLowerCase();
  return options.find((option) => option.toLowerCase() === lowerValue) || value;
};

const isValidDateOnly = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const date = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
};

const normalizeDateOnly = (value) => {
  if (!hasText(value)) return "";
  const normalized = String(value).trim();
  return isValidDateOnly(normalized) ? normalized : "";
};

const parsePrice = (rawValue, label, errors) => {
  if (!rawValue) return "";

  const value = Number(rawValue);
  if (!Number.isFinite(value) || value < 0 || value > EVENT_PRICE_MAX) {
    errors.push(
      `${label} must be a number between 0 and ${EVENT_PRICE_MAX.toLocaleString("en-US")}.`
    );
    return "";
  }

  return String(value);
};

const parseDate = (rawValue, label, errors) => {
  if (!rawValue) return "";

  if (!isValidDateOnly(rawValue)) {
    errors.push(`${label} must be a valid date in YYYY-MM-DD format.`);
    return "";
  }

  return rawValue;
};

export const parseEventCatalogSearchParams = (searchParams = {}) => {
  const source =
    searchParams && typeof searchParams === "object" ? searchParams : {};
  const read = (key) => asString(source[key]).trim();
  const errors = [];

  const search = read("search");
  if (search.length > 100) {
    errors.push("Search must be 100 characters or fewer.");
  }

  let category = read("category");
  if (category.length > 150) {
    errors.push("Category filter is too long.");
    category = "";
  } else if (category) {
    category = canonicalizeOption(category, EVENT_CATEGORIES);
  }

  let location = read("location");
  if (location.length > 100) {
    errors.push("Location must be 100 characters or fewer.");
    location = "";
  } else if (location) {
    location = canonicalizeOption(location, EVENT_LOCATIONS);
  }

  const minPrice = parsePrice(read("minPrice"), "Minimum price", errors);
  const maxPrice = parsePrice(read("maxPrice"), "Maximum price", errors);
  if (
    minPrice !== "" &&
    maxPrice !== "" &&
    Number(minPrice) > Number(maxPrice)
  ) {
    errors.push("Minimum price cannot be greater than maximum price.");
  }

  const dateFrom = parseDate(read("dateFrom"), "Start date", errors);
  const dateTo = parseDate(read("dateTo"), "End date", errors);
  if (dateFrom && dateTo && dateFrom > dateTo) {
    errors.push("Start date cannot be after end date.");
  }

  let sort = DEFAULT_EVENT_SORT;
  const rawSort = read("sort");
  if (rawSort) {
    if (EVENT_SORT_VALUES.includes(rawSort)) {
      sort = rawSort;
    } else {
      errors.push("Sort option is not supported.");
    }
  }

  let page = 1;
  const rawPage = read("page");
  if (rawPage) {
    const parsedPage = Number(rawPage);
    if (!Number.isSafeInteger(parsedPage) || parsedPage < 1) {
      errors.push("Page must be a whole number greater than or equal to 1.");
    } else {
      page = parsedPage;
    }
  }

  return {
    filters: {
      search,
      category,
      location,
      minPrice,
      maxPrice,
      dateFrom,
      dateTo,
      sort,
      page,
    },
    errors,
  };
};

export const hasActiveEventFilters = (filters = {}) =>
  FILTER_KEYS.some((key) => hasText(filters[key]));

export const buildEventCatalogQuery = (filters = {}) => {
  const params = new URLSearchParams();

  if (hasText(filters.search)) {
    params.set("search", String(filters.search).trim());
  }
  if (hasText(filters.category)) {
    params.set("category", String(filters.category).trim());
  }
  if (hasText(filters.location)) {
    params.set("location", String(filters.location).trim());
  }
  if (hasText(filters.minPrice)) {
    params.set("minPrice", String(filters.minPrice).trim());
  }
  if (hasText(filters.maxPrice)) {
    params.set("maxPrice", String(filters.maxPrice).trim());
  }

  const dateFrom = normalizeDateOnly(filters.dateFrom);
  if (dateFrom) {
    params.set("dateFrom", `${dateFrom}T00:00:00.000Z`);
  }
  const dateTo = normalizeDateOnly(filters.dateTo);
  if (dateTo) {
    params.set("dateTo", `${dateTo}T23:59:59.999Z`);
  }

  params.set(
    "sort",
    EVENT_SORT_VALUES.includes(filters.sort)
      ? filters.sort
      : DEFAULT_EVENT_SORT
  );

  const page = Number(filters.page);
  params.set(
    "page",
    String(Number.isSafeInteger(page) && page >= 1 ? page : 1)
  );
  params.set("limit", String(EVENT_CATALOG_PAGE_SIZE));

  return params;
};

export const buildEventCatalogHref = (filters = {}, overrides = {}) => {
  const merged = { ...filters, ...overrides };
  const params = buildEventCatalogQuery(merged);

  const dateFrom = normalizeDateOnly(merged.dateFrom);
  if (dateFrom) {
    params.set("dateFrom", dateFrom);
  } else {
    params.delete("dateFrom");
  }
  const dateTo = normalizeDateOnly(merged.dateTo);
  if (dateTo) {
    params.set("dateTo", dateTo);
  } else {
    params.delete("dateTo");
  }

  if (params.get("sort") === DEFAULT_EVENT_SORT) {
    params.delete("sort");
  }
  if (params.get("page") === "1") {
    params.delete("page");
  }
  params.delete("limit");

  const queryString = params.toString();
  return queryString ? `/events?${queryString}` : "/events";
};
