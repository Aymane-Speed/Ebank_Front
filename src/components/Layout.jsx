import React from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../state/auth.jsx'

function NavItem({ to, label, badge }) {
  return (
    <NavLink to={to} className={({ isActive }) => `navItem ${isActive ? 'active' : ''}`}>
      <span>{label}</span>
      {badge ? <span className="badge">{badge}</span> : null}
    </NavLink>
  )
}

export default function Layout() {
  const auth = useAuth()
  const nav = useNavigate()

  const isAgent = auth.hasRole('AGENT_GUICHET')
  const isClient = auth.hasRole('CLIENT')

  return (
    <div className="container">
      <div className="appShell">
        <aside className="card sidebar">
          <div className="h2">eBank</div>
          <div className="small">Connecté: <b>{auth.username || '—'}</b></div>
          <div className="small">Rôles: {(auth.roles || []).join(', ') || '—'}</div>

          <div className="navTitle">Client</div>
          <NavItem to="/client/dashboard" label="Dashboard" badge={isClient ? 'CLIENT' : null} />
          <NavItem to="/client/transfer" label="Virement" />

          <div className="navTitle">Agent guichet</div>
          <NavItem to="/agent/clients" label="Créer client" badge={isAgent ? 'AGENT' : null} />
          <NavItem to="/agent/accounts" label="Créer compte" />

          <div className="navTitle">Administration</div>
          <NavItem to="/admin/roles" label="Gestion rôles" />
          <NavItem to="/admin/users" label="Users & rôles" />

          <div className="hr" />
          <button className="btn secondary" onClick={() => { auth.logout(); nav('/login') }}>
            Se déconnecter
          </button>

          <div className="hr" />
          <div className="small">API: <code>{import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'}</code></div>
        </aside>

        <main>
          <div className="card">
            <div className="topbar">
              <div>
                <div className="h2" style={{ margin: 0 }}>Espace</div>
                <div className="small">Stateless JWT • Spring Boot • MySQL</div>
              </div>
              <div className="badge">Token: localStorage</div>
            </div>
          </div>

          <div style={{ height: 14 }} />
          <Outlet />
        </main>
      </div>
    </div>
  )
}
