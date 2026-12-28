'use client'

import { useState, useTransition } from 'react'
import { Plus, Trash2, Gift, Award, X } from 'lucide-react'
import type { Bonus, Student } from '@/types/database'
import { createBonus, deleteBonus, assignBonus, removeStudentBonus } from '@/actions/bonuses'
import { formatDate } from '@/lib/utils'

type StudentBonusWithRelations = {
  id: string
  student_id: string
  bonus_id: string
  status: 'pending' | 'delivered' | 'used' | 'expired'
  delivered_at: string | null
  used_at: string | null
  notes: string | null
  created_by: string | null
  created_at: string
  students: { name: string } | null
  bonuses: { name: string } | null
}

export function BonusPage({
  bonuses, studentBonuses, students,
}: {
  bonuses: Bonus[]; studentBonuses: StudentBonusWithRelations[]; students: Student[]
}) {
  const [bonusModalOpen, setBonusModalOpen] = useState(false)
  const [assignModalOpen, setAssignModalOpen] = useState(false)
  const [pending, startTransition] = useTransition()

  function handleDeleteBonus(id: string) {
    if (!confirm('Excluir este bônus?')) return
    startTransition(async () => { try { await deleteBonus(id) } catch(e) { alert(e instanceof Error ? e.message : 'Erro') } })
  }

  function handleRemoveAssignment(id: string) {
    if (!confirm('Remover esta atribuição de bônus?')) return
    startTransition(async () => { try { await removeStudentBonus(id) } catch(e) { alert(e instanceof Error ? e.message : 'Erro') } })
  }

  return (
    <>
      <div className="flex items-center gap-2 justify-end mb-6">
        <button onClick={() => setAssignModalOpen(true)} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white text-sm font-medium transition-colors">
          <Award className="w-4 h-4" /> Atribuir Bônus
        </button>
        <button onClick={() => setBonusModalOpen(true)} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[rgb(255,70,85)] hover:bg-[rgb(230,62,77)] text-white text-sm font-medium transition-colors">
          <Plus className="w-4 h-4" /> Novo Bônus
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h3 className="text-sm font-semibold text-zinc-400 mb-3 flex items-center gap-2"><Gift className="w-4 h-4" /> Tipos de Bônus</h3>
          <div className="space-y-3">
            {bonuses.length === 0 ? (
              <div className="text-center py-8 text-sm text-zinc-500">Nenhum bônus cadastrado.</div>
            ) : bonuses.map(b => (
              <div key={b.id} className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 flex items-start justify-between">
                <div>
                  <h4 className="text-sm font-semibold text-zinc-200">{b.name}</h4>
                  {b.description && <p className="text-xs text-zinc-500 mt-0.5">{b.description}</p>}
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-400 font-medium">{b.category}</span>
                    {!b.is_active && <span className="text-[11px] px-2 py-0.5 rounded-full bg-zinc-700 text-zinc-400">Inativo</span>}
                  </div>
                </div>
                <button onClick={() => handleDeleteBonus(b.id)} className="p-1.5 rounded text-zinc-500 hover:text-red-400 hover:bg-zinc-800 transition-colors">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-zinc-400 mb-3 flex items-center gap-2"><Award className="w-4 h-4" /> Bônus Atribuídos</h3>
          <div className="space-y-3">
            {studentBonuses.length === 0 ? (
              <div className="text-center py-8 text-sm text-zinc-500">Nenhum bônus atribuído.</div>
            ) : studentBonuses.map(sb => (
              <div key={sb.id} className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 flex items-start justify-between">
                <div>
                  <h4 className="text-sm font-semibold text-zinc-200">{sb.students?.name ?? '—'}</h4>
                  <p className="text-xs text-zinc-500 mt-0.5">{sb.bonuses?.name ?? '—'}</p>
                  <span className="text-[11px] text-zinc-600">{formatDate(sb.created_at)}</span>
                </div>
                <button onClick={() => handleRemoveAssignment(sb.id)} className="p-1.5 rounded text-zinc-500 hover:text-red-400 hover:bg-zinc-800 transition-colors">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {bonusModalOpen && <BonusModal onClose={() => setBonusModalOpen(false)} />}
      {assignModalOpen && <AssignModal bonuses={bonuses} students={students} onClose={() => setAssignModalOpen(false)} />}
    </>
  )
}

function BonusModal({ onClose }: { onClose: () => void }) {
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState('')

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    startTransition(async () => {
      try { await createBonus(new FormData(e.currentTarget)); onClose() }
      catch { setError('Erro ao salvar.') }
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-xl border border-zinc-800 bg-zinc-900 p-6" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold" style={{ fontFamily: 'var(--font-display)' }}>Novo Bônus</h2>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300"><X className="w-4 h-4" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Nome *</label>
            <input name="name" required className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-[rgb(255,70,85)]" />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Categoria *</label>
            <select name="type" required className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-[rgb(255,70,85)]">
              <option value="">Selecione...</option>
              <option value="extra_session">Sessão Extra</option>
              <option value="gameplay_review">Review de Gameplay</option>
              <option value="vod_review">VOD Review</option>
              <option value="aim_training">Treino de Mira</option>
              <option value="exclusive_material">Material Exclusivo</option>
              <option value="next_discount">Desconto Próxima</option>
              <option value="other">Outro</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Descrição</label>
            <textarea name="description" rows={2} className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-[rgb(255,70,85)] resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Critério</label>
              <input name="criteria" placeholder="Ex: 3 indicações" className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-[rgb(255,70,85)]" />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Valor (R$)</label>
              <input type="number" step="0.01" name="value" className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-[rgb(255,70,85)]" />
            </div>
          </div>
          {error && <div className="text-sm text-red-400 bg-red-400/10 px-3 py-2 rounded-lg">{error}</div>}
          <div className="flex gap-2 justify-end pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg text-sm text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors">Cancelar</button>
            <button type="submit" disabled={pending} className="px-4 py-2 rounded-lg text-sm font-medium bg-[rgb(255,70,85)] hover:bg-[rgb(230,62,77)] text-white transition-colors disabled:opacity-50">
              {pending ? 'Salvando...' : 'Criar Bônus'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function AssignModal({ bonuses, students, onClose }: { bonuses: Bonus[]; students: Student[]; onClose: () => void }) {
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState('')

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    startTransition(async () => {
      try { await assignBonus(new FormData(e.currentTarget)); onClose() }
      catch { setError('Erro ao atribuir bônus.') }
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-xl border border-zinc-800 bg-zinc-900 p-6" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold" style={{ fontFamily: 'var(--font-display)' }}>Atribuir Bônus</h2>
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
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Bônus *</label>
            <select name="bonus_id" required className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-[rgb(255,70,85)]">
              <option value="">Selecione...</option>
              {bonuses.filter(b => b.is_active).map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Observações</label>
            <textarea name="notes" rows={2} className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-[rgb(255,70,85)] resize-none" />
          </div>
          {error && <div className="text-sm text-red-400 bg-red-400/10 px-3 py-2 rounded-lg">{error}</div>}
          <div className="flex gap-2 justify-end pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg text-sm text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors">Cancelar</button>
            <button type="submit" disabled={pending} className="px-4 py-2 rounded-lg text-sm font-medium bg-[rgb(255,70,85)] hover:bg-[rgb(230,62,77)] text-white transition-colors disabled:opacity-50">
              {pending ? 'Salvando...' : 'Atribuir'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
