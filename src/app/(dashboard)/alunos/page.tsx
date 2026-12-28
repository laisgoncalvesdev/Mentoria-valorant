export const dynamic = 'force-dynamic'


import { createClient } from '@/lib/supabase/server'
import { StudentsTable } from '@/components/students/students-table'

export default async function AlunosPage() {
  const supabase = await createClient()

  const { data: students } = await supabase
    .from('students')
    .select('*')
    .order('created_at', { ascending: false })

  return <StudentsTable students={students ?? []} />
}
