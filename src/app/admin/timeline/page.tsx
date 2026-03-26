import { supabase } from "@/lib/db";
import TimelineManager from "@/components/admin/timeline-manager";

async function getAllClientsWithTimelines() {
  const { data: clients } = await supabase
    .from("clients")
    .select("id, name, project_name")
    .order("created_at", { ascending: false });

  if (!clients?.length) return [];

  const { data: timelines } = await supabase
    .from("timelines")
    .select("*")
    .in("client_id", clients.map((c) => c.id));

  return clients.map((client) => ({
    ...client,
    timelines: (timelines ?? []).filter((t) => t.client_id === client.id),
  }));
}

export default async function AdminTimelinePage({
  searchParams,
}: {
  searchParams: Promise<{ client?: string }>;
}) {
  const { client: focusClientId } = await searchParams;
  const clients = await getAllClientsWithTimelines();

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Manajemen Timeline</h1>
        <p className="text-muted-foreground">
          Set jadwal dan status pengerjaan per fase untuk setiap klien.
        </p>
      </div>
      <TimelineManager clients={clients} focusClientId={focusClientId} />
    </div>
  );
}
