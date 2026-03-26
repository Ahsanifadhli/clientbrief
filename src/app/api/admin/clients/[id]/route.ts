import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { supabase } from "@/lib/db";

// GET /api/admin/clients/[id] — detail klien beserta semua data
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if ((session?.user as { role?: string })?.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const { data: client, error: clientError } = await supabase
    .from("clients")
    .select("id, name, project_name, created_at")
    .eq("id", id)
    .single();

  if (clientError) return NextResponse.json({ error: "Klien tidak ditemukan" }, { status: 404 });

  const { data: requirement } = await supabase
    .from("requirements")
    .select("*, features(*)")
    .eq("client_id", id)
    .maybeSingle();

  const { data: palettes } = await supabase
    .from("color_palettes")
    .select("*")
    .eq("client_id", id)
    .order("saved_at", { ascending: false });

  const { data: timelines } = await supabase
    .from("timelines")
    .select("*")
    .eq("client_id", id)
    .order("phase");

  return NextResponse.json({ client, requirement, palettes, timelines });
}
