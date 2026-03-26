import { supabase } from "@/lib/db";
import Link from "next/link";
import { buttonVariants } from "@/lib/button-variants";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ClipboardList, ArrowRight, Clock } from "lucide-react";

async function getSubmittedRequirements() {
  const { data } = await supabase
    .from("requirements")
    .select(`
      id, status, submitted_at,
      client:clients(id, name, project_name),
      features(id, status)
    `)
    .eq("status", "submitted")
    .order("submitted_at", { ascending: false });
  return data ?? [];
}

async function getDraftCount() {
  const { count } = await supabase
    .from("requirements")
    .select("*", { count: "exact", head: true })
    .eq("status", "draft");
  return count ?? 0;
}

function getFeatureSummary(features: { status: string }[]) {
  const pending   = features.filter((f) => f.status === "pending").length;
  const approved  = features.filter((f) => f.status === "approved").length;
  const rejected  = features.filter((f) => f.status === "rejected").length;
  return { pending, approved, rejected, total: features.length };
}

export default async function ReviewPage() {
  const [requirements, draftCount] = await Promise.all([
    getSubmittedRequirements(),
    getDraftCount(),
  ]);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Review Requirement</h1>
        {draftCount > 0 && (
          <Badge variant="secondary">{draftCount} masih draft</Badge>
        )}
      </div>

      {requirements.length === 0 ? (
        <Card>
          <div className="flex flex-col items-center justify-center py-16 text-center px-4">
            <ClipboardList className="h-10 w-10 text-muted-foreground mb-3" />
            <p className="font-medium">Belum ada requirement yang disubmit</p>
            <p className="text-sm text-muted-foreground mt-1">
              Klien yang sudah submit akan muncul di sini.
            </p>
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          {requirements.map((req) => {
            const client = req.client as unknown as { id: string; name: string; project_name: string } | null;
            if (!client) return null;
            const summary = getFeatureSummary(req.features ?? []);
            const allReviewed = summary.pending === 0 && summary.total > 0;

            return (
              <Card key={req.id} className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold">{client.name}</p>
                      {allReviewed ? (
                        <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                          Review Selesai
                        </Badge>
                      ) : summary.pending > 0 ? (
                        <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">
                          {summary.pending} fitur menunggu review
                        </Badge>
                      ) : null}
                    </div>
                    <p className="text-sm text-muted-foreground truncate">{client.project_name}</p>

                    <div className="flex items-center gap-4 mt-3 flex-wrap">
                      {/* Feature pills */}
                      <div className="flex items-center gap-1.5 text-xs">
                        <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 font-medium">
                          {summary.total} fitur
                        </span>
                        {summary.approved > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-medium">
                            {summary.approved} disetujui
                          </span>
                        )}
                        {summary.rejected > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-medium">
                            {summary.rejected} ditolak
                          </span>
                        )}
                        {summary.pending > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-medium">
                            {summary.pending} pending
                          </span>
                        )}
                      </div>

                      {/* Submitted date */}
                      {req.submitted_at && (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {new Date(req.submitted_at).toLocaleDateString("id-ID", {
                            day: "numeric", month: "short", year: "numeric",
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  <Link
                    href={`/admin/review/${client.id}`}
                    className={buttonVariants({ size: "sm" })}
                  >
                    Review
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
