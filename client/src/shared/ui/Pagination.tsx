interface PaginationProps {
  page: number
  pages: number
  total: number
  onPage: (page: number) => void
}

export function Pagination({ page, pages, total, onPage }: PaginationProps) {
  if (pages <= 1) return null
  return (
    <div className="flex items-center justify-between gap-3 px-3 py-3 text-xs text-gray-500">
      <span>
        Page {page} of {pages} · {total} records
      </span>
      <div className="flex gap-2">
        <button
          type="button"
          className="btn-outline px-3 py-1 text-xs"
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
        >
          ‹ Prev
        </button>
        <button
          type="button"
          className="btn-outline px-3 py-1 text-xs"
          disabled={page >= pages}
          onClick={() => onPage(page + 1)}
        >
          Next ›
        </button>
      </div>
    </div>
  )
}
