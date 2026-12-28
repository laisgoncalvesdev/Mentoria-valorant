export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import { Settings } from 'lucide-react'

export default async function ConfiguracoesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <div className="max-w-2xl">
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-zinc-800 flex items-center justify-center">
            <Settings className="w-5 h-5 text-zinc-400" />
          </div>
          <div>
            <h2 className="text-sm font-semibold" style={{ fontFamily: 'var(--font-display)' }}>Configurações</h2>
            <p className="text-xs text-zinc-500">Configurações do sistema</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between py-3 border-b border-zinc-800">
            <span className="text-sm text-zinc-400">Email</span>
            <span className="text-sm text-zinc-200">{user?.email}</span>
          </div>
          <div className="flex items-center justify-between py-3 border-b border-zinc-800">
            <span className="text-sm text-zinc-400">Perfil</span>
            <span className="text-sm text-zinc-200">Admin</span>
          </div>
        </div>

        <p className="text-xs text-zinc-600 mt-6">Mais opções em breve.</p>
      </div>
    </div>
  )
}
