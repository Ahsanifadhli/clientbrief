"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, X, Clock, Sparkles, CalendarDays, Globe, Users, FileText, MessageSquare, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

type Feature = {
  id: string;
  label: string;
  is_custom: boolean;
  status: "pending" | "approved" | "rejected";
  admin_note: string | null;
};

type Requirement = {
  id: string;
  business_desc: string | null;
  target_audience: string | null;
  reference_urls: string[];
  deadline_estimate: string | null;
  deadline_reason: string | null;
  status: string;
  submitted_at: string | null;
  features: Feature[];
};

const FEATURE_STATUS = {
  pending:  { label: "Menunggu Review", badge: "bg-amber-100 text-amber-700", dot: "bg-amber-400", Icon: Clock },
  approved: { label: "Disetujui",       badge: "bg-green-100 text-green-700", dot: "bg-green-500", Icon: Check },
  rejected: { label: "Ditolak",         badge: "bg-red-100 text-red-700",     dot: "bg-red-500",   Icon: X },
};

function formatDate(d: string | null) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}

export default function RequirementSummary({ requirement }: { requirement: Requirement }) {
  const approved = requirement.features.filter((f) => f.status === "approved").length;
  const rejected = requirement.features.filter((f) => f.status === "rejected").length;
  const pending  = requirement.features.filter((f) => f.status === "pending").length;
  const total    = requirement.features.length;
  const allReviewed = pending === 0 && total > 0;

  return (
    <div className="space-y-5">
      {/* Banner status review */}
      {allReviewed ? (
        <div className="flex items-center gap-2 p-4 bg-green-50 border border-green-200 rounded-lg text-sm text-green-800 font-medium">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          Semua fitur sudah direview oleh tim developer.
        </div>
      ) : approved + rejected > 0 ? (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-800">
          Review sedang berlangsung — <strong>{pending}</strong> fitur masih menunggu keputusan.
        </div>
      ) : (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800">
          Requirement sudah disubmit. Tim developer akan segera mereview fitur yang kamu pilih.
        </div>
      )}

      {/* Counter pills */}
      {total > 0 && (
        <div className="flex gap-2 flex-wrap">
          <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-600 text-sm font-medium">
            {total} fitur dipilih
          </span>
          {approved > 0 && (
            <span className="px-3 py-1 rounded-full bg-green-100 text-green-700 text-sm font-medium">
              {approved} disetujui
            </span>
          )}
          {rejected > 0 && (
            <span className="px-3 py-1 rounded-full bg-red-100 text-red-700 text-sm font-medium">
              {rejected} ditolak
            </span>
          )}
          {pending > 0 && (
            <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-700 text-sm font-medium">
              {pending} menunggu
            </span>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-5">
        {/* Kiri: info proyek */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Informasi yang Kamu Kirimkan</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-3">
              <FileText className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground mb-1">Deskripsi Bisnis</p>
                <p className="text-sm whitespace-pre-wrap">{requirement.business_desc || "—"}</p>
              </div>
            </div>

            <div className="border-t pt-4 flex items-start gap-3">
              <Users className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground mb-1">Target Audiens</p>
                <p className="text-sm whitespace-pre-wrap">{requirement.target_audience || "—"}</p>
              </div>
            </div>

            {requirement.reference_urls?.length > 0 && (
              <div className="border-t pt-4 flex items-start gap-3">
                <Globe className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Referensi Website</p>
                  <ul className="space-y-1">
                    {requirement.reference_urls.map((url, i) => (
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
            )}

            {(requirement.deadline_estimate || requirement.deadline_reason) && (
              <div className="border-t pt-4 flex items-start gap-3">
                <CalendarDays className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Estimasi Deadline</p>
                  {requirement.deadline_estimate ? (
                    <p className="text-sm font-medium">{formatDate(requirement.deadline_estimate)}</p>
                  ) : (
                    <p className="text-sm text-muted-foreground">—</p>
                  )}
                  {requirement.deadline_reason && (
                    <p className="text-sm text-muted-foreground mt-1 italic">
                      &ldquo;{requirement.deadline_reason}&rdquo;
                    </p>
                  )}
                </div>
              </div>
            )}

            {requirement.submitted_at && (
              <div className="border-t pt-3">
                <p className="text-xs text-muted-foreground text-right">
                  Disubmit pada {formatDate(requirement.submitted_at)}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Kanan: daftar fitur dengan status */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Status Fitur yang Dipilih</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {total === 0 ? (
              <p className="text-sm text-muted-foreground italic">Belum ada fitur yang dipilih.</p>
            ) : (
              requirement.features.map((feature) => {
                const cfg = FEATURE_STATUS[feature.status];
                const Icon = cfg.Icon;
                return (
                  <div
                    key={feature.id}
                    className={cn(
                      "rounded-lg border p-2.5",
                      feature.status === "approved" && "border-green-200 bg-green-50/40",
                      feature.status === "rejected" && "border-red-200 bg-red-50/40",
                      feature.status === "pending"  && "border-gray-200 bg-white",
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <div className={cn(
                        "h-5 w-5 rounded-full flex items-center justify-center shrink-0",
                        cfg.dot
                      )}>
                        <Icon className={cn(
                          "h-3 w-3",
                          feature.status === "pending" ? "text-white" : "text-white",
                        )} />
                      </div>
                      <span className="text-sm flex-1 min-w-0">{feature.label}</span>
                      {feature.is_custom && (
                        <span title="Fitur custom">
                          <Sparkles className="h-3 w-3 text-purple-400 shrink-0" />
                        </span>
                      )}
                      <Badge className={cn("text-[10px] px-1.5 shrink-0", cfg.badge)}>
                        {cfg.label}
                      </Badge>
                    </div>
                    {feature.admin_note && feature.status === "rejected" && (
                      <div className="mt-2 ml-7 flex items-start gap-1.5">
                        <MessageSquare className="h-3 w-3 text-muted-foreground mt-0.5 shrink-0" />
                        <p className="text-xs text-muted-foreground italic">{feature.admin_note}</p>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
