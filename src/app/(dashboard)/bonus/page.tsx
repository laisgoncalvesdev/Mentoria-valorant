export const dynamic = 'force-dynamic'


import { createClient } from '@/lib/supabase/server'
import { BonusPage } from '@/components/bonus/bonus-page'

export default async function BonusPageRoute() {
  const supabase = await createClient()

  const [bonusesRes, studentBonusesRes, studentsRes] = await Promise.all([
    supabase.from('bonuses').select('*').order('created_at', { ascending: false }),
    supabase.from('student_bonuses').select('*, students(name), bonuses(name)').order('created_at', { ascending: false }),
    supabase.from('students').select('*').eq('status', 'active').order('name'),
  ])

  return (
    <BonusPage
      bonuses={bonusesRes.data ?? []}
      studentBonuses={studentBonusesRes.data ?? []}
      students={studentsRes.data ?? []}
    />
  )
}
