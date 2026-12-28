'use client'

import { Clock, User, FileText, Search } from 'lucide-react'
import { useState } from 'react'
import { formatDateTime } from '@/lib/utils'

type ActivityLog = {
  id: string; user_id: string | null; action: string; entity_type: string
  entity_id: string | null; details: Record<string, unknown> | null
  ip_address: string | null; created_at: string
  profiles: { full_name: string | null } | null
}

const ACTION_COLORS: Record<string, string> = {
  create: 'bg-green-500/15 text-green-400',
  update: 'bg-blue-500/15 text-blue-400',
  delete: 'bg-red-500/15 text-red-400',
  login: 'bg-purple-500/15 text-purple-400',
  logout: 'bg-zinc-500/15 text-zinc-400',
}

export function ActivityPage({ logs }: { logs: ActivityLog[] }) {
  const [search, setSearch] = useState('')

  const filtered = logs.filter(l =>
    !search || l.action.includes(search.toLowerCase()) || l.entity_type.includes(search.toLowerCase()) || (l.profiles?.full_name || '').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <>
      <div className="flex items-center gap-3 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar atividade..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-[rgb(255,70,85)]"
          />
        </div>
      </div>

      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="text-center py-16 text-sm text-zinc-500">Nenhuma atividade registrada.</div>
        ) : filtered.map(log => (
          <div key={log.id} className="flex items-start gap-3 rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
            <div className="mt-0.5 w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center shrink-0">
              {log.action.includes('login') || log.action.includes('logout') ? (
                <User className="w-4 h-4 text-zinc-500" />
              ) : (
                <FileText className="w-4 h-4 text-zinc-500" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-medium ${ACTION_COLORS[log.action] || 'bg-zinc-700 text-zinc-400'}`}>{log.action}</span>
                <span className="text-xs font-medium text-zinc-300">{log.entity_type}</span>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs text-zinc-500">{log.profiles?.full_name ?? 'Sistema'}</span>
                <span className="text-xs text-zinc-700">•</span>
                <span className="text-[11px] text-zinc-600 flex items-center gap-1"><Clock className="w-3 h-3" />{formatDateTime(log.created_at)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}
