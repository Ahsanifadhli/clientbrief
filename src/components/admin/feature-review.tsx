"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Check, X, RotateCcw, ChevronDown, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

type Feature = {
  id: string;
  label: string;
  is_custom: boolean;
  status: "pending" | "approved" | "rejected";
  admin_note: string | null;
};

const STATUS_CONFIG = {
  pending:  { label: "Pending",   badge: "bg-amber-100 text-amber-800" },
  approved: { label: "Disetujui", badge: "bg-green-100 text-green-800" },
  rejected: { label: "Ditolak",   badge: "bg-red-100 text-red-800" },
};

export default function FeatureReview({
  features,
  requirementId: _requirementId,
}: {
  features: Feature[];
  requirementId: string;
}) {
  const [items, setItems] = useState<Feature[]>(features);
  const [expandedNote, setExpandedNote] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>(
    Object.fromEntries(features.map((f) => [f.id, f.admin_note ?? ""]))
  );
  const [loading, setLoading] = useState<string | null>(null);

  async function updateFeature(
    id: string,
    status: Feature["status"],
    note?: string
  ) {
    setLoading(id);
    const res = await fetch(`/api/admin/features/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, admin_note: note ?? notes[id] ?? "" }),
    });
    setLoading(null);
    if (!res.ok) return;
    const updated = await res.json();
    setItems((prev) => prev.map((f) => (f.id === id ? { ...f, ...updated } : f)));
    if (status !== "rejected") setExpandedNote(null);
  }

  function toggleNote(id: string) {
    setExpandedNote((prev) => (prev === id ? null : id));
  }

  const pendingCount  = items.filter((f) => f.status === "pending").length;
  const approvedCount = items.filter((f) => f.status === "approved").length;
  const rejectedCount = items.filter((f) => f.status === "rejected").length;

  if (items.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground text-sm">
          Klien belum memilih fitur apapun.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <CardTitle className="text-base">Review Fitur</CardTitle>
          <div className="flex gap-1.5 text-xs">
            {pendingCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-medium">
                {pendingCount} pending
              </span>
            )}
            {approvedCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-medium">
                {approvedCount} disetujui
              </span>
            )}
            {rejectedCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-medium">
                {rejectedCount} ditolak
              </span>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {/* Bulk approve pending */}
        {pendingCount > 1 && (
          <div className="flex justify-end mb-3">
            <Button
              size="sm"
              variant="outline"
              className="text-xs gap-1.5"
              onClick={async () => {
                const pendings = items.filter((f) => f.status === "pending");
                for (const f of pendings) await updateFeature(f.id, "approved");
              }}
            >
              <Check className="h-3.5 w-3.5 text-green-600" />
              Setujui Semua ({pendingCount})
            </Button>
          </div>
        )}

        {items.map((feature) => {
          const cfg = STATUS_CONFIG[feature.status];
          const isExpanded = expandedNote === feature.id;
          const isLoading = loading === feature.id;

          return (
            <div
              key={feature.id}
              className={cn(
                "rounded-lg border p-3 transition-colors",
                feature.status === "approved" && "border-green-200 bg-green-50/40",
                feature.status === "rejected" && "border-red-200 bg-red-50/40",
                feature.status === "pending"  && "border-gray-200 bg-white"
              )}
            >
              <div className="flex items-center gap-2">
                {/* Label + badge */}
                <div className="flex-1 flex items-center gap-2 min-w-0">
                  <span className="text-sm font-medium truncate">{feature.label}</span>
                  {feature.is_custom && (
                    <span title="Fitur custom">
                      <Sparkles className="h-3 w-3 text-purple-400 shrink-0" />
                    </span>
                  )}
                  <Badge className={cn("text-[10px] px-1.5 shrink-0", cfg.badge)}>
                    {cfg.label}
                  </Badge>
                </div>

                {/* Action buttons */}
                <div className="flex items-center gap-1 shrink-0">
                  {feature.status !== "approved" && (
                    <button
                      onClick={() => updateFeature(feature.id, "approved")}
                      disabled={isLoading}
                      className="p-1.5 rounded-md hover:bg-green-100 text-muted-foreground hover:text-green-700 transition-colors disabled:opacity-50"
                      title="Setujui"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                  )}
                  {feature.status !== "rejected" && (
                    <button
                      onClick={() => toggleNote(feature.id)}
                      disabled={isLoading}
                      className="p-1.5 rounded-md hover:bg-red-100 text-muted-foreground hover:text-red-700 transition-colors disabled:opacity-50"
                      title="Tolak dengan catatan"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                  {feature.status !== "pending" && (
                    <button
                      onClick={() => updateFeature(feature.id, "pending")}
                      disabled={isLoading}
                      className="p-1.5 rounded-md hover:bg-gray-100 text-muted-foreground transition-colors disabled:opacity-50"
                      title="Reset ke pending"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  )}
                  {feature.admin_note && (
                    <button
                      onClick={() => toggleNote(feature.id)}
                      className="p-1.5 rounded-md hover:bg-gray-100 text-muted-foreground transition-colors"
                      title="Lihat/edit catatan"
                    >
                      <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", isExpanded && "rotate-180")} />
                    </button>
                  )}
                </div>
              </div>

              {/* Catatan yang sudah tersimpan */}
              {feature.admin_note && !isExpanded && (
                <p className="text-xs text-muted-foreground mt-1.5 pl-0.5 italic">
                  Catatan: {feature.admin_note}
                </p>
              )}

              {/* Input catatan untuk tolak */}
              {isExpanded && (
                <div className="mt-2 space-y-2">
                  <Textarea
                    rows={2}
                    placeholder="Alasan penolakan (wajib diisi)..."
                    value={notes[feature.id] ?? ""}
                    onChange={(e) => setNotes((prev) => ({ ...prev, [feature.id]: e.target.value }))}
                    className="text-sm"
                  />
                  {!(notes[feature.id] ?? "").trim() && (
                    <p className="text-xs text-red-500">Alasan penolakan wajib diisi.</p>
                  )}
                  <div className="flex gap-2 justify-end">
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-xs"
                      onClick={() => setExpandedNote(null)}
                    >
                      Batal
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      className="text-xs gap-1"
                      disabled={isLoading || !(notes[feature.id] ?? "").trim()}
                      onClick={() => updateFeature(feature.id, "rejected")}
                    >
                      <X className="h-3 w-3" />
                      {isLoading ? "Menyimpan..." : "Tolak"}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
