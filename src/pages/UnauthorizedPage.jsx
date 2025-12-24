import React from 'react'
import { Link } from 'react-router-dom'
export default function UnauthorizedPage() {
  return (
    <div className="container">
      <div className="card"><div className="cardInner">
        <div className="h1">Accès refusé</div>
        <p className="p">Vous ne disposez pas de l'autorisation nécessaire pour accéder à cette ressource.</p>
        <div style={{ height: 12 }} />
        <Link className="btn secondary" to="/client/dashboard">Retour</Link>
      </div></div>
    </div>
  )
}
