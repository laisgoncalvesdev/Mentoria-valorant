'use client'

import { useState, useTransition } from 'react'
import { Plus, Trash2, ChevronDown, ChevronUp, Check } from 'lucide-react'
import type { Sale, Payment, Student, Plan } from '@/types/database'
import { PAYMENT_STATUS_LABELS } from '@/types/database'
import { deleteSale, updatePaymentStatus } from '@/actions/sales'
import { SaleModal } from './sale-modal'
import { formatMoney, formatDate } from '@/lib/utils'

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-500/15 text-yellow-400',
  partial: 'bg-orange-500/15 text-orange-400',
  paid: 'bg-green-500/15 text-green-400',
  refunded: 'bg-blue-500/15 text-blue-400',
  cancelled: 'bg-red-500/15 text-red-400',
  overdue: 'bg-red-500/15 text-red-400',
}

type SaleWithRelations = Sale & {
  students: { name: string } | null
  plans: { name: string } | null
}

export function SalesTable({
  sales,
  payments,
  students,
  plans,
}: {
  sales: SaleWithRelations[]
  payments: Payment[]
  students: Student[]
  plans: Plan[]
}) {
  const [modalOpen, setModalOpen] = useState(false)
  const [expandedSale, setExpandedSale] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  function handleDelete(id: string) {
    if (!confirm('Excluir esta venda e todas as parcelas?')) return
    startTransition(async () => { try { await deleteSale(id) } catch(e) { alert(e instanceof Error ? e.message : 'Erro') } })
  }

  function handleConfirmPayment(paymentId: string) {
    startTransition(async () => { try { await updatePaymentStatus(paymentId, 'paid') } catch(e) { alert(e instanceof Error ? e.message : 'Erro') } })
  }

  return (
    <>
      <div className="flex items-center justify-end mb-4">
        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[rgb(255,70,85)] hover:bg-[rgb(230,62,77)] text-white text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" /> Nova Venda
        </button>
      </div>

      <div className="rounded-xl border border-zinc-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900/50">
              <th className="w-8 px-2"></th>
              <th className="text-left px-4 py-3 text-xs font-medium text-zinc-500">Aluno</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-zinc-500">Plano</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-zinc-500">Valor</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-zinc-500">Parcelas</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-zinc-500">Data</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-zinc-500">Status</th>
              <th className="text-right px-4 py-3 text-xs font-medium text-zinc-500">Ações</th>
            </tr>
          </thead>
          <tbody>
            {sales.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center py-12 text-sm text-zinc-500">Nenhuma venda registrada ainda.</td>
              </tr>
            ) : (
              sales.map(sale => {
                const salePayments = payments.filter(p => p.sale_id === sale.id).sort((a, b) => a.installment_number - b.installment_number)
                const isExpanded = expandedSale === sale.id
                return (
                  <SaleRow
                    key={sale.id}
                    sale={sale}
                    payments={salePayments}
                    isExpanded={isExpanded}
                    onToggle={() => setExpandedSale(isExpanded ? null : sale.id)}
                    onDelete={() => handleDelete(sale.id)}
                    onConfirmPayment={handleConfirmPayment}
                  />
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <SaleModal students={students} plans={plans} onClose={() => setModalOpen(false)} />
      )}
    </>
  )
}

function SaleRow({
  sale, payments, isExpanded, onToggle, onDelete, onConfirmPayment,
}: {
  sale: SaleWithRelations
  payments: Payment[]
  isExpanded: boolean
  onToggle: () => void
  onDelete: () => void
  onConfirmPayment: (id: string) => void
}) {
  return (
    <>
      <tr className="border-b border-zinc-800/50 hover:bg-zinc-900/30 transition-colors">
        <td className="px-2">
          {payments.length > 1 && (
            <button onClick={onToggle} className="p-1 text-zinc-500 hover:text-zinc-300">
              {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          )}
        </td>
        <td className="px-4 py-3 font-medium text-zinc-200">{sale.students?.name ?? '—'}</td>
        <td className="px-4 py-3 text-zinc-400">{sale.plans?.name ?? '—'}</td>
        <td className="px-4 py-3 text-zinc-200">
          {formatMoney(Number(sale.final_price))}
          {Number(sale.discount_amount) > 0 && (
            <span className="ml-1 text-[10px] text-green-400">-{formatMoney(Number(sale.discount_amount))}</span>
          )}
        </td>
        <td className="px-4 py-3 text-zinc-400">{sale.installments}x</td>
        <td className="px-4 py-3 text-zinc-400">{formatDate(sale.sale_date)}</td>
        <td className="px-4 py-3">
          <span className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-medium ${STATUS_COLORS[sale.payment_status] || ''}`}>
            {PAYMENT_STATUS_LABELS[sale.payment_status]}
          </span>
        </td>
        <td className="px-4 py-3 text-right">
          <button onClick={onDelete} className="p-1.5 rounded text-zinc-500 hover:text-red-400 hover:bg-zinc-800 transition-colors">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </td>
      </tr>
      {isExpanded && payments.map(p => (
        <tr key={p.id} className="border-b border-zinc-800/30 bg-zinc-900/20">
          <td></td>
          <td className="px-4 py-2 text-xs text-zinc-500" colSpan={2}>Parcela {p.installment_number}/{payments.length}</td>
          <td className="px-4 py-2 text-xs text-zinc-400">{formatMoney(Number(p.amount))}</td>
          <td className="px-4 py-2 text-xs text-zinc-400">Venc: {formatDate(p.due_date)}</td>
          <td className="px-4 py-2 text-xs text-zinc-400">{p.paid_date ? `Pago: ${formatDate(p.paid_date)}` : ''}</td>
          <td className="px-4 py-2">
            <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-medium ${STATUS_COLORS[p.status] || ''}`}>
              {p.status === 'paid' ? 'Pago' : p.status === 'pending' ? 'Pendente' : p.status === 'overdue' ? 'Atrasado' : 'Cancelado'}
            </span>
          </td>
          <td className="px-4 py-2 text-right">
            {p.status === 'pending' && (
              <button onClick={() => onConfirmPayment(p.id)} className="p-1 rounded text-green-500 hover:bg-zinc-800 transition-colors" title="Confirmar pagamento">
                <Check className="w-3.5 h-3.5" />
              </button>
            )}
          </td>
        </tr>
      ))}
    </>
  )
}
