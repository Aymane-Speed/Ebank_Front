import { http } from './http.js'
export async function listRoles() { const { data } = await http.get('/api/admin/roles'); return data }
export async function createRole(name) { const { data } = await http.post('/api/admin/roles', { name }); return data }
export async function deleteRole(roleId) { const { data } = await http.delete(`/api/admin/roles/${roleId}`); return data }
export async function listUsers() { const { data } = await http.get('/api/admin/users'); return data }
export async function setUserRoles(userId, roles) { const { data } = await http.put(`/api/admin/users/${userId}/roles`, { roles }); return data }
