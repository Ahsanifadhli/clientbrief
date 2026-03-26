"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Save, ChevronDown } from "lucide-react";

type TimelineRow = {
  id?: string;
  phase: "design" | "development" | "deploy";
  status: "pending" | "in_progress" | "done" | "rejected";
  start_date: string | null;
  end_date: string | null;
  notes: string | null;
};

type ClientWithTimelines = {
  id: string;
  name: string;
  project_name: string;
  timelines: TimelineRow[];
};

const PHASES: { key: TimelineRow["phase"]; label: string }[] = [
  { key: "design",      label: "Desain" },
  { key: "development", label: "Development" },
  { key: "deploy",      label: "Deploy" },
];

const STATUS_OPTIONS: { value: TimelineRow["status"]; label: string }[] = [
  { value: "pending",     label: "Menunggu" },
  { value: "in_progress", label: "Sedang Dikerjakan" },
  { value: "done",        label: "Selesai" },
  { value: "rejected",    label: "Ditolak" },
];

const STATUS_BADGE: Record<string, string> = {
  pending:     "bg-gray-100 text-gray-600",
  in_progress: "bg-blue-100 text-blue-700",
  done:        "bg-green-100 text-green-700",
  rejected:    "bg-red-100 text-red-700",
};

const DEFAULT_PHASE = (phase: TimelineRow["phase"]): TimelineRow => ({
  phase, status: "pending", start_date: null, end_date: null, notes: null,
});

function buildInitialState(timelines: TimelineRow[]) {
  return Object.fromEntries(
    PHASES.map(({ key }) => {
      const found = timelines.find((t) => t.phase === key);
      return [key, found ?? DEFAULT_PHASE(key)];
    })
  ) as Record<TimelineRow["phase"], TimelineRow>;
}

function ClientTimelineCard({ client }: { client: ClientWithTimelines }) {
  const [expanded, setExpanded] = useState(false);
  const [phases, setPhases] = useState(() => buildInitialState(client.timelines));
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  function updatePhase(phase: TimelineRow["phase"], field: keyof TimelineRow, value: string | null) {
    setPhases((prev) => ({ ...prev, [phase]: { ...prev[phase], [field]: value } }));
    setSaved(false);
  }

  async function handleSave() {
    setSaving(true);
    setError("");
    const res = await fetch(`/api/admin/timelines/${client.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.values(phases)),
    });
    setSaving(false);
    if (!res.ok) { setError("Gagal menyimpan. Coba lagi."); return; }
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  // Ringkasan status semua fase
  const overallStatus = () => {
    const vals = Object.values(phases);
    if (vals.every((p) => p.status === "done")) return "done";
    if (vals.some((p) => p.status === "in_progress")) return "in_progress";
    if (vals.some((p) => p.status === "rejected")) return "rejected";
    return "pending";
  };

  return (
    <Card className={cn(saved && "border-green-300")}>
      {/* Header — selalu tampil, klik untuk expand */}
      <button
        className="w-full flex items-center justify-between p-4 text-left"
        onClick={() => setExpanded((e) => !e)}
      >
        <div>
          <p className="font-semibold">{client.name}</p>
          <p className="text-sm text-muted-foreground">{client.project_name}</p>
        </div>
        <div className="flex items-center gap-2">
          {/* Mini fase badges */}
          <div className="hidden sm:flex gap-1">
            {PHASES.map(({ key, label }) => (
              <span
                key={key}
                className={cn("text-[10px] px-1.5 py-0.5 rounded font-medium", STATUS_BADGE[phases[key].status])}
              >
                {label}
              </span>
            ))}
          </div>
          <Badge className={cn("hidden sm:inline-flex", STATUS_BADGE[overallStatus()])}>
            {STATUS_OPTIONS.find((s) => s.value === overallStatus())?.label}
          </Badge>
          <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform ml-1", expanded && "rotate-180")} />
        </div>
      </button>

      {/* Expanded form */}
      {expanded && (
        <CardContent className="pt-0 pb-4 space-y-4 border-t">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
            {PHASES.map(({ key, label }) => {
              const phase = phases[key];
              return (
                <div key={key} className="space-y-3 p-3 rounded-lg bg-gray-50 border">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-sm">{label}</p>
                    <span className={cn("text-[10px] px-1.5 py-0.5 rounded font-medium", STATUS_BADGE[phase.status])}>
                      {STATUS_OPTIONS.find((s) => s.value === phase.status)?.label}
                    </span>
                  </div>

                  {/* Status select */}
                  <div className="space-y-1">
                    <Label className="text-xs">Status</Label>
                    <Select
                      value={phase.status}
                      onValueChange={(val) => updatePhase(key, "status", val)}
                    >
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {STATUS_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value} className="text-xs">
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Tanggal mulai */}
                  <div className="space-y-1">
                    <Label className="text-xs">Tanggal Mulai</Label>
                    <Input
                      type="date"
                      className="h-8 text-xs"
                      value={phase.start_date?.slice(0, 10) ?? ""}
                      onChange={(e) => updatePhase(key, "start_date", e.target.value || null)}
                    />
                  </div>

                  {/* Tanggal selesai */}
                  <div className="space-y-1">
                    <Label className="text-xs">Estimasi Selesai</Label>
                    <Input
                      type="date"
                      className="h-8 text-xs"
                      value={phase.end_date?.slice(0, 10) ?? ""}
                      onChange={(e) => updatePhase(key, "end_date", e.target.value || null)}
                      min={phase.start_date?.slice(0, 10) ?? undefined}
                    />
                  </div>

                  {/* Catatan */}
                  <div className="space-y-1">
                    <Label className="text-xs">Catatan</Label>
                    <Textarea
                      rows={2}
                      className="text-xs resize-none"
                      placeholder="Update untuk klien..."
                      value={phase.notes ?? ""}
                      onChange={(e) => updatePhase(key, "notes", e.target.value || null)}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Save bar */}
          <div className="flex items-center justify-between pt-1">
            {error && <p className="text-xs text-red-600">{error}</p>}
            {saved && !error && <p className="text-xs text-green-600 font-medium">✓ Tersimpan</p>}
            {!error && !saved && <span />}
            <Button size="sm" onClick={handleSave} disabled={saving} className="gap-1.5">
              <Save className="h-3.5 w-3.5" />
              {saving ? "Menyimpan..." : "Simpan Timeline"}
            </Button>
          </div>
        </CardContent>
      )}
    </Card>
  );
}

export default function TimelineManager({
  clients,
  focusClientId,
}: {
  clients: ClientWithTimelines[];
  focusClientId?: string;
}) {
  // Jika ada focusClientId dari query param, tampilkan klien tersebut di atas
  const sorted = focusClientId
    ? [
        ...clients.filter((c) => c.id === focusClientId),
        ...clients.filter((c) => c.id !== focusClientId),
      ]
    : clients;

  if (clients.length === 0) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-muted-foreground">
          Belum ada klien. Tambahkan klien terlebih dahulu.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {focusClientId && (
        <p className="text-xs text-blue-600 font-medium">
          ↓ Menampilkan klien yang dipilih dari halaman review
        </p>
      )}
      {sorted.map((client) => (
        <ClientTimelineCard
          key={client.id}
          client={client}
        />
      ))}
    </div>
  );
}
