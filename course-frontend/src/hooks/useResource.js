import { useCallback, useEffect, useRef, useState } from 'react'
import useRefetchOnFocus from './useRefetchOnFocus'

/**
 * Loads data from the API and keeps it fresh: loads on mount, exposes reload(silent),
 * and refetches quietly when the user returns to the tab. A silent reload never shows
 * the loading skeleton and never replaces good data with an error.
 */
export default function useResource(fetcher) {
  const fetchRef = useRef(fetcher)
  const seq = useRef(0)
  const [state, setState] = useState({ data: null, loading: true, error: '' })

  useEffect(() => { fetchRef.current = fetcher })

  const reload = useCallback(async (silent = false) => {
    const id = ++seq.current
    if (!silent) setState((s) => ({ ...s, loading: true, error: '' }))
    try {
      const data = await fetchRef.current()
      if (id === seq.current) setState({ data, loading: false, error: '' })
    } catch (e) {
      if (id !== seq.current) return
      setState((s) => (silent ? s : { data: null, loading: false, error: e.message }))
    }
  }, [])

  useEffect(() => {
    reload()
    return () => { seq.current += 1 }
  }, [reload])

  useRefetchOnFocus(() => reload(true))

  return { ...state, reload }
}
