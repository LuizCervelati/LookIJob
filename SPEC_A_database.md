# SPEC_A — Database Schema

## Tabelas

| Tabela | Descrição |
|---|---|
| `profiles` | Extensão de `auth.users` — plano, username, contadores |
| `cvs` | Currículos por usuário |
| `cv_sections` | Seções ordenadas de cada CV |
| `cv_items` | Itens dentro de cada seção |
| `cv_links` | Links rastreáveis gerados por CV + tag |
| `cv_access_logs` | Eventos de visualização (insert-only) |

## Regras de Limite por Plano

| Plano | Limite de Links |
|---|---|
| `free` | 10 total (absoluto) |
| `plus` | 100 por semana (reset segunda-feira) |
| `pro` | Ilimitado |

## ENUMs

```sql
plan_type:    free | plus | pro
device_type:  desktop | mobile | tablet | unknown
section_type: experience | education | skills | projects | certifications | languages | custom
```

## Schema SQL Completo

```sql
-- ENUMs
CREATE TYPE plan_type AS ENUM ('free', 'plus', 'pro');
CREATE TYPE device_type AS ENUM ('desktop', 'mobile', 'tablet', 'unknown');
CREATE TYPE section_type AS ENUM (
  'experience', 'education', 'skills',
  'projects', 'certifications', 'languages', 'custom'
);

-- profiles
CREATE TABLE profiles (
  id                       UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username                 TEXT UNIQUE NOT NULL,
  full_name                TEXT NOT NULL DEFAULT '',
  avatar_url               TEXT NOT NULL DEFAULT '',
  plan                     plan_type NOT NULL DEFAULT 'free',
  plan_expires_at          TIMESTAMPTZ,
  stripe_customer_id       TEXT UNIQUE,
  stripe_subscription_id   TEXT UNIQUE,
  links_created_this_week  INTEGER NOT NULL DEFAULT 0,
  links_week_reset_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at               TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at               TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- cvs
CREATE TABLE cvs (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title        TEXT NOT NULL DEFAULT 'Meu Currículo',
  slug         TEXT UNIQUE NOT NULL,
  headline     TEXT NOT NULL DEFAULT '',
  bio          TEXT NOT NULL DEFAULT '',
  email        TEXT NOT NULL DEFAULT '',
  phone        TEXT NOT NULL DEFAULT '',
  website      TEXT NOT NULL DEFAULT '',
  location     TEXT NOT NULL DEFAULT '',
  avatar_url   TEXT NOT NULL DEFAULT '',
  is_published BOOLEAN NOT NULL DEFAULT false,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- cv_sections
CREATE TABLE cv_sections (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cv_id      UUID NOT NULL REFERENCES cvs(id) ON DELETE CASCADE,
  type       section_type NOT NULL,
  title      TEXT NOT NULL,
  position   SMALLINT NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- cv_items
CREATE TABLE cv_items (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id  UUID NOT NULL REFERENCES cv_sections(id) ON DELETE CASCADE,
  title       TEXT NOT NULL DEFAULT '',
  subtitle    TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  location    TEXT NOT NULL DEFAULT '',
  url         TEXT NOT NULL DEFAULT '',
  start_date  DATE,
  end_date    DATE,
  is_current  BOOLEAN NOT NULL DEFAULT false,
  metadata    JSONB NOT NULL DEFAULT '{}',
  position    SMALLINT NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- cv_links
CREATE TABLE cv_links (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cv_id      UUID NOT NULL REFERENCES cvs(id) ON DELETE CASCADE,
  user_id    UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  tag        TEXT NOT NULL DEFAULT 'default',
  code       TEXT UNIQUE NOT NULL,
  is_active  BOOLEAN NOT NULL DEFAULT true,
  expires_at TIMESTAMPTZ,
  view_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- cv_access_logs (insert-only via service role)
CREATE TABLE cv_access_logs (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  link_id      UUID REFERENCES cv_links(id) ON DELETE SET NULL,
  cv_id        UUID NOT NULL REFERENCES cvs(id) ON DELETE CASCADE,
  user_id      UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  ip_hash      TEXT NOT NULL,
  country      TEXT,
  city         TEXT,
  device_type  device_type NOT NULL DEFAULT 'unknown',
  browser      TEXT,
  os           TEXT,
  referer      TEXT,
  utm_source   TEXT,
  utm_medium   TEXT,
  utm_campaign TEXT,
  utm_term     TEXT,
  utm_content  TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

## Funções

- `update_updated_at_column()` — trigger genérico para updated_at
- `handle_new_user()` — cria profile ao registrar em auth.users (SECURITY DEFINER)
- `can_create_link(user_id)` — verifica limite do plano, reseta contador semanal
- `increment_link_view(link_id)` — incrementa view_count atomicamente

## Triggers

- `trg_*_updated_at` — BEFORE UPDATE em todas as tabelas mutáveis
- `trg_on_auth_user_created` — AFTER INSERT em auth.users → handle_new_user()

## RLS

Todas as tabelas têm RLS habilitado.

| Tabela | Regra |
|---|---|
| `profiles` | Owner full access + public SELECT |
| `cvs` | Owner full access + public SELECT se `is_published` |
| `cv_sections` | Owner full access + public SELECT se CV publicado |
| `cv_items` | Owner full access + public SELECT se CV publicado |
| `cv_links` | Owner full access only |
| `cv_access_logs` | Owner SELECT + service role INSERT |
