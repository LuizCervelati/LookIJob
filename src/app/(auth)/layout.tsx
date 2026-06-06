import React from 'react'
import Link from 'next/link'

function LookiJobLogo() {
  return (
    <Link href="/" className="inline-flex items-center gap-2 no-underline">
      <span
        style={{
          fontFamily: 'Inter, sans-serif',
          fontWeight: 900,
          fontSize: '1.25rem',
          letterSpacing: '-0.04em',
          color: '#F0F0F5',
          lineHeight: 1,
        }}
      >
        LookiJob
        <span style={{ color: '#00E5A0' }}>.</span>
      </span>
    </Link>
  )
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#0A0A0F',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Noise grain overlay */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 0,
          opacity: 0.4,
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E")`,
          backgroundRepeat: 'repeat',
          backgroundSize: '128px 128px',
        }}
      />

      {/* Subtle radial glow */}
      <div
        style={{
          position: 'fixed',
          top: '-20%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '600px',
          height: '400px',
          background: 'radial-gradient(ellipse, rgba(0,229,160,0.06) 0%, transparent 70%)',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      />

      {/* Top bar with logo */}
      <header
        style={{
          position: 'relative',
          zIndex: 1,
          padding: '1.5rem 2rem',
        }}
      >
        <LookiJobLogo />
      </header>

      {/* Main content — centered */}
      <main
        style={{
          position: 'relative',
          zIndex: 1,
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '2rem 1rem 4rem',
        }}
      >
        <div style={{ width: '100%', maxWidth: 400 }}>
          {/* Card */}
          <div
            style={{
              background: '#111118',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 12,
              padding: '2.5rem',
              width: '100%',
            }}
          >
            {children}
          </div>

          {/* Footer */}
          <p
            style={{
              marginTop: '1.5rem',
              textAlign: 'center',
              fontFamily: 'Inter, sans-serif',
              fontSize: '0.75rem',
              color: 'rgba(240,240,245,0.35)',
              fontWeight: 400,
            }}
          >
            © {new Date().getFullYear()} LookiJob ·{' '}
            <a
              href="/privacy"
              style={{ color: 'rgba(240,240,245,0.4)', textDecoration: 'none' }}
            >
              Privacidade
            </a>{' '}
            ·{' '}
            <a
              href="/terms"
              style={{ color: 'rgba(240,240,245,0.4)', textDecoration: 'none' }}
            >
              Termos
            </a>
          </p>
        </div>
      </main>

      <style>{`
        /* ── Auth Dark Premium styles ── */

        .auth-input {
          width: 100%;
          height: 44px;
          background: #16161F;
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 8px;
          padding: 0 12px;
          color: #F0F0F5;
          font-size: 0.9375rem;
          font-family: Inter, sans-serif;
          font-weight: 400;
          transition: border-color 0.15s, background 0.15s;
          outline: none;
          box-sizing: border-box;
        }
        .auth-input::placeholder { color: rgba(240,240,245,0.3); }
        .auth-input:focus {
          border-color: #00E5A0;
          background: #16161F;
        }
        .auth-input[aria-invalid="true"] {
          border-color: rgba(255,80,80,0.6);
        }

        .auth-label {
          display: block;
          font-family: Inter, sans-serif;
          font-size: 0.6875rem;
          font-weight: 500;
          color: #F0F0F5;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          margin-bottom: 6px;
        }

        .auth-btn-primary {
          width: 100%;
          height: 44px;
          background: #00E5A0;
          color: #0A0A0F;
          border: none;
          border-radius: 8px;
          font-family: Inter, sans-serif;
          font-size: 0.9375rem;
          font-weight: 700;
          cursor: pointer;
          transition: background 0.15s, transform 0.1s;
          letter-spacing: -0.01em;
        }
        .auth-btn-primary:hover:not(:disabled) {
          background: #00CC8E;
        }
        .auth-btn-primary:active:not(:disabled) {
          transform: translateY(1px);
        }
        .auth-btn-primary:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        .auth-btn-google {
          width: 100%;
          height: 44px;
          background: #16161F;
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          color: #F0F0F5;
          font-family: Inter, sans-serif;
          font-size: 0.9375rem;
          font-weight: 500;
          cursor: pointer;
          transition: border-color 0.15s, background 0.15s;
        }
        .auth-btn-google:hover:not(:disabled) {
          background: #1C1C28;
          border-color: rgba(255,255,255,0.14);
        }
        .auth-btn-google:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        .auth-divider {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 20px 0;
        }
        .auth-divider-line {
          flex: 1;
          height: 1px;
          background: rgba(255,255,255,0.08);
        }
        .auth-divider-text {
          font-family: Inter, sans-serif;
          font-size: 0.6875rem;
          color: rgba(240,240,245,0.35);
          white-space: nowrap;
          font-weight: 500;
          text-transform: uppercase;
          letter-spacing: 0.06em;
        }

        .auth-link {
          color: #00E5A0;
          text-decoration: none;
          font-weight: 500;
          transition: color 0.15s;
        }
        .auth-link:hover { color: #00CC8E; text-decoration: underline; }

        .auth-error {
          background: rgba(255,80,80,0.08);
          border: 1px solid rgba(255,80,80,0.25);
          border-radius: 8px;
          padding: 10px 14px;
          font-family: Inter, sans-serif;
          font-size: 0.875rem;
          color: rgba(255,120,120,0.9);
          font-weight: 500;
        }

        .auth-field-error {
          font-family: Inter, sans-serif;
          font-size: 0.75rem;
          color: rgba(255,120,120,0.8);
          margin-top: 4px;
          font-weight: 500;
        }

        .auth-field-hint {
          font-family: Inter, sans-serif;
          font-size: 0.75rem;
          color: rgba(240,240,245,0.35);
          margin-top: 4px;
        }

        .auth-prefix-input {
          position: relative;
        }
        .auth-prefix-input .prefix {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          font-family: Inter, sans-serif;
          font-size: 0.875rem;
          color: rgba(240,240,245,0.35);
          pointer-events: none;
          white-space: nowrap;
          font-weight: 400;
        }
        .auth-prefix-input .auth-input {
          padding-left: 112px;
        }
      `}</style>
    </div>
  )
}
