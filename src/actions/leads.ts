'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { LeadStage } from '@/types/database'

export async function getLeads() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('leads')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return data
}

export async function createLead(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const lead = {
    name: formData.get('name') as string,
    discord: (formData.get('discord') as string) || null,
    whatsapp: (formData.get('whatsapp') as string) || null,
    email: (formData.get('email') as string) || null,
    valorant_nickname: (formData.get('valorant_nickname') as string) || null,
    current_rank: (formData.get('current_rank') as string) || null,
    desired_rank: (formData.get('desired_rank') as string) || null,
    region: (formData.get('region') as string) || null,
    source: (formData.get('source') as string) || null,
    stage: (formData.get('stage') as LeadStage) || 'new',
    notes: (formData.get('notes') as string) || null,
    created_by: user?.id ?? null,
    assigned_to: user?.id ?? null,
  }

  const { error } = await supabase.from('leads').insert(lead)
  if (error) throw new Error(error.message)

  revalidatePath('/leads')
  revalidatePath('/')
}

export async function updateLead(id: string, formData: FormData) {
  const supabase = await createClient()

  const updates = {
    name: formData.get('name') as string,
    discord: (formData.get('discord') as string) || null,
    whatsapp: (formData.get('whatsapp') as string) || null,
    email: (formData.get('email') as string) || null,
    valorant_nickname: (formData.get('valorant_nickname') as string) || null,
    current_rank: (formData.get('current_rank') as string) || null,
    desired_rank: (formData.get('desired_rank') as string) || null,
    region: (formData.get('region') as string) || null,
    source: (formData.get('source') as string) || null,
    stage: formData.get('stage') as LeadStage,
    notes: (formData.get('notes') as string) || null,
  }

  const { error } = await supabase.from('leads').update(updates).eq('id', id)
  if (error) throw new Error(error.message)

  revalidatePath('/leads')
  revalidatePath('/')
}

export async function updateLeadStage(id: string, stage: LeadStage) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('leads')
    .update({ stage })
    .eq('id', id)

  if (error) throw new Error(error.message)
  revalidatePath('/leads')
  revalidatePath('/')
}

export async function deleteLead(id: string) {
  const supabase = await createClient()

  const { error } = await supabase.from('leads').delete().eq('id', id)
  if (error) throw new Error(error.message)

  revalidatePath('/leads')
  revalidatePath('/')
}
