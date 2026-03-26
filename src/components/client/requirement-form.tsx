"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Plus, X, Save, Send, Check } from "lucide-react";

// Daftar fitur umum yang bisa dipilih klien
const COMMON_FEATURES = [
  "Landing Page",
  "Halaman About / Profil",
  "Halaman Kontak",
  "Blog / Artikel",
  "Galeri Foto / Portfolio",
  "E-Commerce / Toko Online",
  "Formulir Pemesanan",
  "FAQ",
  "Testimoni / Review",
  "Live Chat",
  "Multi Bahasa",
  "Login / Register Pengguna",
  "Dashboard Admin",
  "Integrasi WhatsApp",
  "Google Maps",
  "Newsletter / Email",
];

type Feature = { label: string; is_custom: boolean; status?: string };
type InitialData = {
  id?: string;
  business_desc?: string | null;
  target_audience?: string | null;
  reference_urls?: string[];
  deadline_estimate?: string | null;
  deadline_reason?: string | null;
  status?: string;
  features?: Feature[];
} | null;

const STEPS = ["Informasi Proyek", "Fitur Website", "Referensi & Deadline"];

export default function RequirementForm({ initialData }: { initialData: InitialData }) {
  const router = useRouter();
  const isSubmitted = initialData?.status === "submitted";

  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // Step 1 state
  const [businessDesc, setBusinessDesc] = useState(initialData?.business_desc ?? "");
  const [targetAudience, setTargetAudience] = useState(initialData?.target_audience ?? "");

  // Step 2 state
  const initialChecked = new Set(
    (initialData?.features ?? []).filter((f) => !f.is_custom).map((f) => f.label)
  );
  const initialCustom = (initialData?.features ?? [])
    .filter((f) => f.is_custom)
    .map((f) => f.label);

  const [checkedFeatures, setCheckedFeatures] = useState<Set<string>>(initialChecked);
  const [customFeatures, setCustomFeatures] = useState<string[]>(initialCustom);
  const [customInput, setCustomInput] = useState("");

  // Step 3 state
  const [referenceUrls, setReferenceUrls] = useState<string[]>(
    initialData?.reference_urls?.length ? initialData.reference_urls : [""]
  );
  const [deadline, setDeadline] = useState(initialData?.deadline_estimate?.slice(0, 10) ?? "");
  const [deadlineReason, setDeadlineReason] = useState(initialData?.deadline_reason ?? "");

  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const buildPayload = useCallback((action: "draft" | "submit") => {
    const features: Feature[] = [
      ...Array.from(checkedFeatures).map((label) => ({ label, is_custom: false })),
      ...customFeatures.filter(Boolean).map((label) => ({ label, is_custom: true })),
    ];
    return {
      business_desc: businessDesc,
      target_audience: targetAudience,
      reference_urls: referenceUrls.filter(Boolean),
      deadline_estimate: deadline || undefined,
      deadline_reason: deadlineReason || undefined,
      features,
      action,
    };
  }, [businessDesc, targetAudience, referenceUrls, deadline, deadlineReason, checkedFeatures, customFeatures]);

  // Auto-save dengan debounce 1.5 detik
  const autoSave = useCallback(async () => {
    if (isSubmitted) return;
    setSaving(true);
    try {
      await fetch("/api/client/requirement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildPayload("draft")),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  }, [buildPayload, isSubmitted]);

  useEffect(() => {
    if (isSubmitted) return;
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(autoSave, 1500);
    return () => { if (saveTimerRef.current) clearTimeout(saveTimerRef.current); };
  }, [businessDesc, targetAudience, referenceUrls, deadline, deadlineReason, checkedFeatures, customFeatures, autoSave, isSubmitted]);

  async function handleSubmit() {
    setSubmitError("");
    setSubmitting(true);
    const res = await fetch("/api/client/requirement", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(buildPayload("submit")),
    });
    const data = await res.json();
    setSubmitting(false);
    if (!res.ok) { setSubmitError(data.error ?? "Terjadi kesalahan."); return; }
    router.push("/client/dashboard");
    router.refresh();
  }

  function toggleFeature(label: string) {
    setCheckedFeatures((prev) => {
      const next = new Set(prev);
      if (next.has(label)) next.delete(label); else next.add(label);
      return next;
    });
  }

  function addCustomFeature() {
    const trimmed = customInput.trim();
    if (!trimmed || customFeatures.includes(trimmed)) return;
    setCustomFeatures((prev) => [...prev, trimmed]);
    setCustomInput("");
  }

  function removeCustomFeature(label: string) {
    setCustomFeatures((prev) => prev.filter((f) => f !== label));
  }

  function updateUrl(index: number, value: string) {
    setReferenceUrls((prev) => prev.map((u, i) => (i === index ? value : u)));
  }

  function addUrl() {
    setReferenceUrls((prev) => [...prev, ""]);
  }

  function removeUrl(index: number) {
    setReferenceUrls((prev) => prev.filter((_, i) => i !== index));
  }

  const progress = ((step + 1) / STEPS.length) * 100;
  const totalFeatures = checkedFeatures.size + customFeatures.length;

  return (
    <div className="max-w-2xl">
      {/* Progress & step indicator */}
      <div className="mb-6">
        <div className="flex justify-between text-xs sm:text-sm mb-2 gap-1">
          {STEPS.map((s, i) => (
            <button
              key={s}
              onClick={() => !isSubmitted && setStep(i)}
              className={`font-medium transition-colors text-center min-w-0 ${
                i === step ? "text-gray-900" : i < step ? "text-blue-600" : "text-gray-400"
              } ${!isSubmitted ? "cursor-pointer hover:text-gray-700" : "cursor-default"}`}
            >
              {i < step ? (
                <span className="inline-flex items-center gap-0.5">
                  <Check className="h-3 w-3 shrink-0" />
                  <span className="truncate">{s}</span>
                </span>
              ) : (
                <span className="truncate block">{s}</span>
              )}
            </button>
          ))}
        </div>
        <Progress value={progress} className="h-1.5" />
      </div>

      {/* Status badge */}
      {isSubmitted && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-800">
          Formulir sudah disubmit. Menunggu review dari tim developer.
        </div>
      )}

      {/* Auto-save indicator */}
      {!isSubmitted && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4 h-4">
          {saving && <><span className="animate-pulse">●</span> Menyimpan draft...</>}
          {saved && !saving && <><Check className="h-3 w-3 text-green-500" /> Tersimpan</>}
        </div>
      )}

      <Card>
        <CardContent className="pt-6">
          {/* ── Step 0: Informasi Proyek ── */}
          {step === 0 && (
            <div className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="business_desc">Deskripsi Bisnis / Tujuan Website <span className="text-red-500">*</span></Label>
                <Textarea
                  id="business_desc"
                  rows={4}
                  placeholder="Ceritakan tentang bisnis kamu dan apa yang ingin dicapai dengan website ini..."
                  value={businessDesc}
                  onChange={(e) => setBusinessDesc(e.target.value)}
                  disabled={isSubmitted}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="target_audience">Target Audiens <span className="text-red-500">*</span></Label>
                <Textarea
                  id="target_audience"
                  rows={3}
                  placeholder="Siapa yang akan mengunjungi website ini? Contoh: ibu rumah tangga 25–40 tahun, pelaku UMKM, pelajar SMA..."
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                  disabled={isSubmitted}
                />
              </div>
            </div>
          )}

          {/* ── Step 1: Fitur Website ── */}
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <Label className="mb-3 block">Pilih fitur yang diinginkan</Label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {COMMON_FEATURES.map((label) => (
                    <div key={label} className="flex items-center gap-2">
                      <Checkbox
                        id={label}
                        checked={checkedFeatures.has(label)}
                        onCheckedChange={() => !isSubmitted && toggleFeature(label)}
                        disabled={isSubmitted}
                      />
                      <label
                        htmlFor={label}
                        className={`text-sm leading-tight ${isSubmitted ? "text-muted-foreground" : "cursor-pointer"}`}
                      >
                        {label}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              <div>
                <Label className="mb-2 block">Fitur lainnya (custom)</Label>
                {!isSubmitted && (
                  <div className="flex gap-2 mb-3">
                    <Input
                      placeholder="Nama fitur custom..."
                      value={customInput}
                      onChange={(e) => setCustomInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addCustomFeature())}
                    />
                    <Button type="button" variant="outline" onClick={addCustomFeature}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                )}
                {customFeatures.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {customFeatures.map((f) => (
                      <Badge key={f} variant="secondary" className="gap-1 pr-1">
                        {f}
                        {!isSubmitted && (
                          <button onClick={() => removeCustomFeature(f)} className="hover:text-red-500 ml-0.5">
                            <X className="h-3 w-3" />
                          </button>
                        )}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">Belum ada fitur custom</p>
                )}
              </div>

              <p className="text-xs text-muted-foreground">
                Total fitur dipilih: <strong>{totalFeatures}</strong>
              </p>
            </div>
          )}

          {/* ── Step 2: Referensi & Deadline ── */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <Label className="mb-2 block">Referensi Website</Label>
                <p className="text-xs text-muted-foreground mb-3">
                  Masukkan URL website yang kamu suka dari segi tampilan atau fitur
                </p>
                <div className="space-y-2">
                  {referenceUrls.map((url, i) => (
                    <div key={i} className="flex gap-2">
                      <Input
                        type="url"
                        placeholder="https://contoh.com"
                        value={url}
                        onChange={(e) => updateUrl(i, e.target.value)}
                        disabled={isSubmitted}
                      />
                      {!isSubmitted && referenceUrls.length > 1 && (
                        <Button type="button" variant="outline" size="icon" onClick={() => removeUrl(i)}>
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
                {!isSubmitted && (
                  <Button type="button" variant="ghost" size="sm" className="mt-2 gap-1" onClick={addUrl}>
                    <Plus className="h-3.5 w-3.5" /> Tambah URL
                  </Button>
                )}
              </div>

              <Separator />

              <div className="space-y-2">
                <Label htmlFor="deadline">Estimasi Deadline dari Kamu</Label>
                <p className="text-xs text-muted-foreground">
                  Kapan kira-kira kamu ingin website selesai? (opsional)
                </p>
                <Input
                  id="deadline"
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  disabled={isSubmitted}
                  min={new Date().toISOString().slice(0, 10)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="deadline_reason">Alasan atau Catatan Deadline</Label>
                <p className="text-xs text-muted-foreground">
                  Kenapa deadline ini? Ada event tertentu, peluncuran bisnis, atau alasan lainnya? (opsional)
                </p>
                <Textarea
                  id="deadline_reason"
                  rows={2}
                  placeholder="Contoh: Saya berencana launching bersamaan dengan acara pameran di bulan Juli..."
                  value={deadlineReason}
                  onChange={(e) => setDeadlineReason(e.target.value)}
                  disabled={isSubmitted}
                />
              </div>

              {/* Submit section */}
              {!isSubmitted && (
                <>
                  <Separator />
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                    <p className="text-sm font-medium text-amber-900">Siap untuk disubmit?</p>
                    <p className="text-xs text-amber-700 mt-1">
                      Setelah disubmit, data tidak bisa diubah lagi dan akan direview oleh tim developer.
                      Pastikan semua informasi sudah benar.
                    </p>
                  </div>
                  {submitError && <p className="text-sm text-red-600">{submitError}</p>}
                </>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Navigation buttons */}
      <div className="flex justify-between mt-4">
        <Button
          variant="outline"
          onClick={() => setStep((s) => s - 1)}
          disabled={step === 0}
        >
          Sebelumnya
        </Button>

        <div className="flex gap-2">
          {!isSubmitted && (
            <Button variant="outline" onClick={autoSave} disabled={saving} className="gap-1.5">
              <Save className="h-4 w-4" />
              Simpan Draft
            </Button>
          )}

          {step < STEPS.length - 1 ? (
            <Button onClick={() => setStep((s) => s + 1)}>
              Selanjutnya
            </Button>
          ) : !isSubmitted ? (
            <Button
              onClick={handleSubmit}
              disabled={submitting || !businessDesc.trim() || !targetAudience.trim()}
              className="gap-1.5"
            >
              <Send className="h-4 w-4" />
              {submitting ? "Mengirim..." : "Submit ke Admin"}
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
