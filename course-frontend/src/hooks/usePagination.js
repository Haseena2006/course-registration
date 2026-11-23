import { useState } from 'react'

/** Client-side pagination (the backend returns full lists). Page is clamped, so filtering never strands the user. */
export default function usePagination(items, pageSize = 10) {
  const [requested, setPage] = useState(1)
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize))
  const page = Math.min(requested, totalPages)
  const pageItems = items.slice((page - 1) * pageSize, page * pageSize)
  return {
    pageItems,
    pagination: { page, totalPages, total: items.length, pageSize, onChange: setPage },
    reset: () => setPage(1),
  }
}
