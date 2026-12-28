'use client'

import { useState, useTransition } from 'react'
import { X } from 'lucide-react'
import { createLead, updateLead } from '@/actions/leads'
import type { Lead, LeadStage } from '@/types/database'
import { LEAD_STAGE_LABELS, VALORANT_RANKS } from '@/types/database'
import { LEAD_SOURCES, REGIONS } from '@/lib/constants'

interface LeadModalProps {
  lead?: Lead | null
  onClose: () => void
}

export function LeadModal({ lead, onClose }: LeadModalProps) {
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState('')
  const isEditing = !!lead

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    const formData = new FormData(e.currentTarget)

    startTransition(async () => {
      try {
        if (isEditing) {
          await updateLead(lead.id, formData)
        } else {
          await createLead(formData)
        }
        onClose()
      } catch {
        setError('Erro ao salvar. Tente novamente.')
      }
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl border border-zinc-800 bg-zinc-900 p-6"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold" style={{ fontFamily: 'var(--font-display)' }}>
            {isEditing ? 'Editar Lead' : 'Novo Lead'}
          </h2>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Nome *" name="name" defaultValue={lead?.name} required />

          <div className="grid grid-cols-2 gap-3">
            <Field label="Discord" name="discord" defaultValue={lead?.discord} />
            <Field label="WhatsApp" name="whatsapp" defaultValue={lead?.whatsapp} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="E-mail" name="email" type="email" defaultValue={lead?.email} />
            <Field label="Nick Valorant" name="valorant_nickname" defaultValue={lead?.valorant_nickname} />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <SelectField label="Rank Atual" name="current_rank" defaultValue={lead?.current_rank} options={VALORANT_RANKS as unknown as string[]} />
            <SelectField label="Rank Desejado" name="desired_rank" defaultValue={lead?.desired_rank} options={VALORANT_RANKS as unknown as string[]} />
            <SelectField label="Região" name="region" defaultValue={lead?.region} options={[...REGIONS]} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <SelectField label="Origem" name="source" defaultValue={lead?.source} options={[...LEAD_SOURCES]} />
            <SelectField
              label="Etapa"
              name="stage"
              defaultValue={lead?.stage || 'new'}
              options={Object.keys(LEAD_STAGE_LABELS)}
              labels={LEAD_STAGE_LABELS}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Observações</label>
            <textarea
              name="notes"
              defaultValue={lead?.notes ?? ''}
              rows={3}
              className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-[rgb(255,70,85)] resize-none"
            />
          </div>

          {error && (
            <div className="text-sm text-red-400 bg-red-400/10 px-3 py-2 rounded-lg">{error}</div>
          )}

          <div className="flex gap-2 justify-end pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={pending}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-[rgb(255,70,85)] hover:bg-[rgb(230,62,77)] text-white transition-colors disabled:opacity-50"
            >
              {pending ? 'Salvando...' : isEditing ? 'Salvar' : 'Criar Lead'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function Field({
  label, name, defaultValue, type = 'text', required = false,
}: {
  label: string; name: string; defaultValue?: string | null; type?: string; required?: boolean
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-zinc-400 mb-1.5">{label}</label>
      <input
        type={type}
        name={name}
        defaultValue={defaultValue ?? ''}
        required={required}
        className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-[rgb(255,70,85)]"
      />
    </div>
  )
}

function SelectField({
  label, name, defaultValue, options, labels,
}: {
  label: string; name: string; defaultValue?: string | null; options: string[]; labels?: Record<string, string>
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-zinc-400 mb-1.5">{label}</label>
      <select
        name={name}
        defaultValue={defaultValue ?? ''}
        className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-[rgb(255,70,85)]"
      >
        <option value="">—</option>
        {options.map(opt => (
          <option key={opt} value={opt}>{labels?.[opt] ?? opt}</option>
        ))}
      </select>
    </div>
  )
}
