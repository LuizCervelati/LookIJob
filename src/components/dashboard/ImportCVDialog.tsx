'use client'

import { useRef, useState, useCallback } from 'react'
import { Upload, FileText, CheckCircle2, AlertCircle, Loader2, ChevronDown, ChevronRight, X, AlertTriangle } from 'lucide-react'
import { toast } from 'sonner'
import { importParsedCV } from '@/app/(dashboard)/cv/actions'
import type { ParsedCVData } from '@/lib/ai/parse-cv-with-claude'

type DialogStep = 'upload' | 'preview' | 'success'

// Convenience type for display
type ParsedSection = ParsedCVData['sections'][number]

// ─── Design Tokens (matches CVEditor) ────────────────────────────────────────

const T = {
  bg: 'var(--bg)',
  panel: 'var(--bg-panel)',
  border: 'var(--border)',
  borderStrong: 'var(--border-strong)',
  amber: '#8b5cf6',
  amberDim: 'rgba(139,92,246,0.7)',
  amberSurface: 'rgba(139,92,246,0.07)',
  amberBorder: 'rgba(139,92,246,0.2)',
  amberGlow: 'rgba(139,92,246,0.09)',
  white: 'var(--text)',
  muted: 'var(--text-muted)',
  faint: 'var(--text-faint)',
  veryFaint: 'var(--text-very-faint)',
  error: 'var(--error)',
  errorSurface: 'var(--error-surface)',
  errorBorder: 'var(--error-border)',
  green: 'var(--green)',
  greenSurface: 'var(--green-surface)',
  greenBorder: 'var(--green-border)',
}

// ─── Collapse section ─────────────────────────────────────────────────────────

function CollapseSection({ title, count, children }: { title: string; count: number; children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <div style={{ border: `1px solid ${T.border}`, borderRadius: 10, overflow: 'hidden' }}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0.75rem 1rem',
          background: T.panel,
          border: 'none',
          cursor: 'pointer',
          color: T.muted,
        }}
      >
        <span style={{ fontFamily: "'Inter', sans-serif", fontSize: '0.8125rem', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {title}
          <span style={{
            background: T.amberSurface,
            border: `1px solid ${T.amberBorder}`,
            borderRadius: 999,
            padding: '0.0625rem 0.5rem',
            fontFamily: "'DM Mono', monospace",
            fontSize: '0.625rem',
            fontWeight: 600,
            color: T.amberDim,
          }}>
            {count}
          </span>
        </span>
        {open
          ? <ChevronDown style={{ width: 14, height: 14 }} />
          : <ChevronRight style={{ width: 14, height: 14 }} />
        }
      </button>
      {open && (
        <div style={{ padding: '0.75rem 1rem', borderTop: `1px solid ${T.border}`, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {children}
        </div>
      )}
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

interface ImportCVDialogProps {
  onSuccess?: () => void
}

export default function ImportCVDialog({ onSuccess }: ImportCVDialogProps) {
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState<DialogStep>('upload')
  const [isDragging, setIsDragging] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [parsedData, setParsedData] = useState<ParsedCVData | null>(null)
  const [isConfirming, setIsConfirming] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  function resetDialog() {
    setStep('upload')
    setIsDragging(false)
    setIsLoading(false)
    setError(null)
    setParsedData(null)
    setIsConfirming(false)
  }

  function closeDialog() {
    setOpen(false)
    setTimeout(resetDialog, 300)
  }

  const ACCEPTED = ['.pdf', '.docx', '.txt']
  const MAX_BYTES = 10 * 1024 * 1024 // 10MB

  function validateFile(file: File): string | null {
    if (file.size > MAX_BYTES) return 'Arquivo muito grande. Limite: 10MB.'
    const ext = '.' + file.name.split('.').pop()?.toLowerCase()
    if (!ACCEPTED.includes(ext)) return `Formato não suportado. Use: ${ACCEPTED.join(', ')}`
    return null
  }

  async function processFile(file: File) {
    const err = validateFile(file)
    if (err) { setError(err); return }

    setError(null)
    setIsLoading(true)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const res = await fetch('/api/cv/import', { method: 'POST', body: formData })
      const json = await res.json()

      if (!res.ok) {
        setError(json?.error ?? 'Erro ao processar o arquivo. Tente novamente.')
        setIsLoading(false)
        return
      }

      setParsedData(json as ParsedCVData)
      setStep('preview')
    } catch {
      setError('Falha de conexão. Verifique sua internet e tente novamente.')
    } finally {
      setIsLoading(false)
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) processFile(file)
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) processFile(file)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function handleConfirm() {
    if (!parsedData) return
    setIsConfirming(true)
    try {
      const result = await importParsedCV(parsedData)
      if (result.error) {
        setError(result.error)
        setIsConfirming(false)
        return
      }
      setStep('success')
      toast.success('CV importado com sucesso!')
      setTimeout(() => {
        closeDialog()
        onSuccess?.()
      }, 1500)
    } catch {
      setError('Erro ao salvar os dados. Tente novamente.')
      setIsConfirming(false)
    }
  }

  return (
    <>
      <style>{`
        @keyframes import-spin { to { transform: rotate(360deg); } }
        @keyframes import-fade-in {
          from { opacity: 0; transform: scale(0.97) translateY(8px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes import-success-pop {
          0%   { transform: scale(0.7); opacity: 0; }
          70%  { transform: scale(1.1); }
          100% { transform: scale(1); opacity: 1; }
        }
        .import-drop-zone:hover { border-color: rgba(139,92,246,0.35) !important; background: rgba(139,92,246,0.04) !important; }
      `}</style>

      {/* Trigger button */}
      <button
        type="button"
        onClick={() => { resetDialog(); setOpen(true) }}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.375rem',
          padding: '0.5rem 1rem',
          borderRadius: 10,
          background: 'transparent',
          border: `1px solid ${T.border}`,
          color: T.faint,
          fontFamily: "'Inter', sans-serif",
          fontSize: '0.8125rem',
          fontWeight: 600,
          cursor: 'pointer',
          transition: 'border-color 0.15s, color 0.15s, background 0.15s',
          whiteSpace: 'nowrap',
        }}
        onMouseEnter={(e) => {
          const el = e.currentTarget
          el.style.borderColor = T.borderStrong
          el.style.color = T.white
          el.style.background = 'rgba(0,0,0,0.04)'
        }}
        onMouseLeave={(e) => {
          const el = e.currentTarget
          el.style.borderColor = T.border
          el.style.color = T.faint
          el.style.background = 'transparent'
        }}
      >
        <Upload style={{ width: 13, height: 13 }} />
        Importar CV
      </button>

      {/* Modal backdrop + dialog */}
      {open && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 200,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(0,0,0,0.72)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            padding: '1rem',
          }}
          onClick={(e) => { if (e.target === e.currentTarget) closeDialog() }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: 520,
              background: 'var(--bg)',
              border: `1px solid ${T.borderStrong}`,
              borderRadius: 20,
              overflow: 'hidden',
              animation: 'import-fade-in 0.22s cubic-bezier(0.22, 1, 0.36, 1) both',
              position: 'relative',
            }}
          >
            {/* Amber top line */}
            <div style={{
              height: 2,
              background: 'linear-gradient(90deg, transparent 0%, rgba(139,92,246,0.4) 20%, #8b5cf6 50%, rgba(139,92,246,0.4) 80%, transparent 100%)',
            }} />

            {/* Header */}
            <div style={{ padding: '1.5rem 1.75rem 0', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
              <div>
                <div style={{
                  fontFamily: "'DM Mono', monospace",
                  fontSize: '0.5625rem',
                  fontWeight: 500,
                  letterSpacing: '0.16em',
                  textTransform: 'uppercase' as const,
                  color: T.amberDim,
                  marginBottom: '0.375rem',
                }}>
                  Importar currículo
                </div>
                <h2 style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontSize: '1.125rem',
                  fontWeight: 700,
                  letterSpacing: '-0.03em',
                  color: T.white,
                  margin: 0,
                }}>
                  {step === 'upload' && 'Enviar arquivo'}
                  {step === 'preview' && 'Confirmar importação'}
                  {step === 'success' && 'Importado!'}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeDialog}
                style={{
                  width: 32, height: 32, borderRadius: 8,
                  background: 'transparent',
                  border: `1px solid ${T.border}`,
                  color: T.faint,
                  cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                  transition: 'background 0.15s, border-color 0.15s, color 0.15s',
                }}
                onMouseEnter={(e) => {
                  const el = e.currentTarget
                  el.style.background = 'rgba(0,0,0,0.05)'
                  el.style.borderColor = 'rgba(0,0,0,0.14)'
                  el.style.color = T.white
                }}
                onMouseLeave={(e) => {
                  const el = e.currentTarget
                  el.style.background = 'transparent'
                  el.style.borderColor = T.border
                  el.style.color = T.faint
                }}
              >
                <X style={{ width: 13, height: 13 }} />
              </button>
            </div>

            <div style={{ height: 1, background: T.border, margin: '1.25rem 1.75rem 0' }} />

            {/* Body */}
            <div style={{ padding: '1.5rem 1.75rem 1.75rem' }}>

              {/* ── Step: Upload ── */}
              {step === 'upload' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  {/* Drop zone */}
                  <div
                    className="import-drop-zone"
                    onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    onClick={() => !isLoading && fileInputRef.current?.click()}
                    style={{
                      border: `2px dashed ${isDragging ? T.amber : T.border}`,
                      borderRadius: 16,
                      padding: '2.5rem 2rem',
                      textAlign: 'center',
                      cursor: isLoading ? 'wait' : 'pointer',
                      background: isDragging ? T.amberSurface : T.panel,
                      transition: 'border-color 0.2s, background 0.2s',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '1rem',
                    }}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.docx,.txt"
                      onChange={handleFileChange}
                      style={{ display: 'none' }}
                    />

                    {isLoading ? (
                      <>
                        <Loader2 style={{ width: 36, height: 36, color: T.amberDim, animation: 'import-spin 0.8s linear infinite' }} />
                        <div>
                          <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '0.9375rem', fontWeight: 600, color: T.white, margin: '0 0 0.25rem' }}>
                            Processando arquivo...
                          </p>
                          <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '0.8125rem', color: T.muted, margin: 0 }}>
                            Extraindo dados do seu CV
                          </p>
                        </div>
                      </>
                    ) : (
                      <>
                        <div style={{
                          width: 52, height: 52,
                          borderRadius: 14,
                          background: isDragging ? T.amberSurface : 'rgba(0,0,0,0.03)',
                          border: `1px solid ${isDragging ? T.amberBorder : T.border}`,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          transition: 'all 0.2s',
                        }}>
                          <Upload style={{ width: 20, height: 20, color: isDragging ? T.amber : T.faint }} />
                        </div>
                        <div>
                          <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '0.9375rem', fontWeight: 600, color: T.white, margin: '0 0 0.25rem' }}>
                            Arraste o arquivo aqui ou <span style={{ color: T.amber }}>clique para selecionar</span>
                          </p>
                          <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '0.8125rem', color: T.muted, margin: 0 }}>
                            Limite de 10MB por arquivo
                          </p>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Accepted formats */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '0.5625rem', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase' as const, color: T.veryFaint }}>
                      Formatos aceitos
                    </span>
                    {['.pdf', '.docx', '.txt'].map((fmt) => (
                      <span key={fmt} style={{
                        display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                        padding: '0.1875rem 0.5rem',
                        background: 'rgba(0,0,0,0.03)',
                        border: `1px solid ${T.border}`,
                        borderRadius: 6,
                        fontFamily: "'DM Mono', monospace",
                        fontSize: '0.625rem',
                        fontWeight: 600,
                        color: T.faint,
                      }}>
                        <FileText style={{ width: 9, height: 9 }} />
                        {fmt}
                      </span>
                    ))}
                  </div>

                  {/* Error */}
                  {error && (
                    <div style={{
                      display: 'flex', alignItems: 'flex-start', gap: '0.625rem',
                      padding: '0.875rem 1rem',
                      background: T.errorSurface,
                      border: `1px solid ${T.errorBorder}`,
                      borderRadius: 10,
                    }}>
                      <AlertCircle style={{ width: 15, height: 15, color: T.error, flexShrink: 0, marginTop: 1 }} />
                      <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '0.8125rem', color: T.error, margin: 0, lineHeight: 1.5 }}>
                        {error}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* ── Step: Preview ── */}
              {step === 'preview' && parsedData && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>

                  {/* Warning */}
                  <div style={{
                    display: 'flex', alignItems: 'flex-start', gap: '0.625rem',
                    padding: '0.875rem 1rem',
                    background: 'rgba(139,92,246,0.07)',
                    border: `1px solid rgba(139,92,246,0.22)`,
                    borderRadius: 10,
                  }}>
                    <AlertTriangle style={{ width: 14, height: 14, color: T.amber, flexShrink: 0, marginTop: 1 }} />
                    <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '0.8125rem', color: 'rgba(109,40,217,0.9)', margin: 0, lineHeight: 1.5 }}>
                      Isso vai sobrescrever seu CV atual com os dados abaixo.
                    </p>
                  </div>

                  {/* Detected fields */}
                  <div style={{
                    background: T.panel,
                    border: `1px solid ${T.border}`,
                    borderRadius: 12,
                    padding: '1rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.625rem',
                  }}>
                    <p style={{ fontFamily: "'DM Mono', monospace", fontSize: '0.5625rem', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase' as const, color: T.veryFaint, margin: 0 }}>
                      Dados pessoais detectados
                    </p>
                    {[
                      { label: 'Cargo', value: parsedData.personal.desired_role || parsedData.personal.headline },
                      { label: 'Email', value: parsedData.personal.email },
                      { label: 'Cidade', value: parsedData.personal.city },
                    ].filter(f => f.value).map(({ label, value }) => (
                      <div key={label} style={{ display: 'flex', gap: '0.75rem', alignItems: 'baseline' }}>
                        <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '0.625rem', fontWeight: 600, color: T.faint, width: 44, flexShrink: 0, textTransform: 'uppercase' as const, letterSpacing: '0.06em' }}>
                          {label}
                        </span>
                        <span style={{ fontFamily: "'Inter', sans-serif", fontSize: '0.875rem', color: T.white }}>
                          {value}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Collapsible sections */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {parsedData.sections.map((section: ParsedSection) => {
                      if (!section.items.length) return null
                      if (section.type === 'skills') {
                        return (
                          <CollapseSection key={section.type} title={section.title} count={section.items.length}>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem' }}>
                              {section.items.map((item, i) => (
                                <span key={i} style={{
                                  padding: '0.25rem 0.625rem',
                                  background: T.amberSurface,
                                  border: `1px solid ${T.amberBorder}`,
                                  borderRadius: 999,
                                  fontFamily: "'Inter', sans-serif",
                                  fontSize: '0.75rem',
                                  color: T.amberDim,
                                }}>
                                  {item.title}
                                </span>
                              ))}
                            </div>
                          </CollapseSection>
                        )
                      }
                      return (
                        <CollapseSection key={section.type} title={section.title} count={section.items.length}>
                          {section.items.map((item, i) => (
                            <div key={i} style={{ padding: '0.5rem 0', borderBottom: i < section.items.length - 1 ? `1px solid ${T.border}` : 'none' }}>
                              <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '0.8125rem', fontWeight: 600, color: T.white, margin: '0 0 0.125rem' }}>{item.title}</p>
                              {item.subtitle && <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '0.75rem', color: T.muted, margin: 0 }}>{item.subtitle}</p>}
                            </div>
                          ))}
                        </CollapseSection>
                      )
                    })}
                  </div>

                  {/* Error */}
                  {error && (
                    <div style={{
                      display: 'flex', alignItems: 'flex-start', gap: '0.625rem',
                      padding: '0.875rem 1rem',
                      background: T.errorSurface,
                      border: `1px solid ${T.errorBorder}`,
                      borderRadius: 10,
                    }}>
                      <AlertCircle style={{ width: 15, height: 15, color: T.error, flexShrink: 0, marginTop: 1 }} />
                      <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '0.8125rem', color: T.error, margin: 0 }}>{error}</p>
                    </div>
                  )}

                  {/* Actions */}
                  <div style={{ display: 'flex', gap: '0.625rem', justifyContent: 'flex-end', paddingTop: '0.25rem' }}>
                    <button
                      type="button"
                      onClick={() => { setStep('upload'); setError(null) }}
                      disabled={isConfirming}
                      style={{
                        padding: '0.75rem 1.375rem',
                        borderRadius: 10,
                        background: 'transparent',
                        border: `1px solid ${T.border}`,
                        fontFamily: "'Inter', sans-serif",
                        fontSize: '0.875rem',
                        fontWeight: 500,
                        color: T.faint,
                        cursor: isConfirming ? 'not-allowed' : 'pointer',
                        opacity: isConfirming ? 0.5 : 1,
                        transition: 'border-color 0.15s, color 0.15s',
                      }}
                      onMouseEnter={(e) => { if (!isConfirming) { e.currentTarget.style.borderColor = T.borderStrong; e.currentTarget.style.color = T.white } }}
                      onMouseLeave={(e) => { e.currentTarget.style.borderColor = T.border; e.currentTarget.style.color = T.faint }}
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirm}
                      disabled={isConfirming}
                      style={{
                        padding: '0.75rem 1.5rem',
                        borderRadius: 10,
                        background: T.amber,
                        border: 'none',
                        fontFamily: "'Inter', sans-serif",
                        fontSize: '0.9375rem',
                        fontWeight: 700,
                        color: '#000',
                        cursor: isConfirming ? 'not-allowed' : 'pointer',
                        opacity: isConfirming ? 0.7 : 1,
                        display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                        boxShadow: '0 4px 24px rgba(139,92,246,0.3)',
                        transition: 'box-shadow 0.2s, transform 0.2s, opacity 0.15s',
                      }}
                      onMouseEnter={(e) => { if (!isConfirming) { e.currentTarget.style.boxShadow = '0 8px 40px rgba(139,92,246,0.48)'; e.currentTarget.style.transform = 'translateY(-1px)' } }}
                      onMouseLeave={(e) => { e.currentTarget.style.boxShadow = '0 4px 24px rgba(232,160,32,0.3)'; e.currentTarget.style.transform = 'none' }}
                    >
                      {isConfirming ? (
                        <><Loader2 style={{ width: 14, height: 14, animation: 'import-spin 0.8s linear infinite' }} />Importando...</>
                      ) : (
                        'Confirmar importacao'
                      )}
                    </button>
                  </div>
                </div>
              )}

              {/* ── Step: Success ── */}
              {step === 'success' && (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', padding: '1.5rem 0', textAlign: 'center' }}>
                  <div style={{
                    width: 60, height: 60,
                    borderRadius: '50%',
                    background: T.greenSurface,
                    border: `1px solid ${T.greenBorder}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    animation: 'import-success-pop 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) both',
                  }}>
                    <CheckCircle2 style={{ width: 26, height: 26, color: T.green }} />
                  </div>
                  <div>
                    <p style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '1.125rem', fontWeight: 700, letterSpacing: '-0.02em', color: T.white, margin: '0 0 0.375rem' }}>
                      CV importado com sucesso!
                    </p>
                    <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '0.875rem', color: T.muted, margin: 0 }}>
                      Fechando automaticamente...
                    </p>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      )}
    </>
  )
}
