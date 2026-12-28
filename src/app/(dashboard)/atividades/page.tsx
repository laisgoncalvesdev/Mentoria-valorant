export const dynamic = 'force-dynamic'


import { createClient } from '@/lib/supabase/server'
import { ActivityPage } from '@/components/activity/activity-page'

export default async function AtividadesPage() {
  const supabase = await createClient()

  const { data } = await supabase
    .from('activity_logs')
    .select('*, profiles(full_name)')
    .order('created_at', { ascending: false })
    .limit(200)

  return <ActivityPage logs={data ?? []} />
}
