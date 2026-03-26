"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Plus, Copy, Check, Eye } from "lucide-react";

type Requirement = { id: string; status: string; submitted_at: string | null };
type Client = {
  id: string;
  name: string;
  project_name: string;
  created_at: string;
  requirements: Requirement[];
};

export default function ClientsTable({ initialClients }: { initialClients: Client[] }) {
  const router = useRouter();
  const [clients, setClients] = useState<Client[]>(initialClients);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [projectName, setProjectName] = useState("");
  const [loading, setLoading] = useState(false);
  const [newClient, setNewClient] = useState<{ name: string; project_name: string; plain_password: string } | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/admin/clients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, project_name: projectName }),
    });
    const data = await res.json();
    setLoading(false);
    if (res.ok) {
      setNewClient(data);
      setClients((prev) => [{ ...data, requirements: [] }, ...prev]);
      setName("");
      setProjectName("");
    }
  }

  function handleCopy(text: string) {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleClose() {
    setOpen(false);
    setNewClient(null);
    setCopied(false);
  }

  function getRequirementStatus(reqs: Requirement[]) {
    if (!reqs || reqs.length === 0) return "Belum diisi";
    const req = reqs[0];
    if (req.status === "submitted") return "Submitted";
    return "Draft";
  }

  function getStatusBadge(reqs: Requirement[]) {
    const status = getRequirementStatus(reqs);
    if (status === "Submitted") return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Submitted</Badge>;
    if (status === "Draft") return <Badge variant="secondary">Draft</Badge>;
    return <Badge variant="outline" className="text-gray-400">Belum diisi</Badge>;
  }

  return (
    <>
      <div className="flex justify-end mb-4">
        <Dialog open={open} onOpenChange={(o) => { if (!o) handleClose(); else setOpen(true); }}>
          <DialogTrigger render={<button className={buttonVariants()} />}>
            <Plus className="h-4 w-4 mr-2" />
            Tambah Klien
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>{newClient ? "Klien Berhasil Dibuat" : "Buat Klien Baru"}</DialogTitle>
            </DialogHeader>

            {!newClient ? (
              <form onSubmit={handleCreate} className="space-y-4 mt-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Nama Klien</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Budi Santoso"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="project">Nama Proyek</Label>
                  <Input
                    id="project"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    placeholder="Website Toko Online XYZ"
                    required
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Button type="button" variant="outline" onClick={handleClose}>Batal</Button>
                  <Button type="submit" disabled={loading}>
                    {loading ? "Membuat..." : "Buat Klien"}
                  </Button>
                </div>
              </form>
            ) : (
              <div className="space-y-4 mt-2">
                <Alert className="border-green-200 bg-green-50">
                  <AlertTitle className="text-green-800">Password hanya ditampilkan sekali!</AlertTitle>
                  <AlertDescription className="text-green-700 text-sm">
                    Salin dan kirimkan password ini ke klien sekarang. Password tidak bisa ditampilkan lagi setelah dialog ditutup.
                  </AlertDescription>
                </Alert>

                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Nama klien</p>
                  <p className="font-medium">{newClient.name}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Nama proyek</p>
                  <p className="font-medium">{newClient.project_name}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Password proyek</p>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 bg-gray-100 rounded px-3 py-2 text-sm font-mono tracking-wider">
                      {newClient.plain_password}
                    </code>
                    <Button
                      size="icon"
                      variant="outline"
                      onClick={() => handleCopy(newClient.plain_password)}
                    >
                      {copied ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>

                <Button className="w-full" onClick={handleClose}>Selesai</Button>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>

      {/* ── Mobile card list (< md) ── */}
      <div className="md:hidden space-y-2">
        {clients.length === 0 ? (
          <Card>
            <div className="text-center text-muted-foreground py-10 text-sm">
              Belum ada klien. Tambahkan klien pertama kamu.
            </div>
          </Card>
        ) : (
          clients.map((client) => (
            <Card key={client.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium truncate">{client.name}</p>
                  <p className="text-sm text-muted-foreground truncate">{client.project_name}</p>
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    {getStatusBadge(client.requirements)}
                    <span className="text-xs text-muted-foreground">
                      {new Date(client.created_at).toLocaleDateString("id-ID", {
                        day: "numeric", month: "short", year: "numeric",
                      })}
                    </span>
                  </div>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  className="shrink-0"
                  onClick={() => router.push(`/admin/clients/${client.id}`)}
                >
                  <Eye className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* ── Desktop table (≥ md) ── */}
      <Card className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nama Klien</TableHead>
              <TableHead>Nama Proyek</TableHead>
              <TableHead>Status Requirement</TableHead>
              <TableHead>Tanggal Dibuat</TableHead>
              <TableHead className="w-16"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {clients.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground py-10">
                  Belum ada klien. Tambahkan klien pertama kamu.
                </TableCell>
              </TableRow>
            ) : (
              clients.map((client) => (
                <TableRow key={client.id}>
                  <TableCell className="font-medium">{client.name}</TableCell>
                  <TableCell>{client.project_name}</TableCell>
                  <TableCell>{getStatusBadge(client.requirements)}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(client.created_at).toLocaleDateString("id-ID", {
                      day: "numeric", month: "short", year: "numeric",
                    })}
                  </TableCell>
                  <TableCell>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => router.push(`/admin/clients/${client.id}`)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </>
  );
}
