import { supabase } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, ClipboardCheck, Clock } from "lucide-react";

async function getStats() {
  const [{ count: totalClients }, { count: submitted }, { count: pending }] = await Promise.all([
    supabase.from("clients").select("*", { count: "exact", head: true }),
    supabase.from("requirements").select("*", { count: "exact", head: true }).eq("status", "submitted"),
    supabase.from("requirements").select("*", { count: "exact", head: true }).eq("status", "draft"),
  ]);
  return { totalClients: totalClients ?? 0, submitted: submitted ?? 0, pending: pending ?? 0 };
}

export default async function AdminDashboard() {
  const stats = await getStats();

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Klien</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.totalClients}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Requirement Masuk</CardTitle>
            <ClipboardCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.submitted}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Masih Draft</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.pending}</p>
          </CardContent>
        </Card>
      </div>

      <p className="text-sm text-muted-foreground">
        Gunakan menu <strong>Klien</strong> untuk mengelola akun klien, <strong>Review</strong> untuk memeriksa requirement, dan <strong>Timeline</strong> untuk mengatur jadwal pengerjaan.
      </p>
    </div>
  );
}
