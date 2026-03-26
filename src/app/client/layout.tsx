import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import ClientSidebar from "@/components/client/sidebar";

export default async function ClientLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  const user = session?.user as { role?: string; projectName?: string } | undefined;

  if (!session || user?.role !== "client") redirect("/login");

  return (
    <div className="flex min-h-screen bg-gray-50">
      <ClientSidebar projectName={user?.projectName} />
      <main className="flex-1 min-w-0 p-3 md:p-8 overflow-auto pb-20 md:pb-8">{children}</main>
    </div>
  );
}
