'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function createTransaction(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const transaction = {
    type: formData.get('type') as 'income' | 'expense',
    category: formData.get('category') as string,
    description: formData.get('description') as string,
    amount: Number(formData.get('amount')),
    date: (formData.get('date') as string) || new Date().toISOString().split('T')[0],
    status: 'confirmed' as const,
    notes: (formData.get('notes') as string) || null,
    created_by: user?.id ?? null,
  }

  const { error } = await supabase.from('financial_transactions').insert(transaction)
  if (error) throw new Error(error.message)

  revalidatePath('/financeiro')
  revalidatePath('/')
}

export async function deleteTransaction(id: string) {
  const supabase = await createClient()
  const { error } = await supabase.from('financial_transactions').delete().eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/financeiro')
  revalidatePath('/')
}

export async function saveGoal(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const month = formData.get('month') as string
  const goal = {
    month: `${month}-01`,
    revenue_target: Number(formData.get('revenue_target')),
    expense_limit: formData.get('expense_limit') ? Number(formData.get('expense_limit')) : null,
    notes: (formData.get('notes') as string) || null,
    created_by: user?.id ?? null,
  }

  const { error } = await supabase
    .from('financial_goals')
    .upsert(goal, { onConflict: 'month' })

  if (error) throw new Error(error.message)
  revalidatePath('/financeiro')
}
