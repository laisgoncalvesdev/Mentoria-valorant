import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY

  if (!url || !anon) {
    return NextResponse.json({ ok: false, error: 'missing env vars' })
  }

  try {
    const supabase = createClient(url, anon)
    const start = Date.now()
    const { count, error } = await supabase.from('leads').select('id', { count: 'exact', head: true })
    const ms = Date.now() - start

    return NextResponse.json({
      ok: !error,
      ms,
      count,
      error: error?.message,
    })
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) })
  }
}
