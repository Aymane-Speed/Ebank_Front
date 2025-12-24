import React, { useEffect, useState } from 'react'
import { createRole, deleteRole, listRoles } from '../../api/admin.js'
import { useToast } from '../../state/toast.jsx'
import { apiErrorMessage } from '../../utils/errors.js'

export default function AdminRoles() {
  const toast = useToast()
  const [roles, setRoles] = useState([])
  const [name, setName] = useState('')

  async function refresh() {
    try {
      const data = await listRoles()
      setRoles(Array.isArray(data) ? data : (data?.roles || []))
    } catch (err) { toast.show('err', 'Erreur', apiErrorMessage(err)) }
  }

  useEffect(() => { refresh() }, [])

  async function add() {
    if (!name.trim()) return
    try {
      await createRole(name.trim())
      toast.show('ok', 'Rôle créé', name.trim())
      setName('')
      refresh()
    } catch (err) { toast.show('err', 'Refusé', apiErrorMessage(err)) }
  }

  async function remove(r) {
    if (!confirm(`Supprimer le rôle "${r.name}" ?`)) return
    try {
      await deleteRole(r.id)
      toast.show('ok', 'Rôle supprimé', r.name)
      refresh()
    } catch (err) { toast.show('err', 'Refusé', apiErrorMessage(err)) }
  }

  return (
    <div className="card"><div className="cardInner">
      <div className="h1">Gestion des rôles</div>
      <div className="hr" />

      <div className="row" style={{ alignItems: 'end' }}>
        <div className="col">
          <label className="label">Nom</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="AUDITOR" />
        </div>
        <div className="col" style={{ flex: '0 0 auto' }}>
          <button className="btn" onClick={add}>Ajouter</button>
        </div>
      </div>

      <div style={{ height: 12 }} />
      <div className="tableWrap">
        <table>
          <thead><tr><th>ID</th><th>Nom</th><th></th></tr></thead>
          <tbody>
            {roles.length === 0 ? (
              <tr><td colSpan="3" style={{ color: 'var(--muted)' }}>Aucun rôle</td></tr>
            ) : roles.map(r => (
              <tr key={r.id}>
                <td><code>{r.id}</code></td>
                <td>{r.name}</td>
                <td style={{ width: 160 }}><button className="btn danger" onClick={() => remove(r)}>Supprimer</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ height: 10 }} />
      <div className="small">Si 404 ici: backend n’expose pas <code>/api/admin</code>.</div>
    </div></div>
  )
}
