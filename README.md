# LookiJob

Currículo interativo com links rastreáveis. Crie seu CV, gere links únicos por vaga, e saiba em tempo real quem abriu, quando e de onde.

---

## O que é

LookiJob é um SaaS que transforma seu currículo em uma página interativa e rastreável. Ao invés de enviar um PDF genérico, você compartilha um link personalizado para cada empresa — e acompanha cada acesso no seu dashboard.

**Fluxo:**
1. Cria seu currículo no editor
2. Gera links únicos com tags (ex: `lookijob.com/cv/joao?ref=google`)
3. Compartilha com recrutadores
4. Acompanha quem abriu, dispositivo, país e horário

---

## Funcionalidades

- **Editor de CV** — seções de experiência, educação, skills e projetos
- **Links rastreáveis** — crie links com tags para cada empresa/vaga
- **Analytics em tempo real** — visualizações, cliques, origem geográfica e dispositivo
- **CV público** — página pública profissional em `/cv/[username]`
- **Planos** — Free, Plus e Pro com limites diferentes

| Plano | Links | Analytics | IA de vagas |
|-------|-------|-----------|-------------|
| Free  | 10 total | Básico (views) | — |
| Plus  | 100/semana | Detalhado + tags | — |
| Pro   | Ilimitado | Completo | Em breve |

---

## Stack

- **Framework** — Next.js 15 (App Router)
- **Linguagem** — TypeScript (strict)
- **Estilização** — Tailwind CSS + Shadcn/ui
- **Backend/DB** — Supabase (PostgreSQL + Auth + Realtime)
- **Pagamentos** — Stripe
- **Deploy** — Vercel

---

## Rodando localmente

**Pré-requisitos:** Node.js 18+, conta Supabase

```bash
# Clone o repo
git clone https://github.com/LuizCervelati/LookIJob.git
cd LookIJob

# Instale as dependências
npm install

# Configure as variáveis de ambiente
cp .env.example .env.local
# Edite .env.local com suas chaves

# Rode o servidor
npm run dev
```

Acessa `http://localhost:3000`

---

## Variáveis de ambiente

Crie um arquivo `.env.local` na raiz:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=LookiJob

# Stripe (opcional para dev)
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_PRICE_PLUS=
STRIPE_PRICE_PRO=

# Anthropic (fase 2)
ANTHROPIC_API_KEY=
```

---

## Estrutura do projeto

```
src/
├── app/
│   ├── (auth)/          # login, register, forgot-password
│   ├── (dashboard)/     # área logada
│   │   ├── dashboard/   # home do usuário
│   │   ├── cv/          # editor de currículo
│   │   ├── links/       # gerenciar links
│   │   ├── analytics/   # métricas
│   │   └── settings/    # configurações
│   ├── cv/[username]/   # CV público
│   └── api/             # route handlers
├── components/
│   ├── ui/              # shadcn components
│   ├── cv/              # componentes do CV público
│   ├── dashboard/       # componentes do painel
│   └── landing/         # componentes da landing
└── lib/
    ├── supabase/        # client, server, middleware
    ├── db/              # queries ao banco
    ├── plans/           # regras de planos
    └── stripe/          # integração de pagamentos
```

---

## Deploy

Deploy com um clique na Vercel:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/LuizCervelati/LookIJob)

Configure as variáveis de ambiente no painel da Vercel antes de fazer deploy.

---

## Licença

MIT
