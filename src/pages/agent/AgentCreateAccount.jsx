// import React, { useMemo, useState } from 'react'
// import { createAccount } from '../../api/agent.js'
// import { useToast } from '../../state/toast.jsx'
// import { apiErrorMessage } from '../../utils/errors.js'

// export default function AgentCreateAccount() {
//   const toast = useToast()
//   const [loading, setLoading] = useState(false)

//   const [form, setForm] = useState({
//     clientNationalId: '',
//     rib: ''
//   })

//   const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

//   const errors = useMemo(() => {
//     const e = {}
//     if (!form.clientNationalId.trim()) e.clientNationalId = "National ID requis"
//     if (!form.rib.trim()) e.rib = "RIB requis"
//     else if (!/^[0-9]{24}$/.test(form.rib.trim())) e.rib = "RIB invalide (24 chiffres attendus)"
//     return e
//   }, [form])

//   const isValid = useMemo(() => Object.keys(errors).length === 0, [errors])

//   async function submit(e) {
//     e.preventDefault()
//     if (!isValid) {
//       toast.show('err', 'Formulaire invalide', 'Merci de corriger les champs.')
//       return
//     }

//     setLoading(true)
//     try {
//       // ✅ Payload attendu par le backend
//       await createAccount({
//         rib: form.rib.trim(),
//         clientNationalId: form.clientNationalId.trim()
//       })

//       toast.show('ok', 'Compte créé', 'Statut OUVERT.')
//       setForm({ clientNationalId: '', rib: '' })
//     } catch (err) {
//       toast.show('err', 'Création refusée', apiErrorMessage(err))
//     } finally {
//       setLoading(false)
//     }
//   }

//   return (
//     <div className="card"><div className="cardInner">
//       <div className="h1">Créer un compte</div>
//       <p className="p">RIB valide + création du compte bancaire pour un client (via National ID).</p>
//       <div className="hr" />

//       <form onSubmit={submit}>
//         <label className="label">National ID du client *</label>
//         <input
//           className="input"
//           value={form.clientNationalId}
//           onChange={(e)=>set('clientNationalId', e.target.value)}
//           required
//         />
//         {errors.clientNationalId && <div className="small" style={{ color: 'var(--danger)' }}>{errors.clientNationalId}</div>}

//         <label className="label">RIB (24 chiffres) *</label>
//         <input
//           className="input"
//           value={form.rib}
//           onChange={(e)=>set('rib', e.target.value)}
//           placeholder="000000000000000000000000"
//           required
//         />
//         {errors.rib && <div className="small" style={{ color: 'var(--danger)' }}>{errors.rib}</div>}

//         <div style={{ height: 12 }} />
//         <button className="btn" disabled={loading || !isValid}>
//           {loading ? 'Création...' : 'Créer'}
//         </button>
//       </form>
//     </div></div>
//   )
// }
import React, { useMemo, useState } from 'react'
import { createAccount } from '../../api/agent.js'
import { useToast } from '../../state/toast.jsx'
import { apiErrorMessage } from '../../utils/errors.js'

export default function AgentCreateAccount() {
  const toast = useToast()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ clientNationalId: '', rib: '' })
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const canSubmit = useMemo(() => {
    return !!form.clientNationalId.trim() && !!form.rib.trim()
  }, [form])

  async function submit(e) {
    e.preventDefault()
    if (!canSubmit) {
      toast.show('err', 'Formulaire invalide', 'clientNationalId et rib sont obligatoires.')
      return
    }

    setLoading(true)
    try {
      await createAccount({
        clientNationalId: form.clientNationalId.trim(),
        rib: form.rib.trim(),
      })
      toast.show('ok', 'Compte créé', 'Statut OUVERT.')
      setForm({ clientNationalId: '', rib: '' })
    } catch (err) {
      toast.show('err', 'Création refusée', apiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card">
      <div className="cardInner">
        <div className="h1">Créer un compte</div>
        <p className="p">Champs requis: clientNationalId + rib.</p>
        <div className="hr" />

        <form onSubmit={submit}>
          <label className="label">National ID du client</label>
          <input
            className="input"
            value={form.clientNationalId}
            onChange={(e) => set('clientNationalId', e.target.value)}
            required
          />

          <label className="label">RIB</label>
          <input
            className="input"
            value={form.rib}
            onChange={(e) => set('rib', e.target.value)}
            required
          />

          <div style={{ height: 12 }} />
          <button className="btn" disabled={loading || !canSubmit}>
            {loading ? 'Création...' : 'Créer'}
          </button>
        </form>
      </div>
    </div>
  )
}
