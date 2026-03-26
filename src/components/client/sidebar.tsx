"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { LayoutDashboard, ClipboardList, Palette, GitBranch, LogOut, FileSearch } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const navItems = [
  { href: "/client/dashboard",   label: "Dashboard",          shortLabel: "Home",     icon: LayoutDashboard },
  { href: "/client/requirement", label: "Kebutuhan Website",  shortLabel: "Form",     icon: ClipboardList },
  { href: "/client/summary",     label: "Ringkasan & Review", shortLabel: "Review",   icon: FileSearch },
  { href: "/client/colors",      label: "Palet Warna",        shortLabel: "Warna",    icon: Palette },
  { href: "/client/timeline",    label: "Timeline",           shortLabel: "Timeline", icon: GitBranch },
];

export default function ClientSidebar({ projectName }: { projectName?: string }) {
  const pathname = usePathname();

  return (
    <>
      {/* ── Desktop sidebar (≥ md) ── */}
      <aside className="hidden md:flex w-60 bg-white border-r flex-col shrink-0">
        <div className="px-6 py-5 border-b">
          <p className="font-bold text-lg tracking-tight">ClientBrief</p>
          <p className="text-xs text-muted-foreground truncate">{projectName ?? "Portal Klien"}</p>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href}>
              <span
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors",
                  pathname.startsWith(href)
                    ? "bg-gray-100 font-medium text-gray-900"
                    : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </span>
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t">
          <Button
            variant="ghost"
            className="w-full justify-start gap-3 text-gray-500"
            onClick={() => signOut({ callbackUrl: "/login" })}
          >
            <LogOut className="h-4 w-4" />
            Keluar
          </Button>
        </div>
      </aside>

      {/* ── Mobile bottom nav (< md) ── */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t flex items-stretch">
        {navItems.map(({ href, shortLabel, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex-1 flex flex-col items-center justify-center py-2 gap-0.5 min-w-0 transition-colors",
                active ? "text-blue-600" : "text-gray-400 hover:text-gray-700"
              )}
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span className="text-[9px] font-medium leading-none truncate w-full text-center px-0.5">
                {shortLabel}
              </span>
            </Link>
          );
        })}
        <button
          className="flex-1 flex flex-col items-center justify-center py-2 gap-0.5 min-w-0 text-gray-400 hover:text-gray-700 transition-colors"
          onClick={() => signOut({ callbackUrl: "/login" })}
        >
          <LogOut className="h-5 w-5 shrink-0" />
          <span className="text-[9px] font-medium leading-none">Keluar</span>
        </button>
      </nav>
    </>
  );
}
