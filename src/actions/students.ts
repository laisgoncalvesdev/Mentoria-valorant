'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { StudentStatus } from '@/types/database'

export async function getStudents() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('students')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return data
}

export async function createStudent(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const student = {
    name: formData.get('name') as string,
    nickname: (formData.get('nickname') as string) || null,
    discord: (formData.get('discord') as string) || null,
    whatsapp: (formData.get('whatsapp') as string) || null,
    initial_rank: (formData.get('initial_rank') as string) || null,
    current_rank: (formData.get('current_rank') as string) || null,
    desired_rank: (formData.get('desired_rank') as string) || null,
    enrollment_date: (formData.get('enrollment_date') as string) || new Date().toISOString().split('T')[0],
    status: (formData.get('status') as StudentStatus) || 'active',
    notes: (formData.get('notes') as string) || null,
    lead_id: (formData.get('lead_id') as string) || null,
    created_by: user?.id ?? null,
    assigned_to: user?.id ?? null,
  }

  const { error } = await supabase.from('students').insert(student)
  if (error) throw new Error(error.message)

  revalidatePath('/alunos')
  revalidatePath('/')
}

export async function updateStudent(id: string, formData: FormData) {
  const supabase = await createClient()

  const updates = {
    name: formData.get('name') as string,
    nickname: (formData.get('nickname') as string) || null,
    discord: (formData.get('discord') as string) || null,
    whatsapp: (formData.get('whatsapp') as string) || null,
    current_rank: (formData.get('current_rank') as string) || null,
    desired_rank: (formData.get('desired_rank') as string) || null,
    status: (formData.get('status') as StudentStatus) || 'active',
    notes: (formData.get('notes') as string) || null,
  }

  const { error } = await supabase.from('students').update(updates).eq('id', id)
  if (error) throw new Error(error.message)

  revalidatePath('/alunos')
  revalidatePath('/')
}

export async function deleteStudent(id: string) {
  const supabase = await createClient()

  const { error } = await supabase.from('students').delete().eq('id', id)
  if (error) throw new Error(error.message)

  revalidatePath('/alunos')
  revalidatePath('/')
}
