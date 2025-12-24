import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './state/auth.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import Layout from './components/Layout.jsx'

import LoginPage from './pages/LoginPage.jsx'
import UnauthorizedPage from './pages/UnauthorizedPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import ClientDashboard from './pages/client/ClientDashboard.jsx'
import TransferPage from './pages/client/TransferPage.jsx'
import AgentCreateClient from './pages/agent/AgentCreateClient.jsx'
import AgentCreateAccount from './pages/agent/AgentCreateAccount.jsx'
import AdminRoles from './pages/admin/AdminRoles.jsx'
import AdminUsers from './pages/admin/AdminUsers.jsx'

export default function App() {
  const auth = useAuth()

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Navigate to="/client/dashboard" replace />} />

          <Route element={<ProtectedRoute roles={['CLIENT','AGENT_GUICHET']} />}>
            <Route path="/client/dashboard" element={<ClientDashboard />} />
            <Route path="/client/transfer" element={<TransferPage />} />
          </Route>

          <Route element={<ProtectedRoute roles={['AGENT_GUICHET']} />}>
            <Route path="/agent/clients" element={<AgentCreateClient />} />
            <Route path="/agent/accounts" element={<AgentCreateAccount />} />
            <Route path="/admin/roles" element={<AdminRoles />} />
            <Route path="/admin/users" element={<AdminUsers />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to={auth.isAuthed ? '/client/dashboard' : '/login'} replace />} />
    </Routes>
  )
}
