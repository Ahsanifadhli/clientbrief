import { supabase } from "@/lib/db";
import ClientsTable from "@/components/admin/clients-table";

async function getClients() {
  const { data } = await supabase
    .from("clients")
    .select(`id, name, project_name, created_at, requirements(id, status, submitted_at)`)
    .order("created_at", { ascending: false });
  return data ?? [];
}

export default async function ClientsPage() {
  const clients = await getClients();

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Manajemen Klien</h1>
      </div>
      <ClientsTable initialClients={clients} />
    </div>
  );
}
