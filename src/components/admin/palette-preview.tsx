import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Palette } from "lucide-react";

type PaletteRow = {
  id: string;
  primary_color: string;
  palette: Record<string, unknown>;
  is_active: boolean;
} | null;

const ROLES = [
  { key: "primary",   label: "Primary" },
  { key: "secondary", label: "Secondary" },
  { key: "accent",    label: "Accent" },
];
const SHADES = ["100", "300", "500", "700", "900"];

export default function PalettePreview({
  palette,
  clientId: _clientId,
}: {
  palette: PaletteRow;
  clientId: string;
}) {
  if (!palette) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Palette className="h-4 w-4" /> Palet Warna
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Klien belum menyimpan palet warna.</p>
        </CardContent>
      </Card>
    );
  }

  const pal = palette.palette as Record<string, Record<string, string>>;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2">
          <Palette className="h-4 w-4" /> Palet Warna Pilihan
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Primary color chip */}
        <div className="flex items-center gap-2">
          <div
            className="h-6 w-6 rounded-md border"
            style={{ backgroundColor: palette.primary_color }}
          />
          <span className="text-xs font-mono text-muted-foreground">
            {palette.primary_color.toUpperCase()}
          </span>
          {palette.is_active && (
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-blue-100 text-blue-700 font-medium">
              Aktif
            </span>
          )}
        </div>

        {/* Shade grid per role */}
        {ROLES.map(({ key, label }) => {
          const shades = pal[key];
          if (!shades) return null;
          return (
            <div key={key}>
              <p className="text-[10px] text-muted-foreground mb-1 font-medium uppercase tracking-wide">
                {label}
              </p>
              <div className="flex gap-1">
                {SHADES.map((shade) => (
                  <div
                    key={shade}
                    className="flex-1 h-7 rounded-md border"
                    style={{ backgroundColor: shades[shade] }}
                    title={`${label} ${shade}: ${shades[shade]}`}
                  />
                ))}
              </div>
            </div>
          );
        })}

        {/* Utilitas */}
        {(pal.background || pal.text) && (
          <div className="pt-1 border-t space-y-1.5">
            {[
              { key: "background", label: "Background" },
              { key: "surface",    label: "Surface" },
              { key: "text",       label: "Text" },
            ].map(({ key, label }) => {
              const hex = pal[key] as unknown as string;
              if (!hex) return null;
              return (
                <div key={key} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-4 w-4 rounded border" style={{ backgroundColor: hex }} />
                    <span className="text-xs text-muted-foreground">{label}</span>
                  </div>
                  <span className="text-[10px] font-mono text-muted-foreground">
                    {(hex as string).toUpperCase()}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
