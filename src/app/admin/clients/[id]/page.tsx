import { notFound } from "next/navigation";
import { supabase } from "@/lib/db";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { CalendarDays, Globe, Users, FileText } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/lib/button-variants";

async function getClientDetail(id: string) {
  const { data: client } = await supabase
    .from("clients")
    .select("id, name, project_name, created_at")
    .eq("id", id)
    .single();

  if (!client) return null;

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
    .eq("client_id", id);

  return { client, requirement, palettes: palettes ?? [], timelines: timelines ?? [] };
}

export default async function ClientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await getClientDetail(id);
  if (!data) notFound();

  const { client, requirement, palettes } = data;

  const activePalette = palettes.find((p) => p.is_active) ?? palettes[0];

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <Link href="/admin/clients" className={buttonVariants({ variant: "ghost", size: "sm" })}>
          ← Kembali
        </Link>
      </div>

      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">{client.name}</h1>
          <p className="text-muted-foreground">{client.project_name}</p>
        </div>
        {requirement ? (
          <Badge className={requirement.status === "submitted"
            ? "bg-green-100 text-green-800"
            : "bg-yellow-100 text-yellow-800"
          }>
            {requirement.status === "submitted" ? "Submitted" : "Draft"}
          </Badge>
        ) : (
          <Badge variant="outline" className="text-gray-400">Belum diisi</Badge>
        )}
      </div>

      {!requirement ? (
        <Card>
          <CardContent className="py-10 text-center text-muted-foreground">
            Klien belum mengisi formulir requirement.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {/* Info dasar */}
          <Card>
            <CardHeader><CardTitle className="text-base">Informasi Proyek</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <FileText className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
                <div>
                  <p className="text-sm font-medium">Deskripsi Bisnis</p>
                  <p className="text-sm text-muted-foreground">{requirement.business_desc || "—"}</p>
                </div>
              </div>
              <Separator />
              <div className="flex items-start gap-3">
                <Users className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
                <div>
                  <p className="text-sm font-medium">Target Audiens</p>
                  <p className="text-sm text-muted-foreground">{requirement.target_audience || "—"}</p>
                </div>
              </div>
              <Separator />
              <div className="flex items-start gap-3">
                <CalendarDays className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
                <div>
                  <p className="text-sm font-medium">Estimasi Deadline Klien</p>
                  <p className="text-sm text-muted-foreground">
                    {requirement.deadline_estimate
                      ? new Date(requirement.deadline_estimate).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })
                      : "—"}
                  </p>
                </div>
              </div>
              {requirement.reference_urls?.length > 0 && (
                <>
                  <Separator />
                  <div className="flex items-start gap-3">
                    <Globe className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
                    <div>
                      <p className="text-sm font-medium">Referensi Website</p>
                      <ul className="space-y-1 mt-1">
                        {requirement.reference_urls.map((url: string, i: number) => (
                          <li key={i}>
                            <a href={url} target="_blank" rel="noopener noreferrer"
                              className="text-sm text-blue-600 hover:underline break-all">
                              {url}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Fitur */}
          {requirement.features?.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-base">Fitur yang Diminta</CardTitle></CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {requirement.features.map((f: { id: string; label: string; status: string; is_custom: boolean }) => (
                    <Badge key={f.id} variant={
                      f.status === "approved" ? "default" :
                      f.status === "rejected" ? "destructive" : "secondary"
                    }>
                      {f.label}
                      {f.is_custom && " *"}
                    </Badge>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-3">* = fitur custom dari klien</p>
                <div className="mt-4">
                  <Link href={`/admin/review?client=${client.id}`} className={buttonVariants({ size: "sm" })}>
                    Review &amp; Setujui Fitur
                  </Link>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Palet Warna */}
          {activePalette && (
            <Card>
              <CardHeader><CardTitle className="text-base">Palet Warna Pilihan</CardTitle></CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(activePalette.palette as Record<string, string>).map(([name, hex]) => (
                    <div key={name} className="flex flex-col items-center gap-1">
                      <div
                        className="w-10 h-10 rounded-md border"
                        style={{ backgroundColor: hex }}
                      />
                      <p className="text-xs text-muted-foreground">{name}</p>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-3">Primary: {activePalette.primary_color}</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
