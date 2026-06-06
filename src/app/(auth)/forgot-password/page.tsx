'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/client'

const schema = z.object({
  email: z.string().email('Email inválido'),
})

type FormData = z.infer<typeof schema>
type State = 'idle' | 'loading' | 'success'

export default function ForgotPasswordPage() {
  const [state, setState] = useState<State>('idle')
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  async function onSubmit(values: FormData) {
    setState('loading')
    setServerError(null)
    const supabase = createClient()
    const { error } = await supabase.auth.resetPasswordForEmail(values.email, {
      redirectTo: `${location.origin}/auth/callback?next=/reset-password`,
    })
    if (error) {
      setServerError(error.message)
      setState('idle')
      return
    }
    setState('success')
  }

  if (state === 'success') {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          padding: '0.5rem 0',
        }}
      >
        {/* Envelope icon in green circle */}
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: '50%',
            background: 'rgba(0,229,160,0.1)',
            border: '1px solid rgba(0,229,160,0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '1.5rem',
          }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <rect x="3" y="5" width="18" height="14" rx="2" stroke="#00E5A0" strokeWidth="2" />
            <path d="M3 8l9 6 9-6" stroke="#00E5A0" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>

        <h2
          style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: '1.5rem',
            fontWeight: 900,
            letterSpacing: '-0.04em',
            color: '#F0F0F5',
            margin: '0 0 0.625rem',
            lineHeight: 1.1,
          }}
        >
          Email enviado
        </h2>
        <p
          style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: '0.9375rem',
            color: 'rgba(240,240,245,0.5)',
            maxWidth: 300,
            lineHeight: 1.65,
            margin: '0 0 2rem',
          }}
        >
          Se esse email estiver cadastrado, você receberá um link para redefinir sua senha.
        </p>
        <Link href="/login" className="auth-link">
          ← Voltar ao login
        </Link>
      </div>
    )
  }

  return (
    <div>
      {/* Heading */}
      <div style={{ marginBottom: '1.75rem' }}>
        <h2
          style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: '2rem',
            fontWeight: 900,
            letterSpacing: '-0.04em',
            color: '#F0F0F5',
            margin: '0 0 0.375rem',
            lineHeight: 1.1,
          }}
        >
          Recuperar acesso
        </h2>
        <p
          style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: '0.9375rem',
            color: 'rgba(240,240,245,0.5)',
            fontWeight: 400,
            margin: 0,
          }}
        >
          Informe seu email e enviaremos um link para criar uma nova senha.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
      >
        <div>
          <label htmlFor="email" className="auth-label">
            Email
          </label>
          <input
            id="email"
            type="email"
            placeholder="voce@exemplo.com"
            autoComplete="email"
            aria-invalid={!!errors.email}
            className="auth-input"
            {...register('email')}
          />
          {errors.email && <p className="auth-field-error">{errors.email.message}</p>}
        </div>

        {serverError && <div className="auth-error">{serverError}</div>}

        <button
          type="submit"
          className="auth-btn-primary"
          disabled={state === 'loading'}
          style={{ marginTop: '0.25rem' }}
        >
          {state === 'loading' ? 'Enviando...' : 'Enviar link de recuperação'}
        </button>
      </form>

      {/* Separator */}
      <div
        style={{
          height: 1,
          background: 'rgba(255,255,255,0.08)',
          margin: '1.5rem 0 1.25rem',
        }}
      />

      <p
        style={{
          textAlign: 'center',
          fontFamily: 'Inter, sans-serif',
          fontSize: '0.875rem',
          color: 'rgba(240,240,245,0.5)',
          margin: 0,
        }}
      >
        <Link href="/login" className="auth-link">
          ← Voltar ao login
        </Link>
      </p>
    </div>
  )
}
