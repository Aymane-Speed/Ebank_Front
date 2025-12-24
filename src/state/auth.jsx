import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { http } from '../api/http.js'

const AuthCtx = createContext(null)

function normalizeRoles(input) {
  if (!input) return []
  if (Array.isArray(input)) return input
  if (typeof input === 'string') return [input]
  return []
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('ebank_token') || '')
  const [username, setUsername] = useState(() => localStorage.getItem('ebank_username') || '')
  const [roles, setRoles] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ebank_roles') || '[]') } catch { return [] }
  })

  useEffect(() => {
    if (token) localStorage.setItem('ebank_token', token)
    else localStorage.removeItem('ebank_token')
  }, [token])

  useEffect(() => {
    if (username) localStorage.setItem('ebank_username', username)
    else localStorage.removeItem('ebank_username')
  }, [username])

  useEffect(() => {
    localStorage.setItem('ebank_roles', JSON.stringify(roles || []))
  }, [roles])

  const api = useMemo(() => ({
    token, username, roles,
    isAuthed: !!token,
    hasRole(r) { return (roles || []).includes(r) },
    async login({ loginOrUsername, password }) {
      const field = (import.meta.env.VITE_LOGIN_FIELD || 'login').trim() || 'login'
      const payload = { [field]: loginOrUsername, password }
      const { data } = await http.post('/api/auth/login', payload)
      setToken(data?.token || '')
      setUsername(data?.username || loginOrUsername || '')
      setRoles(normalizeRoles(data?.roles))
      return data
    },
    logout() {
      setToken('')
      setUsername('')
      setRoles([])
    }
  }), [token, username, roles])

  return <AuthCtx.Provider value={api}>{children}</AuthCtx.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthCtx)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
