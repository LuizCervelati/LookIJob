import Link from 'next/link'
import { FileSearch } from 'lucide-react'

export default function NotFound() {
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;900&display=swap');

        * { box-sizing: border-box; margin: 0; padding: 0; }

        .nf-root {
          min-height: 100vh;
          background: #0A0A0F;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 1.5rem;
          font-family: Inter, system-ui, sans-serif;
          -webkit-font-smoothing: antialiased;
        }

        .nf-card {
          background: #111118;
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 20px;
          padding: 3rem 2.5rem;
          text-align: center;
          max-width: 400px;
          width: 100%;
        }

        .nf-icon-wrap {
          width: 72px;
          height: 72px;
          border-radius: 50%;
          background: rgba(0,229,160,0.08);
          border: 1px solid rgba(0,229,160,0.2);
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 1.75rem;
          box-shadow: 0 0 32px rgba(0,229,160,0.08);
        }

        .nf-404 {
          font-size: 4.5rem;
          font-weight: 900;
          letter-spacing: -0.05em;
          line-height: 1;
          color: rgba(240,240,245,0.06);
          margin-bottom: 1rem;
          user-select: none;
        }

        .nf-title {
          font-size: 1.375rem;
          font-weight: 900;
          letter-spacing: -0.025em;
          color: #F0F0F5;
          margin-bottom: 0.625rem;
          line-height: 1.2;
        }

        .nf-desc {
          font-size: 0.9375rem;
          color: rgba(240,240,245,0.45);
          line-height: 1.65;
          margin-bottom: 2.25rem;
          font-weight: 400;
        }

        .nf-btn-primary {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          background: #00E5A0;
          color: #0A0A0F;
          font-size: 0.9375rem;
          font-weight: 700;
          padding: 0.8125rem 1.75rem;
          border-radius: 8px;
          text-decoration: none;
          width: 100%;
          transition: all 0.15s;
          box-shadow: 0 4px 20px rgba(0,229,160,0.25);
          letter-spacing: -0.01em;
          margin-bottom: 0.75rem;
        }
        .nf-btn-primary:hover {
          background: #00ffb3;
          box-shadow: 0 6px 28px rgba(0,229,160,0.4);
          transform: translateY(-1px);
        }

        .nf-btn-secondary {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          background: transparent;
          color: rgba(240,240,245,0.6);
          font-size: 0.875rem;
          font-weight: 600;
          padding: 0.6875rem 1.25rem;
          border-radius: 8px;
          text-decoration: none;
          border: 1px solid rgba(255,255,255,0.08);
          width: 100%;
          transition: all 0.15s;
        }
        .nf-btn-secondary:hover {
          border-color: rgba(0,229,160,0.3);
          color: #00E5A0;
          background: rgba(0,229,160,0.04);
        }

        .nf-powered {
          margin-top: 1.75rem;
          font-size: 0.75rem;
          font-weight: 500;
          color: rgba(240,240,245,0.25);
          text-decoration: none;
          letter-spacing: 0.02em;
        }
        .nf-powered span {
          color: #00E5A0;
          font-weight: 700;
        }
      `}</style>

      <div className="nf-root">
        <div className="nf-card">

          {/* Icon */}
          <div className="nf-icon-wrap">
            <FileSearch style={{ width: 30, height: 30, color: '#00E5A0' }} />
          </div>

          {/* 404 */}
          <div className="nf-404">404</div>

          <h1 className="nf-title">CV não encontrado</h1>

          <p className="nf-desc">
            Esse currículo não existe ou está privado.
          </p>

          <Link href="/" className="nf-btn-primary">
            Voltar para a homepage
          </Link>

          <Link href="/register" className="nf-btn-secondary">
            Criar meu CV grátis
          </Link>

        </div>

        <Link href="/" className="nf-powered">
          Powered by <span>LookiJob</span>
        </Link>
      </div>
    </>
  )
}
