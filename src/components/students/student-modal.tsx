'use client'

import { useState, useTransition } from 'react'
import { X } from 'lucide-react'
import { createStudent, updateStudent } from '@/actions/students'
import type { Student } from '@/types/database'
import { STUDENT_STATUS_LABELS, VALORANT_RANKS } from '@/types/database'

interface StudentModalProps {
  student?: Student | null
  onClose: () => void
}

export function StudentModal({ student, onClose }: StudentModalProps) {
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState('')
  const isEditing = !!student

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    const formData = new FormData(e.currentTarget)

    startTransition(async () => {
      try {
        if (isEditing) {
          await updateStudent(student.id, formData)
        } else {
          await createStudent(formData)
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
            {isEditing ? 'Editar Aluno' : 'Novo Aluno'}
          </h2>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Nome *</label>
              <input name="name" defaultValue={student?.name} required className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-[rgb(255,70,85)]" />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Nick Valorant</label>
              <input name="nickname" defaultValue={student?.nickname ?? ''} className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-[rgb(255,70,85)]" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Discord</label>
              <input name="discord" defaultValue={student?.discord ?? ''} className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-[rgb(255,70,85)]" />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">WhatsApp</label>
              <input name="whatsapp" defaultValue={student?.whatsapp ?? ''} className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-[rgb(255,70,85)]" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Rank Inicial</label>
              <select name="initial_rank" defaultValue={student?.initial_rank ?? ''} className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-[rgb(255,70,85)]">
                <option value="">—</option>
                {VALORANT_RANKS.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Rank Atual</label>
              <select name="current_rank" defaultValue={student?.current_rank ?? ''} className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-[rgb(255,70,85)]">
                <option value="">—</option>
                {VALORANT_RANKS.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Rank Desejado</label>
              <select name="desired_rank" defaultValue={student?.desired_rank ?? ''} className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-[rgb(255,70,85)]">
                <option value="">—</option>
                {VALORANT_RANKS.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Data de Matrícula</label>
              <input type="date" name="enrollment_date" defaultValue={student?.enrollment_date ?? new Date().toISOString().split('T')[0]} className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-[rgb(255,70,85)]" />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Status</label>
              <select name="status" defaultValue={student?.status ?? 'active'} className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-[rgb(255,70,85)]">
                {Object.entries(STUDENT_STATUS_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Observações</label>
            <textarea name="notes" defaultValue={student?.notes ?? ''} rows={3} className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-[rgb(255,70,85)] resize-none" />
          </div>

          {error && (
            <div className="text-sm text-red-400 bg-red-400/10 px-3 py-2 rounded-lg">{error}</div>
          )}

          <div className="flex gap-2 justify-end pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg text-sm text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors">
              Cancelar
            </button>
            <button type="submit" disabled={pending} className="px-4 py-2 rounded-lg text-sm font-medium bg-[rgb(255,70,85)] hover:bg-[rgb(230,62,77)] text-white transition-colors disabled:opacity-50">
              {pending ? 'Salvando...' : isEditing ? 'Salvar' : 'Cadastrar Aluno'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
