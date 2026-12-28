'use client'

import { useState, useTransition } from 'react'
import { Plus, GripVertical, User, MessageSquare, Gamepad2, MoreHorizontal, Trash2, Edit } from 'lucide-react'
import type { Lead, LeadStage } from '@/types/database'
import { LEAD_STAGE_LABELS } from '@/types/database'
import { updateLeadStage, deleteLead } from '@/actions/leads'
import { LeadModal } from './lead-modal'

const STAGE_ORDER: LeadStage[] = [
  'new', 'first_contact', 'waiting_response',
  'talking', 'negotiating', 'converted', 'lost',
]

const STAGE_COLORS: Record<LeadStage, string> = {
  new: 'bg-blue-500',
  first_contact: 'bg-cyan-500',
  waiting_response: 'bg-yellow-500',
  talking: 'bg-purple-500',
  negotiating: 'bg-orange-500',
  converted: 'bg-green-500',
  lost: 'bg-zinc-500',
}

export function KanbanBoard({ leads }: { leads: Lead[] }) {
  const [modalOpen, setModalOpen] = useState(false)
  const [editingLead, setEditingLead] = useState<Lead | null>(null)
  const [draggedId, setDraggedId] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  function handleDragStart(id: string) {
    setDraggedId(id)
  }

  function handleDrop(stage: LeadStage) {
    if (!draggedId) return
    const lead = leads.find(l => l.id === draggedId)
    if (lead && lead.stage !== stage) {
      startTransition(async () => {
        try { await updateLeadStage(draggedId, stage) } catch(e) { alert(e instanceof Error ? e.message : 'Erro') }
      })
    }
    setDraggedId(null)
  }

  function handleDelete(id: string) {
    startTransition(async () => {
      try { await deleteLead(id) } catch(e) { alert(e instanceof Error ? e.message : 'Erro') }
    })
  }

  return (
    <>
      <div className="flex gap-3 overflow-x-auto pb-4" style={{ minHeight: 'calc(100vh - 220px)' }}>
        {STAGE_ORDER.map(stage => {
          const stageLeads = leads.filter(l => l.stage === stage)
          return (
            <div
              key={stage}
              className="flex-shrink-0 w-64 flex flex-col rounded-xl border border-zinc-800 bg-zinc-900/30"
              onDragOver={e => e.preventDefault()}
              onDrop={() => handleDrop(stage)}
            >
              <div className="flex items-center gap-2 px-3 py-2.5 border-b border-zinc-800/60">
                <div className={`w-2 h-2 rounded-full ${STAGE_COLORS[stage]}`} />
                <span className="text-xs font-semibold text-zinc-300">{LEAD_STAGE_LABELS[stage]}</span>
                <span className="ml-auto text-[11px] text-zinc-600 font-medium bg-zinc-800 px-1.5 py-0.5 rounded">
                  {stageLeads.length}
                </span>
              </div>

              <div className="flex-1 p-2 space-y-2 overflow-y-auto">
                {stageLeads.map(lead => (
                  <LeadCard
                    key={lead.id}
                    lead={lead}
                    onDragStart={() => handleDragStart(lead.id)}
                    onEdit={() => { setEditingLead(lead); setModalOpen(true) }}
                    onDelete={() => handleDelete(lead.id)}
                  />
                ))}
              </div>

              {stage === 'new' && (
                <button
                  onClick={() => { setEditingLead(null); setModalOpen(true) }}
                  className="flex items-center gap-1.5 px-3 py-2 mx-2 mb-2 rounded-lg text-xs text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Novo Lead
                </button>
              )}
            </div>
          )
        })}
      </div>

      {modalOpen && (
        <LeadModal
          lead={editingLead}
          onClose={() => { setModalOpen(false); setEditingLead(null) }}
        />
      )}
    </>
  )
}

function LeadCard({
  lead, onDragStart, onEdit, onDelete,
}: {
  lead: Lead; onDragStart: () => void; onEdit: () => void; onDelete: () => void
}) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div
      draggable
      onDragStart={onDragStart}
      className="rounded-lg border border-zinc-800 bg-zinc-900 p-3 cursor-grab active:cursor-grabbing hover:border-zinc-700 transition-colors group"
    >
      <div className="flex items-start gap-2">
        <GripVertical className="w-3.5 h-3.5 text-zinc-700 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-zinc-200 truncate">{lead.name}</span>
            <div className="relative">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="text-zinc-600 hover:text-zinc-300 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <MoreHorizontal className="w-3.5 h-3.5" />
              </button>
              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                  <div className="absolute right-0 top-5 z-20 w-32 rounded-lg border border-zinc-700 bg-zinc-800 py-1 shadow-xl">
                    <button
                      onClick={() => { setMenuOpen(false); onEdit() }}
                      className="flex items-center gap-2 w-full px-3 py-1.5 text-xs text-zinc-300 hover:bg-zinc-700"
                    >
                      <Edit className="w-3 h-3" /> Editar
                    </button>
                    <button
                      onClick={() => { setMenuOpen(false); onDelete() }}
                      className="flex items-center gap-2 w-full px-3 py-1.5 text-xs text-red-400 hover:bg-zinc-700"
                    >
                      <Trash2 className="w-3 h-3" /> Excluir
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {lead.valorant_nickname && (
              <span className="inline-flex items-center gap-1 text-[10px] text-zinc-500 bg-zinc-800 px-1.5 py-0.5 rounded">
                <Gamepad2 className="w-2.5 h-2.5" /> {lead.valorant_nickname}
              </span>
            )}
            {lead.current_rank && (
              <span className="text-[10px] text-zinc-500 bg-zinc-800 px-1.5 py-0.5 rounded">
                {lead.current_rank}
              </span>
            )}
            {lead.source && (
              <span className="inline-flex items-center gap-1 text-[10px] text-zinc-500 bg-zinc-800 px-1.5 py-0.5 rounded">
                <User className="w-2.5 h-2.5" /> {lead.source}
              </span>
            )}
          </div>

          {lead.discord && (
            <div className="mt-1.5 flex items-center gap-1 text-[10px] text-zinc-600">
              <MessageSquare className="w-2.5 h-2.5" /> {lead.discord}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
