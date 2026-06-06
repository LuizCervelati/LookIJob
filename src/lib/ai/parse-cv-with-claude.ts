import Anthropic from '@anthropic-ai/sdk'
import { z } from 'zod'

// ── Schema Zod ─────────────────────────────────────────────────────────────

const PersonalSchema = z.object({
  headline: z.string().default(''),
  bio: z.string().default(''),
  email: z.string().default(''),
  phone: z.string().default(''),
  website: z.string().default(''),
  linkedin_url: z.string().default(''),
  github_url: z.string().default(''),
  twitter_url: z.string().default(''),
  portfolio_url: z.string().default(''),
  desired_role: z.string().default(''),
  objective: z.string().default(''),
  city: z.string().default(''),
  state: z.string().default(''),
  country: z.string().default(''),
  work_modality: z.enum(['remote', 'hybrid', 'onsite', 'any']).default('any'),
})

const CvItemSchema = z.object({
  title: z.string().default(''),
  subtitle: z.string().default(''),
  description: z.string().default(''),
  location: z.string().default(''),
  url: z.string().default(''),
  start_date: z.string().nullable().default(null),
  end_date: z.string().nullable().default(null),
  is_current: z.boolean().default(false),
  degree_type: z.string().optional(),
  institution: z.string().optional(),
  field_of_study: z.string().optional(),
  language_level: z.string().optional(),
  skill_level: z.string().optional(),
})

const SectionSchema = z.object({
  type: z.enum([
    'experience',
    'education',
    'skills',
    'projects',
    'certifications',
    'languages',
    'courses',
    'awards',
    'volunteering',
  ]),
  title: z.string(),
  items: z.array(CvItemSchema),
})

const ParsedCVSchema = z.object({
  personal: PersonalSchema,
  sections: z.array(SectionSchema),
})

export type ParsedCVData = z.infer<typeof ParsedCVSchema>

// ── System prompt (cached) ──────────────────────────────────────────────────

const SYSTEM_PROMPT = `Você é um parser especializado em currículos. Seu trabalho é extrair informações estruturadas de texto de currículo e retornar APENAS um JSON válido, sem markdown, sem explicações, sem código fence.

O JSON deve seguir exatamente este schema:
{
  "personal": {
    "headline": "cargo/título profissional curto",
    "bio": "resumo profissional",
    "email": "",
    "phone": "",
    "website": "",
    "linkedin_url": "",
    "github_url": "",
    "twitter_url": "",
    "portfolio_url": "",
    "desired_role": "cargo desejado",
    "objective": "objetivo profissional completo",
    "city": "",
    "state": "",
    "country": "",
    "work_modality": "remote|hybrid|onsite|any"
  },
  "sections": [
    {
      "type": "experience|education|skills|projects|certifications|languages|courses|awards|volunteering",
      "title": "nome da seção",
      "items": [
        {
          "title": "cargo ou nome",
          "subtitle": "empresa ou instituição",
          "description": "descrição das atividades",
          "location": "cidade, estado",
          "url": "",
          "start_date": "YYYY-MM-DD ou null",
          "end_date": "YYYY-MM-DD ou null",
          "is_current": false,
          "degree_type": "undergraduate|masters|... (apenas para education)",
          "institution": "(apenas para education)",
          "field_of_study": "(apenas para education)",
          "language_level": "basic|intermediate|advanced|fluent|native (apenas para languages)",
          "skill_level": "beginner|intermediate|advanced|expert (apenas para skills)"
        }
      ]
    }
  ]
}

Regras:
- Datas: converta para YYYY-MM-DD. Se só tiver mês/ano, use YYYY-MM-01. Se não souber, use null.
- is_current: true se o item ainda está em andamento (emprego atual, formação em curso).
- Para skills sem nível explícito, omita skill_level.
- Para languages sem nível explícito, omita language_level.
- Se um campo não estiver no texto, use string vazia "" ou null conforme indicado.
- Retorne SOMENTE o JSON. Nenhum texto antes ou depois.`

// ── Função principal ────────────────────────────────────────────────────────

type Result =
  | { data: ParsedCVData; error: null }
  | { data: null; error: string }

export async function parseCVWithClaude(cvText: string): Promise<Result> {
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) {
    return { data: null, error: 'ANTHROPIC_API_KEY não configurada' }
  }

  const client = new Anthropic({ apiKey })

  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 4096,
      system: [
        {
          type: 'text',
          text: SYSTEM_PROMPT,
          cache_control: { type: 'ephemeral' },
        },
      ],
      messages: [
        {
          role: 'user',
          content: `Extraia as informações do seguinte currículo e retorne o JSON estruturado:\n\n${cvText}`,
        },
      ],
    })

    const content = response.content[0]
    if (content.type !== 'text') {
      return { data: null, error: 'Resposta inesperada da IA' }
    }

    let parsed: unknown
    try {
      parsed = JSON.parse(content.text.trim())
    } catch {
      return { data: null, error: 'IA retornou JSON inválido' }
    }

    const validated = ParsedCVSchema.safeParse(parsed)
    if (!validated.success) {
      return {
        data: null,
        error: `JSON fora do schema esperado: ${validated.error.issues.map((i) => i.message).join(', ')}`,
      }
    }

    return { data: validated.data, error: null }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erro na API do Claude'
    return { data: null, error: message }
  }
}
