'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/client'

const schema = z.object({
  username: z
    .string()
    .regex(/^[a-z0-9_-]{3,30}$/, 'Use letras minúsculas, números, _ ou - (3–30 caracteres)'),
  email: z.string().email('Email inválido'),
  password: z
    .string()
    .min(8, 'Mínimo 8 caracteres')
    .max(72, 'Máximo 72 caracteres'),
})

type FormData = z.infer<typeof schema>
type State = 'idle' | 'loading' | 'success'

export default function RegisterPage() {
  const [state, setState] = useState<State>('idle')
  const [serverError, setServerError] = useState<string | null>(null)
  const [oauthLoading, setOauthLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  async function onSubmit(values: FormData) {
    setState('loading')
    setServerError(null)
    const supabase = createClient()
    const { error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        data: { username: values.username },
        emailRedirectTo: `${location.origin}/auth/callback`,
      },
    })
    if (error) {
      setServerError(error.message)
      setState('idle')
      return
    }
    setState('success')
  }

  async function handleGoogleLogin() {
    setOauthLoading(true)
    const supabase = createClient()
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${location.origin}/auth/callback` },
    })
  }

  if (state === 'success') {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          padding: '1rem 0',
        }}
      >
        {/* Check icon in green circle */}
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
            <path
              d="M20 6L9 17L4 12"
              stroke="#00E5A0"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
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
          Verifique seu email
        </h2>
        <p
          style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: '0.9375rem',
            color: 'rgba(240,240,245,0.5)',
            maxWidth: 280,
            lineHeight: 1.65,
            margin: '0 0 2rem',
          }}
        >
          Enviamos um link de confirmação. Acesse sua caixa de entrada para ativar sua conta.
        </p>
        <Link href="/login" className="auth-link" style={{ fontSize: '0.9375rem' }}>
          Ir para o login →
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
          Comece grátis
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
          Crie seu currículo interativo em minutos
        </p>
      </div>

      {/* Google button */}
      <button
        type="button"
        onClick={handleGoogleLogin}
        disabled={oauthLoading}
        className="auth-btn-google"
      >
        <GoogleIcon />
        {oauthLoading ? 'Redirecionando...' : 'Continuar com Google'}
      </button>

      {/* Divider */}
      <div className="auth-divider">
        <div className="auth-divider-line" />
        <span className="auth-divider-text">ou continue com email</span>
        <div className="auth-divider-line" />
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
      >
        <div>
          <label htmlFor="username" className="auth-label">
            Username
          </label>
          <div className="auth-prefix-input">
            <span className="prefix">lookijob.com/</span>
            <input
              id="username"
              type="text"
              placeholder="seu-nome"
              autoComplete="username"
              autoCapitalize="none"
              aria-invalid={!!errors.username}
              className="auth-input"
              {...register('username')}
            />
          </div>
          {errors.username ? (
            <p className="auth-field-error">{errors.username.message}</p>
          ) : (
            <p className="auth-field-hint">Sua URL pública — só minúsculas, números, _ ou -</p>
          )}
        </div>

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

        <div>
          <label htmlFor="password" className="auth-label">
            Senha
          </label>
          <input
            id="password"
            type="password"
            placeholder="Mínimo 8 caracteres"
            autoComplete="new-password"
            aria-invalid={!!errors.password}
            className="auth-input"
            {...register('password')}
          />
          {errors.password && <p className="auth-field-error">{errors.password.message}</p>}
        </div>

        {serverError && <div className="auth-error">{serverError}</div>}

        <button
          type="submit"
          className="auth-btn-primary"
          disabled={state === 'loading'}
          style={{ marginTop: '0.25rem' }}
        >
          {state === 'loading' ? 'Criando conta...' : 'Criar conta grátis'}
        </button>

        <p
          style={{
            textAlign: 'center',
            fontFamily: 'Inter, sans-serif',
            fontSize: '0.75rem',
            color: 'rgba(240,240,245,0.3)',
            lineHeight: 1.6,
            margin: 0,
          }}
        >
          Ao criar sua conta, você concorda com nossos{' '}
          <Link href="/terms" className="auth-link" style={{ fontSize: '0.75rem' }}>
            Termos de Uso
          </Link>
          .
        </p>
      </form>

      {/* Separator */}
      <div
        style={{
          height: 1,
          background: 'rgba(255,255,255,0.08)',
          margin: '1.5rem 0 1.25rem',
        }}
      />

      {/* Footer */}
      <p
        style={{
          textAlign: 'center',
          fontFamily: 'Inter, sans-serif',
          fontSize: '0.875rem',
          color: 'rgba(240,240,245,0.5)',
          fontWeight: 400,
          margin: 0,
        }}
      >
        Já tem conta?{' '}
        <Link href="/login" className="auth-link">
          Entrar
        </Link>
      </p>
    </div>
  )
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  )
}
