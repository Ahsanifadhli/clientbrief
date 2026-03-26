"use client";

import { Check, Clock, Loader2, X, CalendarDays, MessageSquare, ChevronDown } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useState } from "react";

type TimelineRow = {
  id: string;
  phase: "design" | "development" | "deploy";
  status: "pending" | "in_progress" | "done" | "rejected";
  start_date: string | null;
  end_date: string | null;
  notes: string | null;
  updated_at: string;
};

const PHASES: { key: TimelineRow["phase"]; label: string; desc: string }[] = [
  { key: "design",      label: "Desain",      desc: "Wireframe, UI/UX, dan aset visual" },
  { key: "development", label: "Development", desc: "Coding, integrasi, dan testing" },
  { key: "deploy",      label: "Deploy",      desc: "Hosting, domain, dan go-live" },
];

const STATUS_CONFIG = {
  pending: {
    label: "Menunggu",
    icon: Clock,
    dot: "bg-gray-200 border-gray-300",
    dotIcon: "text-gray-400",
    badge: "bg-gray-100 text-gray-600",
    card: "border-gray-200",
    connector: "bg-gray-200",
  },
  in_progress: {
    label: "Sedang Dikerjakan",
    icon: Loader2,
    dot: "bg-blue-500 border-blue-500",
    dotIcon: "text-white",
    badge: "bg-blue-100 text-blue-700",
    card: "border-blue-300 ring-1 ring-blue-200",
    connector: "bg-blue-400",
  },
  done: {
    label: "Selesai",
    icon: Check,
    dot: "bg-green-500 border-green-500",
    dotIcon: "text-white",
    badge: "bg-green-100 text-green-700",
    card: "border-green-200",
    connector: "bg-green-400",
  },
  rejected: {
    label: "Ditolak",
    icon: X,
    dot: "bg-red-500 border-red-500",
    dotIcon: "text-white",
    badge: "bg-red-100 text-red-700",
    card: "border-red-200",
    connector: "bg-red-200",
  },
};

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("id-ID", {
    day: "numeric", month: "long", year: "numeric",
  });
}

function getOverallProgress(timelines: TimelineRow[]): number {
  const weights = { pending: 0, in_progress: 0.5, done: 1, rejected: 0 };
  if (timelines.length === 0) return 0;
  const total = timelines.reduce((sum, t) => sum + (weights[t.status] ?? 0), 0);
  return Math.round((total / timelines.length) * 100);
}

export default function TimelineView({
  timelines,
  projectName,
}: {
  timelines: TimelineRow[];
  projectName?: string;
}) {
  const [expanded, setExpanded] = useState<string | null>("design");

  // Map phase key → data (fallback ke pending jika belum ada)
  const phaseMap = Object.fromEntries(timelines.map((t) => [t.phase, t]));
  const progress = getOverallProgress(timelines);

  const doneCount = timelines.filter((t) => t.status === "done").length;
  const activePhase = timelines.find((t) => t.status === "in_progress");

  return (
    <div className="space-y-6">
      {/* ── Summary card ── */}
      <Card>
        <CardContent className="pt-5 pb-5">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-sm text-muted-foreground">Progress Keseluruhan</p>
              <p className="text-3xl font-bold mt-0.5">{progress}%</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Fase Selesai</p>
              <p className="text-3xl font-bold mt-0.5">{doneCount}/3</p>
            </div>
          </div>

          {/* Progress bar */}
          <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
            <div
              className="h-2.5 rounded-full transition-all duration-700"
              style={{
                width: `${progress}%`,
                background: progress === 100
                  ? "linear-gradient(90deg, #22c55e, #16a34a)"
                  : "linear-gradient(90deg, #3b82f6, #6366f1)",
              }}
            />
          </div>

          {activePhase && (
            <p className="text-xs text-blue-600 mt-2 font-medium">
              ● Sedang berjalan: fase {PHASES.find((p) => p.key === activePhase.phase)?.label}
            </p>
          )}
          {!activePhase && progress === 0 && (
            <p className="text-xs text-muted-foreground mt-2">
              Pengerjaan akan dimulai setelah requirement disetujui.
            </p>
          )}
          {progress === 100 && (
            <p className="text-xs text-green-600 mt-2 font-medium">
              ✓ Semua fase selesai — website siap!
            </p>
          )}
        </CardContent>
      </Card>

      {/* ── Stepper horizontal ── */}
      <div className="relative">
        {/* Connector lines */}
        <div className="absolute top-5 left-0 right-0 flex items-center px-[calc(16.67%)] pointer-events-none">
          {PHASES.slice(0, -1).map((phase, i) => {
            const nextPhase = PHASES[i + 1];
            const currentData = phaseMap[phase.key];
            const isDone = currentData?.status === "done";
            return (
              <div
                key={phase.key}
                className={cn(
                  "flex-1 h-0.5 transition-colors duration-500",
                  isDone
                    ? STATUS_CONFIG[phaseMap[nextPhase.key]?.status ?? "pending"].connector
                    : "bg-gray-200"
                )}
              />
            );
          })}
        </div>

        {/* Step dots */}
        <div className="grid grid-cols-3 relative z-10">
          {PHASES.map((phase) => {
            const data = phaseMap[phase.key];
            const status = data?.status ?? "pending";
            const cfg = STATUS_CONFIG[status];
            const Icon = cfg.icon;
            const isActive = expanded === phase.key;

            return (
              <button
                key={phase.key}
                onClick={() => setExpanded(isActive ? null : phase.key)}
                className="flex flex-col items-center gap-2 group"
              >
                <div
                  className={cn(
                    "h-10 w-10 rounded-full border-2 flex items-center justify-center transition-all",
                    cfg.dot,
                    "group-hover:scale-110"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4",
                      cfg.dotIcon,
                      status === "in_progress" && "animate-spin"
                    )}
                  />
                </div>
                <div className="text-center">
                  <p className={cn(
                    "text-sm font-medium transition-colors",
                    isActive ? "text-gray-900" : "text-gray-600 group-hover:text-gray-900"
                  )}>
                    {phase.label}
                  </p>
                  <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", cfg.badge)}>
                    {cfg.label}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Detail cards ── */}
      <div className="space-y-3">
        {PHASES.map((phase) => {
          const data = phaseMap[phase.key];
          const status = data?.status ?? "pending";
          const cfg = STATUS_CONFIG[status];
          const isExpanded = expanded === phase.key;

          return (
            <div
              key={phase.key}
              className={cn(
                "bg-white rounded-xl border transition-all duration-200",
                cfg.card
              )}
            >
              {/* Header — selalu tampil */}
              <button
                className="w-full flex items-center justify-between p-4 text-left"
                onClick={() => setExpanded(isExpanded ? null : phase.key)}
              >
                <div className="flex items-center gap-3">
                  <div className={cn("h-8 w-8 rounded-full border-2 flex items-center justify-center shrink-0", cfg.dot)}>
                    {(() => { const Icon = cfg.icon; return <Icon className={cn("h-3.5 w-3.5", cfg.dotIcon, status === "in_progress" && "animate-spin")} />; })()}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{phase.label}</p>
                    <p className="text-xs text-muted-foreground">{phase.desc}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={cn("text-xs px-2 py-1 rounded-full font-medium hidden sm:block", cfg.badge)}>
                    {cfg.label}
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 text-muted-foreground transition-transform",
                      isExpanded && "rotate-180"
                    )}
                  />
                </div>
              </button>

              {/* Detail — expand/collapse */}
              {isExpanded && (
                <div className="px-4 pb-4 space-y-4 border-t pt-4">
                  {!data || status === "pending" ? (
                    <p className="text-sm text-muted-foreground italic">
                      Fase ini belum dimulai. Tim developer akan memperbarui status segera.
                    </p>
                  ) : (
                    <>
                      {/* Tanggal */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="flex items-start gap-2">
                          <CalendarDays className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                          <div>
                            <p className="text-xs text-muted-foreground">Mulai</p>
                            <p className="text-sm font-medium">{formatDate(data.start_date)}</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <CalendarDays className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                          <div>
                            <p className="text-xs text-muted-foreground">Estimasi Selesai</p>
                            <p className="text-sm font-medium">{formatDate(data.end_date)}</p>
                          </div>
                        </div>
                      </div>

                      {/* Durasi */}
                      {data.start_date && data.end_date && (
                        <div className="bg-gray-50 rounded-lg px-3 py-2 text-xs text-muted-foreground">
                          Durasi estimasi:{" "}
                          <span className="font-medium text-gray-700">
                            {Math.ceil(
                              (new Date(data.end_date).getTime() - new Date(data.start_date).getTime())
                              / (1000 * 60 * 60 * 24)
                            )}{" "}
                            hari
                          </span>
                        </div>
                      )}

                      {/* Catatan admin */}
                      {data.notes && (
                        <div className="flex items-start gap-2">
                          <MessageSquare className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">Catatan dari Tim</p>
                            <p className="text-sm bg-gray-50 rounded-lg px-3 py-2 leading-relaxed">
                              {data.notes}
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Terakhir diupdate */}
                      <p className="text-xs text-muted-foreground text-right">
                        Diperbarui: {formatDate(data.updated_at)}
                      </p>
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
