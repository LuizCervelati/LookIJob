-- ============================================================
-- 001_initial_schema.sql
-- CV.link — Schema inicial
-- ============================================================


-- ============================================================
-- ENUMS
-- ============================================================

CREATE TYPE plan_type AS ENUM ('free', 'plus', 'pro');

CREATE TYPE device_type AS ENUM ('desktop', 'mobile', 'tablet', 'unknown');

CREATE TYPE section_type AS ENUM (
  'experience',
  'education',
  'skills',
  'projects',
  'certifications',
  'languages',
  'custom'
);


-- ============================================================
-- TABELAS
-- ============================================================

-- profiles: extensão de auth.users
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

-- cvs: um ou mais currículos por usuário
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

-- cv_sections: seções ordenadas de cada CV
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

-- cv_items: entradas dentro de cada seção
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

-- cv_links: links rastreáveis por CV + tag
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

-- cv_access_logs: eventos de visualização (insert-only via service role)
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


-- ============================================================
-- ÍNDICES
-- ============================================================

CREATE INDEX idx_profiles_username ON profiles(username);
CREATE INDEX idx_profiles_plan     ON profiles(plan);

CREATE INDEX idx_cvs_user_id    ON cvs(user_id);
CREATE INDEX idx_cvs_slug       ON cvs(slug);
CREATE INDEX idx_cvs_published  ON cvs(is_published) WHERE is_published = true;

CREATE INDEX idx_cv_sections_cv_id    ON cv_sections(cv_id);
CREATE INDEX idx_cv_sections_position ON cv_sections(cv_id, position);

CREATE INDEX idx_cv_items_section_id ON cv_items(section_id);
CREATE INDEX idx_cv_items_position   ON cv_items(section_id, position);

CREATE INDEX idx_cv_links_cv_id   ON cv_links(cv_id);
CREATE INDEX idx_cv_links_user_id ON cv_links(user_id);
CREATE INDEX idx_cv_links_code    ON cv_links(code);
CREATE INDEX idx_cv_links_tag     ON cv_links(user_id, tag);
CREATE INDEX idx_cv_links_active  ON cv_links(is_active) WHERE is_active = true;

CREATE INDEX idx_cv_access_logs_link_id    ON cv_access_logs(link_id);
CREATE INDEX idx_cv_access_logs_cv_id      ON cv_access_logs(cv_id);
CREATE INDEX idx_cv_access_logs_user_id    ON cv_access_logs(user_id);
CREATE INDEX idx_cv_access_logs_created_at ON cv_access_logs(created_at DESC);
CREATE INDEX idx_cv_access_logs_country    ON cv_access_logs(cv_id, country);
CREATE INDEX idx_cv_access_logs_device     ON cv_access_logs(cv_id, device_type);


-- ============================================================
-- FUNÇÕES
-- ============================================================

-- Atualiza updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Cria profile automaticamente ao registrar novo usuário
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  base_username  TEXT;
  final_username TEXT;
  suffix         INTEGER := 0;
BEGIN
  base_username := LOWER(
    REGEXP_REPLACE(
      COALESCE(
        NEW.raw_user_meta_data->>'username',
        SPLIT_PART(NEW.email, '@', 1)
      ),
      '[^a-z0-9_]', '', 'g'
    )
  );

  -- Garante mínimo de 3 caracteres
  IF LENGTH(base_username) < 3 THEN
    base_username := 'user' || base_username;
  END IF;

  final_username := base_username;

  WHILE EXISTS (SELECT 1 FROM public.profiles WHERE username = final_username) LOOP
    suffix := suffix + 1;
    final_username := base_username || suffix::TEXT;
  END LOOP;

  INSERT INTO public.profiles (id, username, full_name, avatar_url)
  VALUES (
    NEW.id,
    final_username,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', '')
  );

  RETURN NEW;
END;
$$;

-- Verifica se usuário pode criar link conforme plano
CREATE OR REPLACE FUNCTION can_create_link(p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_plan     plan_type;
  v_count    INTEGER;
  v_reset_at TIMESTAMPTZ;
BEGIN
  SELECT plan, links_created_this_week, links_week_reset_at
  INTO v_plan, v_count, v_reset_at
  FROM public.profiles
  WHERE id = p_user_id;

  -- Reset semanal (segunda-feira)
  IF v_reset_at < DATE_TRUNC('week', NOW()) THEN
    UPDATE public.profiles
    SET links_created_this_week = 0,
        links_week_reset_at     = DATE_TRUNC('week', NOW())
    WHERE id = p_user_id;
    v_count := 0;
  END IF;

  RETURN CASE v_plan
    WHEN 'free' THEN
      (SELECT COUNT(*) FROM public.cv_links WHERE user_id = p_user_id) < 10
    WHEN 'plus' THEN
      v_count < 100
    WHEN 'pro' THEN
      TRUE
  END;
END;
$$;

-- Incrementa view_count atomicamente ao registrar acesso
CREATE OR REPLACE FUNCTION increment_link_view(p_link_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE public.cv_links
  SET view_count = view_count + 1
  WHERE id = p_link_id AND is_active = true;
END;
$$;


-- ============================================================
-- TRIGGERS
-- ============================================================

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_cvs_updated_at
  BEFORE UPDATE ON cvs
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_cv_sections_updated_at
  BEFORE UPDATE ON cv_sections
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_cv_items_updated_at
  BEFORE UPDATE ON cv_items
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_cv_links_updated_at
  BEFORE UPDATE ON cv_links
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Cria profile ao registrar novo usuário no Supabase Auth
CREATE TRIGGER trg_on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();


-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE profiles       ENABLE ROW LEVEL SECURITY;
ALTER TABLE cvs            ENABLE ROW LEVEL SECURITY;
ALTER TABLE cv_sections    ENABLE ROW LEVEL SECURITY;
ALTER TABLE cv_items       ENABLE ROW LEVEL SECURITY;
ALTER TABLE cv_links       ENABLE ROW LEVEL SECURITY;
ALTER TABLE cv_access_logs ENABLE ROW LEVEL SECURITY;

-- ---- profiles ----

CREATE POLICY "profiles: owner full access"
  ON profiles FOR ALL
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles: public read"
  ON profiles FOR SELECT
  USING (true);

-- ---- cvs ----

CREATE POLICY "cvs: owner full access"
  ON cvs FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "cvs: public read published"
  ON cvs FOR SELECT
  USING (is_published = true);

-- ---- cv_sections ----

CREATE POLICY "cv_sections: owner full access"
  ON cv_sections FOR ALL
  USING (
    auth.uid() = (SELECT user_id FROM cvs WHERE id = cv_id)
  )
  WITH CHECK (
    auth.uid() = (SELECT user_id FROM cvs WHERE id = cv_id)
  );

CREATE POLICY "cv_sections: public read if cv published"
  ON cv_sections FOR SELECT
  USING (
    (SELECT is_published FROM cvs WHERE id = cv_id) = true
  );

-- ---- cv_items ----

CREATE POLICY "cv_items: owner full access"
  ON cv_items FOR ALL
  USING (
    auth.uid() = (
      SELECT c.user_id FROM cvs c
      JOIN cv_sections s ON s.cv_id = c.id
      WHERE s.id = section_id
    )
  )
  WITH CHECK (
    auth.uid() = (
      SELECT c.user_id FROM cvs c
      JOIN cv_sections s ON s.cv_id = c.id
      WHERE s.id = section_id
    )
  );

CREATE POLICY "cv_items: public read if cv published"
  ON cv_items FOR SELECT
  USING (
    (
      SELECT c.is_published FROM cvs c
      JOIN cv_sections s ON s.cv_id = c.id
      WHERE s.id = section_id
    ) = true
  );

-- ---- cv_links ----

CREATE POLICY "cv_links: owner full access"
  ON cv_links FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ---- cv_access_logs ----

CREATE POLICY "cv_access_logs: owner read"
  ON cv_access_logs FOR SELECT
  USING (auth.uid() = user_id);

-- Insert apenas via service role key (sem policy de INSERT para anon/authenticated)
-- A rota /api/track usa SUPABASE_SERVICE_ROLE_KEY que bypassa RLS
