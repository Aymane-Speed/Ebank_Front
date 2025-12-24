import React, { createContext, useContext, useMemo, useState } from 'react'

const ToastCtx = createContext(null)

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null)

  const api = useMemo(() => ({
    show(type, title, msg, ttl = 3200) {
      setToast({ type, title, msg })
      window.clearTimeout(window.__ebankToastT)
      window.__ebankToastT = window.setTimeout(() => setToast(null), ttl)
    },
    clear() { setToast(null) },
  }), [])

  return (
    <ToastCtx.Provider value={api}>
      {children}
      {toast && (
        <div className={`toast ${toast.type}`}>
          <div className="title">{toast.title}</div>
          <div className="msg">{toast.msg}</div>
        </div>
      )}
    </ToastCtx.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastCtx)
  if (!ctx) throw new Error('useToast must be used inside ToastProvider')
  return ctx
}
