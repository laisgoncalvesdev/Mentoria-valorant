export const dynamic = 'force-dynamic'


import { createClient } from '@/lib/supabase/server'
import { PlansList } from '@/components/plans/plans-list'

export default async function PlanosPage() {
  const supabase = await createClient()

  const { data: plans } = await supabase
    .from('plans')
    .select('*')
    .order('created_at', { ascending: false })

  return <PlansList plans={plans ?? []} />
}
