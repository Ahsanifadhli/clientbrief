import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { supabase } from "@/lib/db";
import { generatePassword, hashPassword } from "@/lib/generate-password";
import { z } from "zod";

const createClientSchema = z.object({
  name: z.string().min(1),
  project_name: z.string().min(1),
});

// GET /api/admin/clients — daftar semua klien
export async function GET() {
  const session = await auth();
  if ((session?.user as { role?: string })?.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("clients")
    .select(`
      id, name, project_name, created_at,
      requirements(id, status, submitted_at)
    `)
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json(data);
}

// POST /api/admin/clients — buat klien baru
export async function POST(req: NextRequest) {
  const session = await auth();
  if ((session?.user as { role?: string })?.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = createClientSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Data tidak valid" }, { status: 400 });
  }

  const plainPassword = generatePassword();
  const password_hash = await hashPassword(plainPassword);

  const { data: client, error } = await supabase
    .from("clients")
    .insert({ name: parsed.data.name, project_name: parsed.data.project_name, password_hash })
    .select("id, name, project_name, created_at")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Buat 3 baris timeline default untuk klien baru
  await supabase.from("timelines").insert([
    { client_id: client.id, phase: "design", status: "pending" },
    { client_id: client.id, phase: "development", status: "pending" },
    { client_id: client.id, phase: "deploy", status: "pending" },
  ]);

  // Kembalikan plain password SEKALI — tidak disimpan di DB
  return NextResponse.json({ ...client, plain_password: plainPassword }, { status: 201 });
}
