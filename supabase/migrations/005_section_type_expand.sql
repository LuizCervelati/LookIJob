-- Expande o enum section_type para refletir os tipos usados no TypeScript
ALTER TYPE section_type ADD VALUE IF NOT EXISTS 'courses';
ALTER TYPE section_type ADD VALUE IF NOT EXISTS 'awards';
ALTER TYPE section_type ADD VALUE IF NOT EXISTS 'publications';
ALTER TYPE section_type ADD VALUE IF NOT EXISTS 'volunteering';
