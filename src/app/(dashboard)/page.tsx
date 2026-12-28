export const dynamic = 'force-dynamic'

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
        Dashboard
      </h1>
      <p className="text-sm text-zinc-400">Sistema funcionando. Os módulos estão no menu lateral.</p>
    </div>
  )
}
