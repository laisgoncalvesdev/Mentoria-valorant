'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, Users, UserCheck, Package, ShoppingCart,
  DollarSign, Percent, Gift, FileText, Activity, Settings,
  LogOut, Swords,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

const navItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/leads', label: 'Leads', icon: Users },
  { href: '/alunos', label: 'Alunos', icon: UserCheck },
  { href: '/planos', label: 'Planos', icon: Package },
  { href: '/vendas', label: 'Vendas', icon: ShoppingCart },
  { href: '/financeiro', label: 'Financeiro', icon: DollarSign },
  { href: '/promocoes', label: 'Promoções', icon: Percent },
  { href: '/bonus', label: 'Bônus', icon: Gift },
  { href: '/relatorios', label: 'Relatórios', icon: FileText },
  { href: '/atividades', label: 'Atividades', icon: Activity },
  { href: '/configuracoes', label: 'Configurações', icon: Settings },
]

export function Sidebar({ userName }: { userName: string }) {
  const pathname = usePathname()
  const router = useRouter()

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-60 flex flex-col border-r border-zinc-800" style={{ background: 'var(--sidebar-bg)' }}>
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-zinc-800/60">
        <Swords className="w-6 h-6 text-[rgb(255,70,85)]" />
        <span className="font-[var(--font-display)] text-sm font-bold tracking-tight text-white">
          Mentoria CRM
        </span>
      </div>

      <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
        {navItems.map(item => {
          const isActive = pathname === item.href ||
            (item.href !== '/' && pathname.startsWith(item.href))
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                isActive
                  ? 'bg-[rgb(255,70,85,0.12)] text-[rgb(255,70,85)]'
                  : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200'
              }`}
            >
              <item.icon className={`w-4 h-4 ${isActive ? 'opacity-100' : 'opacity-60'}`} />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="border-t border-zinc-800/60 p-3">
        <div className="flex items-center gap-2.5 px-2 mb-2">
          <div className="w-8 h-8 rounded-full bg-[rgb(255,70,85,0.12)] flex items-center justify-center text-xs font-semibold text-[rgb(255,70,85)]">
            {userName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-medium text-zinc-200 truncate">{userName}</div>
            <div className="text-[11px] text-zinc-500">Admin</div>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 w-full px-3 py-1.5 rounded-lg text-xs text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sair
        </button>
      </div>
    </aside>
  )
}
