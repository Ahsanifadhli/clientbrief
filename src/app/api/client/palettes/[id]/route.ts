import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { supabase } from "@/lib/db";
import type { Session } from "next-auth";

function getClientId(session: Session | null) {
  return (session?.user as { clientId?: string })?.clientId ?? null;
}

// PATCH /api/client/palettes/[id] — set sebagai aktif
export async function PATCH(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth() as Session | null;
  const clientId = getClientId(session);
  if (!clientId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  // Non-aktifkan semua palet milik klien ini
  await supabase
    .from("color_palettes")
    .update({ is_active: false })
    .eq("client_id", clientId);

  // Set palet yang dipilih sebagai aktif
  const { data, error } = await supabase
    .from("color_palettes")
    .update({ is_active: true })
    .eq("id", id)
    .eq("client_id", clientId)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json(data);
}

// DELETE /api/client/palettes/[id] — hapus palet
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth() as Session | null;
  const clientId = getClientId(session);
  if (!clientId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  const { error } = await supabase
    .from("color_palettes")
    .delete()
    .eq("id", id)
    .eq("client_id", clientId);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ success: true });
}
