import { NextResponse } from 'next/server'

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY
  const hasService = !!process.env.SUPABASE_SERVICE_ROLE_KEY

  return NextResponse.json({
    ok: !!url && !!anon,
    env: {
      hasUrl: !!url,
      urlSource: process.env.NEXT_PUBLIC_SUPABASE_URL ? 'NEXT_PUBLIC' : process.env.SUPABASE_URL ? 'SUPABASE_URL' : 'missing',
      hasAnon: !!anon,
      anonSource: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'NEXT_PUBLIC' : process.env.SUPABASE_ANON_KEY ? 'SUPABASE_ANON_KEY' : 'missing',
      hasService,
    },
    node: process.version,
  })
}
