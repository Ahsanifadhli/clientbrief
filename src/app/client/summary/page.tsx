import { auth } from "@/lib/auth";
import { supabase } from "@/lib/db";
import { notFound } from "next/navigation";
import Link from "next/link";
import { buttonVariants } from "@/lib/button-variants";
import RequirementSummary from "@/components/client/requirement-summary";
import { ClipboardList } from "lucide-react";
import { Card } from "@/components/ui/card";

async function getRequirement(clientId: string) {
  const { data } = await supabase
    .from("requirements")
    .select("*, features(*)")
    .eq("client_id", clientId)
    .maybeSingle();
  return data;
}

export default async function SummaryPage() {
  const session = await auth();
  const user = session?.user as { clientId?: string; projectName?: string };
  const requirement = await getRequirement(user.clientId!);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Ringkasan Kebutuhan</h1>
        <p className="text-muted-foreground">
          Detail requirement yang kamu kirimkan beserta status review setiap fitur.
        </p>
      </div>

      {!requirement || requirement.status === "draft" ? (
        <Card>
          <div className="flex flex-col items-center justify-center py-16 text-center px-4">
            <ClipboardList className="h-10 w-10 text-muted-foreground mb-3" />
            <p className="font-medium">Formulir belum disubmit</p>
            <p className="text-sm text-muted-foreground mt-1 mb-4">
              Lengkapi dan submit formulir kebutuhan terlebih dahulu untuk melihat ringkasan.
            </p>
            <Link href="/client/requirement" className={buttonVariants({ size: "sm" })}>
              Isi Formulir
            </Link>
          </div>
        </Card>
      ) : (
        <RequirementSummary requirement={requirement} />
      )}
    </div>
  );
}
