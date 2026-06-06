import type { Metadata, Viewport } from 'next'
import { Plus_Jakarta_Sans } from 'next/font/google'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import './globals.css'

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-plus-jakarta',
  display: 'swap',
})


const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'https://lookijob.com'
const APP_NAME = 'LookiJob'
const APP_DESC = 'Crie seu currículo interativo com links rastreáveis. Saiba quem abriu seu currículo, quando e de onde.'

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: `${APP_NAME} — Currículo rastreável`,
    template: `%s — ${APP_NAME}`,
  },
  description: APP_DESC,
  applicationName: APP_NAME,
  openGraph: {
    type: 'website',
    siteName: APP_NAME,
    title: `${APP_NAME} — Currículo rastreável`,
    description: APP_DESC,
    url: APP_URL,
    images: [{ url: '/og-default.png', width: 1200, height: 630, alt: APP_NAME }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${APP_NAME} — Currículo rastreável`,
    description: APP_DESC,
    images: ['/og-default.png'],
  },
  robots: { index: true, follow: true },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0a0a0a',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={plusJakarta.variable}>
      <body className="antialiased" style={{ fontFamily: 'var(--font-plus-jakarta, "Plus Jakarta Sans", system-ui, sans-serif)' }}>
        <TooltipProvider>
          {children}
        </TooltipProvider>
        <Toaster richColors position="top-right" />
      </body>
    </html>
  )
}
