'use client'

import { useState, useTransition } from 'react'
import { Plus, Trash2, TrendingUp, TrendingDown, Target } from 'lucide-react'
import type { FinancialTransaction, FinancialGoal } from '@/types/database'
import { createTransaction, deleteTransaction } from '@/actions/financial'
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES } from '@/lib/constants'
import { formatMoney, formatDate } from '@/lib/utils'

export function FinancialPage({
  transactions, goals,
}: {
  transactions: FinancialTransaction[]; goals: FinancialGoal[]
}) {
  const [modalOpen, setModalOpen] = useState(false)
  const [pending, startTransition] = useTransition()

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0)
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0)
  const profit = totalIncome - totalExpense

  function handleDelete(id: string) {
    if (!confirm('Excluir esta transação?')) return
    startTransition(async () => { try { await deleteTransaction(id) } catch(e) { alert(e instanceof Error ? e.message : 'Erro') } })
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-8 h-8 rounded-lg bg-green-500/15 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-green-400" />
            </div>
            <span className="text-xs font-medium text-zinc-500">Receitas</span>
          </div>
          <div className="text-xl font-bold text-green-400" style={{ fontFamily: 'var(--font-display)' }}>{formatMoney(totalIncome)}</div>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-8 h-8 rounded-lg bg-red-500/15 flex items-center justify-center">
              <TrendingDown className="w-4 h-4 text-red-400" />
            </div>
            <span className="text-xs font-medium text-zinc-500">Despesas</span>
          </div>
          <div className="text-xl font-bold text-red-400" style={{ fontFamily: 'var(--font-display)' }}>{formatMoney(totalExpense)}</div>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-8 h-8 rounded-lg bg-[rgb(255,70,85,0.12)] flex items-center justify-center">
              <Target className="w-4 h-4 text-[rgb(255,70,85)]" />
            </div>
            <span className="text-xs font-medium text-zinc-500">Lucro</span>
          </div>
          <div className={`text-xl font-bold ${profit >= 0 ? 'text-green-400' : 'text-red-400'}`} style={{ fontFamily: 'var(--font-display)' }}>{formatMoney(profit)}</div>
        </div>
      </div>

      <div className="flex items-center justify-end mb-4">
        <button onClick={() => setModalOpen(true)} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[rgb(255,70,85)] hover:bg-[rgb(230,62,77)] text-white text-sm font-medium transition-colors">
          <Plus className="w-4 h-4" /> Nova Transação
        </button>
      </div>

      <div className="rounded-xl border border-zinc-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900/50">
              <th className="text-left px-4 py-3 text-xs font-medium text-zinc-500">Tipo</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-zinc-500">Categoria</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-zinc-500">Descrição</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-zinc-500">Valor</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-zinc-500">Data</th>
              <th className="text-right px-4 py-3 text-xs font-medium text-zinc-500">Ações</th>
            </tr>
          </thead>
          <tbody>
            {transactions.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-12 text-sm text-zinc-500">Nenhuma transação registrada.</td></tr>
            ) : (
              transactions.map(t => (
                <tr key={t.id} className="border-b border-zinc-800/50 hover:bg-zinc-900/30 transition-colors">
                  <td className="px-4 py-3">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-medium ${t.type === 'income' ? 'bg-green-500/15 text-green-400' : 'bg-red-500/15 text-red-400'}`}>
                      {t.type === 'income' ? 'Entrada' : 'Saída'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-zinc-400">{t.category}</td>
                  <td className="px-4 py-3 text-zinc-200">{t.description}</td>
                  <td className={`px-4 py-3 font-medium ${t.type === 'income' ? 'text-green-400' : 'text-red-400'}`}>
                    {t.type === 'income' ? '+' : '-'}{formatMoney(Number(t.amount))}
                  </td>
                  <td className="px-4 py-3 text-zinc-400">{formatDate(t.date)}</td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => handleDelete(t.id)} className="p-1.5 rounded text-zinc-500 hover:text-red-400 hover:bg-zinc-800 transition-colors">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && <TransactionModal onClose={() => setModalOpen(false)} />}
    </>
  )
}

function TransactionModal({ onClose }: { onClose: () => void }) {
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState('')
  const [type, setType] = useState<'income' | 'expense'>('income')

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    const formData = new FormData(e.currentTarget)
    formData.set('type', type)

    startTransition(async () => {
      try {
        await createTransaction(formData)
        onClose()
      } catch { setError('Erro ao salvar.') }
    })
  }

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-xl border border-zinc-800 bg-zinc-900 p-6" onClick={e => e.stopPropagation()}>
        <h2 className="text-base font-semibold mb-5" style={{ fontFamily: 'var(--font-display)' }}>Nova Transação</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex gap-2">
            <button type="button" onClick={() => setType('income')} className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${type === 'income' ? 'bg-green-500/15 text-green-400 border border-green-500/30' : 'bg-zinc-800 text-zinc-500 border border-zinc-700'}`}>Entrada</button>
            <button type="button" onClick={() => setType('expense')} className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${type === 'expense' ? 'bg-red-500/15 text-red-400 border border-red-500/30' : 'bg-zinc-800 text-zinc-500 border border-zinc-700'}`}>Saída</button>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Categoria *</label>
            <select name="category" required className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-[rgb(255,70,85)]">
              <option value="">Selecione...</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Descrição *</label>
            <input name="description" required className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-[rgb(255,70,85)]" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Valor (R$) *</label>
              <input type="number" step="0.01" name="amount" required className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-[rgb(255,70,85)]" />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Data</label>
              <input type="date" name="date" defaultValue={new Date().toISOString().split('T')[0]} className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-[rgb(255,70,85)]" />
            </div>
          </div>

          {error && <div className="text-sm text-red-400 bg-red-400/10 px-3 py-2 rounded-lg">{error}</div>}

          <div className="flex gap-2 justify-end pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg text-sm text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors">Cancelar</button>
            <button type="submit" disabled={pending} className="px-4 py-2 rounded-lg text-sm font-medium bg-[rgb(255,70,85)] hover:bg-[rgb(230,62,77)] text-white transition-colors disabled:opacity-50">
              {pending ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
