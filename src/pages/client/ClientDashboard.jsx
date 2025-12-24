import React, { useEffect, useMemo, useState } from 'react'
import { getClientAccounts, getClientDashboard } from '../../api/client.js'
import { useToast } from '../../state/toast.jsx'
import { apiErrorMessage } from '../../utils/errors.js'

function money(v) {
  if (v === null || v === undefined || v === '') return '—'
  const n = Number(v)
  if (Number.isNaN(n)) return String(v)
  return n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export default function ClientDashboard() {
  const toast = useToast()
  const [accounts, setAccounts] = useState([])
  const [rib, setRib] = useState('')
  const [dash, setDash] = useState(null)
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(10)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    (async () => {
      try {
        const data = await getClientAccounts()
        const list = Array.isArray(data) ? data : (data?.accounts || [])
        setAccounts(list)
        const first = list?.[0]?.rib || ''
        if (first) setRib(first)
      } catch (err) { toast.show('err', 'Erreur', apiErrorMessage(err)) }
    })()
  }, [])

  async function refresh(targetRib = rib, targetPage = page, targetSize = size) {
    if (!targetRib) return
    setLoading(true)
    try {
      const data = await getClientDashboard({ rib: targetRib, page: targetPage, size: targetSize })
      setDash(data)
    } catch (err) { toast.show('err', 'Erreur dashboard', apiErrorMessage(err)) }
    finally { setLoading(false) }
  }

  useEffect(() => { refresh(rib, page, size) }, [rib, page, size])

  const ops = dash?.operations || dash?.page?.content || dash?.content || []
  const pagination = useMemo(() => {
    const p = dash?.page || dash
    return {
      totalPages: p?.totalPages ?? 1,
      totalElements: p?.totalElements ?? ops?.length ?? 0
    }
  }, [dash, ops])

  const balance = dash?.balance ?? dash?.solde ?? dash?.account?.balance ?? dash?.account?.solde

  return (
    <div className="row">
      <div className="col">
        <div className="card"><div className="cardInner">
          <div className="h2">Compte & solde</div>
          <label className="label">Choisir un compte (RIB)</label>
          <select className="select" value={rib} onChange={(e) => { setPage(0); setRib(e.target.value) }}>
            <option value="" disabled>— sélectionner —</option>
            {accounts.map((a) => (
              <option key={a.rib || a.id} value={a.rib}>
                {a.rib} {a.status ? `• ${a.status}` : ''}
              </option>
            ))}
          </select>

          <div style={{ height: 14 }} />
          <div className="row">
            <div className="kpi col">
              <div className="v">{money(balance)} DH</div><div className="k">Solde</div>
            </div>
            <div className="kpi col">
              <div className="v">{pagination.totalElements}</div><div className="k">Opérations</div>
            </div>
          </div>

          <div className="hr" />
          <button className="btn secondary" onClick={() => refresh()} disabled={loading || !rib}>
            {loading ? 'Chargement...' : 'Rafraîchir'}
          </button>
        </div></div>
      </div>

      <div className="col" style={{ flexBasis: 520 }}>
        <div className="card"><div className="cardInner">
          <div className="h2">Opérations</div>

          <div className="row" style={{ alignItems: 'end' }}>
            <div className="col" style={{ minWidth: 200 }}>
              <label className="label">Taille page</label>
              <select className="select" value={size} onChange={(e) => { setPage(0); setSize(Number(e.target.value)) }}>
                {[5,10,20,50].map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            <div className="col" style={{ flex:'0 0 auto', minWidth: 260 }}>
              <div className="label">Pages</div>
              <div style={{ display:'flex', gap: 10, alignItems:'center' }}>
                <button className="btn secondary" onClick={() => setPage(p => Math.max(0, p-1))} disabled={page<=0 || loading}>←</button>
                <div className="badge">Page {page+1} / {pagination.totalPages || 1}</div>
                <button className="btn secondary" onClick={() => setPage(p => Math.min((pagination.totalPages||1)-1, p+1))} disabled={loading || page >= (pagination.totalPages||1)-1}>→</button>
              </div>
            </div>
          </div>

          <div style={{ height: 12 }} />
          <div className="tableWrap">
            <table>
              <thead><tr><th>Date</th><th>Type</th><th>Montant</th><th>Description</th></tr></thead>
              <tbody>
                {ops.length === 0 ? (
                  <tr><td colSpan="4" style={{ color:'var(--muted)' }}>Aucune opération</td></tr>
                ) : ops.map((op, idx) => (
                  <tr key={op.id || idx}>
                    <td>{op.date || op.createdAt || op.operationDate || '—'}</td>
                    <td>{op.type || op.operationType || '—'}</td>
                    <td>{money(op.amount)} DH</td>
                    <td>{op.description || op.label || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ height: 10 }} />
          <div className="small">“10 dernières” = <code>page=0&amp;size=10</code>.</div>
        </div></div>
      </div>
    </div>
  )
}
