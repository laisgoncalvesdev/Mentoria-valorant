export const dynamic = 'force-dynamic'


import { createClient } from '@/lib/supabase/server'
import { PromotionsPage } from '@/components/promotions/promotions-page'

export default async function PromocoesPage() {
  const supabase = await createClient()

  const { data } = await supabase
    .from('promotions')
    .select('*')
    .order('created_at', { ascending: false })

  return <PromotionsPage promotions={data ?? []} />
}
