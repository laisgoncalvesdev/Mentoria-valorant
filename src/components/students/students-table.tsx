'use client'

import { useState, useTransition } from 'react'
import { Plus, Edit, Trash2, Search } from 'lucide-react'
import type { Student } from '@/types/database'
import { STUDENT_STATUS_LABELS } from '@/types/database'
import { deleteStudent } from '@/actions/students'
import { StudentModal } from './student-modal'
import { formatDate } from '@/lib/utils'

const STATUS_COLORS: Record<string, string> = {
  active: 'bg-green-500/15 text-green-400',
  waiting_payment: 'bg-yellow-500/15 text-yellow-400',
  paused: 'bg-zinc-500/15 text-zinc-400',
  finished: 'bg-blue-500/15 text-blue-400',
  cancelled: 'bg-red-500/15 text-red-400',
}

export function StudentsTable({ students }: { students: Student[] }) {
  const [modalOpen, setModalOpen] = useState(false)
  const [editingStudent, setEditingStudent] = useState<Student | null>(null)
  const [search, setSearch] = useState('')
  const [pending, startTransition] = useTransition()

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.nickname?.toLowerCase().includes(search.toLowerCase()) ||
    s.discord?.toLowerCase().includes(search.toLowerCase())
  )

  function handleDelete(id: string) {
    if (!confirm('Excluir este aluno?')) return
    startTransition(async () => {
      try {
        await deleteStudent(id)
      } catch (e) {
        alert(e instanceof Error ? e.message : 'Erro ao excluir aluno')
      }
    })
  }

  return (
    <>
      <div className="flex items-center gap-3 mb-4">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Buscar aluno..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-[rgb(255,70,85)]"
          />
        </div>
        <button
          onClick={() => { setEditingStudent(null); setModalOpen(true) }}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[rgb(255,70,85)] hover:bg-[rgb(230,62,77)] text-white text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" /> Novo Aluno
        </button>
      </div>

      <div className="rounded-xl border border-zinc-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900/50">
              <th className="text-left px-4 py-3 text-xs font-medium text-zinc-500">Nome</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-zinc-500">Nick</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-zinc-500">Discord</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-zinc-500">Rank Atual</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-zinc-500">Matrícula</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-zinc-500">Status</th>
              <th className="text-right px-4 py-3 text-xs font-medium text-zinc-500">Ações</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-12 text-sm text-zinc-500">
                  {search ? 'Nenhum aluno encontrado.' : 'Nenhum aluno cadastrado ainda.'}
                </td>
              </tr>
            ) : (
              filtered.map(student => (
                <tr key={student.id} className="border-b border-zinc-800/50 hover:bg-zinc-900/30 transition-colors">
                  <td className="px-4 py-3 font-medium text-zinc-200">{student.name}</td>
                  <td className="px-4 py-3 text-zinc-400">{student.nickname || '—'}</td>
                  <td className="px-4 py-3 text-zinc-400">{student.discord || '—'}</td>
                  <td className="px-4 py-3 text-zinc-400">{student.current_rank || '—'}</td>
                  <td className="px-4 py-3 text-zinc-400">{formatDate(student.enrollment_date)}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-medium ${STATUS_COLORS[student.status] || ''}`}>
                      {STUDENT_STATUS_LABELS[student.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => { setEditingStudent(student); setModalOpen(true) }}
                        className="p-1.5 rounded text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800 transition-colors"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(student.id)}
                        className="p-1.5 rounded text-zinc-500 hover:text-red-400 hover:bg-zinc-800 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <StudentModal
          student={editingStudent}
          onClose={() => { setModalOpen(false); setEditingStudent(null) }}
        />
      )}
    </>
  )
}
