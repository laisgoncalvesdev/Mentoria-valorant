'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function createPlan(formData: FormData) {
  const supabase = await createClient()

  const plan = {
    name: formData.get('name') as string,
    description: (formData.get('description') as string) || null,
    price: Number(formData.get('price')),
    duration_months: Number(formData.get('duration_months')) || 1,
    sessions_count: formData.get('sessions_count') ? Number(formData.get('sessions_count')) : null,
    benefits: (formData.get('benefits') as string) || null,
    is_active: formData.get('is_active') !== 'false',
  }

  const { error } = await supabase.from('plans').insert(plan)
  if (error) throw new Error(error.message)

  revalidatePath('/planos')
}

export async function updatePlan(id: string, formData: FormData) {
  const supabase = await createClient()

  const updates = {
    name: formData.get('name') as string,
    description: (formData.get('description') as string) || null,
    price: Number(formData.get('price')),
    duration_months: Number(formData.get('duration_months')) || 1,
    sessions_count: formData.get('sessions_count') ? Number(formData.get('sessions_count')) : null,
    benefits: (formData.get('benefits') as string) || null,
    is_active: formData.get('is_active') !== 'false',
  }

  const { error } = await supabase.from('plans').update(updates).eq('id', id)
  if (error) throw new Error(error.message)

  revalidatePath('/planos')
}

export async function deletePlan(id: string) {
  const supabase = await createClient()

  const { error } = await supabase.from('plans').delete().eq('id', id)
  if (error) throw new Error(error.message)

  revalidatePath('/planos')
}
