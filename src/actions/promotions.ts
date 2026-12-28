'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function createPromotion(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const promo = {
    name: formData.get('name') as string,
    code: (formData.get('code') as string).toUpperCase(),
    description: (formData.get('description') as string) || null,
    discount_type: formData.get('discount_type') as 'percentage' | 'fixed',
    discount_value: Number(formData.get('discount_value')),
    start_date: formData.get('start_date') as string,
    end_date: (formData.get('end_date') as string) || null,
    max_uses: formData.get('max_uses') ? Number(formData.get('max_uses')) : null,
    is_active: true,
    created_by: user?.id ?? null,
  }

  const { error } = await supabase.from('promotions').insert(promo)
  if (error) throw new Error(error.message)
  revalidatePath('/promocoes')
}

export async function togglePromotion(id: string, isActive: boolean) {
  const supabase = await createClient()
  const { error } = await supabase.from('promotions').update({ is_active: !isActive }).eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/promocoes')
}

export async function deletePromotion(id: string) {
  const supabase = await createClient()
  const { error } = await supabase.from('promotions').delete().eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/promocoes')
}
