'use client'

import { useState, useTransition } from 'react'
import { Plus, Edit, Trash2, Package } from 'lucide-react'
import type { Plan } from '@/types/database'
import { deletePlan } from '@/actions/plans'
import { PlanModal } from './plan-modal'
import { formatMoney } from '@/lib/utils'

export function PlansList({ plans }: { plans: Plan[] }) {
  const [modalOpen, setModalOpen] = useState(false)
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null)
  const [pending, startTransition] = useTransition()

  function handleDelete(id: string) {
    if (!confirm('Excluir este plano?')) return
    startTransition(async () => {
      try { await deletePlan(id) } catch(e) { alert(e instanceof Error ? e.message : 'Erro') }
    })
  }

  return (
    <>
      <div className="flex items-center justify-end mb-4">
        <button
          onClick={() => { setEditingPlan(null); setModalOpen(true) }}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[rgb(255,70,85)] hover:bg-[rgb(230,62,77)] text-white text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" /> Novo Plano
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {plans.length === 0 ? (
          <div className="col-span-full text-center py-12 text-sm text-zinc-500">
            Nenhum plano cadastrado ainda.
          </div>
        ) : (
          plans.map(plan => (
            <div key={plan.id} className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5 flex flex-col">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-[rgb(255,70,85,0.12)] flex items-center justify-center">
                    <Package className="w-4 h-4 text-[rgb(255,70,85)]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-zinc-200">{plan.name}</h3>
                    {!plan.is_active && (
                      <span className="text-[10px] text-zinc-500 bg-zinc-800 px-1.5 py-0.5 rounded">Inativo</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => { setEditingPlan(plan); setModalOpen(true) }} className="p-1.5 rounded text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800 transition-colors">
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleDelete(plan.id)} className="p-1.5 rounded text-zinc-500 hover:text-red-400 hover:bg-zinc-800 transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="text-2xl font-bold text-white mb-2" style={{ fontFamily: 'var(--font-display)' }}>
                {formatMoney(Number(plan.price))}
              </div>

              <div className="space-y-1 text-xs text-zinc-400 mb-3">
                <div>{plan.duration_months} {plan.duration_months === 1 ? 'mês' : 'meses'}</div>
                {plan.sessions_count && <div>{plan.sessions_count} sessões</div>}
              </div>

              {plan.description && (
                <p className="text-xs text-zinc-500 mt-auto pt-3 border-t border-zinc-800/60">{plan.description}</p>
              )}
            </div>
          ))
        )}
      </div>

      {modalOpen && (
        <PlanModal plan={editingPlan} onClose={() => { setModalOpen(false); setEditingPlan(null) }} />
      )}
    </>
  )
}
