import { http } from './http.js'

export async function getClientAccounts() {
  const { data } = await http.get('/api/client/accounts')
  return data
}

export async function getClientDashboard({ rib, page = 0, size = 10 }) {
  const { data } = await http.get('/api/client/dashboard', { params: { rib, page, size } })
  return data
}

// ✅ backend attend: fromRib, toRib, amount, motif
export async function createTransfer({ fromRib, toRib, amount, motif }) {
  const { data } = await http.post('/api/client/transfers', { fromRib, toRib, amount, motif })
  return data
}
