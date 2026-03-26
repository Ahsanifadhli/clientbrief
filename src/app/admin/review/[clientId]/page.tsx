import { notFound } from "next/navigation";
import { supabase } from "@/lib/db";
import Link from "next/link";
import { buttonVariants } from "@/lib/button-variants";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CalendarDays, Globe, Users, FileText, MessageSquare } from "lucide-react";
import FeatureReview from "@/components/admin/feature-review";
import PalettePreview from "@/components/admin/palette-preview";

async function getReviewData(clientId: string) {
  const { data: client } = await supabase
    .from("clients")
    .select("id, name, project_name")
    .eq("id", clientId)
    .single();

  if (!client) return null;

  const { data: requirement } = await supabase
    .from("requirements")
    .select("*, features(*)")
    .eq("client_id", clientId)
    .eq("status", "submitted")
    .maybeSingle();

  const { data: palette } = await supabase
    .from("color_palettes")
    .select("*")
    .eq("client_id", clientId)
    .eq("is_active", true)
    .maybeSingle();

  // Fallback ke palet terbaru jika tidak ada yang aktif
  const { data: latestPalette } = !palette
    ? await supabase
        .from("color_palettes")
        .select("*")
        .eq("client_id", clientId)
        .order("saved_at", { ascending: false })
        .limit(1)
        .maybeSingle()
    : { data: null };

  return { client, requirement, palette: palette ?? latestPalette };
}

export default async function ReviewDetailPage({
  params,
}: {
  params: Promise<{ clientId: string }>;
}) {
  const { clientId } = await params;
  const data = await getReviewData(clientId);
  if (!data || !data.requirement) notFound();

  const { client, requirement, palette } = data;

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/review" className={buttonVariants({ variant: "ghost", size: "sm" })}>
          ← Kembali
        </Link>
      </div>

      <div className="mb-6">
        <h1 className="text-2xl font-bold">{client.name}</h1>
        <p className="text-muted-foreground">{client.project_name}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-5">
        {/* Kolom kiri */}
        <div className="space-y-4">
          {/* Informasi proyek */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Informasi Proyek</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <FileText className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground mb-0.5">Deskripsi Bisnis</p>
                  <p className="text-sm whitespace-pre-wrap">{requirement.business_desc || "—"}</p>
                </div>
              </div>
              <Separator />
              <div className="flex items-start gap-3">
                <Users className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground mb-0.5">Target Audiens</p>
                  <p className="text-sm whitespace-pre-wrap">{requirement.target_audience || "—"}</p>
                </div>
              </div>
              {requirement.deadline_estimate && (
                <>
                  <Separator />
                  <div className="flex items-start gap-3">
                    <CalendarDays className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
                    <div>
                      <p className="text-xs text-muted-foreground mb-0.5">Estimasi Deadline Klien</p>
                      <p className="text-sm font-medium">
                        {new Date(requirement.deadline_estimate).toLocaleDateString("id-ID", {
                          day: "numeric", month: "long", year: "numeric",
                        })}
                      </p>
                      {requirement.deadline_reason && (
                        <p className="text-sm text-muted-foreground mt-1 italic">
                          &ldquo;{requirement.deadline_reason}&rdquo;
                        </p>
                      )}
                    </div>
                  </div>
                </>
              )}
              {!requirement.deadline_estimate && requirement.deadline_reason && (
                <>
                  <Separator />
                  <div className="flex items-start gap-3">
                    <MessageSquare className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
                    <div>
                      <p className="text-xs text-muted-foreground mb-0.5">Catatan Deadline</p>
                      <p className="text-sm italic">&ldquo;{requirement.deadline_reason}&rdquo;</p>
                    </div>
                  </div>
                </>
              )}
              {requirement.reference_urls?.length > 0 && (
                <>
                  <Separator />
                  <div className="flex items-start gap-3">
                    <Globe className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Referensi Website</p>
                      <ul className="space-y-1">
                        {requirement.reference_urls.map((url: string, i: number) => (
                          <li key={i}>
                            <a
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-sm text-blue-600 hover:underline break-all"
                            >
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

          {/* Review fitur — client component */}
          <FeatureReview
            features={requirement.features ?? []}
            requirementId={requirement.id}
          />
        </div>

        {/* Kolom kanan: palet warna */}
        <div className="space-y-4">
          <PalettePreview palette={palette} clientId={clientId} />

          {/* Quick link ke timeline */}
          <Card className="p-4">
            <p className="text-sm font-medium mb-2">Atur Timeline</p>
            <p className="text-xs text-muted-foreground mb-3">
              Set jadwal pengerjaan per fase untuk klien ini.
            </p>
            <Link
              href={`/admin/timeline?client=${clientId}`}
              className={buttonVariants({ size: "sm", variant: "outline" }) + " w-full justify-center"}
            >
              Kelola Timeline →
            </Link>
          </Card>
        </div>
      </div>
    </div>
  );
}
