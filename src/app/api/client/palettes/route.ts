import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { supabase } from "@/lib/db";
import type { Session } from "next-auth";

function getClientId(session: Session | null) {
  return (session?.user as { clientId?: string })?.clientId ?? null;
}

// GET — semua palet milik klien
export async function GET() {
  const session = await auth() as Session | null;
  const clientId = getClientId(session);
  if (!clientId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data } = await supabase
    .from("color_palettes")
    .select("*")
    .eq("client_id", clientId)
    .order("saved_at", { ascending: false });

  return NextResponse.json(data ?? []);
}

// POST — simpan palet baru
export async function POST(req: NextRequest) {
  const session = await auth() as Session | null;
  const clientId = getClientId(session);
  if (!clientId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { primary_color, palette } = await req.json();
  if (!primary_color || !palette) {
    return NextResponse.json({ error: "Data tidak lengkap" }, { status: 400 });
  }

  // Batasi maks 5 palet tersimpan per klien
  const { count } = await supabase
    .from("color_palettes")
    .select("*", { count: "exact", head: true })
    .eq("client_id", clientId);

  if ((count ?? 0) >= 5) {
    return NextResponse.json(
      { error: "Maksimal 5 palet tersimpan. Hapus salah satu terlebih dahulu." },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("color_palettes")
    .insert({ client_id: clientId, primary_color, palette, is_active: false })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json(data, { status: 201 });
}
