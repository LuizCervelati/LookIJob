'use client'

import { useRef, useState, useTransition } from 'react'
import { toast } from 'sonner'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Camera, AlertTriangle, Shield, CreditCard, User, Trash2 } from 'lucide-react'
import PlanBadge from '@/components/dashboard/PlanBadge'
import PortalButton from '@/components/dashboard/PortalButton'
import { updateProfile, uploadAvatar, changePassword, deleteAccount } from '@/app/(dashboard)/settings/actions'
import type { Profile } from '@/types/database'
import { cn } from '@/lib/utils'

function SectionCard({ icon, title, children, danger = false }: {
  icon: React.ReactNode
  title: string
  children: React.ReactNode
  danger?: boolean
}) {
  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{
        background: danger ? 'rgb(7,0,0)' : '#111118',
        border: danger ? '1px solid rgb(127,29,29)' : '1px solid rgba(255,255,255,0.08)',
      }}
    >
      <div
        className="flex items-center gap-3 px-6 py-4"
        style={{ borderBottom: danger ? '1px solid rgba(127,29,29,0.5)' : '1px solid rgba(255,255,255,0.06)' }}
      >
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
          style={danger
            ? { background: 'rgba(239,68,68,0.1)', color: '#f87171' }
            : { background: 'rgba(0,229,160,0.1)', color: '#00E5A0' }
          }
        >
          {icon}
        </div>
        <span className="font-bold text-base" style={{ color: danger ? '#f87171' : '#F0F0F5' }}>{title}</span>
      </div>
      <div className={cn('px-6 py-6 space-y-5', danger && 'bg-red-950/20')}>
        {children}
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="font-semibold text-sm" style={{ color: 'rgba(240,240,245,0.7)' }}>{label}</Label>
      {children}
    </div>
  )
}

const inputCls = 'rounded-lg text-sm focus-visible:ring-0 transition-colors h-10'
const inputStyle = {
  background: '#16161F',
  border: '1px solid rgba(255,255,255,0.08)',
  color: '#F0F0F5',
}

export default function SettingsForm({ profile }: { profile: Profile }) {
  const [fullName, setFullName] = useState(profile.full_name ?? '')
  const [username, setUsername] = useState(profile.username ?? '')
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url ?? '')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [deleteConfirm, setDeleteConfirm] = useState('')
  const [deleteOpen, setDeleteOpen] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [profilePending, startProfileTransition] = useTransition()
  const [passwordPending, startPasswordTransition] = useTransition()
  const [deletePending, startDeleteTransition] = useTransition()
  const [avatarPending, setAvatarPending] = useState(false)

  const initials = fullName.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase() || '?'

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setAvatarPending(true)
    const fd = new FormData()
    fd.append('avatar', file)
    const result = await uploadAvatar(fd)
    setAvatarPending(false)
    if (result.error || !result.data) { toast.error(result.error ?? 'Erro ao enviar avatar'); return }
    setAvatarUrl(result.data.avatar_url)
    toast.success('Avatar atualizado!')
  }

  function handleSaveProfile() {
    startProfileTransition(async () => {
      const result = await updateProfile({ full_name: fullName, username })
      if (result.error) toast.error(result.error)
      else toast.success('Perfil salvo!')
    })
  }

  function handleChangePassword() {
    if (newPassword.length < 8) { toast.error('Minimo 8 caracteres.'); return }
    if (newPassword !== confirmPassword) { toast.error('Senhas nao conferem.'); return }
    startPasswordTransition(async () => {
      const result = await changePassword({ new_password: newPassword })
      if (result.error) toast.error(result.error)
      else { toast.success('Senha alterada!'); setNewPassword(''); setConfirmPassword('') }
    })
  }

  function handleDeleteAccount() {
    if (deleteConfirm !== 'deletar') return
    startDeleteTransition(async () => { await deleteAccount() })
  }

  const planExpiry = profile.plan_expires_at
    ? new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long' }).format(new Date(profile.plan_expires_at))
    : null

  return (
    <div className="max-w-2xl mx-auto space-y-5">

      {/* Header */}
      <div>
        <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: '#00E5A0' }}>Conta</p>
        <h1 className="font-black text-3xl" style={{ color: '#F0F0F5', fontFamily: 'Inter, sans-serif' }}>Configuracoes</h1>
      </div>

      {/* Perfil */}
      <SectionCard icon={<User className="w-4 h-4" />} title="Perfil">
        <div className="flex items-center gap-4">
          <div className="relative flex-shrink-0">
            <Avatar className="w-16 h-16">
              <AvatarImage src={avatarUrl} alt={fullName} />
              <AvatarFallback
                className="font-black text-xl"
                style={{ background: 'rgba(0,229,160,0.1)', color: '#00E5A0' }}
              >
                {initials}
              </AvatarFallback>
            </Avatar>
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={avatarPending}
              className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center transition-colors disabled:opacity-50 hover:bg-[#00CC8E]"
              style={{ background: '#00E5A0', color: '#0A0A0F' }}
            >
              <Camera className="w-3 h-3" />
            </button>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
          </div>
          <div>
            <p className="font-bold text-base" style={{ color: '#F0F0F5' }}>{fullName || 'Seu nome'}</p>
            <p className="text-xs mt-0.5" style={{ color: 'rgba(240,240,245,0.35)' }}>Clique no icone para alterar o avatar (max. 2 MB)</p>
          </div>
        </div>

        <Field label="Nome completo">
          <Input
            className={inputCls}
            style={inputStyle}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
        </Field>

        <Field label="Username">
          <Input
            className={inputCls}
            style={inputStyle}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <div
            className="flex items-start gap-2 p-3 rounded-lg mt-2"
            style={{ background: 'rgba(0,229,160,0.05)', border: '1px solid rgba(0,229,160,0.15)' }}
          >
            <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" style={{ color: '#00E5A0' }} />
            <p className="text-xs leading-relaxed" style={{ color: 'rgba(0,229,160,0.7)' }}>
              Alterar o username muda sua URL publica:{' '}
              <strong>/cv/{username || '...'}</strong>.{' '}
              Links existentes com o codigo ainda funcionam.
            </p>
          </div>
        </Field>

        <div>
          <button
            onClick={handleSaveProfile}
            disabled={profilePending}
            className="px-4 py-2 text-sm font-bold rounded-lg transition-colors disabled:opacity-60 hover:bg-[#00CC8E]"
            style={{ background: '#00E5A0', color: '#0A0A0F' }}
          >
            {profilePending ? 'Salvando...' : 'Salvar perfil'}
          </button>
        </div>
      </SectionCard>

      {/* Plano */}
      <SectionCard icon={<CreditCard className="w-4 h-4" />} title="Plano atual">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <PlanBadge plan={profile.plan} />
            {planExpiry && (
              <span className="text-sm" style={{ color: 'rgba(240,240,245,0.4)' }}>Expira em {planExpiry}</span>
            )}
            {!planExpiry && profile.plan === 'free' && (
              <span className="text-sm" style={{ color: 'rgba(240,240,245,0.4)' }}>Gratuito para sempre</span>
            )}
          </div>
          {profile.plan !== 'free' && (
            <PortalButton
              className="px-4 py-2 text-sm font-semibold rounded-lg transition-colors hover:border-[#00E5A0]"
              style={{ color: 'rgba(240,240,245,0.5)', border: '1px solid rgba(255,255,255,0.12)' } as React.CSSProperties}
            >
              Gerenciar assinatura
            </PortalButton>
          )}
        </div>

        {profile.plan === 'free' && (
          <div
            className="flex items-center justify-between gap-4 p-4 rounded-xl"
            style={{ background: 'rgba(0,229,160,0.05)', border: '1px solid rgba(0,229,160,0.15)' }}
          >
            <p className="text-sm leading-relaxed" style={{ color: 'rgba(240,240,245,0.5)' }}>
              Faca upgrade para desbloquear analytics detalhado, mais links e IA.
            </p>
            <a
              href="/upgrade"
              className="flex-shrink-0 px-4 py-2 text-sm font-bold rounded-lg transition-colors hover:bg-[#00CC8E]"
              style={{ background: '#00E5A0', color: '#0A0A0F' }}
            >
              Ver planos
            </a>
          </div>
        )}
      </SectionCard>

      {/* Seguranca */}
      <SectionCard icon={<Shield className="w-4 h-4" />} title="Seguranca">
        <p className="text-xs font-bold uppercase tracking-widest" style={{ color: 'rgba(240,240,245,0.35)' }}>Alterar senha</p>

        <Field label="Nova senha">
          <Input
            className={inputCls}
            style={inputStyle}
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Minimo 8 caracteres"
          />
        </Field>

        <Field label="Confirmar senha">
          <Input
            className={inputCls}
            style={inputStyle}
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </Field>

        <div>
          <button
            onClick={handleChangePassword}
            disabled={passwordPending || !newPassword}
            className="px-4 py-2 text-sm font-semibold rounded-lg transition-colors disabled:opacity-50 hover:border-[#00E5A0]"
            style={{ color: 'rgba(240,240,245,0.5)', border: '1px solid rgba(255,255,255,0.12)' }}
          >
            {passwordPending ? 'Alterando...' : 'Alterar senha'}
          </button>
        </div>
      </SectionCard>

      {/* Perigo */}
      <SectionCard icon={<Trash2 className="w-4 h-4" />} title="Zona de perigo" danger>
        <p className="text-sm leading-relaxed" style={{ color: 'rgba(240,240,245,0.5)' }}>
          Esta acao e irreversivel. Todos os seus dados serao deletados permanentemente.
        </p>
        <button
          onClick={() => setDeleteOpen(true)}
          className="flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors hover:bg-red-950"
          style={{ color: '#f87171', border: '1px solid rgba(239,68,68,0.3)', background: 'transparent' }}
        >
          <Trash2 className="w-4 h-4" />
          Deletar conta
        </button>
      </SectionCard>

      {/* Delete modal */}
      <Dialog open={deleteOpen} onOpenChange={(v) => { if (!v) { setDeleteOpen(false); setDeleteConfirm('') } }}>
        <DialogContent
          className="max-w-md"
          style={{ background: '#111118', border: '1px solid rgba(239,68,68,0.3)' }}
        >
          <DialogHeader>
            <DialogTitle className="font-black text-xl" style={{ color: '#f87171' }}>Deletar conta</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <p className="text-sm leading-relaxed" style={{ color: 'rgba(240,240,245,0.5)' }}>
              Esta acao e permanente. Todos os seus CVs, links e dados de analytics serao removidos.
            </p>
            <Field label={`Digite "deletar" para confirmar`}>
              <Input
                className={cn(inputCls)}
                style={{ ...inputStyle, borderColor: 'rgba(239,68,68,0.4)' }}
                value={deleteConfirm}
                onChange={(e) => setDeleteConfirm(e.target.value)}
                placeholder="deletar"
              />
            </Field>
          </div>
          <DialogFooter className="gap-2">
            <button
              onClick={() => { setDeleteOpen(false); setDeleteConfirm('') }}
              className="px-4 py-2 text-sm font-semibold rounded-lg transition-colors hover:border-[rgba(255,255,255,0.2)]"
              style={{ color: 'rgba(240,240,245,0.5)', border: '1px solid rgba(255,255,255,0.12)' }}
            >
              Cancelar
            </button>
            <button
              disabled={deleteConfirm !== 'deletar' || deletePending}
              onClick={handleDeleteAccount}
              className="px-4 py-2 text-sm font-semibold rounded-lg transition-colors disabled:opacity-40 hover:bg-red-950"
              style={{ color: '#f87171', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)' }}
            >
              {deletePending ? 'Deletando...' : 'Deletar conta'}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
