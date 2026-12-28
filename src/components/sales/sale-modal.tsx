'use client'

import { useState, useTransition } from 'react'
import { X } from 'lucide-react'
import { createSale } from '@/actions/sales'
import type { Student, Plan } from '@/types/database'
import { PAYMENT_METHODS } from '@/lib/constants'
import { formatMoney } from '@/lib/utils'

export function SaleModal({
  students, plans, onClose,
}: {
  students: Student[]; plans: Plan[]; onClose: () => void
}) {
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState('')
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null)
  const [discount, setDiscount] = useState(0)

  const finalPrice = selectedPlan ? Number(selectedPlan.price) - discount : 0

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    const formData = new FormData(e.currentTarget)
    formData.set('original_price', String(selectedPlan?.price || 0))
    formData.set('discount_amount', String(discount))

    startTransition(async () => {
      try {
        await createSale(formData)
        onClose()
      } catch {
        setError('Erro ao registrar venda. Verifique os dados.')
      }
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-xl border border-zinc-800 bg-zinc-900 p-6" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold" style={{ fontFamily: 'var(--font-display)' }}>Nova Venda</h2>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300"><X className="w-4 h-4" /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Aluno *</label>
            <select name="student_id" required className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-[rgb(255,70,85)]">
              <option value="">Selecione...</option>
              {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Plano *</label>
            <select
              name="plan_id"
              required
              onChange={e => setSelectedPlan(plans.find(p => p.id === e.target.value) ?? null)}
              className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-[rgb(255,70,85)]"
            >
              <option value="">Selecione...</option>
              {plans.filter(p => p.is_active).map(p => (
                <option key={p.id} value={p.id}>{p.name} — {formatMoney(Number(p.price))}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Desconto (R$)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={discount || ''}
                onChange={e => setDiscount(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-[rgb(255,70,85)]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Parcelas</label>
              <input type="number" name="installments" defaultValue={1} min={1} max={12} className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-[rgb(255,70,85)]" />
            </div>
          </div>

          {selectedPlan && (
            <div className="flex items-center justify-between px-3 py-2.5 rounded-lg bg-zinc-800/50 border border-zinc-700/50">
              <span className="text-xs text-zinc-400">Valor final:</span>
              <span className="text-sm font-bold text-white">{formatMoney(finalPrice)}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Forma de Pagamento</label>
              <select name="payment_method" className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-[rgb(255,70,85)]">
                <option value="">—</option>
                {PAYMENT_METHODS.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Data da Venda</label>
              <input type="date" name="sale_date" defaultValue={new Date().toISOString().split('T')[0]} className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-[rgb(255,70,85)]" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Observações</label>
            <textarea name="notes" rows={2} className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-[rgb(255,70,85)] resize-none" />
          </div>

          {error && <div className="text-sm text-red-400 bg-red-400/10 px-3 py-2 rounded-lg">{error}</div>}

          <div className="flex gap-2 justify-end pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg text-sm text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors">Cancelar</button>
            <button type="submit" disabled={pending} className="px-4 py-2 rounded-lg text-sm font-medium bg-[rgb(255,70,85)] hover:bg-[rgb(230,62,77)] text-white transition-colors disabled:opacity-50">
              {pending ? 'Salvando...' : 'Registrar Venda'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
