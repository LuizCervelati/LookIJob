-- ============================================================
-- 002_cv_fields_expansion.sql
-- Expansão dos campos do CV para cobrir marketplaces BR
-- LinkedIn, Catho, InfoJobs, Vagas.com
-- ============================================================


-- ============================================================
-- NOVOS ENUMS
-- ============================================================

CREATE TYPE work_modality AS ENUM ('remote', 'hybrid', 'onsite', 'any');

CREATE TYPE cnh_category AS ENUM ('A', 'B', 'AB', 'C', 'D', 'E', 'none');

CREATE TYPE language_level AS ENUM (
  'basic',        -- Básico
  'elementary',   -- Elementar (A2)
  'intermediate', -- Intermediário (B1)
  'upper_intermediate', -- Intermediário avançado (B2)
  'advanced',     -- Avançado (C1)
  'fluent',       -- Fluente (C2)
  'native'        -- Nativo
);

CREATE TYPE skill_level AS ENUM (
  'beginner',     -- Iniciante
  'basic',        -- Básico
  'intermediate', -- Intermediário
  'advanced',     -- Avançado
  'expert'        -- Especialista
);

CREATE TYPE degree_type AS ENUM (
  'technical',        -- Técnico
  'undergraduate',    -- Graduação
  'postgraduate',     -- Pós-graduação (lato sensu)
  'mba',              -- MBA
  'masters',          -- Mestrado
  'doctorate',        -- Doutorado
  'phd',              -- PhD
  'high_school',      -- Ensino Médio
  'other'
);


-- ============================================================
-- NOVOS VALORES NO ENUM section_type
-- ============================================================

ALTER TYPE section_type ADD VALUE IF NOT EXISTS 'courses';
ALTER TYPE section_type ADD VALUE IF NOT EXISTS 'awards';
ALTER TYPE section_type ADD VALUE IF NOT EXISTS 'publications';
ALTER TYPE section_type ADD VALUE IF NOT EXISTS 'volunteering';


-- ============================================================
-- EXPANSÃO DA TABELA cvs
-- ============================================================

-- Links sociais/profissionais
ALTER TABLE cvs
  ADD COLUMN IF NOT EXISTS linkedin_url  TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS github_url    TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS twitter_url   TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS portfolio_url TEXT NOT NULL DEFAULT '';

-- Objetivo profissional
ALTER TABLE cvs
  ADD COLUMN IF NOT EXISTS desired_role TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS objective    TEXT NOT NULL DEFAULT '';

-- Preferências de trabalho
ALTER TABLE cvs
  ADD COLUMN IF NOT EXISTS work_modality     work_modality NOT NULL DEFAULT 'any',
  ADD COLUMN IF NOT EXISTS salary_min        INTEGER,
  ADD COLUMN IF NOT EXISTS salary_max        INTEGER,
  ADD COLUMN IF NOT EXISTS availability_days SMALLINT NOT NULL DEFAULT 0;

-- Dados pessoais BR
ALTER TABLE cvs
  ADD COLUMN IF NOT EXISTS birth_date    DATE,
  ADD COLUMN IF NOT EXISTS gender        TEXT,
  ADD COLUMN IF NOT EXISTS nationality   TEXT NOT NULL DEFAULT 'Brasileira',
  ADD COLUMN IF NOT EXISTS disability    BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS disability_info TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS cnh_category  cnh_category NOT NULL DEFAULT 'none',
  ADD COLUMN IF NOT EXISTS has_vehicle   BOOLEAN NOT NULL DEFAULT false;

-- Endereço completo
ALTER TABLE cvs
  ADD COLUMN IF NOT EXISTS city    TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS state   TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS country TEXT NOT NULL DEFAULT 'Brasil';


-- ============================================================
-- EXPANSÃO DA TABELA cv_items
-- ============================================================

-- Nível (idiomas e skills)
ALTER TABLE cv_items
  ADD COLUMN IF NOT EXISTS language_level language_level,
  ADD COLUMN IF NOT EXISTS skill_level    skill_level;

-- Formação acadêmica
ALTER TABLE cv_items
  ADD COLUMN IF NOT EXISTS degree_type    degree_type,
  ADD COLUMN IF NOT EXISTS institution    TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS field_of_study TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS gpa            NUMERIC(3,1);

-- Idioma nativo do item (para publicações, etc.)
ALTER TABLE cv_items
  ADD COLUMN IF NOT EXISTS item_language TEXT NOT NULL DEFAULT '';


-- ============================================================
-- ÍNDICES
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_cvs_work_modality ON cvs(work_modality);
CREATE INDEX IF NOT EXISTS idx_cvs_disability    ON cvs(disability) WHERE disability = true;
CREATE INDEX IF NOT EXISTS idx_cvs_city_state    ON cvs(city, state);
