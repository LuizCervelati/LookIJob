'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { PLAN_LIMITS } from '@/lib/plans/limits'
import { Switch } from '@/components/ui/switch'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from '@/components/ui/sheet'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Copy, Plus, Trash2, ExternalLink, Zap, Link2, AlertCircle } from 'lucide-react'
import { createLinkAction, toggleLinkAction, deleteLinkAction } from '@/app/(dashboard)/links/actions'
import type { CvLink, Profile } from '@/types/database'
import { cn } from '@/lib/utils'

// ─── Helpers ─────────────────────────────────────────────────────────────────

function slugify(str: string) {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 40)
}

function buildUrl(appUrl: string, username: string, code: string) {
  return `${appUrl}/cv/${username}?ref=${code}`
}

function formatDate(iso: string | null) {
  if (!iso) return '—'
  return format(parseISO(iso), 'dd/MM/yyyy', { locale: ptBR })
}

// ─── Plan Usage ───────────────────────────────────────────────────────────────

function PlanUsageCard({ profile, linksCount }: { profile: Profile; linksCount: number }) {
  if (profile.plan === 'pro') {
    return (
      <div
        className="rounded-xl px-5 py-4 flex items-center gap-3"
        style={{ background: '#111118', border: '1px solid rgba(255,255,255,0.08)' }}
      >
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ background: 'rgba(0,229,160,0.1)' }}
        >
          <Zap className="w-4 h-4" style={{ color: '#00E5A0' }} />
        </div>
        <span className="text-sm font-semibold" style={{ color: 'rgba(240,240,245,0.5)' }}>Links ilimitados — Plano Pro</span>
      </div>
    )
  }

  const used = profile.plan === 'plus' ? profile.links_created_this_week : linksCount
  const max  = profile.plan === 'plus' ? 100 : 10
  const pct  = Math.min((used / max) * 100, 100)
  const warn = pct >= 80

  return (
    <div
      className="rounded-xl px-5 py-4"
      style={{ background: '#111118', border: '1px solid rgba(255,255,255,0.08)' }}
    >
      <div className="flex justify-between items-center mb-2">
        <span className="text-xs font-bold uppercase tracking-widest" style={{ color: 'rgba(240,240,245,0.35)' }}>
          {profile.plan === 'plus' ? 'Links esta semana' : 'Links usados (total)'}
        </span>
        <span
          className="text-xs font-semibold"
          style={{ color: warn ? '#f59e0b' : 'rgba(240,240,245,0.35)' }}
        >
          {used} / {max}
        </span>
      </div>
      <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
        <div
          className="h-full rounded-full transition-all"
          style={{
            width: `${pct}%`,
            background: warn ? 'linear-gradient(90deg, #f59e0b, #fbbf24)' : 'linear-gradient(90deg, #00E5A0, #00CC8E)',
          }}
        />
      </div>
      {profile.plan === 'free' && linksCount >= 8 && (
        <a
          href="/upgrade"
          className="inline-block mt-2 text-xs font-bold transition-colors"
          style={{ color: '#00E5A0' }}
        >
          Upgrade para mais links →
        </a>
      )}
    </div>
  )
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function LinksManager({
  initialLinks,
  profile,
  cvId,
  username,
  appUrl,
}: {
  initialLinks: CvLink[]
  profile: Profile
  cvId: string
  username: string
  appUrl: string
}) {
  const [links, setLinks]         = useState<CvLink[]>(initialLinks)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [upgradeOpen, setUpgradeOpen] = useState(false)
  const [label, setLabel]         = useState('')
  const [slug, setSlug]           = useState('')
  const [creating, setCreating]   = useState(false)

  const limits = PLAN_LIMITS[profile.plan]
  const atLimit =
    profile.plan === 'free' ? links.length >= (limits.totalLinks ?? Infinity) :
    profile.plan === 'plus' ? profile.links_created_this_week >= (limits.weeklyLinks ?? Infinity) :
    false

  function handleLabelChange(val: string) {
    setLabel(val)
    setSlug(slugify(val))
  }

  function copyUrl(code: string) {
    navigator.clipboard.writeText(buildUrl(appUrl, username, code))
    toast.success('Link copiado!')
  }

  async function handleCreate() {
    if (!label.trim()) return
    setCreating(true)
    const result = await createLinkAction({ cv_id: cvId, tag: label.trim() })
    setCreating(false)
    if (result.error) {
      if (result.code === 'LINK_LIMIT_REACHED') { setSheetOpen(false); setUpgradeOpen(true) }
      else toast.error(result.error)
      return
    }
    if (!result.data) return
    setLinks((prev) => [result.data!, ...prev])
    setSheetOpen(false); setLabel(''); setSlug('')
    toast.success('Link criado!')
  }

  async function handleToggle(linkId: string) {
    const result = await toggleLinkAction(linkId)
    if (result.error) { toast.error(result.error); return }
    if (result.data) setLinks((prev) => prev.map((l) => l.id === linkId ? result.data! : l))
  }

  async function handleDelete(linkId: string) {
    const { error } = await deleteLinkAction(linkId)
    if (error) { toast.error(error); return }
    setLinks((prev) => prev.filter((l) => l.id !== linkId))
    toast.success('Link removido.')
  }

  const previewUrl = slug ? buildUrl(appUrl, username, slug) : buildUrl(appUrl, username, '...')

  const inputStyle = {
    background: '#16161F',
    border: '1px solid rgba(255,255,255,0.08)',
    color: '#F0F0F5',
    borderRadius: 8,
    padding: '0.625rem 0.75rem',
    fontSize: '0.875rem',
    width: '100%',
    outline: 'none',
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">

      {/* Header */}
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: '#00E5A0' }}>Rastreamento</p>
          <h1 className="font-black text-3xl" style={{ color: '#F0F0F5', fontFamily: 'Inter, sans-serif' }}>Links</h1>
        </div>
        <button
          onClick={() => atLimit ? setUpgradeOpen(true) : setSheetOpen(true)}
          className="flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-lg transition-colors hover:bg-[#00CC8E]"
          style={{ background: '#00E5A0', color: '#0A0A0F' }}
        >
          <Plus className="w-4 h-4" />
          Criar Link
        </button>
      </div>

      {/* Usage */}
      <PlanUsageCard profile={profile} linksCount={links.length} />

      {/* Table or Empty state */}
      {links.length === 0 ? (
        <div
          className="rounded-xl py-16 px-8 text-center"
          style={{ background: '#111118', border: '1px solid rgba(255,255,255,0.08)' }}
        >
          <div
            className="w-14 h-14 rounded-xl flex items-center justify-center mx-auto mb-4"
            style={{ background: 'rgba(0,229,160,0.1)', border: '1px solid rgba(0,229,160,0.2)' }}
          >
            <Link2 className="w-6 h-6" style={{ color: '#00E5A0' }} />
          </div>
          <h3 className="font-black text-lg mb-2" style={{ color: '#F0F0F5' }}>Nenhum link ainda</h3>
          <p className="text-sm mb-6 max-w-sm mx-auto" style={{ color: 'rgba(240,240,245,0.4)' }}>
            Crie um link rastreavel para cada vaga que enviar.
          </p>
          <button
            onClick={() => setSheetOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold rounded-lg transition-colors hover:bg-[#00CC8E]"
            style={{ background: '#00E5A0', color: '#0A0A0F' }}
          >
            <Plus className="w-4 h-4" />
            Criar primeiro link
          </button>
        </div>
      ) : (
        <div
          className="rounded-xl overflow-hidden"
          style={{ background: '#111118', border: '1px solid rgba(255,255,255,0.08)' }}
        >
          {/* Header row */}
          <div
            className="grid grid-cols-[1fr_200px_60px_80px_80px_88px] px-5 py-3"
            style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}
          >
            {['Label', 'URL', 'Views', 'Criado', 'Status', ''].map((h) => (
              <div key={h} className="text-xs font-bold uppercase tracking-widest" style={{ color: 'rgba(240,240,245,0.35)' }}>{h}</div>
            ))}
          </div>

          {/* Rows */}
          {links.map((link, i) => (
            <div
              key={link.id}
              className="grid grid-cols-[1fr_200px_60px_80px_80px_88px] px-5 py-4 items-center transition-colors hover:bg-[#16161F]"
              style={{
                background: i % 2 === 0 ? '#111118' : 'rgba(22,22,31,0.5)',
                borderBottom: i < links.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none',
              }}
            >
              {/* Label */}
              <div className="flex items-center gap-2 min-w-0">
                <div
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ background: link.is_active ? '#00E5A0' : 'rgba(255,255,255,0.15)' }}
                />
                <span className="text-sm font-semibold truncate" style={{ color: '#F0F0F5' }}>{link.tag || '—'}</span>
              </div>

              {/* URL */}
              <span className="text-xs font-mono truncate" style={{ color: 'rgba(240,240,245,0.35)' }}>?ref={link.code}</span>

              {/* Views */}
              <span className="font-black" style={{ color: '#00E5A0', fontFamily: 'Inter, sans-serif' }}>{link.view_count}</span>

              {/* Date */}
              <span className="text-xs" style={{ color: 'rgba(240,240,245,0.35)' }}>{formatDate(link.created_at)}</span>

              {/* Toggle */}
              <Switch
                checked={link.is_active}
                onCheckedChange={() => handleToggle(link.id)}
                className="data-[state=checked]:bg-[#00E5A0]"
              />

              {/* Actions */}
              <div className="flex items-center gap-1.5 justify-end">
                <button
                  onClick={() => copyUrl(link.code)}
                  title="Copiar URL"
                  className="w-7 h-7 flex items-center justify-center rounded-lg transition-colors hover:border-[#00E5A0] hover:text-[#00E5A0]"
                  style={{ border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(240,240,245,0.4)' }}
                >
                  <Copy className="w-3 h-3" />
                </button>
                <a
                  href={buildUrl(appUrl, username, link.code)}
                  target="_blank" rel="noopener noreferrer"
                  title="Abrir"
                  className="w-7 h-7 flex items-center justify-center rounded-lg transition-colors hover:border-[#00E5A0] hover:text-[#00E5A0]"
                  style={{ border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(240,240,245,0.4)' }}
                >
                  <ExternalLink className="w-3 h-3" />
                </a>
                <button
                  onClick={() => handleDelete(link.id)}
                  title="Excluir"
                  className="w-7 h-7 flex items-center justify-center rounded-lg transition-colors hover:bg-red-950 hover:text-red-400"
                  style={{ border: '1px solid rgba(239,68,68,0.3)', color: 'rgba(239,68,68,0.5)' }}
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Create Sheet ── */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent
          className="border-l"
          style={{ background: '#111118', borderColor: 'rgba(255,255,255,0.08)' }}
        >
          <SheetHeader>
            <SheetTitle className="font-black text-xl" style={{ color: '#F0F0F5' }}>Criar Novo Link</SheetTitle>
          </SheetHeader>

          <div className="flex flex-col gap-5 mt-6">
            <div>
              <label className="block font-semibold text-sm mb-1.5" style={{ color: 'rgba(240,240,245,0.7)' }}>Label</label>
              <input
                value={label}
                onChange={(e) => handleLabelChange(e.target.value)}
                placeholder="Ex: Nubank — Vaga SRE"
                style={inputStyle}
              />
            </div>

            <div>
              <label className="block font-semibold text-sm mb-1.5" style={{ color: 'rgba(240,240,245,0.7)' }}>Slug</label>
              <input
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="nubank-vaga-sre"
                style={inputStyle}
              />
              <p className="text-xs mt-1" style={{ color: 'rgba(240,240,245,0.3)' }}>Auto-gerado, editavel.</p>
            </div>

            <div>
              <label className="block font-semibold text-sm mb-1.5" style={{ color: 'rgba(240,240,245,0.7)' }}>Preview da URL</label>
              <div
                className="flex items-center gap-2 rounded-lg px-3 py-2.5"
                style={{ background: '#16161F', border: '1px solid rgba(255,255,255,0.06)' }}
              >
                <span className="flex-1 text-xs font-mono break-all" style={{ color: 'rgba(240,240,245,0.4)' }}>{previewUrl}</span>
                <button
                  onClick={() => { navigator.clipboard.writeText(previewUrl); toast.success('Copiado!') }}
                  className="w-7 h-7 flex items-center justify-center rounded-lg transition-colors hover:border-[#00E5A0] hover:text-[#00E5A0]"
                  style={{ border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(240,240,245,0.4)' }}
                >
                  <Copy className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>

          <SheetFooter className="mt-8 flex gap-3">
            <button
              onClick={() => setSheetOpen(false)}
              className="flex-1 py-2.5 text-sm font-semibold rounded-lg transition-colors hover:border-[#00E5A0]"
              style={{ color: 'rgba(240,240,245,0.5)', border: '1px solid rgba(255,255,255,0.12)' }}
            >
              Cancelar
            </button>
            <button
              onClick={handleCreate}
              disabled={creating || !label.trim()}
              className="flex-1 py-2.5 text-sm font-bold rounded-lg transition-colors disabled:opacity-50 hover:bg-[#00CC8E]"
              style={{ background: '#00E5A0', color: '#0A0A0F' }}
            >
              {creating ? 'Criando...' : 'Criar Link'}
            </button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* ── Upgrade Modal ── */}
      <Dialog open={upgradeOpen} onOpenChange={setUpgradeOpen}>
        <DialogContent
          className="max-w-sm text-center"
          style={{ background: '#111118', border: '1px solid rgba(255,255,255,0.08)' }}
        >
          <DialogHeader>
            <DialogTitle className="font-black text-xl text-center" style={{ color: '#F0F0F5' }}>Limite atingido</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center gap-4 py-2">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)' }}
            >
              <AlertCircle className="w-5 h-5" style={{ color: '#f59e0b' }} />
            </div>
            <p className="text-sm leading-relaxed" style={{ color: 'rgba(240,240,245,0.5)' }}>
              {profile.plan === 'free'
                ? 'Voce atingiu o limite de 10 links do plano Free.'
                : 'Voce atingiu o limite semanal do plano Plus.'}
              {' '}Faca upgrade para continuar.
            </p>
          </div>
          <DialogFooter className="flex flex-col gap-2">
            <a
              href="/upgrade"
              className="block w-full py-2.5 text-sm font-bold rounded-lg transition-colors text-center hover:bg-[#00CC8E]"
              style={{ background: '#00E5A0', color: '#0A0A0F' }}
            >
              Ver planos
            </a>
            <button
              onClick={() => setUpgradeOpen(false)}
              className="w-full py-2.5 text-sm font-semibold rounded-lg transition-colors hover:border-[#00E5A0]"
              style={{ color: 'rgba(240,240,245,0.5)', border: '1px solid rgba(255,255,255,0.12)' }}
            >
              Agora nao
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  )
}
