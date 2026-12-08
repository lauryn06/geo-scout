import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../features/auth/useAuth'
import { navItems } from './navItems'

export default function AppLayout() {
  const [open, setOpen] = useState(false)
  const { logout } = useAuth()
  const navigate = useNavigate()

  const signOut = () => {
    logout()
    navigate('/login')
  }

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `block px-4 py-3 text-sm font-semibold ${
      isActive ? 'bg-white text-brand' : 'text-white'
    }`

  const drawerLinkClass = ({ isActive }: { isActive: boolean }) =>
    `block border-b border-ink px-4 py-3 text-sm font-semibold ${
      isActive ? 'bg-brand text-white' : 'text-ink'
    }`

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 flex items-stretch justify-between border-b-2 border-ink bg-brand text-white">
        <div className="flex items-stretch">
          <button
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-label="Toggle menu"
            className="border-r-2 border-white px-4 text-sm font-bold active:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-white"
          >
            {open ? 'Close' : 'Menu'}
          </button>
          <span className="flex items-center px-4 font-bold tracking-wide">GEO-SCOUT</span>
        </div>

        <nav className="hidden items-stretch md:flex" aria-label="Main">
          {navItems.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.to === '/'} className={linkClass}>
              {n.label}
            </NavLink>
          ))}
          <button
            onClick={signOut}
            className="border-l-2 border-white px-4 text-sm font-semibold active:bg-brand-dark"
          >
            Sign out
          </button>
        </nav>
      </header>

      {open && (
        <>
          <div
            className="fixed inset-0 top-[49px] z-10 bg-ink/40"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <aside
            className="fixed bottom-0 left-0 top-[49px] z-20 w-64 border-r-2 border-ink bg-white"
            aria-label="Menu"
          >
            <nav>
              {navItems.map((n) => (
                <NavLink
                  key={n.to}
                  to={n.to}
                  end={n.to === '/'}
                  onClick={() => setOpen(false)}
                  className={drawerLinkClass}
                >
                  {n.label}
                </NavLink>
              ))}
              <button
                onClick={signOut}
                className="block w-full border-b border-ink px-4 py-3 text-left text-sm font-semibold active:bg-brand active:text-white"
              >
                Sign out
              </button>
            </nav>
          </aside>
        </>
      )}

      <main className="mx-auto max-w-6xl p-4 md:p-6">
        <Outlet />
      </main>
    </div>
  )
}