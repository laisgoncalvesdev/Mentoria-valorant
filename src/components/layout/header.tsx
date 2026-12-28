'use client'

import { usePathname } from 'next/navigation'

const titles: Record<string, { title: string; subtitle: string }> = {
  '/': { title: 'Dashboard', subtitle: 'Visão geral do negócio' },
  '/leads': { title: 'Leads', subtitle: 'Pipeline comercial' },
  '/alunos': { title: 'Alunos', subtitle: 'Gestão de alunos' },
  '/planos': { title: 'Planos', subtitle: 'Planos de mentoria' },
  '/vendas': { title: 'Vendas', subtitle: 'Registros de venda' },
  '/financeiro': { title: 'Financeiro', subtitle: 'Receitas e despesas' },
  '/promocoes': { title: 'Promoções', subtitle: 'Campanhas promocionais' },
  '/bonus': { title: 'Bônus', subtitle: 'Benefícios para alunos' },
  '/relatorios': { title: 'Relatórios', subtitle: 'Dados e exportação' },
  '/atividades': { title: 'Atividades', subtitle: 'Histórico de ações' },
  '/configuracoes': { title: 'Configurações', subtitle: 'Preferências do sistema' },
}

export function Header() {
  const pathname = usePathname()
  const match = Object.entries(titles).find(([path]) =>
    pathname === path || (path !== '/' && pathname.startsWith(path))
  )
  const { title, subtitle } = match?.[1] ?? { title: '', subtitle: '' }

  return (
    <header className="mb-6">
      <h1 className="font-[var(--font-display)] text-xl font-bold tracking-tight">{title}</h1>
      <p className="text-xs text-zinc-500 mt-0.5">{subtitle}</p>
    </header>
  )
}
