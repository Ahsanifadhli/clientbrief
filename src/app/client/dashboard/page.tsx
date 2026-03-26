import { auth } from "@/lib/auth";
import { supabase } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/lib/button-variants";
import { ClipboardList, Palette, GitBranch, ArrowRight, FileSearch } from "lucide-react";
import Link from "next/link";

async function getClientData(clientId: string) {
  const [{ data: requirement }, { data: palette }, { data: timelines }] = await Promise.all([
    supabase.from("requirements").select("status, submitted_at, features(status)").eq("client_id", clientId).maybeSingle(),
    supabase.from("color_palettes").select("id").eq("client_id", clientId).eq("is_active", true).maybeSingle(),
    supabase.from("timelines").select("phase, status").eq("client_id", clientId),
  ]);
  return { requirement, palette, timelines: timelines ?? [] };
}

const phaseLabel: Record<string, string> = {
  design: "Desain", development: "Development", deploy: "Deploy",
};
const statusColor: Record<string, string> = {
  pending: "bg-gray-100 text-gray-600",
  in_progress: "bg-blue-100 text-blue-700",
  done: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
};
const statusLabel: Record<string, string> = {
  pending: "Menunggu", in_progress: "Sedang Dikerjakan", done: "Selesai", rejected: "Ditolak",
};

export default async function ClientDashboard() {
  const session = await auth();
  const user = session?.user as { clientId?: string; projectName?: string; name?: string };
  const { requirement, palette, timelines } = await getClientData(user.clientId!);

  const reqStatus = requirement?.status ?? null;
  const features = (requirement as { features?: { status: string }[] } | null)?.features ?? [];
  const approvedCount = features.filter((f) => f.status === "approved").length;
  const rejectedCount = features.filter((f) => f.status === "rejected").length;
  const pendingCount  = features.filter((f) => f.status === "pending").length;
  const hasReview     = reqStatus === "submitted" && (approvedCount + rejectedCount) > 0;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Halo, {user.name} 👋</h1>
        <p className="text-muted-foreground">{user.projectName}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {/* Requirement card */}
        <Card className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Formulir Kebutuhan</CardTitle>
            <ClipboardList className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {reqStatus === "submitted" ? (
              <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Sudah Disubmit</Badge>
            ) : reqStatus === "draft" ? (
              <Badge variant="secondary">Draft — Belum Disubmit</Badge>
            ) : (
              <Badge variant="outline" className="text-gray-400">Belum Diisi</Badge>
            )}
            {hasReview && (
              <div className="flex gap-1.5 mt-2 flex-wrap">
                {approvedCount > 0 && (
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-medium">
                    {approvedCount} disetujui
                  </span>
                )}
                {rejectedCount > 0 && (
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-medium">
                    {rejectedCount} ditolak
                  </span>
                )}
                {pendingCount > 0 && (
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-medium">
                    {pendingCount} menunggu
                  </span>
                )}
              </div>
            )}
            <div className="mt-3">
              <Link href="/client/requirement" className="text-xs text-blue-600 hover:underline flex items-center gap-1">
                {reqStatus === "submitted" ? "Lihat formulir" : "Isi sekarang"}
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Palet warna card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Palet Warna</CardTitle>
            <Palette className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {palette ? (
              <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Palet Disimpan</Badge>
            ) : (
              <Badge variant="outline" className="text-gray-400">Belum Dipilih</Badge>
            )}
            <div className="mt-3">
              <Link href="/client/colors" className="text-xs text-blue-600 hover:underline flex items-center gap-1">
                {palette ? "Ubah palet" : "Pilih warna"}
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Timeline card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Progress Pengerjaan</CardTitle>
            <GitBranch className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="space-y-1.5">
              {timelines.length === 0 ? (
                <p className="text-xs text-muted-foreground">Belum ada timeline</p>
              ) : (
                timelines.map((t) => (
                  <div key={t.phase} className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">{phaseLabel[t.phase]}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColor[t.status]}`}>
                      {statusLabel[t.status]}
                    </span>
                  </div>
                ))
              )}
            </div>
            <div className="mt-3">
              <Link href="/client/timeline" className="text-xs text-blue-600 hover:underline flex items-center gap-1">
                Lihat detail
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* CTA jika ada review fitur */}
      {hasReview && pendingCount === 0 && (
        <Card className="border-green-200 bg-green-50 mb-4">
          <CardContent className="py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-medium text-green-900">Review fitur selesai!</p>
              <p className="text-sm text-green-700 mt-0.5">
                Tim developer sudah mereview semua fitur yang kamu pilih.
              </p>
            </div>
            <Link href="/client/summary" className={buttonVariants({ size: "sm", variant: "outline" }) + " border-green-300 text-green-800 hover:bg-green-100 self-start sm:self-auto"}>
              <FileSearch className="h-4 w-4 mr-1.5" />
              Lihat Ringkasan
            </Link>
          </CardContent>
        </Card>
      )}
      {hasReview && pendingCount > 0 && (
        <Card className="border-amber-200 bg-amber-50 mb-4">
          <CardContent className="py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-medium text-amber-900">Review sedang berlangsung</p>
              <p className="text-sm text-amber-700 mt-0.5">
                {pendingCount} fitur masih menunggu keputusan dari tim developer.
              </p>
            </div>
            <Link href="/client/summary" className={buttonVariants({ size: "sm", variant: "outline" }) + " border-amber-300 text-amber-800 hover:bg-amber-100 self-start sm:self-auto"}>
              <FileSearch className="h-4 w-4 mr-1.5" />
              Lihat Detail
            </Link>
          </CardContent>
        </Card>
      )}

      {/* CTA jika belum isi requirement */}
      {!reqStatus && (
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="py-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-medium text-blue-900">Mulai isi formulir kebutuhan website</p>
              <p className="text-sm text-blue-700 mt-0.5">
                Ceritakan kebutuhan website kamu agar tim kami bisa memulai pengerjaan.
              </p>
            </div>
            <Link href="/client/requirement" className={buttonVariants() + " self-start sm:self-auto"}>
              Mulai Isi
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
