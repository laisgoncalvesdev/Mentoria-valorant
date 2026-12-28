'use client'

import { useState, useTransition } from 'react'
import { X } from 'lucide-react'
import { createPlan, updatePlan } from '@/actions/plans'
import type { Plan } from '@/types/database'

interface PlanModalProps {
  plan?: Plan | null
  onClose: () => void
}

export function PlanModal({ plan, onClose }: PlanModalProps) {
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState('')
  const isEditing = !!plan

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    const formData = new FormData(e.currentTarget)

    startTransition(async () => {
      try {
        if (isEditing) {
          await updatePlan(plan.id, formData)
        } else {
          await createPlan(formData)
        }
        onClose()
      } catch {
        setError('Erro ao salvar. Tente novamente.')
      }
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-xl border border-zinc-800 bg-zinc-900 p-6" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold" style={{ fontFamily: 'var(--font-display)' }}>
            {isEditing ? 'Editar Plano' : 'Novo Plano'}
          </h2>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300"><X className="w-4 h-4" /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Nome do Plano *</label>
            <input name="name" defaultValue={plan?.name} required className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-[rgb(255,70,85)]" />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Descrição</label>
            <textarea name="description" defaultValue={plan?.description ?? ''} rows={2} className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-[rgb(255,70,85)] resize-none" />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Preço (R$) *</label>
              <input type="number" step="0.01" name="price" defaultValue={plan?.price} required className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-[rgb(255,70,85)]" />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Duração (meses)</label>
              <input type="number" name="duration_months" defaultValue={plan?.duration_months ?? 1} min={1} className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-[rgb(255,70,85)]" />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Sessões</label>
              <input type="number" name="sessions_count" defaultValue={plan?.sessions_count ?? ''} className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-[rgb(255,70,85)]" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Benefícios</label>
            <textarea name="benefits" defaultValue={plan?.benefits ?? ''} rows={2} placeholder="Um por linha" className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-[rgb(255,70,85)] resize-none" />
          </div>

          <div className="flex items-center gap-2">
            <input type="hidden" name="is_active" value={plan?.is_active === false ? 'false' : 'true'} />
            <label className="flex items-center gap-2 text-sm text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                defaultChecked={plan?.is_active !== false}
                onChange={e => {
                  const hidden = e.target.closest('form')?.querySelector('input[name="is_active"]') as HTMLInputElement
                  if (hidden) hidden.value = e.target.checked ? 'true' : 'false'
                }}
                className="rounded border-zinc-700 bg-zinc-800 text-[rgb(255,70,85)] focus:ring-[rgb(255,70,85)]"
              />
              Plano ativo
            </label>
          </div>

          {error && <div className="text-sm text-red-400 bg-red-400/10 px-3 py-2 rounded-lg">{error}</div>}

          <div className="flex gap-2 justify-end pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg text-sm text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors">Cancelar</button>
            <button type="submit" disabled={pending} className="px-4 py-2 rounded-lg text-sm font-medium bg-[rgb(255,70,85)] hover:bg-[rgb(230,62,77)] text-white transition-colors disabled:opacity-50">
              {pending ? 'Salvando...' : isEditing ? 'Salvar' : 'Criar Plano'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
