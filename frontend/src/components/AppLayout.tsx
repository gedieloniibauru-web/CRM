import { useState, type ReactNode } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Workflow,
  Users,
  Handshake,
  Receipt,
  LogOut,
  Menu,
  X,
} from 'lucide-react'
import { useAuthStore } from '../store/auth'
import { logout as logoutRequest } from '../features/auth/api'
import { Avatar } from './ui/Avatar'

const navItems = [
  { to: '/', label: 'Dashboard', end: true, icon: LayoutDashboard },
  { to: '/pipeline', label: 'Funil', icon: Workflow },
  { to: '/clients', label: 'Clientes', icon: Users },
  { to: '/leads', label: 'Leads', icon: Handshake },
  { to: '/invoices', label: 'Faturas', icon: Receipt },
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
    `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-brand-600 text-white'
        : 'text-ink-300 hover:bg-white/5 hover:text-white'
    }`

  const SidebarContent = (
    <>
      <div className="flex items-center gap-2 px-4 pb-6 pt-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500 text-sm font-bold text-white">
          C
        </div>
        <span className="text-lg font-semibold tracking-tight text-white">CRM</span>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={navLinkClass}
            onClick={() => setMenuOpen(false)}
          >
            <item.icon className="h-4.5 w-4.5" strokeWidth={2} />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto border-t border-white/10 p-3">
        <div className="flex items-center gap-2.5 rounded-lg px-2 py-2">
          <Avatar name={user?.name ?? '?'} size={8} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-white">{user?.name}</p>
            <p className="truncate text-xs text-ink-400">{user?.roles?.join(', ')}</p>
          </div>
          <button
            onClick={handleLogout}
            aria-label="Sair"
            className="rounded-md p-1.5 text-ink-400 hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </>
  )

  return (
    <div className="flex min-h-screen bg-ink-50">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex md:w-60 md:flex-col md:bg-ink-900 md:shrink-0">
        {SidebarContent}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile topbar */}
        <header className="flex items-center justify-between border-b border-ink-200 bg-white px-4 py-3 md:hidden">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-500 text-xs font-bold text-white">
              C
            </div>
            <span className="font-semibold text-ink-900">CRM</span>
          </div>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Abrir menu"
            className="rounded-md p-2 text-ink-600 hover:bg-ink-100"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </header>

        {/* Mobile drawer */}
        {menuOpen && (
          <div className="fixed inset-0 z-40 md:hidden">
            <div className="absolute inset-0 bg-ink-900/50" onClick={() => setMenuOpen(false)} />
            <aside className="absolute inset-y-0 left-0 flex w-64 flex-col bg-ink-900 shadow-xl">
              {SidebarContent}
            </aside>
          </div>
        )}

        <main className="flex-1 px-4 py-6 md:px-8 md:py-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  )
}
