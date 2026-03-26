import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

// Server-side client (full access, hanya digunakan di server/API routes)
export const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Tipe-tipe database
export type ClientRow = {
  id: string;
  name: string;
  project_name: string;
  password_hash: string;
  created_at: string;
};

export type RequirementRow = {
  id: string;
  client_id: string;
  business_desc: string | null;
  target_audience: string | null;
  reference_urls: string[];
  deadline_estimate: string | null;
  status: "draft" | "submitted";
  submitted_at: string | null;
  created_at: string;
};

export type FeatureRow = {
  id: string;
  requirement_id: string;
  label: string;
  is_custom: boolean;
  status: "pending" | "approved" | "rejected";
  admin_note: string | null;
};

export type ColorPaletteRow = {
  id: string;
  client_id: string;
  primary_color: string;
  palette: Record<string, unknown>;
  is_active: boolean;
  saved_at: string;
};

export type TimelineRow = {
  id: string;
  client_id: string;
  phase: "design" | "development" | "deploy";
  status: "pending" | "in_progress" | "done" | "rejected";
  start_date: string | null;
  end_date: string | null;
  notes: string | null;
  updated_at: string;
};
