'use client'

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
      <div className="text-center">
        <h2 className="text-lg font-semibold text-zinc-200 mb-2">Erro ao carregar</h2>
        <p className="text-sm text-zinc-500 max-w-md">{error.message}</p>
        {error.digest && (
          <p className="text-xs text-zinc-600 mt-1">Digest: {error.digest}</p>
        )}
      </div>
      <button
        onClick={reset}
        className="px-4 py-2 rounded-lg bg-zinc-800 text-sm text-zinc-200 hover:bg-zinc-700 transition-colors"
      >
        Tentar novamente
      </button>
    </div>
  )
}
