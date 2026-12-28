export const dynamic = 'force-dynamic'


import { createClient } from '@/lib/supabase/server'
import { SalesTable } from '@/components/sales/sales-table'

export default async function VendasPage() {
  const supabase = await createClient()

  const [salesRes, paymentsRes, studentsRes, plansRes] = await Promise.all([
    supabase.from('sales').select('*, students(name), plans(name)').order('sale_date', { ascending: false }),
    supabase.from('payments').select('*').order('due_date'),
    supabase.from('students').select('*').eq('status', 'active').order('name'),
    supabase.from('plans').select('*').eq('is_active', true).order('name'),
  ])

  return (
    <SalesTable
      sales={salesRes.data ?? []}
      payments={paymentsRes.data ?? []}
      students={studentsRes.data ?? []}
      plans={plansRes.data ?? []}
    />
  )
}
