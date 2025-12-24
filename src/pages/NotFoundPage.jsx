import React from 'react'
import { Link } from 'react-router-dom'
export default function NotFoundPage() {
  return (
    <div className="container">
      <div className="card"><div className="cardInner">
        <div className="h1">404</div>
        <p className="p">Page introuvable.</p>
        <div style={{ height: 12 }} />
        <Link className="btn secondary" to="/client/dashboard">Dashboard</Link>
      </div></div>
    </div>
  )
}
