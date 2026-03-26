"use client";

import { useState, useCallback } from "react";
import { HexColorPicker } from "react-colorful";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { generatePalette, isValidHex, getContrastText, type GeneratedPalette } from "@/lib/color-utils";
import { Save, Trash2, Check, Star } from "lucide-react";
import { cn } from "@/lib/utils";

type SavedPalette = {
  id: string;
  primary_color: string;
  palette: Record<string, unknown>;
  is_active: boolean;
  saved_at: string;
};

const SHADE_KEYS = ["50", "100", "200", "300", "400", "500", "600", "700", "800", "900"];

const COLOR_ROLES = [
  { key: "primary", label: "Primary" },
  { key: "secondary", label: "Secondary" },
  { key: "accent", label: "Accent" },
] as const;

// Warna preset untuk memudahkan klien memilih titik awal
const PRESET_COLORS = [
  "#3B82F6", "#10B981", "#F59E0B", "#EF4444",
  "#8B5CF6", "#EC4899", "#14B8A6", "#F97316",
  "#64748B", "#1E293B",
];

export default function ColorGenerator({ initialPalettes }: { initialPalettes: SavedPalette[] }) {
  const [pickerColor, setPickerColor] = useState("#3B82F6");
  const [hexInput, setHexInput] = useState("#3B82F6");
  const [palette, setPalette] = useState<GeneratedPalette | null>(() =>
    generatePalette("#3B82F6")
  );
  const [savedPalettes, setSavedPalettes] = useState<SavedPalette[]>(initialPalettes);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const applyColor = useCallback((hex: string) => {
    if (!isValidHex(hex)) return;
    setPickerColor(hex);
    setHexInput(hex);
    setPalette(generatePalette(hex));
  }, []);

  function handlePickerChange(hex: string) {
    setPickerColor(hex);
    setHexInput(hex);
    setPalette(generatePalette(hex));
  }

  function handleHexInput(value: string) {
    setHexInput(value);
    const normalized = value.startsWith("#") ? value : `#${value}`;
    if (isValidHex(normalized)) {
      setPickerColor(normalized);
      setPalette(generatePalette(normalized));
    }
  }

  function copyHex(hex: string) {
    navigator.clipboard.writeText(hex);
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 1500);
  }

  async function handleSave() {
    if (!palette) return;
    setSaveError("");
    setSaving(true);

    const paletteData = {
      primary: palette.primary,
      secondary: palette.secondary,
      accent: palette.accent,
      background: palette.background,
      surface: palette.surface,
      text: palette.text,
      textMuted: palette.textMuted,
    };

    const res = await fetch("/api/client/palettes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ primary_color: pickerColor, palette: paletteData }),
    });

    const data = await res.json();
    setSaving(false);

    if (!res.ok) { setSaveError(data.error); return; }
    setSavedPalettes((prev) => [data, ...prev]);
  }

  async function handleSetActive(id: string) {
    const res = await fetch(`/api/client/palettes/${id}`, { method: "PATCH" });
    if (res.ok) {
      setSavedPalettes((prev) =>
        prev.map((p) => ({ ...p, is_active: p.id === id }))
      );
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/client/palettes/${id}`, { method: "DELETE" });
    if (res.ok) {
      setSavedPalettes((prev) => prev.filter((p) => p.id !== id));
    }
  }

  const shades = palette
    ? { primary: palette.primary, secondary: palette.secondary, accent: palette.accent }
    : null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6">
        {/* ── Panel kiri: Color Picker ── */}
        <div className="space-y-4">
          <div className="bg-white rounded-xl border p-5 space-y-4">
            <p className="font-medium text-sm">Pilih Warna Utama</p>

            {/* Picker */}
            <div className="[&_.react-colorful]:w-full [&_.react-colorful]:rounded-lg [&_.react-colorful__saturation]:rounded-t-lg [&_.react-colorful__last-control]:rounded-b-lg">
              <HexColorPicker color={pickerColor} onChange={handlePickerChange} />
            </div>

            {/* Hex input */}
            <div className="flex gap-2 items-center">
              <div
                className="h-9 w-9 rounded-lg border shrink-0 transition-colors"
                style={{ backgroundColor: pickerColor }}
              />
              <Input
                value={hexInput}
                onChange={(e) => handleHexInput(e.target.value)}
                placeholder="#000000"
                className="font-mono uppercase"
                maxLength={7}
              />
            </div>

            {/* Preset warna */}
            <div>
              <p className="text-xs text-muted-foreground mb-2">Warna preset</p>
              <div className="flex flex-wrap gap-2">
                {PRESET_COLORS.map((hex) => (
                  <button
                    key={hex}
                    onClick={() => applyColor(hex)}
                    className={cn(
                      "h-7 w-7 rounded-md border-2 transition-transform hover:scale-110",
                      pickerColor.toLowerCase() === hex.toLowerCase()
                        ? "border-gray-900 scale-110"
                        : "border-transparent"
                    )}
                    style={{ backgroundColor: hex }}
                    title={hex}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Warna utilitas */}
          {palette && (
            <div className="bg-white rounded-xl border p-5 space-y-3">
              <p className="font-medium text-sm">Warna Utilitas</p>
              {[
                { label: "Background", value: palette.background },
                { label: "Surface", value: palette.surface },
                { label: "Text", value: palette.text },
                { label: "Text Muted", value: palette.textMuted },
              ].map(({ label, value }) => (
                <button
                  key={label}
                  onClick={() => copyHex(value)}
                  className="flex items-center justify-between w-full group"
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className="h-7 w-7 rounded-md border"
                      style={{ backgroundColor: value }}
                    />
                    <span className="text-sm">{label}</span>
                  </div>
                  <span className="text-xs font-mono text-muted-foreground group-hover:text-gray-900 transition-colors">
                    {copiedHex === value ? (
                      <span className="text-green-600 flex items-center gap-1">
                        <Check className="h-3 w-3" /> Disalin
                      </span>
                    ) : value.toUpperCase()}
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Save button */}
          <div className="space-y-2">
            {saveError && <p className="text-xs text-red-600">{saveError}</p>}
            <Button
              className="w-full gap-2"
              onClick={handleSave}
              disabled={saving || !palette}
            >
              <Save className="h-4 w-4" />
              {saving ? "Menyimpan..." : "Simpan Palet"}
            </Button>
            <p className="text-xs text-center text-muted-foreground">
              Tersimpan: {savedPalettes.length}/5
            </p>
          </div>
        </div>

        {/* ── Panel kanan: Preview Palet ── */}
        <div className="bg-white rounded-xl border p-5 space-y-5">
          <p className="font-medium text-sm">Preview Palet</p>

          {shades ? (
            <div className="space-y-4">
              {COLOR_ROLES.map(({ key, label }) => {
                const colorShades = shades[key];
                return (
                  <div key={key}>
                    <p className="text-xs text-muted-foreground mb-2 font-medium">{label}</p>
                    <div className="grid grid-cols-10 gap-1">
                      {SHADE_KEYS.map((shade) => {
                        const hex = colorShades[shade];
                        const contrastText = getContrastText(hex);
                        return (
                          <button
                            key={shade}
                            onClick={() => copyHex(hex)}
                            className="group relative flex flex-col items-center gap-1"
                            title={`${label} ${shade}: ${hex}`}
                          >
                            <div
                              className="w-full aspect-square rounded-md border transition-transform group-hover:scale-110 group-hover:shadow-md"
                              style={{ backgroundColor: hex }}
                            >
                              {copiedHex === hex && (
                                <div className="absolute inset-0 flex items-center justify-center">
                                  <Check className="h-3 w-3" style={{ color: contrastText }} />
                                </div>
                              )}
                            </div>
                            <span className="text-[9px] text-muted-foreground leading-none">{shade}</span>
                          </button>
                        );
                      })}
                    </div>
                    {/* Hex values row */}
                    <div className="grid grid-cols-10 gap-1 mt-1">
                      {SHADE_KEYS.map((shade) => (
                        <p key={shade} className="text-[8px] text-center text-muted-foreground font-mono truncate">
                          {colorShades[shade].replace("#", "")}
                        </p>
                      ))}
                    </div>
                  </div>
                );
              })}

              {/* Contoh penggunaan */}
              <Separator />
              <div>
                <p className="text-xs text-muted-foreground mb-3 font-medium">Contoh Penggunaan</p>
                <div
                  className="rounded-lg p-4 space-y-3"
                  style={{ backgroundColor: palette!.background }}
                >
                  <div
                    className="rounded-md p-3 flex items-center justify-between"
                    style={{ backgroundColor: palette!.surface, border: `1px solid ${palette!.primary["200"]}` }}
                  >
                    <span className="text-sm font-medium" style={{ color: palette!.text }}>
                      Judul Halaman
                    </span>
                    <button
                      className="text-xs px-3 py-1.5 rounded-md font-medium"
                      style={{
                        backgroundColor: palette!.primary["500"],
                        color: getContrastText(palette!.primary["500"]),
                      }}
                    >
                      Tombol
                    </button>
                  </div>
                  <p className="text-xs" style={{ color: palette!.textMuted }}>
                    Ini adalah teks deskripsi dengan warna muted yang nyaman dibaca.
                  </p>
                  <div className="flex gap-2">
                    <span
                      className="text-xs px-2 py-0.5 rounded-full font-medium"
                      style={{
                        backgroundColor: palette!.secondary["100"],
                        color: palette!.secondary["700"],
                      }}
                    >
                      Badge Secondary
                    </span>
                    <span
                      className="text-xs px-2 py-0.5 rounded-full font-medium"
                      style={{
                        backgroundColor: palette!.accent["100"],
                        color: palette!.accent["700"],
                      }}
                    >
                      Badge Accent
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Pilih warna untuk melihat preview.</p>
          )}
        </div>
      </div>

      {/* ── Palet Tersimpan ── */}
      {savedPalettes.length > 0 && (
        <div className="bg-white rounded-xl border p-5">
          <p className="font-medium text-sm mb-4">Palet Tersimpan</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {savedPalettes.map((saved) => {
              const pal = saved.palette as Record<string, Record<string, string>>;
              const swatchShades = ["400", "500", "600"];
              return (
                <div
                  key={saved.id}
                  className={cn(
                    "rounded-lg border p-3 space-y-3 transition-shadow",
                    saved.is_active && "border-blue-400 ring-1 ring-blue-300"
                  )}
                >
                  {/* Swatch preview */}
                  <div className="flex gap-1">
                    {(["primary", "secondary", "accent"] as const).map((role) =>
                      pal[role] ? swatchShades.map((shade) => (
                        <div
                          key={`${role}-${shade}`}
                          className="h-6 flex-1 first:rounded-l-md last:rounded-r-md"
                          style={{ backgroundColor: pal[role][shade] }}
                        />
                      )) : null
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <div
                        className="h-4 w-4 rounded-sm border"
                        style={{ backgroundColor: saved.primary_color }}
                      />
                      <span className="text-xs font-mono text-muted-foreground">
                        {saved.primary_color.toUpperCase()}
                      </span>
                      {saved.is_active && (
                        <Badge className="text-[10px] px-1.5 py-0 bg-blue-100 text-blue-700 hover:bg-blue-100">
                          Aktif
                        </Badge>
                      )}
                    </div>

                    <div className="flex gap-1">
                      {!saved.is_active && (
                        <button
                          onClick={() => handleSetActive(saved.id)}
                          className="p-1 rounded hover:bg-blue-50 text-muted-foreground hover:text-blue-600 transition-colors"
                          title="Jadikan aktif"
                        >
                          <Star className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(saved.id)}
                        className="p-1 rounded hover:bg-red-50 text-muted-foreground hover:text-red-600 transition-colors"
                        title="Hapus palet"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
