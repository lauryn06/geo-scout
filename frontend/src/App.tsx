import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from '../features/auth/useAuth'
import LoginPage from '../features/auth/LoginPage'
import DashboardPage from '../features/dashboard/DashboardPage'
import AppLayout from './AppLayout'
import PageHeader from '../components/PageHeader'
import { navItems } from './navItems'

function Protected() {
  const { user } = useAuth()
  return user ? <AppLayout /> : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<Protected />}>
        <Route path="/" element={<DashboardPage />} />
        {navItems.slice(1).map((n) => (
          <Route
            key={n.to}
            path={n.to}
            element={<PageHeader title={n.label} note="Coming in a later week." />}
          />
        ))}
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}