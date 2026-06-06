import Image from 'next/image'
import Link from 'next/link'
import {
  MapPin,
  Mail,
  Phone,
  Globe,
  Briefcase,
  GraduationCap,
  Code2,
  FolderOpen,
  Award,
  Languages,
  LayoutList,
  ExternalLink,
  Linkedin,
  Github,
} from 'lucide-react'
import type { CurriculoPublic } from '@/lib/db/curriculos'
import type { Profile, SectionType, CvItem } from '@/types/database'

function safeUrl(url: string | null | undefined): string | undefined {
  if (!url) return undefined
  return /^https?:\/\//i.test(url) ? url : undefined
}

interface CVPublicViewProps {
  curriculo: CurriculoPublic
  profile: Profile
}

const SECTION_ICONS: Record<SectionType, React.ReactNode> = {
  experience:     <Briefcase  className="size-3" />,
  education:      <GraduationCap className="size-3" />,
  skills:         <Code2      className="size-3" />,
  projects:       <FolderOpen className="size-3" />,
  certifications: <Award      className="size-3" />,
  languages:      <Languages  className="size-3" />,
  courses:        <Award      className="size-3" />,
  awards:         <Award      className="size-3" />,
  publications:   <LayoutList className="size-3" />,
  volunteering:   <LayoutList className="size-3" />,
  custom:         <LayoutList className="size-3" />,
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return d.toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' })
}

function DateRange({ item }: { item: CvItem }) {
  if (!item.start_date && !item.end_date) return null
  const start = formatDate(item.start_date)
  const end = item.is_current ? 'atual' : formatDate(item.end_date)
  return (
    <span style={{
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: '0.6875rem',
      fontWeight: 500,
      letterSpacing: '0.02em',
      color: 'rgba(240,240,245,0.4)',
      whiteSpace: 'nowrap',
      background: 'rgba(255,255,255,0.05)',
      border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: 6,
      padding: '0.125rem 0.5rem',
    }}>
      {start}{end ? ` – ${end}` : ''}
    </span>
  )
}

function ExperienceItem({ item, isLast }: { item: CvItem; isLast: boolean }) {
  return (
    <div style={{ position: 'relative', paddingLeft: '1.5rem' }}>
      {/* Timeline line */}
      {!isLast && (
        <div style={{
          position: 'absolute', left: 0, top: 12, bottom: -32,
          width: 1,
          background: 'rgba(0,229,160,0.2)',
          borderRadius: 2,
        }} />
      )}
      {/* Timeline dot */}
      <div style={{
        position: 'absolute', left: -4, top: 8,
        width: 9, height: 9, borderRadius: '50%',
        background: '#00E5A0',
        boxShadow: '0 0 8px rgba(0,229,160,0.5)',
      }} />

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
          <span style={{
            fontFamily: 'Inter, system-ui, sans-serif',
            fontWeight: 700,
            fontSize: '0.9375rem',
            letterSpacing: '-0.01em',
            color: '#F0F0F5',
            lineHeight: 1.3,
          }}>
            {item.title}
          </span>
          <DateRange item={item} />
        </div>

        {item.subtitle && (
          <span style={{
            fontFamily: 'Inter, system-ui, sans-serif',
            fontSize: '0.875rem',
            color: '#00E5A0',
            fontWeight: 600,
          }}>
            {item.subtitle}
          </span>
        )}

        {item.location && (
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
            fontFamily: 'Inter, system-ui, sans-serif',
            fontSize: '0.75rem',
            color: 'rgba(240,240,245,0.4)',
          }}>
            <MapPin style={{ width: 11, height: 11 }} />
            {item.location}
          </span>
        )}

        {item.description && (
          <p style={{
            marginTop: '0.5rem',
            fontFamily: 'Inter, system-ui, sans-serif',
            fontSize: '0.875rem',
            lineHeight: 1.7,
            color: 'rgba(240,240,245,0.6)',
            whiteSpace: 'pre-line',
          }}>
            {item.description}
          </p>
        )}

        {safeUrl(item.url) && (
          <a
            href={safeUrl(item.url)}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              marginTop: '0.375rem',
              display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
              fontFamily: 'Inter, system-ui, sans-serif',
              fontSize: '0.75rem',
              color: '#00E5A0',
              textDecoration: 'none',
              fontWeight: 500,
              opacity: 0.8,
            }}
          >
            <ExternalLink style={{ width: 11, height: 11 }} />
            {item.url.replace(/^https?:\/\//, '')}
          </a>
        )}
      </div>
    </div>
  )
}

function ProjectItem({ item }: { item: CvItem }) {
  return (
    <div style={{
      background: '#16161F',
      border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: 12,
      padding: '1rem 1.25rem',
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.75rem', marginBottom: '0.375rem' }}>
        <span style={{
          fontFamily: 'Inter, system-ui, sans-serif',
          fontWeight: 700,
          fontSize: '0.9375rem',
          color: '#F0F0F5',
        }}>
          {item.title}
        </span>
        {safeUrl(item.url) && (
          <a
            href={safeUrl(item.url)}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.25rem',
              color: '#00E5A0', textDecoration: 'none',
              fontSize: '0.75rem', fontWeight: 500,
              fontFamily: 'Inter, system-ui, sans-serif',
              flexShrink: 0,
              opacity: 0.8,
            }}
          >
            <ExternalLink style={{ width: 12, height: 12 }} />
            Ver projeto
          </a>
        )}
      </div>

      {item.subtitle && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem', marginBottom: item.description ? '0.625rem' : 0 }}>
          {item.subtitle.split(',').map((tech, i) => (
            <span key={i} style={{
              background: 'rgba(255,255,255,0.06)',
              color: 'rgba(240,240,245,0.6)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 6,
              padding: '0.125rem 0.5rem',
              fontFamily: 'Inter, system-ui, sans-serif',
              fontSize: '0.6875rem',
              fontWeight: 600,
              letterSpacing: '0.01em',
            }}>
              {tech.trim()}
            </span>
          ))}
        </div>
      )}

      {item.description && (
        <p style={{
          fontFamily: 'Inter, system-ui, sans-serif',
          fontSize: '0.8125rem',
          lineHeight: 1.65,
          color: 'rgba(240,240,245,0.5)',
        }}>
          {item.description}
        </p>
      )}
    </div>
  )
}

function SkillBadge({ item }: { item: CvItem }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '0.375rem',
      background: 'rgba(0,229,160,0.08)',
      border: '1px solid rgba(0,229,160,0.2)',
      borderRadius: 999,
      padding: '0.3125rem 0.875rem',
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: '0.8125rem',
      fontWeight: 600,
      color: '#00E5A0',
    }}>
      {item.title}
      {item.subtitle && (
        <span style={{ opacity: 0.5, fontSize: '0.6875rem', fontWeight: 400 }}>· {item.subtitle}</span>
      )}
    </span>
  )
}

export function CVPublicView({ curriculo, profile }: CVPublicViewProps) {
  const avatar = curriculo.avatar_url || profile.avatar_url
  const name   = profile.full_name || profile.username

  const visibleSections = curriculo.cv_sections
    .filter((s) => s.is_visible)
    .sort((a, b) => a.position - b.position)

  const initials = name.charAt(0).toUpperCase()

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;900&display=swap');

        * { box-sizing: border-box; margin: 0; padding: 0; }

        .cv-root {
          min-height: 100vh;
          background: #0A0A0F;
          -webkit-font-smoothing: antialiased;
          font-family: Inter, system-ui, sans-serif;
        }

        .cv-navbar {
          position: sticky;
          top: 0;
          z-index: 50;
          background: rgba(10,10,15,0.85);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border-bottom: 1px solid rgba(255,255,255,0.06);
        }

        .cv-navbar-inner {
          max-width: 42rem;
          margin: 0 auto;
          padding: 0.875rem 1.25rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .cv-logo {
          font-family: Inter, system-ui, sans-serif;
          font-weight: 900;
          font-size: 1rem;
          color: #F0F0F5;
          text-decoration: none;
          letter-spacing: -0.03em;
        }

        .cv-logo span { color: #00E5A0; }

        .cv-nav-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          font-family: Inter, system-ui, sans-serif;
          font-size: 0.8125rem;
          font-weight: 600;
          color: #00E5A0;
          text-decoration: none;
          padding: 0.4375rem 1rem;
          border-radius: 8px;
          border: 1px solid rgba(0,229,160,0.35);
          background: transparent;
          transition: all 0.15s;
        }
        .cv-nav-btn:hover {
          background: rgba(0,229,160,0.08);
          border-color: #00E5A0;
        }

        .cv-body {
          padding: 2rem 1.25rem 4rem;
        }

        .cv-card {
          max-width: 42rem;
          margin: 0 auto;
          background: #111118;
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 20px;
          overflow: hidden;
        }

        .cv-header-banner {
          height: 100px;
          background: linear-gradient(135deg, rgba(0,229,160,0.2) 0%, rgba(0,229,160,0.04) 60%, transparent 100%);
          position: relative;
        }

        .cv-header-content {
          padding: 0 2rem 1.75rem;
          position: relative;
        }

        .cv-avatar-wrap {
          margin-top: -44px;
          margin-bottom: 1rem;
        }

        .cv-avatar {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          object-fit: cover;
          border: 2px solid #00E5A0;
          box-shadow: 0 0 0 4px rgba(0,229,160,0.12), 0 4px 20px rgba(0,0,0,0.4);
        }

        .cv-avatar-fallback {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          background: linear-gradient(135deg, rgba(0,229,160,0.2), rgba(0,229,160,0.05));
          border: 2px solid #00E5A0;
          box-shadow: 0 0 0 4px rgba(0,229,160,0.12), 0 4px 20px rgba(0,0,0,0.4);
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: Inter, system-ui, sans-serif;
          font-size: 1.75rem;
          font-weight: 900;
          color: #00E5A0;
        }

        .cv-name {
          font-family: Inter, system-ui, sans-serif;
          font-size: clamp(1.5rem, 4vw, 1.75rem);
          font-weight: 900;
          letter-spacing: -0.03em;
          color: #F0F0F5;
          line-height: 1.1;
          margin-bottom: 0.375rem;
        }

        .cv-headline {
          font-family: Inter, system-ui, sans-serif;
          font-size: 1rem;
          font-weight: 600;
          color: #00E5A0;
          line-height: 1.4;
          margin-bottom: 0.75rem;
        }

        .cv-meta-row {
          display: flex;
          align-items: center;
          gap: 0.875rem;
          flex-wrap: wrap;
          margin-bottom: 1rem;
        }

        .cv-location {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
          font-family: Inter, system-ui, sans-serif;
          font-size: 0.8125rem;
          color: rgba(240,240,245,0.45);
          font-weight: 500;
        }

        .cv-social-link {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 32px;
          border-radius: 8px;
          border: 1px solid rgba(255,255,255,0.08);
          color: rgba(240,240,245,0.45);
          transition: all 0.15s;
          text-decoration: none;
        }
        .cv-social-link:hover {
          border-color: rgba(0,229,160,0.4);
          color: #00E5A0;
          background: rgba(0,229,160,0.06);
        }

        .cv-divider {
          border: none;
          border-top: 1px solid rgba(255,255,255,0.06);
          margin: 1rem 0;
        }

        .cv-bio {
          font-family: Inter, system-ui, sans-serif;
          font-size: 0.9375rem;
          line-height: 1.75;
          color: rgba(240,240,245,0.6);
        }

        .cv-contact-link {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          font-family: Inter, system-ui, sans-serif;
          font-size: 0.8125rem;
          font-weight: 500;
          color: rgba(240,240,245,0.7);
          text-decoration: none;
          padding: 0.375rem 0.75rem;
          border-radius: 8px;
          border: 1px solid rgba(255,255,255,0.08);
          background: rgba(255,255,255,0.03);
          transition: all 0.15s;
        }
        .cv-contact-link:hover {
          border-color: rgba(0,229,160,0.35);
          color: #00E5A0;
          background: rgba(0,229,160,0.06);
        }

        .cv-section {
          padding: 1.75rem 2rem;
          border-top: 1px solid rgba(255,255,255,0.06);
        }

        .cv-section-title {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-family: Inter, system-ui, sans-serif;
          font-size: 0.625rem;
          font-weight: 700;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: #00E5A0;
          margin-bottom: 1.25rem;
        }

        .cv-card-footer {
          padding: 1.75rem 2rem;
          border-top: 1px solid rgba(255,255,255,0.06);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
          background: rgba(255,255,255,0.015);
        }

        .cv-cta-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          background: #00E5A0;
          color: #0A0A0F;
          font-family: Inter, system-ui, sans-serif;
          font-size: 0.9375rem;
          font-weight: 700;
          padding: 0.75rem 2rem;
          border-radius: 8px;
          text-decoration: none;
          transition: all 0.15s;
          box-shadow: 0 4px 20px rgba(0,229,160,0.25);
          letter-spacing: -0.01em;
        }
        .cv-cta-btn:hover {
          background: #00ffb3;
          box-shadow: 0 6px 28px rgba(0,229,160,0.4);
          transform: translateY(-1px);
        }

        .cv-powered {
          font-family: Inter, system-ui, sans-serif;
          font-size: 0.75rem;
          font-weight: 500;
          color: rgba(240,240,245,0.3);
          text-decoration: none;
          letter-spacing: 0.02em;
        }
        .cv-powered span {
          color: #00E5A0;
          font-weight: 700;
        }

        @media (max-width: 640px) {
          .cv-header-content { padding: 0 1.25rem 1.5rem; }
          .cv-section { padding: 1.5rem 1.25rem; }
          .cv-card-footer { padding: 1.5rem 1.25rem; }
          .cv-header-banner { height: 80px; }
        }
      `}</style>

      <div className="cv-root">

        {/* Navbar */}
        <nav className="cv-navbar">
          <div className="cv-navbar-inner">
            <Link href="/" className="cv-logo">
              <span>Looki</span>Job
            </Link>
            <Link href="/register" className="cv-nav-btn">
              Criar meu CV
            </Link>
          </div>
        </nav>

        {/* Body */}
        <div className="cv-body">
          <div className="cv-card">

            {/* Header banner */}
            <div className="cv-header-banner" />

            {/* Header content */}
            <div className="cv-header-content">

              {/* Avatar */}
              <div className="cv-avatar-wrap">
                {avatar ? (
                  <Image
                    src={avatar}
                    alt={name}
                    width={80}
                    height={80}
                    className="cv-avatar"
                  />
                ) : (
                  <div className="cv-avatar-fallback">
                    {initials}
                  </div>
                )}
              </div>

              {/* Name */}
              <h1 className="cv-name">{name}</h1>

              {/* Headline */}
              {curriculo.headline && (
                <p className="cv-headline">{curriculo.headline}</p>
              )}

              {/* Location + social */}
              <div className="cv-meta-row">
                {curriculo.location && (
                  <span className="cv-location">
                    <MapPin style={{ width: 12, height: 12 }} />
                    {curriculo.location}
                  </span>
                )}

                <div style={{ display: 'flex', gap: '0.375rem' }}>
                  {safeUrl(curriculo.linkedin_url ?? undefined) && (
                    <a href={safeUrl(curriculo.linkedin_url ?? undefined)} target="_blank" rel="noopener noreferrer" className="cv-social-link" aria-label="LinkedIn">
                      <Linkedin style={{ width: 15, height: 15 }} />
                    </a>
                  )}
                  {safeUrl(curriculo.github_url ?? undefined) && (
                    <a href={safeUrl(curriculo.github_url ?? undefined)} target="_blank" rel="noopener noreferrer" className="cv-social-link" aria-label="GitHub">
                      <Github style={{ width: 15, height: 15 }} />
                    </a>
                  )}
                  {safeUrl(curriculo.website) && (
                    <a href={safeUrl(curriculo.website)} target="_blank" rel="noopener noreferrer" className="cv-social-link" aria-label="Portfolio">
                      <Globe style={{ width: 15, height: 15 }} />
                    </a>
                  )}
                </div>
              </div>

              {/* Bio */}
              {curriculo.bio && (
                <>
                  <hr className="cv-divider" />
                  <p className="cv-bio">{curriculo.bio}</p>
                </>
              )}

              {/* Contact */}
              {(curriculo.email || curriculo.phone) && (
                <div style={{
                  marginTop: '1rem',
                  paddingTop: '1rem',
                  borderTop: '1px solid rgba(255,255,255,0.06)',
                  display: 'flex', flexWrap: 'wrap', gap: '0.5rem',
                }}>
                  {curriculo.email && (
                    <a href={`mailto:${curriculo.email}`} className="cv-contact-link">
                      <Mail style={{ width: 13, height: 13, color: '#00E5A0' }} />
                      {curriculo.email}
                    </a>
                  )}
                  {curriculo.phone && (
                    <a href={`tel:${curriculo.phone}`} className="cv-contact-link">
                      <Phone style={{ width: 13, height: 13, color: '#00E5A0' }} />
                      {curriculo.phone}
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* CV Sections */}
            {visibleSections.map((section) => {
              const items = section.cv_items.sort((a, b) => a.position - b.position)
              if (items.length === 0) return null

              const isSkills   = section.type === 'skills' || section.type === 'languages'
              const isProjects = section.type === 'projects'

              return (
                <section key={section.id} className="cv-section">
                  <h2 className="cv-section-title">
                    {SECTION_ICONS[section.type]}
                    {section.title}
                  </h2>

                  {isSkills ? (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                      {items.map((item) => (
                        <SkillBadge key={item.id} item={item} />
                      ))}
                    </div>
                  ) : isProjects ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      {items.map((item) => (
                        <ProjectItem key={item.id} item={item} />
                      ))}
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                      {items.map((item, idx) => (
                        <ExperienceItem key={item.id} item={item} isLast={idx === items.length - 1} />
                      ))}
                    </div>
                  )}
                </section>
              )
            })}

            {/* Card footer */}
            <div className="cv-card-footer">
              <Link href="/register" className="cv-cta-btn">
                Criar seu CV grátis
              </Link>
              <Link href="/" className="cv-powered">
                Powered by <span>LookiJob</span>
              </Link>
            </div>

          </div>
        </div>
      </div>
    </>
  )
}
