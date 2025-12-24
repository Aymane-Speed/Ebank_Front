import React, { useEffect, useMemo, useState } from 'react'
import { listRoles, listUsers, setUserRoles } from '../../api/admin.js'
import { useToast } from '../../state/toast.jsx'
import { apiErrorMessage } from '../../utils/errors.js'

export default function AdminUsers() {
  const toast = useToast()
  const [users, setUsers] = useState([])
  const [roles, setRoles] = useState([])
  const [selectedUserId, setSelectedUserId] = useState('')
  const [selectedRoles, setSelectedRoles] = useState([])

  async function refresh() {
    try {
      const [u, r] = await Promise.all([listUsers(), listRoles()])
      setUsers(Array.isArray(u) ? u : (u?.users || []))
      setRoles(Array.isArray(r) ? r : (r?.roles || []))
    } catch (err) { toast.show('err', 'Erreur', apiErrorMessage(err)) }
  }

  useEffect(() => { refresh() }, [])

  const selectedUser = useMemo(() => users.find(x => String(x.id) === String(selectedUserId)), [users, selectedUserId])

  useEffect(() => {
    if (!selectedUser) return setSelectedRoles([])
    const rs = selectedUser.roles || selectedUser.authorities || []
    setSelectedRoles(Array.isArray(rs) ? rs.map(x => (typeof x === 'string' ? x : x.name)) : [])
  }, [selectedUserId, selectedUser])

  const toggle = (roleName) => setSelectedRoles(prev => prev.includes(roleName) ? prev.filter(x => x !== roleName) : [...prev, roleName])

  async function save() {
    if (!selectedUserId) return
    try {
      await setUserRoles(selectedUserId, selectedRoles)
      toast.show('ok', 'Rôles mis à jour', selectedRoles.join(', ') || '—')
      refresh()
    } catch (err) { toast.show('err', 'Refusé', apiErrorMessage(err)) }
  }

  return (
    <div className="card"><div className="cardInner">
      <div className="h1">Users & rôles</div>
      <div className="hr" />

      <label className="label">User</label>
      <select className="select" value={selectedUserId} onChange={(e) => setSelectedUserId(e.target.value)}>
        <option value="">— sélectionner —</option>
        {users.map(u => <option key={u.id} value={u.id}>{u.username} (id={u.id})</option>)}
      </select>

      <div style={{ height: 12 }} />
      <div className="h2">Rôles</div>
      <div className="row">
        {roles.map(r => (
          <label key={r.id} className="badge" style={{ cursor: 'pointer' }}>
            <input type="checkbox" checked={selectedRoles.includes(r.name)} onChange={() => toggle(r.name)} style={{ marginRight: 8 }} />
            {r.name}
          </label>
        ))}
      </div>

      <div style={{ height: 12 }} />
      <button className="btn" onClick={save} disabled={!selectedUserId}>Enregistrer</button>

      <div className="hr" />
      <div className="tableWrap">
        <table>
          <thead><tr><th>ID</th><th>Username</th><th>Rôles</th></tr></thead>
          <tbody>
            {users.length === 0 ? (
              <tr><td colSpan="3" style={{ color:'var(--muted)' }}>Aucun user</td></tr>
            ) : users.map(u => (
              <tr key={u.id}>
                <td><code>{u.id}</code></td>
                <td>{u.username}</td>
                <td>{(u.roles || []).map(x => (typeof x === 'string' ? x : x.name)).join(', ') || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div></div>
  )
}
