import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { supabase } from "@/lib/db";
import { z } from "zod";

const phaseSchema = z.object({
  phase: z.enum(["design", "development", "deploy"]),
  status: z.enum(["pending", "in_progress", "done", "rejected"]),
  start_date: z.string().nullable().optional(),
  end_date: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
});

const schema = z.array(phaseSchema);

// PUT /api/admin/timelines/[clientId] — update semua fase sekaligus
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ clientId: string }> }
) {
  const session = await auth();
  if ((session?.user as { role?: string })?.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { clientId } = await params;
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Data tidak valid" }, { status: 400 });

  const results = await Promise.all(
    parsed.data.map((phase) =>
      supabase
        .from("timelines")
        .upsert(
          {
            client_id: clientId,
            phase: phase.phase,
            status: phase.status,
            start_date: phase.start_date || null,
            end_date: phase.end_date || null,
            notes: phase.notes || null,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "client_id,phase" }
        )
        .select()
        .single()
    )
  );

  const error = results.find((r) => r.error);
  if (error) return NextResponse.json({ error: error.error?.message }, { status: 500 });

  return NextResponse.json(results.map((r) => r.data));
}
