import { http } from './http.js'
export async function createClient(payload) {
  const { data } = await http.post('/api/agent/clients', payload)
  return data
}
export async function createAccount(payload) {
  const { data } = await http.post('/api/agent/accounts', payload)
  return data
}
