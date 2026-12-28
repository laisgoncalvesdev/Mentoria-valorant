export const dynamic = 'force-dynamic'


import { createClient } from '@/lib/supabase/server'
import { ReportsPage } from '@/components/reports/reports-page'

export default async function RelatoriosPage() {
  const supabase = await createClient()

  const [studentsRes, salesRes, paymentsRes, transactionsRes, leadsRes] = await Promise.all([
    supabase.from('students').select('*'),
    supabase.from('sales').select('*, students(name), plans(name)').order('sale_date', { ascending: false }),
    supabase.from('payments').select('*').order('due_date'),
    supabase.from('financial_transactions').select('*').order('date', { ascending: false }),
    supabase.from('leads').select('*'),
  ])

  return (
    <ReportsPage
      students={studentsRes.data ?? []}
      sales={salesRes.data ?? []}
      payments={paymentsRes.data ?? []}
      transactions={transactionsRes.data ?? []}
      leads={leadsRes.data ?? []}
    />
  )
}
