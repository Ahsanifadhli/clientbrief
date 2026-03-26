-- ============================================================
-- ClientBrief — Supabase Schema
-- Jalankan query ini di Supabase SQL Editor
-- ============================================================

-- Tabel klien
CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  project_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabel requirement (1 per klien)
CREATE TABLE requirements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  business_desc TEXT,
  target_audience TEXT,
  reference_urls TEXT[] DEFAULT '{}',
  deadline_estimate DATE,
  deadline_reason TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted')),
  submitted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabel fitur per requirement
CREATE TABLE features (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requirement_id UUID NOT NULL REFERENCES requirements(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  is_custom BOOLEAN DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  admin_note TEXT
);

-- Tabel palet warna
CREATE TABLE color_palettes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  primary_color TEXT NOT NULL,
  palette JSONB NOT NULL DEFAULT '{}',
  is_active BOOLEAN DEFAULT FALSE,
  saved_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabel timeline (3 baris per klien: design, development, deploy)
CREATE TABLE timelines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  phase TEXT NOT NULL CHECK (phase IN ('design', 'development', 'deploy')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'done', 'rejected')),
  start_date DATE,
  end_date DATE,
  notes TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(client_id, phase)
);

-- ============================================================
-- Migration v1: tambah kolom deadline_reason
-- Jalankan query di bawah jika tabel sudah ada sebelumnya
-- ============================================================
-- ALTER TABLE requirements ADD COLUMN IF NOT EXISTS deadline_reason TEXT;

-- Index untuk performa
CREATE INDEX idx_requirements_client_id ON requirements(client_id);
CREATE INDEX idx_features_requirement_id ON features(requirement_id);
CREATE INDEX idx_color_palettes_client_id ON color_palettes(client_id);
CREATE INDEX idx_timelines_client_id ON timelines(client_id);
