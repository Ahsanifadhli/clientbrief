import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { supabase } from "@/lib/db";
import { z } from "zod";
import type { Session } from "next-auth";

const saveSchema = z.object({
  business_desc: z.string().optional(),
  target_audience: z.string().optional(),
  reference_urls: z.array(z.string()).optional(),
  deadline_estimate: z.string().optional(),
  deadline_reason: z.string().optional(),
  features: z.array(z.object({
    label: z.string(),
    is_custom: z.boolean(),
  })).optional(),
  action: z.enum(["draft", "submit"]).default("draft"),
});

function getClientId(session: Session | null) {
  return (session?.user as { clientId?: string })?.clientId ?? null;
}

// GET — ambil requirement klien yang sedang login
export async function GET() {
  const session = await auth() as Session | null;
  const clientId = getClientId(session);
  if (!clientId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: requirement } = await supabase
    .from("requirements")
    .select("*, features(*)")
    .eq("client_id", clientId)
    .maybeSingle();

  return NextResponse.json(requirement ?? null);
}

// POST — simpan draft atau submit requirement
export async function POST(req: NextRequest) {
  const session = await auth() as Session | null;
  const clientId = getClientId(session);
  if (!clientId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = saveSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Data tidak valid" }, { status: 400 });

  const { features, action, ...fields } = parsed.data;

  // Cari requirement yang sudah ada
  const { data: existing } = await supabase
    .from("requirements")
    .select("id, status")
    .eq("client_id", clientId)
    .maybeSingle();

  // Jika sudah submitted, tolak perubahan
  if (existing?.status === "submitted") {
    return NextResponse.json({ error: "Requirement sudah disubmit dan tidak bisa diubah." }, { status: 400 });
  }

  const requirementData = {
    ...fields,
    deadline_estimate: fields.deadline_estimate || null,
    deadline_reason: fields.deadline_reason || null,
    status: action === "submit" ? "submitted" : "draft",
    submitted_at: action === "submit" ? new Date().toISOString() : null,
  };

  let requirementId: string;

  if (existing) {
    const { data } = await supabase
      .from("requirements")
      .update(requirementData)
      .eq("id", existing.id)
      .select("id")
      .single();
    requirementId = data!.id;
  } else {
    const { data } = await supabase
      .from("requirements")
      .insert({ client_id: clientId, ...requirementData })
      .select("id")
      .single();
    requirementId = data!.id;
  }

  // Sync fitur: hapus semua lalu insert ulang
  if (features !== undefined) {
    await supabase.from("features").delete().eq("requirement_id", requirementId);
    if (features.length > 0) {
      await supabase.from("features").insert(
        features.map((f) => ({ requirement_id: requirementId, label: f.label, is_custom: f.is_custom, status: "pending" }))
      );
    }
  }

  return NextResponse.json({ id: requirementId, status: requirementData.status });
}
