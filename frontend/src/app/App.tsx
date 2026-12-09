import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from '../features/auth/useAuth'
import LoginPage from '../features/auth/LoginPage'
import DashboardPage from '../features/dashboard/DashboardPage'
import ProjectsPage from '../features/projects/ProjectsPage'
import ProjectOverviewPage from '../features/projects/ProjectOverviewPage'
import DatasetsPage from '../features/datasets/DatasetsPage'
import MapPage from '../features/map/MapPage'
import AnalysisPage from '../features/analysis/AnalysisPage'
import TargetsPage from '../features/targets/TargetsPage'
import AppLayout from './AppLayout'
import PageHeader from '../components/PageHeader'
import { navItems } from './navItems'
import ReportsPage from '../features/reports/ReportsPage'

function Protected() {
  const { user } = useAuth()
  return user ? <AppLayout /> : <Navigate to="/login" replace />
}

const built = ['/', '/projects', '/datasets', '/map', '/analysis', '/targets', '/reports']

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<Protected />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:id" element={<ProjectOverviewPage />} />
        <Route path="/datasets" element={<DatasetsPage />} />
        <Route path="/map" element={<MapPage />} />
        <Route path="/analysis" element={<AnalysisPage />} />
        <Route path="/targets" element={<TargetsPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        {navItems
          .filter((n) => !built.includes(n.to))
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