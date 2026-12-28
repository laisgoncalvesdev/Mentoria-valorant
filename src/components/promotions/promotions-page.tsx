'use client'

import { useState, useTransition } from 'react'
import { Plus, Trash2, Percent, ToggleLeft, ToggleRight, X } from 'lucide-react'
import type { Promotion } from '@/types/database'
import { createPromotion, togglePromotion, deletePromotion } from '@/actions/promotions'
import { formatMoney, formatDate } from '@/lib/utils'

export function PromotionsPage({ promotions }: { promotions: Promotion[] }) {
  const [modalOpen, setModalOpen] = useState(false)
  const [pending, startTransition] = useTransition()

  function handleToggle(id: string, active: boolean) {
    startTransition(async () => { try { await togglePromotion(id, active) } catch(e) { alert(e instanceof Error ? e.message : 'Erro') } })
  }

  function handleDelete(id: string) {
    if (!confirm('Excluir esta promoção?')) return
    startTransition(async () => { try { await deletePromotion(id) } catch(e) { alert(e instanceof Error ? e.message : 'Erro') } })
  }

  return (
    <>
      <div className="flex items-center justify-end mb-4">
        <button onClick={() => setModalOpen(true)} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[rgb(255,70,85)] hover:bg-[rgb(230,62,77)] text-white text-sm font-medium transition-colors">
          <Plus className="w-4 h-4" /> Nova Promoção
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {promotions.length === 0 ? (
          <div className="col-span-full text-center py-12 text-sm text-zinc-500">Nenhuma promoção cadastrada.</div>
        ) : promotions.map(p => (
          <div key={p.id} className={`rounded-xl border p-5 ${p.is_active ? 'border-zinc-800 bg-zinc-900/50' : 'border-zinc-800/50 bg-zinc-900/20 opacity-60'}`}>
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-purple-500/15 flex items-center justify-center">
                  <Percent className="w-4 h-4 text-purple-400" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-zinc-200">{p.name}</h3>
                  <span className="text-[11px] font-mono text-[rgb(255,70,85)] bg-[rgb(255,70,85,0.12)] px-1.5 py-0.5 rounded">{p.code}</span>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => handleToggle(p.id, p.is_active)} className="p-1.5 rounded text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800 transition-colors" title={p.is_active ? 'Desativar' : 'Ativar'}>
                  {p.is_active ? <ToggleRight className="w-4 h-4 text-green-400" /> : <ToggleLeft className="w-4 h-4" />}
                </button>
                <button onClick={() => handleDelete(p.id)} className="p-1.5 rounded text-zinc-500 hover:text-red-400 hover:bg-zinc-800 transition-colors">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="text-lg font-bold text-white mb-2" style={{ fontFamily: 'var(--font-display)' }}>
              {p.discount_type === 'percentage' ? `${p.discount_value}%` : formatMoney(Number(p.discount_value))} de desconto
            </div>

            <div className="space-y-1 text-xs text-zinc-500">
              <div>Início: {formatDate(p.start_date)}</div>
              {p.end_date && <div>Fim: {formatDate(p.end_date)}</div>}
              <div>Usos: {p.current_uses}{p.max_uses ? `/${p.max_uses}` : ''}</div>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && <PromoModal onClose={() => setModalOpen(false)} />}
    </>
  )
}

function PromoModal({ onClose }: { onClose: () => void }) {
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState('')

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      try { await createPromotion(formData); onClose() }
      catch { setError('Erro ao salvar. Código pode já existir.') }
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-xl border border-zinc-800 bg-zinc-900 p-6" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold" style={{ fontFamily: 'var(--font-display)' }}>Nova Promoção</h2>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300"><X className="w-4 h-4" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Nome *</label>
              <input name="name" required className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-[rgb(255,70,85)]" />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Código *</label>
              <input name="code" required placeholder="EX: PROMO10" className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 uppercase placeholder:text-zinc-600 focus:outline-none focus:border-[rgb(255,70,85)]" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Descrição</label>
            <input name="description" className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-[rgb(255,70,85)]" />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Tipo *</label>
              <select name="discount_type" required className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-[rgb(255,70,85)]">
                <option value="percentage">%</option>
                <option value="fixed">R$</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Valor *</label>
              <input type="number" step="0.01" name="discount_value" required className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-[rgb(255,70,85)]" />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Limite usos</label>
              <input type="number" name="max_uses" placeholder="∞" className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-[rgb(255,70,85)]" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Data início *</label>
              <input type="date" name="start_date" required defaultValue={new Date().toISOString().split('T')[0]} className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-[rgb(255,70,85)]" />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Data fim</label>
              <input type="date" name="end_date" className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-[rgb(255,70,85)]" />
            </div>
          </div>
          {error && <div className="text-sm text-red-400 bg-red-400/10 px-3 py-2 rounded-lg">{error}</div>}
          <div className="flex gap-2 justify-end pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg text-sm text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors">Cancelar</button>
            <button type="submit" disabled={pending} className="px-4 py-2 rounded-lg text-sm font-medium bg-[rgb(255,70,85)] hover:bg-[rgb(230,62,77)] text-white transition-colors disabled:opacity-50">
              {pending ? 'Salvando...' : 'Criar Promoção'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
