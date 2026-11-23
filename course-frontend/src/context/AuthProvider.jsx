import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './authContext'
import { authApi } from '../api/authApi'
import { TOKEN_KEY, setUnauthorizedHandler } from '../api/apiClient'

const USER_KEY = 'crp_user'

function readStorage() {
  try {
    const token = localStorage.getItem(TOKEN_KEY)
    const user = JSON.parse(localStorage.getItem(USER_KEY) || 'null')
    return { token, user }
  } catch {
    return { token: null, user: null }
  }
}

function writeStorage(token, user) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token)
      localStorage.setItem(USER_KEY, JSON.stringify(user))
    } else {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(USER_KEY)
    }
  } catch {
    /* storage unavailable: session lasts until reload */
  }
}

/** Reads the exp claim so an expired token is discarded without a server round trip. */
function isExpired(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
    return !payload.exp || payload.exp * 1000 <= Date.now()
  } catch {
    return true
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null)
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const clearSession = useCallback(() => {
    writeStorage(null, null)
    setToken(null)
    setUser(null)
  }, [])

  const saveSession = useCallback((data) => {
    writeStorage(data.token, data.user)
    setToken(data.token)
    setUser(data.user)
    return data.user
  }, [])

  // Restore the session after a page refresh and confirm it with the server.
  useEffect(() => {
    let cancelled = false
    const stored = readStorage()
    if (!stored.token || !stored.user || isExpired(stored.token)) {
      writeStorage(null, null)
      setLoading(false)
      return undefined
    }
    setToken(stored.token)
    setUser(stored.user)
    authApi
      .me()
      .then((fresh) => {
        if (cancelled) return
        writeStorage(stored.token, fresh)
        setUser(fresh)
      })
      .catch((err) => {
        // Only drop the session when the server rejects it; keep it if the server is merely unreachable.
        if (!cancelled && (err.status === 401 || err.status === 403)) clearSession()
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [clearSession])

  // Any 401 from the API ends the session.
  useEffect(() => {
    setUnauthorizedHandler(clearSession)
    return () => setUnauthorizedHandler(null)
  }, [clearSession])

  // Log out automatically when the token expires while the app is open.
  useEffect(() => {
    if (!token) return undefined
    try {
      const { exp } = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
      const ms = Math.min(exp * 1000 - Date.now(), 2 ** 31 - 1)
      const timer = setTimeout(clearSession, Math.max(ms, 0))
      return () => clearTimeout(timer)
    } catch {
      return undefined
    }
  }, [token, clearSession])

  const loginStudent = useCallback(async (credentials) => saveSession(await authApi.loginStudent(credentials)), [saveSession])
  const loginStaff = useCallback(async (credentials) => saveSession(await authApi.loginStaff(credentials)), [saveSession])
  const registerStudent = useCallback((payload) => authApi.registerStudent(payload), [])
  const updateProfile = useCallback(async (payload) => {
    const updated = await authApi.updateProfile(payload)
    writeStorage(token, updated)
    setUser(updated)
    return updated
  }, [token])

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      isAuthenticated: Boolean(token && user),
      isStudent: user?.role === 'STUDENT',
      isStaff: user?.role === 'ADMIN',
      loginStudent,
      loginStaff,
      registerStudent,
      updateProfile,
      logout: clearSession,
    }),
    [token, user, loading, loginStudent, loginStaff, registerStudent, updateProfile, clearSession],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
