import { auth } from "@/lib/auth";
import { supabase } from "@/lib/db";
import TimelineView from "@/components/client/timeline-view";

async function getTimelines(clientId: string) {
  const { data } = await supabase
    .from("timelines")
    .select("*")
    .eq("client_id", clientId)
    .order("phase");
  return data ?? [];
}

export default async function ClientTimelinePage() {
  const session = await auth();
  const user = session?.user as { clientId?: string; projectName?: string };
  const timelines = await getTimelines(user.clientId!);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Timeline Pengerjaan</h1>
        <p className="text-muted-foreground">
          Pantau progress pengerjaan website kamu per fase.
        </p>
      </div>
      <TimelineView timelines={timelines} projectName={user.projectName} />
    </div>
  );
}
