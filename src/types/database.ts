// ============================================================
// Types derived from supabase/migrations/001 + 002
// ============================================================

// ---- Enums ----

export type PlanType = 'free' | 'plus' | 'pro'
export type DeviceType = 'desktop' | 'mobile' | 'tablet' | 'unknown'
export type SectionType =
  | 'experience'
  | 'education'
  | 'skills'
  | 'projects'
  | 'certifications'
  | 'languages'
  | 'courses'
  | 'awards'
  | 'publications'
  | 'volunteering'
  | 'custom'

export type WorkModality = 'remote' | 'hybrid' | 'onsite' | 'any'

export type CnhCategory = 'A' | 'B' | 'AB' | 'C' | 'D' | 'E' | 'none'

export type LanguageLevel =
  | 'basic'
  | 'elementary'
  | 'intermediate'
  | 'upper_intermediate'
  | 'advanced'
  | 'fluent'
  | 'native'

export type SkillLevel =
  | 'beginner'
  | 'basic'
  | 'intermediate'
  | 'advanced'
  | 'expert'

export type DegreeType =
  | 'technical'
  | 'undergraduate'
  | 'postgraduate'
  | 'mba'
  | 'masters'
  | 'doctorate'
  | 'phd'
  | 'high_school'
  | 'other'

// ---- Database (Supabase structure) ----

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          username: string
          full_name: string
          avatar_url: string
          plan: PlanType
          plan_expires_at: string | null
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          links_created_this_week: number
          links_week_reset_at: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          username: string
          full_name?: string
          avatar_url?: string
          plan?: PlanType
          plan_expires_at?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          links_created_this_week?: number
          links_week_reset_at?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          username?: string
          full_name?: string
          avatar_url?: string
          plan?: PlanType
          plan_expires_at?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          links_created_this_week?: number
          links_week_reset_at?: string
          created_at?: string
          updated_at?: string
        }
      }
      cvs: {
        Row: {
          id: string
          user_id: string
          title: string
          slug: string
          // Apresentação
          headline: string
          bio: string
          avatar_url: string
          // Contato
          email: string
          phone: string
          // Social / links profissionais
          website: string
          linkedin_url: string
          github_url: string
          twitter_url: string
          portfolio_url: string
          // Objetivo profissional
          desired_role: string
          objective: string
          // Preferências de trabalho
          work_modality: WorkModality
          salary_min: number | null
          salary_max: number | null
          availability_days: number
          // Localização detalhada
          location: string
          city: string
          state: string
          country: string
          // Dados pessoais BR
          birth_date: string | null
          gender: string | null
          nationality: string
          disability: boolean
          disability_info: string
          cnh_category: CnhCategory
          has_vehicle: boolean
          // Publicação
          is_published: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title?: string
          slug: string
          headline?: string
          bio?: string
          avatar_url?: string
          email?: string
          phone?: string
          website?: string
          linkedin_url?: string
          github_url?: string
          twitter_url?: string
          portfolio_url?: string
          desired_role?: string
          objective?: string
          work_modality?: WorkModality
          salary_min?: number | null
          salary_max?: number | null
          availability_days?: number
          location?: string
          city?: string
          state?: string
          country?: string
          birth_date?: string | null
          gender?: string | null
          nationality?: string
          disability?: boolean
          disability_info?: string
          cnh_category?: CnhCategory
          has_vehicle?: boolean
          is_published?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          slug?: string
          headline?: string
          bio?: string
          avatar_url?: string
          email?: string
          phone?: string
          website?: string
          linkedin_url?: string
          github_url?: string
          twitter_url?: string
          portfolio_url?: string
          desired_role?: string
          objective?: string
          work_modality?: WorkModality
          salary_min?: number | null
          salary_max?: number | null
          availability_days?: number
          location?: string
          city?: string
          state?: string
          country?: string
          birth_date?: string | null
          gender?: string | null
          nationality?: string
          disability?: boolean
          disability_info?: string
          cnh_category?: CnhCategory
          has_vehicle?: boolean
          is_published?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      cv_sections: {
        Row: {
          id: string
          cv_id: string
          type: SectionType
          title: string
          position: number
          is_visible: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          cv_id: string
          type: SectionType
          title: string
          position?: number
          is_visible?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          cv_id?: string
          type?: SectionType
          title?: string
          position?: number
          is_visible?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      cv_items: {
        Row: {
          id: string
          section_id: string
          // Campos base
          title: string
          subtitle: string
          description: string
          location: string
          url: string
          start_date: string | null
          end_date: string | null
          is_current: boolean
          // Nível (idiomas e skills)
          language_level: LanguageLevel | null
          skill_level: SkillLevel | null
          // Formação acadêmica
          degree_type: DegreeType | null
          institution: string
          field_of_study: string
          gpa: number | null
          // Misc
          item_language: string
          metadata: Record<string, unknown>
          position: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          section_id: string
          title?: string
          subtitle?: string
          description?: string
          location?: string
          url?: string
          start_date?: string | null
          end_date?: string | null
          is_current?: boolean
          language_level?: LanguageLevel | null
          skill_level?: SkillLevel | null
          degree_type?: DegreeType | null
          institution?: string
          field_of_study?: string
          gpa?: number | null
          item_language?: string
          metadata?: Record<string, unknown>
          position?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          section_id?: string
          title?: string
          subtitle?: string
          description?: string
          location?: string
          url?: string
          start_date?: string | null
          end_date?: string | null
          is_current?: boolean
          language_level?: LanguageLevel | null
          skill_level?: SkillLevel | null
          degree_type?: DegreeType | null
          institution?: string
          field_of_study?: string
          gpa?: number | null
          item_language?: string
          metadata?: Record<string, unknown>
          position?: number
          created_at?: string
          updated_at?: string
        }
      }
      cv_links: {
        Row: {
          id: string
          cv_id: string
          user_id: string
          tag: string
          code: string
          is_active: boolean
          expires_at: string | null
          view_count: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          cv_id: string
          user_id: string
          tag?: string
          code: string
          is_active?: boolean
          expires_at?: string | null
          view_count?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          cv_id?: string
          user_id?: string
          tag?: string
          code?: string
          is_active?: boolean
          expires_at?: string | null
          view_count?: number
          created_at?: string
          updated_at?: string
        }
      }
      cv_access_logs: {
        Row: {
          id: string
          link_id: string | null
          cv_id: string
          user_id: string
          ip_hash: string
          country: string | null
          city: string | null
          device_type: DeviceType
          browser: string | null
          os: string | null
          referer: string | null
          utm_source: string | null
          utm_medium: string | null
          utm_campaign: string | null
          utm_term: string | null
          utm_content: string | null
          created_at: string
        }
        Insert: {
          id?: string
          link_id?: string | null
          cv_id: string
          user_id: string
          ip_hash: string
          country?: string | null
          city?: string | null
          device_type?: DeviceType
          browser?: string | null
          os?: string | null
          referer?: string | null
          utm_source?: string | null
          utm_medium?: string | null
          utm_campaign?: string | null
          utm_term?: string | null
          utm_content?: string | null
          created_at?: string
        }
        Update: never
      }
    }
    Enums: {
      plan_type: PlanType
      device_type: DeviceType
      section_type: SectionType
      work_modality: WorkModality
      cnh_category: CnhCategory
      language_level: LanguageLevel
      skill_level: SkillLevel
      degree_type: DegreeType
    }
    Functions: {
      can_create_link: {
        Args: { p_user_id: string }
        Returns: boolean
      }
      increment_link_view: {
        Args: { p_link_id: string }
        Returns: void
      }
    }
  }
}

// ---- Row aliases ----

export type Profile = Database['public']['Tables']['profiles']['Row']
export type Curriculo = Database['public']['Tables']['cvs']['Row']
export type CvSection = Database['public']['Tables']['cv_sections']['Row']
export type CvItem = Database['public']['Tables']['cv_items']['Row']
export type CvLink = Database['public']['Tables']['cv_links']['Row']
export type CvAccessLog = Database['public']['Tables']['cv_access_logs']['Row']

// ---- Insert/Update aliases ----

export type ProfileInsert = Database['public']['Tables']['profiles']['Insert']
export type ProfileUpdate = Database['public']['Tables']['profiles']['Update']
export type CurriculoInsert = Database['public']['Tables']['cvs']['Insert']
export type CurriculoUpdate = Database['public']['Tables']['cvs']['Update']
export type CvSectionInsert = Database['public']['Tables']['cv_sections']['Insert']
export type CvSectionUpdate = Database['public']['Tables']['cv_sections']['Update']
export type CvItemInsert = Database['public']['Tables']['cv_items']['Insert']
export type CvItemUpdate = Database['public']['Tables']['cv_items']['Update']
export type CvLinkInsert = Database['public']['Tables']['cv_links']['Insert']
export type CvLinkUpdate = Database['public']['Tables']['cv_links']['Update']
export type CvAccessLogInsert = Database['public']['Tables']['cv_access_logs']['Insert']

// ---- CurriculoContent (nested editor/render structure) ----

export type CvItemContent = Omit<CvItem, 'section_id' | 'created_at' | 'updated_at'>

export type CvSectionContent = Omit<CvSection, 'cv_id' | 'created_at' | 'updated_at'> & {
  items: CvItemContent[]
}

export type CurriculoContent = Omit<Curriculo, 'user_id' | 'created_at' | 'updated_at'> & {
  sections: CvSectionContent[]
}

// ---- Labels legíveis ----

export const WORK_MODALITY_LABELS: Record<WorkModality, string> = {
  remote: 'Remoto',
  hybrid: 'Híbrido',
  onsite: 'Presencial',
  any: 'Indiferente',
}

export const LANGUAGE_LEVEL_LABELS: Record<LanguageLevel, string> = {
  basic: 'Básico',
  elementary: 'Elementar (A2)',
  intermediate: 'Intermediário (B1)',
  upper_intermediate: 'Intermediário Avançado (B2)',
  advanced: 'Avançado (C1)',
  fluent: 'Fluente (C2)',
  native: 'Nativo',
}

export const SKILL_LEVEL_LABELS: Record<SkillLevel, string> = {
  beginner: 'Iniciante',
  basic: 'Básico',
  intermediate: 'Intermediário',
  advanced: 'Avançado',
  expert: 'Especialista',
}

export const DEGREE_TYPE_LABELS: Record<DegreeType, string> = {
  high_school: 'Ensino Médio',
  technical: 'Técnico',
  undergraduate: 'Graduação',
  postgraduate: 'Pós-graduação',
  mba: 'MBA',
  masters: 'Mestrado',
  doctorate: 'Doutorado',
  phd: 'PhD',
  other: 'Outro',
}

export const SECTION_TYPE_LABELS: Record<SectionType, string> = {
  experience: 'Experiência Profissional',
  education: 'Formação Acadêmica',
  skills: 'Habilidades',
  projects: 'Projetos',
  certifications: 'Certificações',
  languages: 'Idiomas',
  courses: 'Cursos',
  awards: 'Prêmios e Reconhecimentos',
  publications: 'Publicações',
  volunteering: 'Voluntariado',
  custom: 'Seção Personalizada',
}

// ---- PlanUsage ----

export type PlanUsage = {
  plan: PlanType
  linksCreatedThisWeek: number
  totalLinksCreated: number
  weekResetAt: string
  canCreateLink: boolean
}

// ---- Plan limits ----

export type PlanLimits = {
  maxLinks: number | null
  weeklyLinks: number | null
  analyticsLevel: 'basic' | 'detailed' | 'full'
  hasAiFeatures: boolean
}

export function getPlanLimits(plan: PlanType): PlanLimits {
  switch (plan) {
    case 'free':
      return { maxLinks: 10, weeklyLinks: null, analyticsLevel: 'basic', hasAiFeatures: false }
    case 'plus':
      return { maxLinks: null, weeklyLinks: 100, analyticsLevel: 'detailed', hasAiFeatures: false }
    case 'pro':
      return { maxLinks: null, weeklyLinks: null, analyticsLevel: 'full', hasAiFeatures: true }
  }
}
