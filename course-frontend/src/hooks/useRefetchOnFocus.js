import { useEffect, useRef } from 'react'

/** Re-runs `refetch` when the user returns to the tab, so data is fresh after time away (no polling, no sockets). */
export default function useRefetchOnFocus(refetch, minGapMs = 15000) {
  const last = useRef(Date.now())
  const fn = useRef(refetch)
  useEffect(() => { fn.current = refetch }, [refetch])

  useEffect(() => {
    function onVisible() {
      if (document.visibilityState !== 'visible') return
      if (Date.now() - last.current < minGapMs) return
      last.current = Date.now()
      fn.current()
    }
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('focus', onVisible)
    return () => {
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('focus', onVisible)
    }
  }, [minGapMs])
}
