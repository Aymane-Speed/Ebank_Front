import React, { useEffect, useMemo, useState } from 'react'
import { createTransfer, getClientAccounts } from '../../api/client.js'
import { useToast } from '../../state/toast.jsx'
import { apiErrorMessage } from '../../utils/errors.js'

export default function TransferPage() {
  const toast = useToast()
  const [accounts, setAccounts] = useState([])
  const [fromRib, setFromRib] = useState('')
  const [toRib, setToRib] = useState('')
  const [amount, setAmount] = useState('100')
  const [motif, setMotif] = useState('Virement')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    (async () => {
      try {
        const data = await getClientAccounts()
        const list = Array.isArray(data) ? data : (data?.accounts || [])
        setAccounts(list)
        if (list?.[0]?.rib) setFromRib(list[0].rib)
      } catch (err) {
        toast.show('err', 'Erreur', apiErrorMessage(err))
      }
    })()
  }, [])

  const canSubmit = useMemo(() => {
    const a = Number(amount)
    return (
      !!fromRib &&
      !!toRib.trim() &&
      !!motif.trim() &&
      Number.isFinite(a) &&
      a >= 0.01 &&
      motif.trim().length <= 140
    )
  }, [fromRib, toRib, amount, motif])

  async function submit(e) {
    e.preventDefault()
    if (!canSubmit) {
      toast.show('err', 'Formulaire invalide', 'Vérifie RIB, montant (> 0.01) et motif (<= 140).')
      return
    }

    setLoading(true)
    try {
      await createTransfer({
        fromRib: fromRib.trim(),
        toRib: toRib.trim(),
        amount: Number(amount),
        motif: motif.trim()
      })
      toast.show('ok', 'Virement effectué', 'L’opération a été enregistrée.')
      setToRib('')
      setAmount('100')
      setMotif('Virement')
    } catch (err) {
      toast.show('err', 'Virement refusé', apiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card">
      <div className="cardInner">
        <div className="h1">Virement</div>
        <p className="p">
          Champs requis côté backend: fromRib, toRib, amount (superieur à 0.01), motif (inferieur à 140).
        </p>
        <div className="hr" />

        <form onSubmit={submit}>
          <label className="label">Compte source (RIB)</label>
          <select className="select" value={fromRib} onChange={(e) => setFromRib(e.target.value)} required>
            <option value="" disabled>— sélectionner —</option>
            {accounts.map(a => (
              <option key={a.rib || a.id} value={a.rib}>
                {a.rib} {a.status ? `(${a.status})` : ''} {a.balance != null ? `- ${a.balance}` : ''}
              </option>
            ))}
          </select>

          <label className="label">RIB destination</label>
          <input
            className="input"
            value={toRib}
            onChange={(e) => setToRib(e.target.value)}
            placeholder="000000000000000000000000"
            required
          />

          <label className="label">Montant</label>
          <input
            className="input"
            type="number"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />

          <label className="label">Motif (max 140)</label>
          <input
            className="input"
            value={motif}
            onChange={(e) => setMotif(e.target.value)}
            maxLength={140}
            required
          />

          <div style={{ height: 12 }} />
          <button className="btn" disabled={loading || !canSubmit}>
            {loading ? 'Traitement...' : 'Envoyer'}
          </button>
        </form>
      </div>
    </div>
  )
}
