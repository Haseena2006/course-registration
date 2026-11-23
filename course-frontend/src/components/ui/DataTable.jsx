import { ChevronLeft, ChevronRight } from 'lucide-react'
import Button from './Button'
import { Skeleton } from './Skeleton'

/**
 * columns: [{ key, header, render(row), className, hideHeader }]
 * On narrow screens each row becomes a labelled card (data-label comes from `header`).
 */
export default function DataTable({ columns, rows, rowKey, caption, loading = false, empty, pagination }) {
  if (!loading && rows.length === 0 && empty) return <div className="card">{empty}</div>
  return (
    <div className="card table-card">
      <div className="table-scroll">
        <table className="table">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.key} scope="col" className={c.className}>
                  {c.hideHeader ? <span className="sr-only">{c.header}</span> : c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: 5 }, (_, i) => (
                <tr key={i} aria-hidden="true">
                  {columns.map((c) => <td key={c.key} data-label={c.hideHeader ? '' : c.header}><Skeleton width="70%" /></td>)}
                </tr>
              ))
              : rows.map((row) => (
                <tr key={rowKey(row)}>
                  {columns.map((c) => (
                    <td key={c.key} data-label={c.hideHeader ? '' : c.header} className={c.className}>{c.render(row)}</td>
                  ))}
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      {pagination && pagination.totalPages > 1 && <Pagination {...pagination} />}
    </div>
  )
}

export function Pagination({ page, totalPages, total, pageSize, onChange }) {
  const from = (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)
  return (
    <nav className="pagination" aria-label="Pagination">
      <span aria-live="polite">Showing {from}-{to} of {total}</span>
      <div className="pages">
        <Button variant="secondary" size="sm" icon={ChevronLeft} onClick={() => onChange(page - 1)} disabled={page <= 1}>Previous</Button>
        <span>Page {page} of {totalPages}</span>
        <Button variant="secondary" size="sm" iconRight={ChevronRight} onClick={() => onChange(page + 1)} disabled={page >= totalPages}>Next</Button>
      </div>
    </nav>
  )
}
