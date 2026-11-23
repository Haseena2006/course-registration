import { useState } from 'react'
import { bookingApi } from '../api/bookingApi'

/** Enrollment action with duplicate-click protection and success / error messages. */
export default function useEnroll(onDone) {
  const [busyId, setBusyId] = useState(null)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  async function enroll(course) {
    if (busyId) return
    setBusyId(course.id)
    setNotice('')
    setError('')
    try {
      await bookingApi.enroll(course.id)
      setNotice(`You are enrolled in ${course.title}.`)
      await onDone()
    } catch (e) {
      setError(e.message)
    } finally {
      setBusyId(null)
    }
  }

  return { enroll, busyId, notice, error, clearNotice: () => setNotice(''), clearError: () => setError('') }
}
