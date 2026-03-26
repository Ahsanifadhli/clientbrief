import { auth } from "@/lib/auth";
import { supabase } from "@/lib/db";
import ColorGenerator from "@/components/client/color-generator";

async function getPalettes(clientId: string) {
  const { data } = await supabase
    .from("color_palettes")
    .select("*")
    .eq("client_id", clientId)
    .order("saved_at", { ascending: false });
  return data ?? [];
}

export default async function ColorsPage() {
  const session = await auth();
  const clientId = (session?.user as { clientId?: string }).clientId!;
  const palettes = await getPalettes(clientId);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Generator Palet Warna</h1>
        <p className="text-muted-foreground">
          Pilih warna utama dan sistem akan membuat palet lengkap secara otomatis.
        </p>
      </div>
      <ColorGenerator initialPalettes={palettes} />
    </div>
  );
}
