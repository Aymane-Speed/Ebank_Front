import React, { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../state/auth.jsx'
import { useToast } from '../state/toast.jsx'
import { apiErrorMessage } from '../utils/errors.js'

export default function LoginPage() {
  const [loginOrUsername, setLoginOrUsername] = useState('client1')
  const [password, setPassword] = useState('client1234')
  const [loading, setLoading] = useState(false)

  const auth = useAuth()
  const toast = useToast()
  const nav = useNavigate()
  const loc = useLocation()

  async function onSubmit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      const data = await auth.login({ loginOrUsername, password })
      toast.show('ok', 'Connexion réussie', `Bienvenue ${data?.username || loginOrUsername}.`)
      const roles = data?.roles || []
      const from = loc.state?.from
      if (from) return nav(from, { replace: true })
      if (Array.isArray(roles) && roles.includes('AGENT_GUICHET')) return nav('/agent/clients', { replace: true })
      return nav('/client/dashboard', { replace: true })
    } catch (err) {
      toast.show('err', 'Connexion échouée', apiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container">
      <div className="row">
        <div className="col">
          <div className="card">
            <div className="cardInner">
              <div className="h1">Connexion</div>
              <p className="p">
                Champ envoyé au backend: <code>{import.meta.env.VITE_LOGIN_FIELD || 'login'}</code>
              </p>

              <div className="hr" />

              <form onSubmit={onSubmit}>
                <label className="label">Login / Username</label>
                <input className="input" value={loginOrUsername} onChange={(e) => setLoginOrUsername(e.target.value)} />

                <label className="label">Mot de passe</label>
                <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />

                <div style={{ height: 12 }} />
                <button className="btn" type="submit" disabled={loading}>
                  {loading ? 'Connexion...' : 'Se connecter'}
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="col">
          <div className="card">
            <div className="cardInner">
              <div className="h2">Astuce</div>
              <p className="p">
                L’utilisateur doit exister en DB avec <b>password BCrypt</b> et un rôle (CLIENT / AGENT_GUICHET).
              </p>
              <div className="hr" />
              <div className="badge">client1 / client1234</div>{' '}
              <div className="badge">agent1 / agent1234</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
