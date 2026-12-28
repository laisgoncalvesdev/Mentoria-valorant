export const dynamic = 'force-dynamic'


import { createClient } from '@/lib/supabase/server'
import { KanbanBoard } from '@/components/leads/kanban-board'

export default async function LeadsPage() {
  const supabase = await createClient()

  const { data: leads } = await supabase
    .from('leads')
    .select('*')
    .order('created_at', { ascending: false })

  return <KanbanBoard leads={leads ?? []} />
}
