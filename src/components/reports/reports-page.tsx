'use client'

import { useState } from 'react'
import { Download, Users, DollarSign, TrendingUp, FileText } from 'lucide-react'
import type { Student, Sale, Payment, FinancialTransaction, Lead } from '@/types/database'
import { LEAD_STAGE_LABELS } from '@/types/database'
import { formatMoney, formatDate } from '@/lib/utils'

type SaleWithRelations = Sale & { students: { name: string } | null; plans: { name: string } | null }

function downloadCSV(filename: string, headers: string[], rows: string[][]) {
  const bom = '\uFEFF'
  const csv = bom + [headers.join(';'), ...rows.map(r => r.join(';'))].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = filename; a.click()
  URL.revokeObjectURL(url)
}

export function ReportsPage({
  students, sales, payments, transactions, leads,
}: {
  students: Student[]; sales: SaleWithRelations[]; payments: Payment[];
  transactions: FinancialTransaction[]; leads: Lead[]
}) {
  const [tab, setTab] = useState<'overview' | 'leads' | 'sales' | 'financial'>('overview')

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0)
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0)
  const totalSales = sales.reduce((s, sale) => s + Number(sale.final_price), 0)
  const activeStudents = students.filter(s => s.status === 'active').length
  const pendingPayments = payments.filter(p => p.status === 'pending')

  function exportLeads() {
    downloadCSV('leads.csv',
      ['Nome', 'Discord', 'Rank Atual', 'Rank Desejado', 'Estágio', 'Fonte', 'Data'],
      leads.map(l => [l.name, l.discord || '', l.current_rank || '', l.desired_rank || '', LEAD_STAGE_LABELS[l.stage], l.source || '', formatDate(l.created_at)])
    )
  }

  function exportSales() {
    downloadCSV('vendas.csv',
      ['Aluno', 'Plano', 'Valor Original', 'Desconto', 'Valor Final', 'Parcelas', 'Status', 'Data'],
      sales.map(s => [s.students?.name || '', s.plans?.name || '', String(s.original_price), String(s.discount_amount), String(s.final_price), String(s.installments), s.payment_status, formatDate(s.sale_date)])
    )
  }

  function exportFinancial() {
    downloadCSV('financeiro.csv',
      ['Tipo', 'Categoria', 'Descrição', 'Valor', 'Data', 'Status'],
      transactions.map(t => [t.type === 'income' ? 'Entrada' : 'Saída', t.category, t.description, String(t.amount), formatDate(t.date), t.status])
    )
  }

  const tabs = [
    { id: 'overview' as const, label: 'Visão Geral', icon: FileText },
    { id: 'leads' as const, label: 'Leads', icon: Users },
    { id: 'sales' as const, label: 'Vendas', icon: DollarSign },
    { id: 'financial' as const, label: 'Financeiro', icon: TrendingUp },
  ]

  return (
    <>
      <div className="flex gap-1 mb-6 p-1 bg-zinc-900 rounded-xl border border-zinc-800 w-fit">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${tab === t.id ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}>
            <t.icon className="w-3.5 h-3.5" /> {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard label="Total Leads" value={String(leads.length)} />
            <StatCard label="Alunos Ativos" value={String(activeStudents)} />
            <StatCard label="Receita Vendas" value={formatMoney(totalSales)} />
            <StatCard label="Lucro" value={formatMoney(totalIncome - totalExpense)} positive={totalIncome >= totalExpense} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
              <h3 className="text-sm font-semibold text-zinc-400 mb-3">Leads por Estágio</h3>
              {Object.entries(LEAD_STAGE_LABELS).map(([stage, label]) => {
                const count = leads.filter(l => l.stage === stage).length
                const pct = leads.length > 0 ? (count / leads.length) * 100 : 0
                return (
                  <div key={stage} className="flex items-center gap-3 mb-2">
                    <span className="text-xs text-zinc-500 w-24 truncate">{label}</span>
                    <div className="flex-1 h-2 rounded-full bg-zinc-800 overflow-hidden">
                      <div className="h-full rounded-full bg-[rgb(255,70,85)]" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-xs text-zinc-400 w-6 text-right">{count}</span>
                  </div>
                )
              })}
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
              <h3 className="text-sm font-semibold text-zinc-400 mb-3">Pagamentos Pendentes</h3>
              {pendingPayments.length === 0 ? (
                <p className="text-xs text-zinc-600">Nenhum pagamento pendente.</p>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {pendingPayments.slice(0, 10).map(p => (
                    <div key={p.id} className="flex items-center justify-between text-xs">
                      <span className="text-zinc-400">Parcela {p.installment_number} — Venc: {formatDate(p.due_date)}</span>
                      <span className="text-yellow-400 font-medium">{formatMoney(Number(p.amount))}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'leads' && (
        <div>
          <div className="flex justify-end mb-4">
            <button onClick={exportLeads} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white text-sm font-medium transition-colors">
              <Download className="w-4 h-4" /> Exportar CSV
            </button>
          </div>
          <div className="rounded-xl border border-zinc-800 overflow-hidden">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-zinc-800 bg-zinc-900/50">
                <th className="text-left px-4 py-3 text-xs font-medium text-zinc-500">Nome</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-zinc-500">Rank</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-zinc-500">Estágio</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-zinc-500">Fonte</th>
              </tr></thead>
              <tbody>
                {leads.map(l => (
                  <tr key={l.id} className="border-b border-zinc-800/50"><td className="px-4 py-3 text-zinc-200">{l.name}</td><td className="px-4 py-3 text-zinc-400">{l.current_rank || '—'}</td><td className="px-4 py-3 text-zinc-400">{LEAD_STAGE_LABELS[l.stage]}</td><td className="px-4 py-3 text-zinc-400">{l.source || '—'}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'sales' && (
        <div>
          <div className="flex justify-end mb-4">
            <button onClick={exportSales} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white text-sm font-medium transition-colors">
              <Download className="w-4 h-4" /> Exportar CSV
            </button>
          </div>
          <div className="rounded-xl border border-zinc-800 overflow-hidden">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-zinc-800 bg-zinc-900/50">
                <th className="text-left px-4 py-3 text-xs font-medium text-zinc-500">Aluno</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-zinc-500">Plano</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-zinc-500">Valor</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-zinc-500">Status</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-zinc-500">Data</th>
              </tr></thead>
              <tbody>
                {sales.map(s => (
                  <tr key={s.id} className="border-b border-zinc-800/50"><td className="px-4 py-3 text-zinc-200">{s.students?.name || '—'}</td><td className="px-4 py-3 text-zinc-400">{s.plans?.name || '—'}</td><td className="px-4 py-3 text-zinc-200">{formatMoney(Number(s.final_price))}</td><td className="px-4 py-3 text-zinc-400">{s.payment_status}</td><td className="px-4 py-3 text-zinc-400">{formatDate(s.sale_date)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'financial' && (
        <div>
          <div className="flex justify-end mb-4">
            <button onClick={exportFinancial} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white text-sm font-medium transition-colors">
              <Download className="w-4 h-4" /> Exportar CSV
            </button>
          </div>
          <div className="rounded-xl border border-zinc-800 overflow-hidden">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-zinc-800 bg-zinc-900/50">
                <th className="text-left px-4 py-3 text-xs font-medium text-zinc-500">Tipo</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-zinc-500">Categoria</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-zinc-500">Descrição</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-zinc-500">Valor</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-zinc-500">Data</th>
              </tr></thead>
              <tbody>
                {transactions.map(t => (
                  <tr key={t.id} className="border-b border-zinc-800/50"><td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${t.type === 'income' ? 'bg-green-500/15 text-green-400' : 'bg-red-500/15 text-red-400'}`}>{t.type === 'income' ? 'Entrada' : 'Saída'}</span></td><td className="px-4 py-3 text-zinc-400">{t.category}</td><td className="px-4 py-3 text-zinc-200">{t.description}</td><td className={`px-4 py-3 font-medium ${t.type === 'income' ? 'text-green-400' : 'text-red-400'}`}>{formatMoney(Number(t.amount))}</td><td className="px-4 py-3 text-zinc-400">{formatDate(t.date)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  )
}

function StatCard({ label, value, positive }: { label: string; value: string; positive?: boolean }) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
      <div className="text-xs font-medium text-zinc-500 mb-1">{label}</div>
      <div className={`text-lg font-bold ${positive === false ? 'text-red-400' : 'text-zinc-100'}`} style={{ fontFamily: 'var(--font-display)' }}>{value}</div>
    </div>
  )
}
