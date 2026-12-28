export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import { formatMoney } from '@/lib/utils'
import { Users, UserCheck, DollarSign, TrendingUp } from 'lucide-react'

function StatCard({
  title,
  value,
  icon: Icon,
  accent = false,
}: {
  title: string
  value: string
  icon: React.ComponentType<{ className?: string }>
  accent?: boolean
}) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
      <div className="flex items-center gap-3 mb-3">
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${
          accent ? 'bg-[rgb(255,70,85,0.12)]' : 'bg-zinc-800'
        }`}>
          <Icon className={`w-4 h-4 ${accent ? 'text-[rgb(255,70,85)]' : 'text-zinc-400'}`} />
        </div>
        <span className="text-xs font-medium text-zinc-500">{title}</span>
      </div>
      <div className="text-2xl font-bold tracking-tight" style={{ fontFamily: 'var(--font-display)' }}>
        {value}
      </div>
    </div>
  )
}

export default async function DashboardPage() {
  let totalLeads = 0
  let activeStudents = 0
  let totalRevenue = 0
  let monthlyIncome = 0
  let recentLeads: { id: string; name: string; stage: string; created_at: string }[] = []
  let recentSales: Record<string, unknown>[] = []

  try {
    const supabase = await createClient()

    const [leadsRes, studentsRes, salesRes, transactionsRes, recentLeadsRes, recentSalesRes] = await Promise.all([
      supabase.from('leads').select('id', { count: 'exact', head: true }),
      supabase.from('students').select('id', { count: 'exact', head: true }).eq('status', 'active'),
      supabase.from('sales').select('final_price'),
      supabase.from('financial_transactions').select('type, amount'),
      supabase.from('leads').select('id, name, stage, created_at').order('created_at', { ascending: false }).limit(5),
      supabase.from('sales').select('*, students(name)').order('sale_date', { ascending: false }).limit(5),
    ])

    totalLeads = leadsRes.count ?? 0
    activeStudents = studentsRes.count ?? 0
    totalRevenue = (salesRes.data ?? []).reduce((sum, s) => sum + Number(s.final_price), 0)
    monthlyIncome = (transactionsRes.data ?? [])
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + Number(t.amount), 0)
    recentLeads = recentLeadsRes.data ?? []
    recentSales = recentSalesRes.data ?? []
  } catch (e) {
    console.error('Dashboard error:', e)
  }

  const stageColors: Record<string, string> = {
    new: 'bg-blue-500/15 text-blue-400',
    first_contact: 'bg-yellow-500/15 text-yellow-400',
    waiting_response: 'bg-orange-500/15 text-orange-400',
    talking: 'bg-purple-500/15 text-purple-400',
    negotiating: 'bg-cyan-500/15 text-cyan-400',
    converted: 'bg-green-500/15 text-green-400',
    lost: 'bg-red-500/15 text-red-400',
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total de Leads" value={String(totalLeads)} icon={Users} />
        <StatCard title="Alunos Ativos" value={String(activeStudents)} icon={UserCheck} />
        <StatCard title="Receita Total" value={formatMoney(totalRevenue)} icon={DollarSign} accent />
        <StatCard title="Entradas do Mês" value={formatMoney(monthlyIncome)} icon={TrendingUp} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
          <h2 className="text-sm font-semibold mb-4" style={{ fontFamily: 'var(--font-display)' }}>
            Leads Recentes
          </h2>
          {recentLeads.length === 0 ? (
            <p className="text-sm text-zinc-500">Nenhum lead cadastrado ainda.</p>
          ) : (
            <div className="space-y-3">
              {recentLeads.map((l: { id: string; name: string; stage: string; created_at: string }) => (
                <div key={l.id} className="flex items-center justify-between">
                  <span className="text-sm text-zinc-200">{l.name}</span>
                  <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${stageColors[l.stage] ?? 'bg-zinc-700 text-zinc-400'}`}>{l.stage}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
          <h2 className="text-sm font-semibold mb-4" style={{ fontFamily: 'var(--font-display)' }}>
            Vendas Recentes
          </h2>
          {recentSales.length === 0 ? (
            <p className="text-sm text-zinc-500">Nenhuma venda registrada ainda.</p>
          ) : (
            <div className="space-y-3">
              {recentSales.map((s: Record<string, unknown>) => (
                <div key={s.id as string} className="flex items-center justify-between">
                  <span className="text-sm text-zinc-200">{(s.students as { name: string } | null)?.name ?? '—'}</span>
                  <span className="text-sm font-medium text-green-400">{formatMoney(Number(s.final_price))}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
