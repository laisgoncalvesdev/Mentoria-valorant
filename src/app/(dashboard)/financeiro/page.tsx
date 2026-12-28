export const dynamic = 'force-dynamic'


import { createClient } from '@/lib/supabase/server'
import { FinancialPage } from '@/components/financial/financial-page'

export default async function FinanceiroPage() {
  const supabase = await createClient()

  const [transactionsRes, goalsRes] = await Promise.all([
    supabase.from('financial_transactions').select('*').order('date', { ascending: false }),
    supabase.from('financial_goals').select('*').order('month', { ascending: false }),
  ])

  return (
    <FinancialPage
      transactions={transactionsRes.data ?? []}
      goals={goalsRes.data ?? []}
    />
  )
}
