"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"client" | "admin">("client");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const result = await signIn("credentials", {
      redirect: false,
      loginType: tab,
      password,
      username: tab === "admin" ? username : "",
    });

    setLoading(false);

    if (result?.error) {
      setError("Password salah atau akun tidak ditemukan.");
      return;
    }

    router.push(tab === "admin" ? "/admin/dashboard" : "/client/dashboard");
    router.refresh();
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">ClientBrief</CardTitle>
          <CardDescription>Platform Requirement Gathering</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Tab switcher */}
          <div className="flex rounded-lg border p-1 mb-6 gap-1">
            <button
              type="button"
              onClick={() => { setTab("client"); setError(""); }}
              className={`flex-1 py-1.5 text-sm rounded-md transition-colors ${
                tab === "client" ? "bg-white shadow font-medium" : "text-muted-foreground"
              }`}
            >
              Portal Klien
            </button>
            <button
              type="button"
              onClick={() => { setTab("admin"); setError(""); }}
              className={`flex-1 py-1.5 text-sm rounded-md transition-colors ${
                tab === "admin" ? "bg-white shadow font-medium" : "text-muted-foreground"
              }`}
            >
              Portal Admin
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {tab === "admin" && (
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  required
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="password">
                {tab === "client" ? "Password Proyek" : "Password"}
              </Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={tab === "client" ? "Masukkan password dari admin" : "••••••••"}
                required
              />
            </div>

            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Memverifikasi..." : "Masuk"}
            </Button>
          </form>

          {tab === "client" && (
            <p className="text-xs text-muted-foreground text-center mt-4">
              Password diberikan oleh tim developer
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
