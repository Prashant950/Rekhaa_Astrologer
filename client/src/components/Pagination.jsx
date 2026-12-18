export function paginateItems(items, page, pageSize = 10) {
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  return {
    slice: items.slice(start, start + pageSize),
    safePage,
    totalPages,
    totalItems,
    startIndex: totalItems === 0 ? 0 : start + 1,
    endIndex: Math.min(start + pageSize, totalItems),
  };
}

function getPageNumbers(current, total) {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = [1];
  if (current > 3) pages.push('...');
  for (let p = Math.max(2, current - 1); p <= Math.min(total - 1, current + 1); p += 1) {
    pages.push(p);
  }
  if (current < total - 2) pages.push('...');
  pages.push(total);
  return pages;
}

export default function Pagination({
  page,
  totalItems,
  pageSize = 10,
  onPageChange,
  compact = false,
  hideIfSingle = false,
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalItems === 0) return null;
  if (hideIfSingle && totalPages <= 1) return null;

  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize + 1;
  const end = Math.min(safePage * pageSize, totalItems);
  const nums = getPageNumbers(safePage, totalPages);

  return (
    <div
      className={`flex flex-col sm:flex-row items-center justify-between gap-2.5 ${
        compact
          ? 'pt-2.5 mt-2.5 border-t border-amber-200/70'
          : 'card px-4 sm:px-5 py-3.5'
      }`}
    >
      <p className="text-xs text-stone-600 font-medium text-center sm:text-left">
        Showing <b className="text-maroon">{start}–{end}</b> of{' '}
        <b className="text-maroon">{totalItems}</b> ({pageSize} per page)
      </p>

      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <button
          type="button"
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
          className="px-2.5 sm:px-3 py-1.5 rounded-lg border border-gold/60 bg-white text-maroon text-xs font-bold hover:bg-gold transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          ← Prev
        </button>

        {nums.map((n, idx) =>
          n === '...' ? (
            <span key={`dots-${idx}`} className="px-1.5 text-xs text-stone-400 font-bold">
              ...
            </span>
          ) : (
            <button
              key={n}
              type="button"
              onClick={() => onPageChange(n)}
              className={`min-w-[30px] h-7 sm:h-8 px-2 rounded-lg text-xs font-bold border transition cursor-pointer ${
                n === safePage
                  ? 'bg-maroon text-gold border-maroon shadow-xs'
                  : 'bg-white text-maroon border-gold/50 hover:bg-amber-50'
              }`}
            >
              {n}
            </button>
          )
        )}

        <button
          type="button"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(safePage + 1)}
          className="px-2.5 sm:px-3 py-1.5 rounded-lg border border-gold/60 bg-white text-maroon text-xs font-bold hover:bg-gold transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          Next →
        </button>
      </div>
    </div>
  );
}
