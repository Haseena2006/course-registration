import { useMemo, useState } from 'react'
import { Users } from 'lucide-react'
import { courseApi } from '../../api/courseApi'
import useResource from '../../hooks/useResource'
import usePagination from '../../hooks/usePagination'
import Alert from '../../components/ui/Alert'
import DataTable from '../../components/ui/DataTable'
import EmptyState from '../../components/ui/EmptyState'
import { SearchInput } from '../../components/ui/Field'

export default function AdminStudents() {
  const { data, loading, error, reload } = useResource(() => courseApi.students())
  const [query, setQuery] = useState('')
  const students = useMemo(() => {
    const term = query.trim().toLowerCase()
    return (data || []).filter((student) => !term || `${student.fullName} ${student.email}`.toLowerCase().includes(term))
  }, [data, query])
  const { pageItems, pagination, reset } = usePagination(students, 10)
  const columns = [
    { key: 'name', header: 'Student', render: (student) => <div className="cell"><strong>{student.fullName}</strong><span className="cell-sub">{student.email}</span></div> },
    { key: 'phone', header: 'Phone', render: (student) => student.phoneNumber || '—' },
    { key: 'interests', header: 'Learning interests', render: (student) => student.learningInterests || '—' },
    { key: 'created', header: 'Joined', render: (student) => student.createdAt ? new Date(student.createdAt).toLocaleDateString() : '—' },
  ]

  if (error) return <Alert type="error">{error} <button type="button" className="link-btn" onClick={() => reload()}>Try again</button></Alert>
  return <div className="stack">
    <div className="toolbar"><SearchInput label="Search students" placeholder="Search name or email" value={query}
      onChange={(event) => { setQuery(event.target.value); reset() }} /></div>
    <DataTable caption="Students" columns={columns} rows={pageItems} rowKey={(student) => student.id} loading={loading}
      pagination={pagination} empty={<EmptyState icon={Users} title="No students found">Students appear after creating accounts.</EmptyState>} />
  </div>
}
