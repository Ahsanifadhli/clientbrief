import { auth } from "@/lib/auth";
import { supabase } from "@/lib/db";
import RequirementForm from "@/components/client/requirement-form";

async function getRequirement(clientId: string) {
  const { data } = await supabase
    .from("requirements")
    .select("*, features(*)")
    .eq("client_id", clientId)
    .maybeSingle();
  return data;
}

export default async function RequirementPage() {
  const session = await auth();
  const clientId = (session?.user as { clientId?: string }).clientId!;
  const requirement = await getRequirement(clientId);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Formulir Kebutuhan Website</h1>
        <p className="text-muted-foreground">
          Isi semua informasi di bawah ini. Data tersimpan otomatis sebagai draft.
        </p>
      </div>
      <RequirementForm initialData={requirement} />
    </div>
  );
}
