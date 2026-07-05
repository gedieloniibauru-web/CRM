import { useState, type ReactNode } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/auth'
import { logout as logoutRequest } from '../features/auth/api'

const navItems = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/pipeline', label: 'Funil' },
  { to: '/clients', label: 'Clientes' },
  { to: '/leads', label: 'Leads' },
  { to: '/invoices', label: 'Faturas' },
]

export function AppLayout({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const setSession = useAuthStore((s) => s.setSession)
  const [menuOpen, setMenuOpen] = useState(false)

  async function handleLogout() {
    try {
      await logoutRequest()
    } finally {
      setSession(null, null)
      navigate('/login')
    }
  }

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm ${isActive ? 'font-medium text-slate-900' : 'text-slate-500 hover:text-slate-700'}`

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-6">
            <span className="font-semibold text-slate-900">CRM</span>
            <nav className="hidden md:flex gap-4">
              {navItems.map((item) => (
                <NavLink key={item.to} to={item.to} end={item.end} className={navLinkClass}>
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="hidden md:flex items-center gap-3 text-sm text-slate-600">
            <span>
              {user?.name} {user?.roles?.length ? `(${user.roles.join(', ')})` : ''}
            </span>
            <button onClick={handleLogout} className="text-slate-500 hover:text-slate-900">
              Sair
            </button>
          </div>

          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Abrir menu"
            className="md:hidden rounded-md p-2 text-slate-600 hover:bg-slate-100"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path strokeLinecap="round" d="M3 5h14M3 10h14M3 15h14" />
            </svg>
          </button>
        </div>

        {menuOpen && (
          <div className="md:hidden border-t border-slate-200 px-4 py-3">
            <nav className="flex flex-col gap-3">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={navLinkClass}
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-sm text-slate-600">
              <span>
                {user?.name} {user?.roles?.length ? `(${user.roles.join(', ')})` : ''}
              </span>
              <button onClick={handleLogout} className="text-slate-500 hover:text-slate-900">
                Sair
              </button>
            </div>
          </div>
        )}
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </div>
  )
}
