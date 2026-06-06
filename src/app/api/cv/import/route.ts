export const runtime = 'nodejs'
export const maxDuration = 60

import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { extractTextFromFile } from '@/lib/cv/extract-text'
import { parseCVWithClaude } from '@/lib/ai/parse-cv-with-claude'

export async function POST(req: Request) {
  const supabase = await createClient()
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (!user || authError) {
    return NextResponse.json({ data: null, error: 'Não autenticado' }, { status: 401 })
  }

  // Verificar plano — apenas pro pode usar import com IA
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('plan')
    .eq('id', user.id)
    .single()

  if (profileError || !profile) {
    return NextResponse.json({ data: null, error: 'Perfil não encontrado' }, { status: 404 })
  }

  if (profile.plan !== 'pro') {
    return NextResponse.json(
      {
        data: null,
        error:
          'Import com IA disponível apenas no plano Pro. Faça upgrade para usar esta funcionalidade.',
      },
      { status: 403 }
    )
  }

  // Ler arquivo do FormData
  let formData: FormData
  try {
    formData = await req.formData()
  } catch {
    return NextResponse.json({ data: null, error: 'FormData inválido' }, { status: 400 })
  }

  const file = formData.get('file')
  if (!file || !(file instanceof File)) {
    return NextResponse.json(
      { data: null, error: 'Campo "file" ausente ou inválido' },
      { status: 400 }
    )
  }

  const allowedTypes = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain',
  ]
  if (!allowedTypes.includes(file.type)) {
    return NextResponse.json(
      { data: null, error: 'Formato não suportado. Use PDF, DOCX ou TXT.' },
      { status: 415 }
    )
  }

  // Extrair texto
  const buffer = await file.arrayBuffer()
  const { data: text, error: extractError } = await extractTextFromFile(buffer, file.type)
  if (extractError || !text) {
    return NextResponse.json(
      { data: null, error: extractError ?? 'Falha ao extrair texto do arquivo' },
      { status: 422 }
    )
  }

  // Parsear com Claude
  const { data: parsed, error: parseError } = await parseCVWithClaude(text)
  if (parseError || !parsed) {
    return NextResponse.json(
      { data: null, error: parseError ?? 'Falha ao interpretar o currículo' },
      { status: 422 }
    )
  }

  return NextResponse.json({ data: parsed, error: null })
}
