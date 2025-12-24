import React, { useMemo, useState } from 'react'
import { createClient } from '../../api/agent.js'
import { useToast } from '../../state/toast.jsx'
import { apiErrorMessage } from '../../utils/errors.js'

export default function AgentCreateClient() {
  const toast = useToast()
  const [loading, setLoading] = useState(false)
  const [showPwd, setShowPwd] = useState(false)

  const [form, setForm] = useState({
    nationalId: '',
    firstName: '',
    lastName: '',
    birthDate: '',       // yyyy-mm-dd
    email: '',
    postalAddress: '',
    password: ''         // ✅ optionnel
  })

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const errors = useMemo(() => {
    const e = {}
    if (!form.nationalId.trim()) e.nationalId = 'National ID requis'
    if (!form.firstName.trim()) e.firstName = 'Prénom requis'
    if (!form.lastName.trim()) e.lastName = 'Nom requis'
    if (!form.birthDate) e.birthDate = 'Date de naissance requise'
    if (!form.email.trim()) e.email = 'Email requis'
    else if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) e.email = 'Email invalide'
    if (!form.postalAddress.trim()) e.postalAddress = 'Adresse postale requise'

    // ✅ si fourni -> validation
    if (form.password && form.password.trim().length > 0 && form.password.trim().length < 8) {
      e.password = 'Mot de passe : minimum 8 caractères'
    }
    return e
  }, [form])

  const isValid = useMemo(() => Object.keys(errors).length === 0, [errors])

  async function submit(e) {
    e.preventDefault()
    if (!isValid) {
      toast.show('err', 'Formulaire invalide', 'Merci de compléter les champs obligatoires.')
      return
    }

    setLoading(true)
    try {
      const payload = {
        nationalId: form.nationalId.trim(),
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        birthDate: form.birthDate,
        email: form.email.trim().toLowerCase(),
        postalAddress: form.postalAddress.trim(),
        // ✅ n’envoyer password que s’il est non vide (sinon backend génère)
        ...(form.password.trim() ? { password: form.password.trim() } : {})
      }

      await createClient(payload)

      toast.show(
        'ok',
        'Client créé',
        form.password.trim()
          ? "Client + user créés (mot de passe fourni)."
          : "Client + user créés (mot de passe généré + email envoyé si SMTP configuré)."
      )

      setForm({
        nationalId: '',
        firstName: '',
        lastName: '',
        birthDate: '',
        email: '',
        postalAddress: '',
        password: ''
      })
      setShowPwd(false)
    } catch (err) {
      toast.show('err', 'Création refusée', apiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card">
      <div className="cardInner">
        <div className="h1">Créer un client</div>
        <p className="p">
          Champs obligatoires: nationalId, firstName, lastName, birthDate, email, postalAddress.
          <br />
          Mot de passe : optionnel (laisser vide pour générer automatiquement).
        </p>

        <div className="hr" />

        <form onSubmit={submit}>
          <div className="row">
            <div className="col">
              <label className="label">National ID *</label>
              <input
                className="input"
                value={form.nationalId}
                onChange={(e)=>set('nationalId', e.target.value)}
                placeholder="AB123456"
                required
              />
              {errors.nationalId && <div className="small" style={{ color: 'var(--danger)' }}>{errors.nationalId}</div>}
            </div>

            <div className="col">
              <label className="label">Date de naissance *</label>
              <input
                className="input"
                type="date"
                value={form.birthDate}
                onChange={(e)=>set('birthDate', e.target.value)}
                required
              />
              {errors.birthDate && <div className="small" style={{ color: 'var(--danger)' }}>{errors.birthDate}</div>}
            </div>
          </div>

          <div className="row">
            <div className="col">
              <label className="label">Prénom *</label>
              <input className="input" value={form.firstName} onChange={(e)=>set('firstName', e.target.value)} required />
              {errors.firstName && <div className="small" style={{ color: 'var(--danger)' }}>{errors.firstName}</div>}
            </div>

            <div className="col">
              <label className="label">Nom *</label>
              <input className="input" value={form.lastName} onChange={(e)=>set('lastName', e.target.value)} required />
              {errors.lastName && <div className="small" style={{ color: 'var(--danger)' }}>{errors.lastName}</div>}
            </div>
          </div>

          <div className="row">
            <div className="col">
              <label className="label">Email *</label>
              <input
                className="input"
                type="email"
                value={form.email}
                onChange={(e)=>set('email', e.target.value)}
                required
              />
              {errors.email && <div className="small" style={{ color: 'var(--danger)' }}>{errors.email}</div>}
            </div>
          </div>

          <label className="label">Adresse postale *</label>
          <input
            className="input"
            value={form.postalAddress}
            onChange={(e)=>set('postalAddress', e.target.value)}
            placeholder="Adresse complète..."
            required
          />
          {errors.postalAddress && <div className="small" style={{ color: 'var(--danger)' }}>{errors.postalAddress}</div>}

          {/* ✅ PASSWORD (optionnel) */}
          <div style={{ height: 12 }} />
          <div className="row">
            <div className="col">
              <label className="label">Mot de passe (optionnel)</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  className="input"
                  type={showPwd ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e)=>set('password', e.target.value)}
                  placeholder="Laisser vide pour générer"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="btn"
                  style={{ paddingInline: 12 }}
                  onClick={() => setShowPwd(v => !v)}
                >
                  {showPwd ? 'Masquer' : 'Afficher'}
                </button>
              </div>
              {errors.password && <div className="small" style={{ color: 'var(--danger)' }}>{errors.password}</div>}
              <div className="small" style={{ opacity: 0.75 }}>
                Si tu le fournis, il sera utilisé. Sinon le backend génère et peut l’envoyer par email.
              </div>
            </div>
          </div>

          <div style={{ height: 12 }} />
          <button className="btn" disabled={loading || !isValid}>
            {loading ? 'Création...' : 'Créer'}
          </button>
        </form>
      </div>
    </div>
  )
}
