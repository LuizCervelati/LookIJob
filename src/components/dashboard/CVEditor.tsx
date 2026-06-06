'use client'

import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  ExternalLink, Plus, Trash2, Pencil, CheckCircle2, AlertCircle,
  Loader2, X, User, Briefcase, GraduationCap, Zap, Eye,
  Download, ChevronDown, ChevronRight,
} from 'lucide-react'
import ImportCVDialog from '@/components/dashboard/ImportCVDialog'
import {
  saveDadosPessoais,
  createEmptyCurriculo,
  upsertSection,
  upsertItem,
  deleteItem,
  upsertSkillsSection,
} from '@/app/(dashboard)/cv/actions'
import type { CurriculoPublic } from '@/lib/db/curriculos'
import type { CvSection, CvItem, SectionType, WorkModality, CnhCategory } from '@/types/database'
import { WORK_MODALITY_LABELS } from '@/types/database'
import { cn } from '@/lib/utils'

// ─── Schemas ────────────────────────────────────────────────────────────────

const dadosSchema = z.object({
  headline: z.string().max(120),
  bio: z.string().max(800),
  email: z.string().email().or(z.literal('')),
  phone: z.string().max(20),
  website: z.string().url().or(z.literal('')),
  linkedin_url: z.string().url().or(z.literal('')),
  github_url: z.string().url().or(z.literal('')),
  twitter_url: z.string().url().or(z.literal('')),
  portfolio_url: z.string().url().or(z.literal('')),
  desired_role: z.string().max(100),
  objective: z.string().max(600),
  city: z.string().max(80),
  state: z.string().max(2),
  country: z.string().max(60),
  work_modality: z.enum(['remote', 'hybrid', 'onsite', 'any'] as const),
  salary_min: z.string(),
  salary_max: z.string(),
  availability_days: z.coerce.number().int().min(0),
  birth_date: z.string(),
  gender: z.string().max(30),
  nationality: z.string().max(40),
  disability: z.boolean(),
  disability_info: z.string().max(200),
  cnh_category: z.enum(['A', 'B', 'AB', 'C', 'D', 'E', 'none'] as const),
  has_vehicle: z.boolean(),
  is_published: z.boolean(),
})
type DadosForm = z.infer<typeof dadosSchema>

const itemSchema = z.object({
  title: z.string().min(1, 'Obrigatorio'),
  subtitle: z.string(),
  description: z.string(),
  location: z.string(),
  url: z.string().url().or(z.literal('')),
  start_date: z.string(),
  end_date: z.string(),
  is_current: z.boolean(),
})
type ItemForm = z.infer<typeof itemSchema>

// ─── Helpers ────────────────────────────────────────────────────────────────

function getSectionItems(curriculo: CurriculoPublic, type: SectionType): CvSection & { cv_items: CvItem[] } | undefined {
  return curriculo.cv_sections?.find((s) => s.type === type) as (CvSection & { cv_items: CvItem[] }) | undefined
}

function getSkills(curriculo: CurriculoPublic): string[] {
  const section = getSectionItems(curriculo, 'skills')
  return section?.cv_items?.map((i) => i.title) ?? []
}

// ─── Primitives ─────────────────────────────────────────────────────────────

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="block font-semibold text-sm mb-1.5" style={{ color: 'rgba(240,240,245,0.7)' }}>
      {children}
    </label>
  )
}

function TInput({ error, className, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { error?: string }) {
  return (
    <div>
      <input
        {...props}
        className={cn(
          'w-full rounded-lg px-3 py-2.5 text-sm transition-colors',
          'focus:outline-none placeholder:opacity-30',
          error && 'border-red-500',
          className,
        )}
        style={{
          background: '#16161F',
          border: `1px solid ${error ? '#ef4444' : 'rgba(255,255,255,0.08)'}`,
          color: '#F0F0F5',
        }}
      />
      {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
    </div>
  )
}

function TTextarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={cn(
        'w-full rounded-lg px-3 py-2.5 text-sm transition-colors resize-vertical',
        'focus:outline-none placeholder:opacity-30',
        className,
      )}
      style={{
        background: '#16161F',
        border: '1px solid rgba(255,255,255,0.08)',
        color: '#F0F0F5',
      }}
    />
  )
}

function TSelect({ children, error, className, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { error?: string }) {
  return (
    <div>
      <select
        {...props}
        className={cn(
          'w-full rounded-lg px-3 py-2.5 text-sm transition-colors appearance-none focus:outline-none',
          error && 'border-red-500',
          className,
        )}
        style={{
          background: '#16161F',
          border: `1px solid ${error ? '#ef4444' : 'rgba(255,255,255,0.08)'}`,
          color: '#F0F0F5',
        }}
      >
        {children}
      </select>
      {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
    </div>
  )
}

function SaveBadge({ status }: { status: 'idle' | 'saving' | 'saved' | 'error' }) {
  if (status === 'idle') return null
  const cfg = {
    saving: { icon: <Loader2 className="w-3 h-3 animate-spin" />, text: 'Salvando', bg: 'rgba(255,255,255,0.06)', color: 'rgba(240,240,245,0.5)', border: 'rgba(255,255,255,0.08)' },
    saved:  { icon: <CheckCircle2 className="w-3 h-3" />, text: 'Salvo', bg: 'rgba(0,229,160,0.1)', color: '#00E5A0', border: 'rgba(0,229,160,0.2)' },
    error:  { icon: <AlertCircle className="w-3 h-3" />, text: 'Erro', bg: 'rgba(239,68,68,0.1)', color: '#f87171', border: 'rgba(239,68,68,0.2)' },
  }
  const c = cfg[status]
  return (
    <span
      className="inline-flex items-center gap-1.5 text-xs font-semibold rounded-lg px-2.5 py-1"
      style={{ background: c.bg, color: c.color, border: `1px solid ${c.border}` }}
    >
      {c.icon} {c.text}
    </span>
  )
}

// ─── Section Card ────────────────────────────────────────────────────────────

function SectionCard({ title, children, collapsible = true }: { title: string; children: React.ReactNode; collapsible?: boolean }) {
  const [open, setOpen] = useState(true)
  return (
    <div
      className="rounded-xl mb-4 overflow-hidden"
      style={{ background: '#111118', border: '1px solid rgba(255,255,255,0.08)' }}
    >
      <button
        type="button"
        onClick={() => collapsible && setOpen(!open)}
        className="w-full flex items-center justify-between px-6 py-4 text-left"
      >
        <span
          className="text-xs font-bold uppercase tracking-widest"
          style={{ color: '#00E5A0' }}
        >
          {title}
        </span>
        {collapsible && (
          <ChevronDown className={cn('w-4 h-4 transition-transform', !open && '-rotate-90')} style={{ color: 'rgba(240,240,245,0.3)' }} />
        )}
      </button>
      {open && (
        <div className="px-6 pb-6" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="pt-4">{children}</div>
        </div>
      )}
    </div>
  )
}

// ─── Item Panel ───────────────────────────────────────────────────────────────

function ItemPanel({ open, onClose, onSave, initial, type }: {
  open: boolean
  onClose: () => void
  onSave: (data: ItemForm) => Promise<void>
  initial?: Partial<ItemForm>
  type: 'experience' | 'education'
}) {
  const { register, handleSubmit, watch, reset, formState: { errors, isSubmitting } } = useForm<ItemForm>({
    resolver: zodResolver(itemSchema),
    defaultValues: { title: '', subtitle: '', description: '', location: '', url: '', start_date: '', end_date: '', is_current: false, ...initial },
  })

  useEffect(() => {
    if (open) reset({ title: '', subtitle: '', description: '', location: '', url: '', start_date: '', end_date: '', is_current: false, ...initial })
  }, [open]) // eslint-disable-line

  const isCurrent = watch('is_current')
  if (!open) return null

  return (
    <div
      className="w-[480px] flex-shrink-0 rounded-xl overflow-hidden ml-4 sticky top-0 h-fit"
      style={{ background: '#111118', border: '1px solid rgba(255,255,255,0.08)' }}
    >
      <div style={{ height: 2, background: '#00E5A0' }} />
      <div
        className="flex items-center justify-between px-6 py-4"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}
      >
        <div>
          <p className="text-xs font-bold uppercase tracking-widest mb-0.5" style={{ color: '#00E5A0' }}>
            {initial?.title ? 'Editar' : 'Novo'} {type === 'experience' ? 'Experiencia' : 'Formacao'}
          </p>
          <h3 className="font-bold text-base" style={{ color: '#F0F0F5' }}>
            {type === 'experience' ? 'Experiencia profissional' : 'Educacao / Formacao'}
          </h3>
        </div>
        <button
          onClick={onClose}
          className="w-8 h-8 flex items-center justify-center rounded-lg transition-colors hover:bg-[rgba(255,255,255,0.06)]"
          style={{ border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(240,240,245,0.5)' }}
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <form onSubmit={handleSubmit(onSave)} className="flex flex-col">
        <div className="px-6 py-4 flex flex-col gap-4">
          <div>
            <FieldLabel>{type === 'experience' ? 'Cargo' : 'Curso / Grau'}</FieldLabel>
            <TInput {...register('title')} placeholder={type === 'experience' ? 'Engenheiro de Software' : 'Bacharelado em Computacao'} error={errors.title?.message} />
          </div>
          <div>
            <FieldLabel>{type === 'experience' ? 'Empresa' : 'Instituicao'}</FieldLabel>
            <TInput {...register('subtitle')} placeholder={type === 'experience' ? 'Google, Meta...' : 'USP, FIAP...'} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <FieldLabel>Inicio</FieldLabel>
              <TInput type="month" {...register('start_date')} />
            </div>
            <div>
              <FieldLabel>Fim</FieldLabel>
              <TInput type="month" {...register('end_date')} disabled={isCurrent} className={isCurrent ? 'opacity-40' : ''} />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm cursor-pointer" style={{ color: 'rgba(240,240,245,0.5)' }}>
            <input type="checkbox" {...register('is_current')} style={{ accentColor: '#00E5A0' }} />
            Em andamento / atual
          </label>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <FieldLabel>Local</FieldLabel>
              <TInput {...register('location')} placeholder="Sao Paulo, SP" />
            </div>
            <div>
              <FieldLabel>URL</FieldLabel>
              <TInput {...register('url')} placeholder="https://" />
            </div>
          </div>
          <div>
            <FieldLabel>Descricao</FieldLabel>
            <TTextarea {...register('description')} rows={4} placeholder="Responsabilidades, conquistas, impacto..." />
          </div>
        </div>

        <div
          className="px-6 py-4 flex justify-end gap-2"
          style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
        >
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold rounded-lg transition-colors hover:border-[#00E5A0]"
            style={{ color: 'rgba(240,240,245,0.5)', border: '1px solid rgba(255,255,255,0.12)' }}
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2 text-sm font-bold rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2 hover:bg-[#00CC8E]"
            style={{ background: '#00E5A0', color: '#0A0A0F' }}
          >
            {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Salvar
          </button>
        </div>
      </form>
    </div>
  )
}

// ─── Item List ───────────────────────────────────────────────────────────────

function ItemList({ items, onEdit, onDelete }: { items: CvItem[]; onEdit: (item: CvItem) => void; onDelete: (id: string) => void }) {
  if (!items.length) {
    return (
      <div
        className="rounded-xl p-8 text-center"
        style={{ border: '1px dashed rgba(255,255,255,0.12)' }}
      >
        <p className="text-sm" style={{ color: 'rgba(240,240,245,0.3)' }}>Nenhum item adicionado ainda.</p>
      </div>
    )
  }
  return (
    <div className="flex flex-col gap-2">
      {items.map((item) => (
        <div
          key={item.id}
          className="flex items-start justify-between gap-3 rounded-xl px-4 py-3 group transition-colors hover:border-[rgba(0,229,160,0.3)]"
          style={{ background: '#16161F', border: '1px solid rgba(255,255,255,0.06)' }}
        >
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-sm" style={{ color: '#F0F0F5' }}>{item.title}</div>
            {item.subtitle && <div className="text-xs mt-0.5" style={{ color: 'rgba(240,240,245,0.4)' }}>{item.subtitle}</div>}
            {item.start_date && (
              <div className="text-xs mt-1 font-mono" style={{ color: 'rgba(240,240,245,0.3)' }}>
                {item.start_date} → {item.is_current ? 'presente' : item.end_date || '—'}
              </div>
            )}
            {item.description && (
              <div className="text-xs mt-1.5 line-clamp-2 leading-relaxed" style={{ color: 'rgba(240,240,245,0.4)' }}>
                {item.description}
              </div>
            )}
          </div>
          <div className="flex gap-1.5 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => onEdit(item)}
              className="w-7 h-7 flex items-center justify-center rounded-lg transition-colors hover:border-[#00E5A0] hover:text-[#00E5A0]"
              style={{ border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(240,240,245,0.4)', background: '#111118' }}
            >
              <Pencil className="w-3 h-3" />
            </button>
            <button
              onClick={() => onDelete(item.id)}
              className="w-7 h-7 flex items-center justify-center rounded-lg transition-colors hover:bg-red-950 hover:text-red-400"
              style={{ border: '1px solid rgba(239,68,68,0.3)', color: 'rgba(239,68,68,0.6)', background: '#111118' }}
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}

// ─── Nav Tab ─────────────────────────────────────────────────────────────────

type TabId = 'dados' | 'exp' | 'edu' | 'skills' | 'preview'

const NAV: { id: TabId; label: string; icon: React.ElementType }[] = [
  { id: 'dados',   label: 'Dados pessoais', icon: User },
  { id: 'exp',     label: 'Experiencias',   icon: Briefcase },
  { id: 'edu',     label: 'Educacao',       icon: GraduationCap },
  { id: 'skills',  label: 'Habilidades',    icon: Zap },
  { id: 'preview', label: 'Preview',        icon: Eye },
]

// ─── Main Component ──────────────────────────────────────────────────────────

export default function CVEditor({
  curriculo: initialCurriculo,
  username,
}: {
  curriculo: CurriculoPublic | null
  username: string
  userId: string
}) {
  const [curriculo, setCurriculo] = useState<CurriculoPublic | null>(initialCurriculo)
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const [activeTab, setActiveTab] = useState<TabId>('dados')
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [exportOpen, setExportOpen] = useState(false)
  const exportRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!exportOpen) return
    function handler(e: MouseEvent) {
      if (exportRef.current && !exportRef.current.contains(e.target as Node)) setExportOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [exportOpen])

  const dadosForm = useForm<DadosForm>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(dadosSchema) as any,
    defaultValues: {
      headline: curriculo?.headline ?? '',
      bio: curriculo?.bio ?? '',
      email: curriculo?.email ?? '',
      phone: curriculo?.phone ?? '',
      website: curriculo?.website ?? '',
      linkedin_url: curriculo?.linkedin_url ?? '',
      github_url: curriculo?.github_url ?? '',
      twitter_url: curriculo?.twitter_url ?? '',
      portfolio_url: curriculo?.portfolio_url ?? '',
      desired_role: curriculo?.desired_role ?? '',
      objective: curriculo?.objective ?? '',
      city: curriculo?.city ?? '',
      state: curriculo?.state ?? '',
      country: curriculo?.country ?? 'Brasil',
      work_modality: (curriculo?.work_modality ?? 'any') as WorkModality,
      salary_min: curriculo?.salary_min?.toString() ?? '',
      salary_max: curriculo?.salary_max?.toString() ?? '',
      availability_days: curriculo?.availability_days ?? 0,
      birth_date: curriculo?.birth_date ?? '',
      gender: curriculo?.gender ?? '',
      nationality: curriculo?.nationality ?? 'Brasileira',
      disability: curriculo?.disability ?? false,
      disability_info: curriculo?.disability_info ?? '',
      cnh_category: (curriculo?.cnh_category ?? 'none') as CnhCategory,
      has_vehicle: curriculo?.has_vehicle ?? false,
      is_published: curriculo?.is_published ?? false,
    },
  })

  useEffect(() => {
    const sub = dadosForm.watch((values) => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
      debounceRef.current = setTimeout(async () => {
        setSaveStatus('saving')
        const v = values as DadosForm
        const result = await saveDadosPessoais({
          ...v,
          salary_min: v.salary_min ? Number(v.salary_min) : null,
          salary_max: v.salary_max ? Number(v.salary_max) : null,
          birth_date: v.birth_date || null,
        })
        setSaveStatus(result.error ? 'error' : 'saved')
        if (!result.error) {
          setCurriculo((prev) => prev ? { ...prev, ...v, salary_min: v.salary_min ? Number(v.salary_min) : null, salary_max: v.salary_max ? Number(v.salary_max) : null, birth_date: v.birth_date || null } : prev)
          setTimeout(() => setSaveStatus('idle'), 2500)
        }
      }, 1500)
    })
    return () => sub.unsubscribe()
  }, [dadosForm.watch]) // eslint-disable-line

  // ── Experiencias ──
  const [expModal, setExpModal] = useState<{ open: boolean; editing?: CvItem }>({ open: false })
  const expSection = curriculo ? getSectionItems(curriculo as CurriculoPublic, 'experience') : undefined
  const expItems: CvItem[] = expSection?.cv_items ?? []

  async function ensureCurriculo(): Promise<string | null> {
    if (curriculo) return curriculo.id
    const res = await createEmptyCurriculo()
    if (res.error || !res.data) return null
    setCurriculo({ id: res.data.id, cv_sections: [], user_id: '', slug: '', title: '', avatar_url: '', headline: '', bio: '', email: '', phone: '', website: '', linkedin_url: '', github_url: '', twitter_url: '', portfolio_url: '', desired_role: '', objective: '', city: '', state: '', country: '', location: '', work_modality: 'any', salary_min: null, salary_max: null, availability_days: 0, birth_date: null, gender: '', nationality: '', disability: false, disability_info: '', cnh_category: 'none', has_vehicle: false, is_published: false, created_at: '', updated_at: '' })
    return res.data.id
  }

  async function handleSaveExp(data: ItemForm) {
    const cvId = await ensureCurriculo()
    if (!cvId) return
    let sectionId = expSection?.id
    if (!sectionId) {
      const res = await upsertSection({ cv_id: cvId, type: 'experience', title: 'Experiencias', position: 1 })
      if (res.error || !res.data) return
      sectionId = res.data.id
    }
    const res = await upsertItem({ id: expModal.editing?.id, section_id: sectionId, ...data, start_date: data.start_date || null, end_date: data.end_date || null, position: expModal.editing ? (expModal.editing.position ?? 0) : expItems.length })
    if (!res.error && res.data) {
      setCurriculo((prev) => refreshSection(prev, sectionId!, 'experience', expModal.editing?.id, { ...data, id: res.data!.id, section_id: sectionId!, start_date: data.start_date || null, end_date: data.end_date || null, position: expModal.editing?.position ?? expItems.length, metadata: {}, language_level: null, skill_level: null, degree_type: null, institution: '', field_of_study: '', gpa: null, item_language: '', created_at: '', updated_at: '' }))
    }
    setExpModal({ open: false })
  }

  async function handleDeleteExp(id: string) {
    await deleteItem(id)
    setCurriculo((prev) => removeItem(prev, id))
  }

  // ── Educacao ──
  const [eduModal, setEduModal] = useState<{ open: boolean; editing?: CvItem }>({ open: false })
  const eduSection = curriculo ? getSectionItems(curriculo as CurriculoPublic, 'education') : undefined
  const eduItems: CvItem[] = eduSection?.cv_items ?? []

  async function handleSaveEdu(data: ItemForm) {
    const cvId = await ensureCurriculo()
    if (!cvId) return
    let sectionId = eduSection?.id
    if (!sectionId) {
      const res = await upsertSection({ cv_id: cvId, type: 'education', title: 'Educacao', position: 2 })
      if (res.error || !res.data) return
      sectionId = res.data.id
    }
    const res = await upsertItem({ id: eduModal.editing?.id, section_id: sectionId, ...data, start_date: data.start_date || null, end_date: data.end_date || null, position: eduModal.editing ? (eduModal.editing.position ?? 0) : eduItems.length })
    if (!res.error && res.data) {
      setCurriculo((prev) => refreshSection(prev, sectionId!, 'education', eduModal.editing?.id, { ...data, id: res.data!.id, section_id: sectionId!, start_date: data.start_date || null, end_date: data.end_date || null, position: eduModal.editing?.position ?? eduItems.length, metadata: {}, language_level: null, skill_level: null, degree_type: null, institution: '', field_of_study: '', gpa: null, item_language: '', created_at: '', updated_at: '' }))
    }
    setEduModal({ open: false })
  }

  async function handleDeleteEdu(id: string) {
    await deleteItem(id)
    setCurriculo((prev) => removeItem(prev, id))
  }

  // ── Skills ──
  const [skills, setSkills] = useState<string[]>(curriculo ? getSkills(curriculo as CurriculoPublic) : [])
  const [skillInput, setSkillInput] = useState('')
  const skillsDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  function addSkill() {
    const val = skillInput.trim()
    if (!val || skills.includes(val)) return
    const next = [...skills, val]
    setSkills(next)
    setSkillInput('')
    persistSkills(next)
  }

  function removeSkill(skill: string) {
    const next = skills.filter((s) => s !== skill)
    setSkills(next)
    persistSkills(next)
  }

  function persistSkills(next: string[]) {
    if (skillsDebounceRef.current) clearTimeout(skillsDebounceRef.current)
    skillsDebounceRef.current = setTimeout(async () => {
      const cvId = await ensureCurriculo()
      if (!cvId) return
      await upsertSkillsSection({ cv_id: cvId, skills: next })
    }, 1500)
  }

  const isPublished = dadosForm.watch('is_published')

  return (
    <div className="flex gap-0 w-full min-h-screen" style={{ background: '#0A0A0F' }}>

      {/* ── Left Sidebar ── */}
      <aside
        className="w-56 flex-shrink-0 sticky top-0 h-screen flex flex-col"
        style={{ background: '#111118', borderRight: '1px solid rgba(255,255,255,0.08)' }}
      >
        <div className="px-5 py-5" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: '#00E5A0' }}>Editor</p>
          <h1 className="font-black text-xl leading-tight" style={{ color: '#F0F0F5' }}>Meu CV</h1>
        </div>

        <div className="px-4 py-3 flex gap-2 flex-wrap" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <ImportCVDialog onSuccess={() => window.location.reload()} />

          <div ref={exportRef} className="relative">
            <button
              type="button"
              onClick={() => setExportOpen(!exportOpen)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors hover:border-[#00E5A0]"
              style={{ color: 'rgba(240,240,245,0.5)', border: '1px solid rgba(255,255,255,0.12)' }}
            >
              <Download className="w-3 h-3" />
              Exportar
              <ChevronDown className={cn('w-3 h-3 transition-transform', exportOpen && 'rotate-180')} />
            </button>
            {exportOpen && (
              <div
                className="absolute top-full left-0 mt-1 w-40 rounded-xl z-50 overflow-hidden"
                style={{ background: '#16161F', border: '1px solid rgba(255,255,255,0.08)' }}
              >
                {[{ label: 'Exportar PDF', ext: 'pdf' }, { label: 'Exportar DOCX', ext: 'docx' }].map(({ label, ext }) => (
                  <button
                    key={ext}
                    type="button"
                    onClick={() => { setExportOpen(false); window.open(`/api/cv/export?format=${ext}&cvId=${curriculo?.id ?? ''}`, '_blank') }}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-left transition-colors hover:bg-[rgba(255,255,255,0.04)]"
                    style={{ color: 'rgba(240,240,245,0.5)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}
                  >
                    <Download className="w-3 h-3" />
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="px-4 py-2 min-h-9">
          <SaveBadge status={saveStatus} />
        </div>

        <nav className="flex-1 px-2 py-1 flex flex-col gap-0.5">
          {NAV.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors w-full text-left"
                style={{
                  color: active ? '#00E5A0' : 'rgba(240,240,245,0.4)',
                  background: active ? '#16161F' : 'transparent',
                  borderLeft: active ? '2px solid #00E5A0' : '2px solid transparent',
                }}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span className="flex-1">{label}</span>
                {active && <ChevronRight className="w-3.5 h-3.5" style={{ color: '#00E5A0' }} />}
              </button>
            )
          })}
        </nav>

        <div className="px-4 pb-5 pt-3 space-y-2" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <button
            onClick={() => window.open(`/cv/${username}`, '_blank')}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold rounded-lg transition-colors hover:border-[#00E5A0]"
            style={{ color: '#00E5A0', border: '1px solid rgba(0,229,160,0.25)' }}
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Abrir CV publico
          </button>

          <label
            className="flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors"
            style={{
              border: `1px solid ${isPublished ? 'rgba(0,229,160,0.3)' : 'rgba(255,255,255,0.08)'}`,
              background: isPublished ? 'rgba(0,229,160,0.05)' : 'transparent',
            }}
          >
            <input type="checkbox" {...dadosForm.register('is_published')} style={{ accentColor: '#00E5A0' }} />
            <span
              className="text-xs font-bold uppercase tracking-wide"
              style={{ color: isPublished ? '#00E5A0' : 'rgba(240,240,245,0.3)' }}
            >
              {isPublished ? 'Publicado' : 'Nao publicado'}
            </span>
          </label>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <main className="flex-1 min-w-0 px-8 py-8">

        {/* ── DADOS PESSOAIS ── */}
        {activeTab === 'dados' && (
          <div className="max-w-2xl">
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: '#00E5A0' }}>Editor de curriculo</p>
              <h2 className="font-black text-2xl" style={{ color: '#F0F0F5' }}>Dados pessoais</h2>
            </div>

            <SectionCard title="Headline & Bio">
              <div className="space-y-4">
                <div>
                  <FieldLabel>Headline</FieldLabel>
                  <TInput {...dadosForm.register('headline')} placeholder="Ex: Engenheiro Full Stack · React · Node.js · 5 anos de experiencia" />
                </div>
                <div>
                  <FieldLabel>Resumo / Bio</FieldLabel>
                  <TTextarea {...dadosForm.register('bio')} rows={5} placeholder="Fale sobre voce, seus valores e objetivos de carreira..." />
                </div>
              </div>
            </SectionCard>

            <SectionCard title="Contato">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <FieldLabel>Email</FieldLabel>
                  <TInput {...dadosForm.register('email')} type="email" placeholder="voce@email.com" />
                </div>
                <div>
                  <FieldLabel>Telefone / WhatsApp</FieldLabel>
                  <TInput {...dadosForm.register('phone')} placeholder="+55 11 99999-9999" />
                </div>
              </div>
            </SectionCard>

            <SectionCard title="Redes & Portfolio">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <FieldLabel>LinkedIn</FieldLabel>
                  <TInput {...dadosForm.register('linkedin_url')} placeholder="https://linkedin.com/in/..." />
                </div>
                <div>
                  <FieldLabel>GitHub</FieldLabel>
                  <TInput {...dadosForm.register('github_url')} placeholder="https://github.com/..." />
                </div>
                <div>
                  <FieldLabel>Portfolio / Website</FieldLabel>
                  <TInput {...dadosForm.register('portfolio_url')} placeholder="https://seusite.com" />
                </div>
                <div>
                  <FieldLabel>Outro (X / Blog)</FieldLabel>
                  <TInput {...dadosForm.register('twitter_url')} placeholder="https://..." />
                </div>
              </div>
            </SectionCard>

            <SectionCard title="Cargo & Objetivo">
              <div className="space-y-4">
                <div>
                  <FieldLabel>Cargo desejado</FieldLabel>
                  <TInput {...dadosForm.register('desired_role')} placeholder="Ex: Desenvolvedor Full Stack Senior" />
                </div>
                <div>
                  <FieldLabel>Objetivo (opcional)</FieldLabel>
                  <TTextarea {...dadosForm.register('objective')} rows={3} placeholder="Busco oportunidades em empresas de produto com foco em..." />
                </div>
              </div>
            </SectionCard>

            <SectionCard title="Localizacao">
              <div className="grid grid-cols-[1fr_0.3fr_0.85fr] gap-4">
                <div>
                  <FieldLabel>Cidade</FieldLabel>
                  <TInput {...dadosForm.register('city')} placeholder="Sao Paulo" />
                </div>
                <div>
                  <FieldLabel>UF</FieldLabel>
                  <TInput {...dadosForm.register('state')} placeholder="SP" maxLength={2} />
                </div>
                <div>
                  <FieldLabel>Pais</FieldLabel>
                  <TInput {...dadosForm.register('country')} placeholder="Brasil" />
                </div>
              </div>
            </SectionCard>

            <SectionCard title="Perfil & Documentos">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <FieldLabel>Data de nascimento</FieldLabel>
                  <TInput {...dadosForm.register('birth_date')} type="date" />
                </div>
                <div>
                  <FieldLabel>Genero (opcional)</FieldLabel>
                  <TInput {...dadosForm.register('gender')} placeholder="Masculino, Feminino..." />
                </div>
                <div>
                  <FieldLabel>Nacionalidade</FieldLabel>
                  <TInput {...dadosForm.register('nationality')} placeholder="Brasileira" />
                </div>
                <div>
                  <FieldLabel>CNH</FieldLabel>
                  <TSelect {...dadosForm.register('cnh_category')}>
                    {(['none', 'A', 'B', 'AB', 'C', 'D', 'E'] as CnhCategory[]).map((v) => (
                      <option key={v} value={v}>{v === 'none' ? 'Sem CNH' : `Categoria ${v}`}</option>
                    ))}
                  </TSelect>
                </div>
                <label className="flex items-center gap-2 text-sm cursor-pointer" style={{ color: 'rgba(240,240,245,0.5)' }}>
                  <input type="checkbox" {...dadosForm.register('has_vehicle')} style={{ accentColor: '#00E5A0' }} />
                  Possui veiculo proprio
                </label>
                <div className="col-span-2 space-y-2">
                  <label className="flex items-center gap-2 text-sm cursor-pointer" style={{ color: 'rgba(240,240,245,0.5)' }}>
                    <input type="checkbox" {...dadosForm.register('disability')} style={{ accentColor: '#00E5A0' }} />
                    Pessoa com deficiencia (PcD) — Lei 8.213/91
                  </label>
                  <TInput {...dadosForm.register('disability_info')} placeholder="Tipo de deficiencia (opcional)" />
                </div>
              </div>
            </SectionCard>

            <SectionCard title="Modalidade & Salario">
              <div className="space-y-4">
                <div>
                  <FieldLabel>Modalidade preferida</FieldLabel>
                  <TSelect {...dadosForm.register('work_modality')}>
                    {(Object.entries(WORK_MODALITY_LABELS) as [WorkModality, string][]).map(([val, label]) => (
                      <option key={val} value={val}>{label}</option>
                    ))}
                  </TSelect>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <FieldLabel>Pretensao minima (R$)</FieldLabel>
                    <TInput {...dadosForm.register('salary_min')} type="number" placeholder="8000" min={0} />
                  </div>
                  <div>
                    <FieldLabel>Pretensao maxima (R$)</FieldLabel>
                    <TInput {...dadosForm.register('salary_max')} type="number" placeholder="12000" min={0} />
                  </div>
                  <div>
                    <FieldLabel>Disponibilidade (dias)</FieldLabel>
                    <TInput {...dadosForm.register('availability_days')} type="number" placeholder="0 = imediato" min={0} max={365} />
                  </div>
                </div>
              </div>
            </SectionCard>
          </div>
        )}

        {/* ── EXPERIENCIAS ── */}
        {activeTab === 'exp' && (
          <div className="flex items-start">
            <div className={cn('flex-1 min-w-0', expModal.open && 'pr-4')}>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: '#00E5A0' }}>Secao</p>
                  <h2 className="font-black text-2xl" style={{ color: '#F0F0F5' }}>Experiencias profissionais</h2>
                </div>
                {!expModal.open && (
                  <button
                    onClick={() => setExpModal({ open: true })}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-lg transition-colors hover:bg-[#00CC8E]"
                    style={{ background: '#00E5A0', color: '#0A0A0F' }}
                  >
                    <Plus className="w-4 h-4" /> Adicionar
                  </button>
                )}
              </div>
              <ItemList items={expItems} onEdit={(item) => setExpModal({ open: true, editing: item })} onDelete={handleDeleteExp} />
            </div>
            <ItemPanel open={expModal.open} onClose={() => setExpModal({ open: false })} onSave={handleSaveExp} initial={expModal.editing ? itemToForm(expModal.editing) : undefined} type="experience" />
          </div>
        )}

        {/* ── EDUCACAO ── */}
        {activeTab === 'edu' && (
          <div className="flex items-start">
            <div className={cn('flex-1 min-w-0', eduModal.open && 'pr-4')}>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: '#00E5A0' }}>Secao</p>
                  <h2 className="font-black text-2xl" style={{ color: '#F0F0F5' }}>Educacao & Formacao</h2>
                </div>
                {!eduModal.open && (
                  <button
                    onClick={() => setEduModal({ open: true })}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-lg transition-colors hover:bg-[#00CC8E]"
                    style={{ background: '#00E5A0', color: '#0A0A0F' }}
                  >
                    <Plus className="w-4 h-4" /> Adicionar
                  </button>
                )}
              </div>
              <ItemList items={eduItems} onEdit={(item) => setEduModal({ open: true, editing: item })} onDelete={handleDeleteEdu} />
            </div>
            <ItemPanel open={eduModal.open} onClose={() => setEduModal({ open: false })} onSave={handleSaveEdu} initial={eduModal.editing ? itemToForm(eduModal.editing) : undefined} type="education" />
          </div>
        )}

        {/* ── SKILLS ── */}
        {activeTab === 'skills' && (
          <div className="max-w-2xl">
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: '#00E5A0' }}>Secao</p>
              <h2 className="font-black text-2xl" style={{ color: '#F0F0F5' }}>Habilidades</h2>
            </div>

            <div
              className="rounded-xl p-6 mb-4"
              style={{ background: '#111118', border: '1px solid rgba(255,255,255,0.08)' }}
            >
              <div className="flex gap-3 mb-6">
                <div className="flex-1">
                  <TInput
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    placeholder="Ex: React, TypeScript, Figma..."
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill() } }}
                  />
                </div>
                <button
                  onClick={addSkill}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-lg transition-colors hover:bg-[#00CC8E]"
                  style={{ background: '#00E5A0', color: '#0A0A0F' }}
                >
                  <Plus className="w-4 h-4" /> Adicionar
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium"
                    style={{
                      background: 'rgba(0,229,160,0.1)',
                      border: '1px solid rgba(0,229,160,0.25)',
                      color: '#00E5A0',
                    }}
                  >
                    {skill}
                    <button
                      onClick={() => removeSkill(skill)}
                      className="transition-colors hover:text-[#F0F0F5]"
                      style={{ color: 'rgba(0,229,160,0.5)' }}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                {!skills.length && (
                  <div
                    className="w-full py-8 text-center rounded-xl"
                    style={{ border: '1px dashed rgba(255,255,255,0.12)' }}
                  >
                    <p className="text-sm" style={{ color: 'rgba(240,240,245,0.3)' }}>Nenhuma skill adicionada ainda.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── PREVIEW ── */}
        {activeTab === 'preview' && (
          <div className="max-w-2xl">
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: '#00E5A0' }}>Visualizacao</p>
              <h2 className="font-black text-2xl" style={{ color: '#F0F0F5' }}>Preview do CV</h2>
            </div>

            <div
              className="rounded-xl p-10 text-center"
              style={{ background: '#111118', border: '1px solid rgba(0,229,160,0.2)' }}
            >
              <div
                className="w-14 h-14 rounded-xl flex items-center justify-center mx-auto mb-4"
                style={{ background: 'rgba(0,229,160,0.1)', border: '1px solid rgba(0,229,160,0.2)' }}
              >
                <Eye className="w-6 h-6" style={{ color: '#00E5A0' }} />
              </div>
              <h3 className="font-black text-xl mb-2" style={{ color: '#F0F0F5' }}>Visualizar CV publico</h3>
              <p className="text-sm mb-6 max-w-xs mx-auto leading-relaxed" style={{ color: 'rgba(240,240,245,0.4)' }}>
                Veja exatamente como recrutadores enxergam o seu CV.
              </p>
              <button
                onClick={() => window.open(`/cv/${username}`, '_blank')}
                className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-bold rounded-lg transition-colors hover:bg-[#00CC8E]"
                style={{ background: '#00E5A0', color: '#0A0A0F' }}
              >
                <ExternalLink className="w-4 h-4" />
                Abrir CV publico
              </button>
              <div className="mt-6">
                <code
                  className="text-xs font-mono px-3 py-1.5 rounded-lg"
                  style={{ color: 'rgba(240,240,245,0.3)', background: '#16161F', border: '1px solid rgba(255,255,255,0.06)' }}
                >
                  {process.env.NEXT_PUBLIC_APP_URL ?? 'localhost:3000'}/cv/{username}
                </code>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

// ─── State helpers ────────────────────────────────────────────────────────────

function itemToForm(item: CvItem): ItemForm {
  return {
    title: item.title ?? '',
    subtitle: item.subtitle ?? '',
    description: item.description ?? '',
    location: item.location ?? '',
    url: item.url ?? '',
    start_date: item.start_date ?? '',
    end_date: item.end_date ?? '',
    is_current: item.is_current ?? false,
  }
}

function refreshSection(prev: CurriculoPublic | null, sectionId: string, sectionType: SectionType, editingId: string | undefined, newItem: CvItem): CurriculoPublic | null {
  if (!prev) return prev
  const sections = prev.cv_sections ? [...prev.cv_sections] : []
  const idx = sections.findIndex((s) => s.id === sectionId)
  if (idx === -1) {
    sections.push({ id: sectionId, cv_id: prev.id, type: sectionType, title: '', position: 99, is_visible: true, created_at: '', updated_at: '', cv_items: [newItem] } as CvSection & { cv_items: CvItem[] })
  } else {
    const section = { ...sections[idx], cv_items: [...(sections[idx] as CvSection & { cv_items: CvItem[] }).cv_items] } as CvSection & { cv_items: CvItem[] }
    if (editingId) {
      section.cv_items = section.cv_items.map((i) => i.id === editingId ? newItem : i)
    } else {
      section.cv_items = [...section.cv_items, newItem]
    }
    sections[idx] = section
  }
  return { ...prev, cv_sections: sections }
}

function removeItem(prev: CurriculoPublic | null, id: string): CurriculoPublic | null {
  if (!prev) return prev
  return {
    ...prev,
    cv_sections: prev.cv_sections?.map((s) => ({
      ...s,
      cv_items: (s as CvSection & { cv_items: CvItem[] }).cv_items.filter((i) => i.id !== id),
    })),
  }
}
