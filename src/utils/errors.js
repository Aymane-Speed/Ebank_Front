export function apiErrorMessage(err) {
  const r = err?.response
  if (!r) return 'Erreur réseau: impossible de joindre le serveur.'
  const data = r.data
  if (typeof data === 'string') return data
  if (data?.message) return data.message
  if (data?.error) return data.error
  return `Erreur HTTP ${r.status}`
}
