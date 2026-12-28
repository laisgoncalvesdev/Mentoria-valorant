export type LeadStage = 'new' | 'first_contact' | 'waiting_response' | 'talking' | 'negotiating' | 'converted' | 'lost'
export type StudentStatus = 'active' | 'waiting_payment' | 'paused' | 'finished' | 'cancelled'
export type PaymentStatus = 'pending' | 'partial' | 'paid' | 'refunded' | 'cancelled'
export type InteractionType = 'note' | 'call' | 'message' | 'email' | 'meeting' | 'other'
export type BonusCategory = 'extra_session' | 'gameplay_review' | 'vod_review' | 'aim_training' | 'exclusive_material' | 'next_discount' | 'other'

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          full_name: string
          email: string
          role: 'admin' | 'viewer'
          avatar_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          full_name: string
          email: string
          role?: 'admin' | 'viewer'
          avatar_url?: string | null
        }
        Update: {
          full_name?: string
          email?: string
          role?: 'admin' | 'viewer'
          avatar_url?: string | null
        }
        Relationships: []
      }
      leads: {
        Row: {
          id: string
          name: string
          discord: string | null
          whatsapp: string | null
          email: string | null
          valorant_nickname: string | null
          current_rank: string | null
          desired_rank: string | null
          region: string | null
          source: string | null
          stage: LeadStage
          assigned_to: string | null
          notes: string | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          discord?: string | null
          whatsapp?: string | null
          email?: string | null
          valorant_nickname?: string | null
          current_rank?: string | null
          desired_rank?: string | null
          region?: string | null
          source?: string | null
          stage?: LeadStage
          assigned_to?: string | null
          notes?: string | null
          created_by?: string | null
        }
        Update: {
          name?: string
          discord?: string | null
          whatsapp?: string | null
          email?: string | null
          valorant_nickname?: string | null
          current_rank?: string | null
          desired_rank?: string | null
          region?: string | null
          source?: string | null
          stage?: LeadStage
          assigned_to?: string | null
          notes?: string | null
        }
        Relationships: []
      }
      lead_interactions: {
        Row: {
          id: string
          lead_id: string
          type: InteractionType
          content: string
          created_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          lead_id: string
          type: InteractionType
          content: string
          created_by?: string | null
        }
        Update: {
          type?: InteractionType
          content?: string
        }
        Relationships: []
      }
      students: {
        Row: {
          id: string
          lead_id: string | null
          name: string
          nickname: string | null
          discord: string | null
          whatsapp: string | null
          initial_rank: string | null
          current_rank: string | null
          desired_rank: string | null
          enrollment_date: string
          status: StudentStatus
          assigned_to: string | null
          notes: string | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          lead_id?: string | null
          name: string
          nickname?: string | null
          discord?: string | null
          whatsapp?: string | null
          initial_rank?: string | null
          current_rank?: string | null
          desired_rank?: string | null
          enrollment_date?: string
          status?: StudentStatus
          assigned_to?: string | null
          notes?: string | null
          created_by?: string | null
        }
        Update: {
          name?: string
          nickname?: string | null
          discord?: string | null
          whatsapp?: string | null
          current_rank?: string | null
          desired_rank?: string | null
          status?: StudentStatus
          assigned_to?: string | null
          notes?: string | null
        }
        Relationships: []
      }
      plans: {
        Row: {
          id: string
          name: string
          description: string | null
          price: number
          duration_months: number
          sessions_count: number | null
          benefits: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          price: number
          duration_months: number
          sessions_count?: number | null
          benefits?: string | null
          is_active?: boolean
        }
        Update: {
          name?: string
          description?: string | null
          price?: number
          duration_months?: number
          sessions_count?: number | null
          benefits?: string | null
          is_active?: boolean
        }
        Relationships: []
      }
      sales: {
        Row: {
          id: string
          student_id: string
          lead_id: string | null
          plan_id: string
          original_price: number
          discount_amount: number
          final_price: number
          payment_method: string | null
          installments: number
          payment_status: PaymentStatus
          promotion_id: string | null
          sold_by: string | null
          sale_date: string
          start_date: string | null
          end_date: string | null
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          student_id: string
          lead_id?: string | null
          plan_id: string
          original_price: number
          discount_amount?: number
          final_price: number
          payment_method?: string | null
          installments?: number
          payment_status?: PaymentStatus
          promotion_id?: string | null
          sold_by?: string | null
          sale_date?: string
          start_date?: string | null
          end_date?: string | null
          notes?: string | null
        }
        Update: {
          payment_status?: PaymentStatus
          payment_method?: string | null
          notes?: string | null
        }
        Relationships: []
      }
      payments: {
        Row: {
          id: string
          sale_id: string
          student_id: string
          amount: number
          due_date: string
          paid_date: string | null
          status: 'pending' | 'paid' | 'overdue' | 'cancelled'
          installment_number: number
          payment_method: string | null
          notes: string | null
          confirmed_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          sale_id: string
          student_id: string
          amount: number
          due_date: string
          paid_date?: string | null
          status?: 'pending' | 'paid' | 'overdue' | 'cancelled'
          installment_number: number
          payment_method?: string | null
          notes?: string | null
          confirmed_by?: string | null
        }
        Update: {
          paid_date?: string | null
          status?: 'pending' | 'paid' | 'overdue' | 'cancelled'
          payment_method?: string | null
          notes?: string | null
          confirmed_by?: string | null
        }
        Relationships: []
      }
      financial_transactions: {
        Row: {
          id: string
          type: 'income' | 'expense'
          category: string
          description: string
          amount: number
          date: string
          status: 'confirmed' | 'pending' | 'cancelled'
          related_sale_id: string | null
          related_payment_id: string | null
          created_by: string | null
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          type: 'income' | 'expense'
          category: string
          description: string
          amount: number
          date: string
          status?: 'confirmed' | 'pending' | 'cancelled'
          related_sale_id?: string | null
          related_payment_id?: string | null
          created_by?: string | null
          notes?: string | null
        }
        Update: {
          type?: 'income' | 'expense'
          category?: string
          description?: string
          amount?: number
          date?: string
          status?: 'confirmed' | 'pending' | 'cancelled'
          notes?: string | null
        }
        Relationships: []
      }
      promotions: {
        Row: {
          id: string
          name: string
          code: string
          description: string | null
          discount_type: 'percentage' | 'fixed'
          discount_value: number
          start_date: string
          end_date: string | null
          max_uses: number | null
          current_uses: number
          is_active: boolean
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          code: string
          description?: string | null
          discount_type: 'percentage' | 'fixed'
          discount_value: number
          start_date: string
          end_date?: string | null
          max_uses?: number | null
          current_uses?: number
          is_active?: boolean
          created_by?: string | null
        }
        Update: {
          name?: string
          code?: string
          description?: string | null
          discount_type?: 'percentage' | 'fixed'
          discount_value?: number
          start_date?: string
          end_date?: string | null
          max_uses?: number | null
          is_active?: boolean
        }
        Relationships: []
      }
      promotion_usages: {
        Row: {
          id: string
          promotion_id: string
          sale_id: string
          student_id: string
          discount_applied: number
          used_at: string
          created_at: string
        }
        Insert: {
          id?: string
          promotion_id: string
          sale_id: string
          student_id: string
          discount_applied: number
          used_at?: string
        }
        Update: Record<string, never>
        Relationships: []
      }
      bonuses: {
        Row: {
          id: string
          name: string
          description: string | null
          category: BonusCategory
          estimated_value: number | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          category: BonusCategory
          estimated_value?: number | null
          is_active?: boolean
        }
        Update: {
          name?: string
          description?: string | null
          category?: BonusCategory
          estimated_value?: number | null
          is_active?: boolean
        }
        Relationships: []
      }
      student_bonuses: {
        Row: {
          id: string
          student_id: string
          bonus_id: string
          status: 'pending' | 'delivered' | 'used' | 'expired'
          delivered_at: string | null
          used_at: string | null
          notes: string | null
          created_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          student_id: string
          bonus_id: string
          status?: 'pending' | 'delivered' | 'used' | 'expired'
          delivered_at?: string | null
          used_at?: string | null
          notes?: string | null
          created_by?: string | null
        }
        Update: {
          status?: 'pending' | 'delivered' | 'used' | 'expired'
          delivered_at?: string | null
          used_at?: string | null
          notes?: string | null
        }
        Relationships: []
      }
      financial_goals: {
        Row: {
          id: string
          month: string
          revenue_target: number
          expense_limit: number | null
          notes: string | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          month: string
          revenue_target: number
          expense_limit?: number | null
          notes?: string | null
          created_by?: string | null
        }
        Update: {
          revenue_target?: number
          expense_limit?: number | null
          notes?: string | null
        }
        Relationships: []
      }
      activity_logs: {
        Row: {
          id: string
          user_id: string | null
          action_type: string
          entity_type: string
          entity_id: string | null
          description: string
          metadata: Record<string, unknown> | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          action_type: string
          entity_type: string
          entity_id?: string | null
          description: string
          metadata?: Record<string, unknown> | null
        }
        Update: Record<string, never>
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}

export type Profile = Database['public']['Tables']['profiles']['Row']
export type Lead = Database['public']['Tables']['leads']['Row']
export type LeadInteraction = Database['public']['Tables']['lead_interactions']['Row']
export type Student = Database['public']['Tables']['students']['Row']
export type Plan = Database['public']['Tables']['plans']['Row']
export type Sale = Database['public']['Tables']['sales']['Row']
export type Payment = Database['public']['Tables']['payments']['Row']
export type FinancialTransaction = Database['public']['Tables']['financial_transactions']['Row']
export type Promotion = Database['public']['Tables']['promotions']['Row']
export type PromotionUsage = Database['public']['Tables']['promotion_usages']['Row']
export type Bonus = Database['public']['Tables']['bonuses']['Row']
export type StudentBonus = Database['public']['Tables']['student_bonuses']['Row']
export type FinancialGoal = Database['public']['Tables']['financial_goals']['Row']
export type ActivityLog = Database['public']['Tables']['activity_logs']['Row']

export const LEAD_STAGE_LABELS: Record<LeadStage, string> = {
  new: 'Novo Lead',
  first_contact: 'Primeiro Contato',
  waiting_response: 'Aguardando Resposta',
  talking: 'Conversando',
  negotiating: 'Em Negociação',
  converted: 'Convertido',
  lost: 'Perdido',
}

export const STUDENT_STATUS_LABELS: Record<StudentStatus, string> = {
  active: 'Ativo',
  waiting_payment: 'Aguardando Pgto',
  paused: 'Pausado',
  finished: 'Finalizado',
  cancelled: 'Cancelado',
}

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  pending: 'Pendente',
  partial: 'Parcial',
  paid: 'Pago',
  refunded: 'Reembolsado',
  cancelled: 'Cancelado',
}

export const BONUS_CATEGORY_LABELS: Record<BonusCategory, string> = {
  extra_session: 'Sessão Extra',
  gameplay_review: 'Análise de Gameplay',
  vod_review: 'VOD Review',
  aim_training: 'Aula de Mira',
  exclusive_material: 'Material Exclusivo',
  next_discount: 'Desconto Próx. Mentoria',
  other: 'Outro',
}

export const VALORANT_RANKS = [
  'Ferro 1', 'Ferro 2', 'Ferro 3',
  'Bronze 1', 'Bronze 2', 'Bronze 3',
  'Prata 1', 'Prata 2', 'Prata 3',
  'Ouro 1', 'Ouro 2', 'Ouro 3',
  'Platina 1', 'Platina 2', 'Platina 3',
  'Diamante 1', 'Diamante 2', 'Diamante 3',
  'Ascendente 1', 'Ascendente 2', 'Ascendente 3',
  'Imortal 1', 'Imortal 2', 'Imortal 3',
  'Radiante',
] as const
