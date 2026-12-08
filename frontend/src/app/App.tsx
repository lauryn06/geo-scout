import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from '../features/auth/useAuth'
import LoginPage from '../features/auth/LoginPage'
import DashboardPage from '../features/dashboard/DashboardPage'
import ProjectsPage from '../features/projects/ProjectsPage'
import ProjectOverviewPage from '../features/projects/ProjectOverviewPage'
import AppLayout from './AppLayout'
import PageHeader from '../components/PageHeader'
import { navItems } from './navItems'
import DatasetsPage from '../features/datasets/DatasetsPage'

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
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:id" element={<ProjectOverviewPage />} />
        <Route path="/datasets" element={<DatasetsPage />} />
{navItems
  .filter((n) => !['/', '/projects', '/datasets'].includes(n.to))
  .map((n) => (
    <Route key={n.to} path={n.to}
      element={<PageHeader title={n.label} note="Coming in a later week." />} />
  ))}
        {navItems
          .filter((n) => n.to !== '/' && n.to !== '/projects')
          .map((n) => (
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