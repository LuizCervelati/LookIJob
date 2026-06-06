import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getCurriculoByUserId } from '@/lib/db/curriculos'
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
} from 'docx'

export async function GET(
  req: Request,
  { params }: { params: Promise<{ format: string }> }
) {
  const { format } = await params
  const { searchParams } = new URL(req.url)
  const cvId = searchParams.get('cvId')

  const supabase = await createClient()
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (!user || authError) {
    return NextResponse.json({ data: null, error: 'Não autenticado' }, { status: 401 })
  }

  if (!cvId) {
    return NextResponse.json({ data: null, error: 'Parâmetro cvId ausente' }, { status: 400 })
  }

  if (format === 'pdf') {
    return NextResponse.json(
      { data: null, error: 'PDF export em breve. Use DOCX.' },
      { status: 501 }
    )
  }

  if (format !== 'docx') {
    return NextResponse.json(
      { data: null, error: 'Formato inválido. Use pdf ou docx.' },
      { status: 400 }
    )
  }

  // Verificar que o CV pertence ao usuário
  const { data: cv, error: cvError } = await supabase
    .from('cvs')
    .select('id')
    .eq('id', cvId)
    .eq('user_id', user.id)
    .single()

  if (cvError || !cv) {
    return NextResponse.json({ data: null, error: 'CV não encontrado' }, { status: 404 })
  }

  const { data: curriculo, error: curriculoError } = await getCurriculoByUserId(user.id)
  if (curriculoError || !curriculo) {
    return NextResponse.json({ data: null, error: 'Erro ao buscar currículo' }, { status: 500 })
  }

  // ── Montar DOCX ──────────────────────────────────────────────────────────

  const children: Paragraph[] = []

  // Nome / headline
  const fullName = curriculo.headline || 'Currículo'
  children.push(
    new Paragraph({
      text: fullName,
      heading: HeadingLevel.TITLE,
      alignment: AlignmentType.CENTER,
    })
  )

  if (curriculo.headline) {
    children.push(
      new Paragraph({
        text: curriculo.headline,
        alignment: AlignmentType.CENTER,
        spacing: { after: 100 },
      })
    )
  }

  // Contato
  const contactParts: string[] = []
  if (curriculo.email) contactParts.push(curriculo.email)
  if (curriculo.phone) contactParts.push(curriculo.phone)
  if (curriculo.city || curriculo.state) {
    contactParts.push([curriculo.city, curriculo.state].filter(Boolean).join(', '))
  }
  if (curriculo.website) contactParts.push(curriculo.website)
  if (curriculo.linkedin_url) contactParts.push(curriculo.linkedin_url)
  if (curriculo.github_url) contactParts.push(curriculo.github_url)

  if (contactParts.length > 0) {
    children.push(
      new Paragraph({
        text: contactParts.join('  |  '),
        alignment: AlignmentType.CENTER,
        spacing: { after: 200 },
      })
    )
  }

  // Bio / objetivo
  if (curriculo.bio) {
    children.push(
      new Paragraph({ text: 'Sobre', heading: HeadingLevel.HEADING_1 }),
      new Paragraph({ text: curriculo.bio, spacing: { after: 200 } })
    )
  }

  if (curriculo.objective) {
    children.push(
      new Paragraph({ text: 'Objetivo', heading: HeadingLevel.HEADING_1 }),
      new Paragraph({ text: curriculo.objective, spacing: { after: 200 } })
    )
  }

  // Seções
  const sections = curriculo.cv_sections ?? []
  for (const section of sections) {
    if (!section.is_visible) continue

    children.push(
      new Paragraph({
        text: section.title,
        heading: HeadingLevel.HEADING_1,
        border: {
          bottom: { style: BorderStyle.SINGLE, size: 6, color: '888888' },
        },
        spacing: { before: 300, after: 100 },
      })
    )

    const items = section.cv_items ?? []

    // Skills: lista simples
    if (section.type === 'skills') {
      const skillNames = items.map((i) => i.title).filter(Boolean).join(' · ')
      if (skillNames) {
        children.push(new Paragraph({ text: skillNames, spacing: { after: 200 } }))
      }
      continue
    }

    for (const item of items) {
      // Linha: título + data (direita)
      const dateStr = formatDateRange(item.start_date, item.end_date, item.is_current)

      children.push(
        new Paragraph({
          children: [
            new TextRun({ text: item.title, bold: true }),
            ...(dateStr
              ? [new TextRun({ text: `  —  ${dateStr}`, color: '666666' })]
              : []),
          ],
          spacing: { before: 150, after: 40 },
        })
      )

      // Subtítulo (empresa / instituição)
      const sub = [item.subtitle, item.location].filter(Boolean).join(' · ')
      if (sub) {
        children.push(
          new Paragraph({
            children: [new TextRun({ text: sub, italics: true, color: '444444' })],
            spacing: { after: 60 },
          })
        )
      }

      // Descrição
      if (item.description) {
        children.push(
          new Paragraph({
            text: item.description,
            spacing: { after: 120 },
          })
        )
      }
    }
  }

  const doc = new Document({
    sections: [{ children }],
    styles: {
      paragraphStyles: [
        {
          id: 'Normal',
          name: 'Normal',
          run: { font: 'Calibri', size: 22 },
        },
      ],
    },
  })

  const buffer = await Packer.toBuffer(doc)

  return new Response(new Uint8Array(buffer), {
    headers: {
      'Content-Type':
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'Content-Disposition': 'attachment; filename="curriculo.docx"',
    },
  })
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function formatDateRange(
  start: string | null | undefined,
  end: string | null | undefined,
  isCurrent: boolean
): string {
  const fmt = (d: string) => {
    const date = new Date(d)
    return date.toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' })
  }

  const startStr = start ? fmt(start) : ''
  const endStr = isCurrent ? 'Atual' : end ? fmt(end) : ''

  if (!startStr && !endStr) return ''
  if (!endStr) return startStr
  if (!startStr) return endStr
  return `${startStr} – ${endStr}`
}
