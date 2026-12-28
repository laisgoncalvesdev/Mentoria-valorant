'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { PaymentStatus } from '@/types/database'

export async function createSale(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const originalPrice = Number(formData.get('original_price'))
  const discountAmount = Number(formData.get('discount_amount') || 0)
  const finalPrice = originalPrice - discountAmount
  const installments = Number(formData.get('installments') || 1)

  const sale = {
    student_id: formData.get('student_id') as string,
    plan_id: formData.get('plan_id') as string,
    original_price: originalPrice,
    discount_amount: discountAmount,
    final_price: finalPrice,
    payment_method: (formData.get('payment_method') as string) || null,
    installments,
    payment_status: 'pending' as const,
    promotion_id: (formData.get('promotion_id') as string) || null,
    sold_by: user?.id ?? null,
    sale_date: (formData.get('sale_date') as string) || new Date().toISOString().split('T')[0],
    start_date: (formData.get('start_date') as string) || null,
    end_date: (formData.get('end_date') as string) || null,
    notes: (formData.get('notes') as string) || null,
  }

  const { data: saleData, error: saleError } = await supabase
    .from('sales')
    .insert(sale)
    .select('id')
    .single()

  if (saleError) throw saleError

  const installmentAmount = Math.round((finalPrice / installments) * 100) / 100
  const today = new Date()
  const payments = Array.from({ length: installments }, (_, i) => {
    const dueDate = new Date(today)
    dueDate.setMonth(dueDate.getMonth() + i)
    return {
      sale_id: saleData.id,
      student_id: sale.student_id,
      amount: i === installments - 1
        ? Math.round((finalPrice - installmentAmount * (installments - 1)) * 100) / 100
        : installmentAmount,
      due_date: dueDate.toISOString().split('T')[0],
      installment_number: i + 1,
      status: 'pending' as const,
    }
  })

  const { error: payError } = await supabase.from('payments').insert(payments)
  if (payError) throw payError

  revalidatePath('/vendas')
  revalidatePath('/')
}

export async function updateSaleStatus(id: string, status: PaymentStatus) {
  const supabase = await createClient()
  const { error } = await supabase.from('sales').update({ payment_status: status }).eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/vendas')
}

export async function updatePaymentStatus(id: string, status: 'pending' | 'paid' | 'overdue' | 'cancelled', paidDate?: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (status === 'paid') {
    const { error } = await supabase.from('payments').update({
      status,
      paid_date: paidDate || new Date().toISOString().split('T')[0],
      confirmed_by: user?.id ?? null,
    }).eq('id', id)
    if (error) throw new Error(error.message)
  } else {
    const { error } = await supabase.from('payments').update({ status }).eq('id', id)
    if (error) throw new Error(error.message)
  }

  revalidatePath('/vendas')
}

export async function deleteSale(id: string) {
  const supabase = await createClient()
  const { error } = await supabase.from('sales').delete().eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/vendas')
  revalidatePath('/')
}
