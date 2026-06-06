'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/client'

const schema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(1, 'Senha obrigatória'),
})

type FormData = z.infer<typeof schema>

export default function LoginPage() {
  const router = useRouter()
  const [serverError, setServerError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [oauthLoading, setOauthLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  async function onSubmit(values: FormData) {
    setLoading(true)
    setServerError(null)
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password,
    })
    if (error) {
      setServerError(
        error.message === 'Invalid login credentials'
          ? 'Email ou senha incorretos'
          : error.message,
      )
      setLoading(false)
      return
    }
    router.push('/dashboard')
    router.refresh()
  }

  async function handleGoogleLogin() {
    setOauthLoading(true)
    const supabase = createClient()
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${location.origin}/auth/callback` },
    })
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
          Bem-vindo de volta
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
          Entre na sua conta LookiJob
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
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 6,
            }}
          >
            <label
              htmlFor="password"
              className="auth-label"
              style={{ marginBottom: 0 }}
            >
              Senha
            </label>
            <Link
              href="/forgot-password"
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: '0.8125rem',
                color: '#00E5A0',
                textDecoration: 'underline',
                fontWeight: 500,
              }}
            >
              Esqueceu a senha?
            </Link>
          </div>
          <input
            id="password"
            type="password"
            placeholder="••••••••"
            autoComplete="current-password"
            aria-invalid={!!errors.password}
            className="auth-input"
            {...register('password')}
          />
          {errors.password && (
            <p className="auth-field-error">{errors.password.message}</p>
          )}
        </div>

        {serverError && <div className="auth-error">{serverError}</div>}

        <button
          type="submit"
          className="auth-btn-primary"
          disabled={loading}
          style={{ marginTop: '0.25rem' }}
        >
          {loading ? 'Entrando...' : 'Entrar'}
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
        Não tem conta?{' '}
        <Link href="/register" className="auth-link">
          Criar conta grátis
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
