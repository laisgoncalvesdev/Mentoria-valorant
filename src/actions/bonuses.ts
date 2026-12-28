'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { BonusCategory } from '@/types/database'

export async function createBonus(formData: FormData) {
  const supabase = await createClient()

  const bonus = {
    name: formData.get('name') as string,
    description: (formData.get('description') as string) || null,
    category: formData.get('type') as BonusCategory,
    estimated_value: formData.get('value') ? Number(formData.get('value')) : null,
    is_active: true,
  }

  const { error } = await supabase.from('bonuses').insert(bonus)
  if (error) throw new Error(error.message)
  revalidatePath('/bonus')
}

export async function deleteBonus(id: string) {
  const supabase = await createClient()
  const { error } = await supabase.from('bonuses').delete().eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/bonus')
}

export async function assignBonus(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const assignment = {
    student_id: formData.get('student_id') as string,
    bonus_id: formData.get('bonus_id') as string,
    notes: (formData.get('notes') as string) || null,
    created_by: user?.id ?? null,
  }

  const { error } = await supabase.from('student_bonuses').insert(assignment)
  if (error) throw new Error(error.message)
  revalidatePath('/bonus')
}

export async function removeStudentBonus(id: string) {
  const supabase = await createClient()
  const { error } = await supabase.from('student_bonuses').delete().eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/bonus')
}
