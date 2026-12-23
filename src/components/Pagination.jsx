import Link from "next/link";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

const getPageItems = (currentPage, totalPages) => {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pageSet = new Set([
    1,
    totalPages,
    currentPage,
    currentPage - 1,
    currentPage + 1,
  ]);

  if (currentPage <= 3) {
    pageSet.add(2);
    pageSet.add(3);
    pageSet.add(4);
  }
  if (currentPage >= totalPages - 2) {
    pageSet.add(totalPages - 1);
    pageSet.add(totalPages - 2);
    pageSet.add(totalPages - 3);
  }

  const sortedPages = [...pageSet]
    .filter((page) => page >= 1 && page <= totalPages)
    .sort((a, b) => a - b);

  const items = [];
  let previousPage = 0;
  for (const page of sortedPages) {
    if (previousPage && page - previousPage > 1) {
      items.push(`ellipsis-${previousPage}`);
    }
    items.push(page);
    previousPage = page;
  }

  return items;
};

const navButtonClass =
  "inline-flex h-10 min-w-10 items-center justify-center rounded-xl border px-3 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400";
const disabledButtonClass =
  "cursor-not-allowed border-white/5 text-slate-600";
const enabledButtonClass =
  "border-white/10 text-slate-300 hover:border-white/20 hover:bg-white/5 hover:text-white";

export default function Pagination({
  page,
  pages,
  buildHref,
  ariaLabel = "Pagination",
}) {
  if (!Number.isInteger(pages) || pages <= 1) return null;

  const currentPage = Math.min(Math.max(1, Number(page) || 1), pages);
  const pageItems = getPageItems(currentPage, pages);
  const hasPrevious = currentPage > 1;
  const hasNext = currentPage < pages;

  return (
    <nav
      aria-label={ariaLabel}
      className="flex flex-col items-center justify-between gap-4 border-t border-white/5 pt-8 sm:flex-row"
    >
      <p className="text-xs text-slate-500">
        Page <span className="font-semibold text-slate-300">{currentPage}</span>{" "}
        of <span className="font-semibold text-slate-300">{pages}</span>
      </p>

      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {hasPrevious ? (
          <Link
            href={buildHref(currentPage - 1)}
            aria-label="Previous page"
            className={`${navButtonClass} ${enabledButtonClass}`}
          >
            <FaChevronLeft size={10} aria-hidden="true" />
            <span className="ml-1.5 hidden sm:inline">Previous</span>
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className={`${navButtonClass} ${disabledButtonClass}`}
          >
            <FaChevronLeft size={10} aria-hidden="true" />
            <span className="ml-1.5 hidden sm:inline">Previous</span>
          </span>
        )}

        <div className="flex items-center gap-1.5">
          {pageItems.map((item) => {
            if (typeof item === "string") {
              return (
                <span
                  key={item}
                  aria-hidden="true"
                  className="inline-flex h-10 w-8 items-center justify-center text-xs text-slate-600"
                >
                  &hellip;
                </span>
              );
            }

            if (item === currentPage) {
              return (
                <span
                  key={item}
                  aria-current="page"
                  className="inline-flex h-10 min-w-10 items-center justify-center rounded-xl border border-pink-500/40 bg-pink-500/15 px-3 text-xs font-bold text-pink-200"
                >
                  {item}
                </span>
              );
            }

            return (
              <Link
                key={item}
                href={buildHref(item)}
                aria-label={`Go to page ${item}`}
                className={`${navButtonClass} ${enabledButtonClass} bg-transparent`}
              >
                {item}
              </Link>
            );
          })}
        </div>

        {hasNext ? (
          <Link
            href={buildHref(currentPage + 1)}
            aria-label="Next page"
            className={`${navButtonClass} ${enabledButtonClass}`}
          >
            <span className="mr-1.5 hidden sm:inline">Next</span>
            <FaChevronRight size={10} aria-hidden="true" />
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className={`${navButtonClass} ${disabledButtonClass}`}
          >
            <span className="mr-1.5 hidden sm:inline">Next</span>
            <FaChevronRight size={10} aria-hidden="true" />
          </span>
        )}
      </div>
    </nav>
  );
}
