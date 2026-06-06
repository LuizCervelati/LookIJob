# Caveman Mode
- Talk like caveman. No filler, no pleasantries, no fluff.
- Keep technical accuracy 100%, but use short fragments.
- Do not explain code unless asked. Just output the clean code.

# CLAUDE.md — CV.link SaaS MVP

## Visão Geral do Projeto
SaaS de currículo interativo com links rastreáveis (estilo looking.cv).
Usuário cria seu currículo → gera links únicos com tags → compartilha com empresas → acompanha analytics em tempo real.

## Stack Tecnológica
- **Framework**: Next.js 15 (App Router)
- **Linguagem**: TypeScript (strict mode)
- **Estilização**: Tailwind CSS + Shadcn/ui
- **Backend/DB**: Supabase (PostgreSQL + Auth + Realtime)
- **Deploy**: Vercel

## Estrutura de Diretórios
src/
├── app/
│   ├── (auth)/           # login, register, forgot-password
│   ├── (dashboard)/      # área logada do usuário
│   │   ├── dashboard/
│   │   ├── cv/           # editor de currículo
│   │   ├── links/        # gerenciar links/tags
│   │   └── analytics/    # métricas
│   ├── cv/[username]/    # página pública do currículo
│   └── api/
│       ├── track/        # registro assíncrono de analytics
│       └── webhooks/     # stripe webhooks
├── components/
│   ├── ui/               # shadcn components
│   ├── cv/               # componentes do currículo
│   └── dashboard/        # componentes do painel
├── lib/
│   ├── supabase/         # client, server, middleware
│   ├── analytics/        # lógica de tracking
│   └── plans/            # regras de planos/limites
└── types/                # tipos globais TypeScript

## Regras de Negócio (CRÍTICAS — nunca ignorar)
| Plano | Links totais | Analytics        | IA de vagas |
|-------|-------------|------------------|-------------|
| free  | 10 (total)  | básico (views)   | ❌           |
| plus  | 100/semana  | detalhado + tags | ❌           |
| pro   | ilimitado   | completo         | ✅ (fase 2)  |

## Convenções de Código
- Sempre usar async/await com tratamento de erro explícito
- Server Components por padrão; 'use client' apenas quando necessário
- Toda lógica de negócio em lib/ — nunca em componentes
- Validação no banco (constraints SQL) E na API (middleware)
- Variáveis de ambiente: jamais hardcodadas
- Funções de dados retornam { data, error } — nunca fazem throw
- Comentários: apenas para lógica complexa de analytics/tracking

## Variáveis de Ambiente
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_APP_URL=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=

## Padrões Supabase
- RLS habilitado em TODAS as tabelas
- createServerClient → Server Components e Route Handlers
- createBrowserClient → Client Components apenas
- Migrations em /supabase/migrations/
- Service Role Key apenas em Route Handlers (nunca no client)

## Padrão de Analytics (não-bloqueante)
A rota /cv/[username] NUNCA aguarda o tracking.
1. Renderizar CV imediatamente (SSR)
2. Client Component dispara fetch('/api/track') via useEffect sem await
3. /api/track grava em cv_access_logs com ip_hash, country, device, ref, utm_*
4. Erro no tracking nunca quebra a página — catch silencioso

## Documentação Técnica do Projeto
- Schema SQL completo → SPEC_A_database.md
- Implementação do tracking → SPEC_B_analytics.md
- Prompts de construção → SPEC_C_prompts.md