import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Sidebar } from '@/components/layout/sidebar'
import { Header } from '@/components/layout/header'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  let userName = 'Admin'

  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      redirect('/login')
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', user.id)
      .single()

    userName = profile?.full_name || user.email || 'Admin'
  } catch (e) {
    if ((e as { digest?: string })?.digest === 'NEXT_REDIRECT') throw e
    console.error('Layout error:', e)
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar userName={userName} />
      <main className="flex-1 ml-60 p-8 overflow-y-auto">
        <Header />
        {children}
      </main>
    </div>
  )
}
