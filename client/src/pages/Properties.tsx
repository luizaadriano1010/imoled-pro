import AppLayout from "../components/AppLayout";
import { PhotoGallery } from "@/components/PhotoGallery";
import { PhotoUploader } from "@/components/PhotoUploader";
import { Button } from "../components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Textarea } from "../components/ui/textarea";
import { trpc } from "../../main";
import { Bath, Bed, Building2, Car, MapPin, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const PROPERTY_STATUS = [
  { value: "disponível", label: "Disponível", color: "oklch(0.55 0.15 145)" },
  { value: "em negociação", label: "Em Negociação", color: "oklch(0.65 0.18 40)" },
  { value: "vendido", label: "Vendido", color: "oklch(0.65 0.15 195)" },
  { value: "alugado", label: "Alugado", color: "oklch(0.65 0.15 280)" },
  { value: "inativo", label: "Inativo", color: "oklch(0.45 0.01 220)" },
];

function StatusBadge({ status }: { status: string }) {
  const s = PROPERTY_STATUS.find((ps) => ps.value === status);
  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize"
      style={{
        background: `${s?.color ?? "oklch(0.55 0.01 220)"}20`,
        color: s?.color ?? "oklch(0.55 0.01 220)",
        border: `1px solid ${s?.color ?? "oklch(0.55 0.01 220)"}40`,
      }}
    >
      {s?.label ?? status}
    </span>
  );
}

const TYPE_ICONS: Record<string, string> = {
  casa: "🏠",
  apartamento: "🏢",
  terreno: "🌿",
  comercial: "🏪",
  outro: "🏗️",
};

const formatCurrency = (v: any) => {
  if (!v) return "-";
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(Number(v));
};

const EMPTY_FORM = {
  title: "",
  type: "casa" as const,
  address: "",
  neighborhood: "",
  city: "",
  state: "",
  zipCode: "",
  value: "",
  area: "",
  bedrooms: "",
  bathrooms: "",
  parkingSpots: "",
  description: "",
  status: "disponível",
  assignedTo: "",
  photos: [] as string[],
};

export default function Properties() {
  const utils = trpc.useUtils();
  const { data: propertiesData, isLoading } = trpc.properties.list.useQuery({});
  const { data: usersData } = trpc.users.list.useQuery();

  const createProperty = trpc.properties.create.useMutation({
    onSuccess: () => {
      utils.properties.list.invalidate();
      utils.dashboard.stats.invalidate();
      setCreateOpen(false);
      setForm(EMPTY_FORM);
      toast.success("Imóvel cadastrado com sucesso!");
    },
    onError: (e) => toast.error(e.message),
  });

  const updateProperty = trpc.properties.update.useMutation({
    onSuccess: () => {
      utils.properties.list.invalidate();
      toast.success("Imóvel atualizado!");
    },
    onError: (e) => toast.error(e.message),
  });

  const deleteProperty = trpc.properties.delete.useMutation({
    onSuccess: () => {
      utils.properties.list.invalidate();
      utils.dashboard.stats.invalidate();
      toast.success("Imóvel removido!");
    },
    onError: (e) => toast.error(e.message),
  });

  const [createOpen, setCreateOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState("all");
  const [form, setForm] = useState(EMPTY_FORM);

  const filtered = (propertiesData ?? []).filter(
    (p) => filterStatus === "all" || p.property.status === filterStatus
  );

  const handleSubmit = () => {
    createProperty.mutate({
      title: form.title,
      type: form.type,
      address: form.address,
      neighborhood: form.neighborhood || undefined,
      city: form.city || undefined,
      state: form.state || undefined,
      zipCode: form.zipCode || undefined,
      value: form.value || undefined,
      area: form.area || undefined,
      bedrooms: form.bedrooms ? parseInt(form.bedrooms) : undefined,
      bathrooms: form.bathrooms ? parseInt(form.bathrooms) : undefined,
      parkingSpots: form.parkingSpots ? parseInt(form.parkingSpots) : undefined,
      description: form.description || undefined,
      status: form.status as any,
      assignedTo: form.assignedTo ? parseInt(form.assignedTo) : undefined,
      photos: form.photos.length > 0 ? form.photos : undefined,
    });
  };

  return (
    <AppLayout>
      <div className="p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold mb-1" style={{ fontFamily: "'Syne', sans-serif", color: "oklch(0.95 0.005 220)" }}>
              Imóveis
            </h1>
            <p className="text-sm" style={{ color: "oklch(0.55 0.01 220)" }}>
              {propertiesData?.length ?? 0} imóveis na carteira
            </p>
          </div>
          <Button
            onClick={() => setCreateOpen(true)}
            className="gap-2"
            style={{ background: "oklch(0.60 0.18 40)", color: "oklch(0.10 0.015 220)" }}
          >
            <Plus size={16} />
            Novo Imóvel
          </Button>
        </div>

        {/* Filter */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {[{ value: "all", label: "Todos" }, ...PROPERTY_STATUS].map((s) => (
            <button
              key={s.value}
              onClick={() => setFilterStatus(s.value)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
              style={{
                background: filterStatus === s.value ? "oklch(0.65 0.15 195 / 0.15)" : "oklch(0.13 0.018 220)",
                color: filterStatus === s.value ? "oklch(0.65 0.15 195)" : "oklch(0.55 0.01 220)",
                border: `1px solid ${filterStatus === s.value ? "oklch(0.65 0.15 195 / 0.4)" : "oklch(0.22 0.02 220)"}`,
              }}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="rounded-xl animate-pulse" style={{ background: "oklch(0.13 0.018 220)", height: "280px" }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20" style={{ color: "oklch(0.40 0.01 220)" }}>
            <Building2 size={40} className="mb-3 opacity-30" />
            <p className="text-sm">Nenhum imóvel encontrado</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((item) => {
              const p = item.property;
              const photos: string[] = Array.isArray(p.photos) ? p.photos : (p.photos ? JSON.parse(p.photos as string) : []);
              return (
                <div
                  key={p.id}
                  className="rounded-xl overflow-hidden transition-all duration-150 hover:translate-y-[-2px]"
                  style={{
                    background: "oklch(0.13 0.018 220)",
                    border: "1px solid oklch(0.22 0.02 220)",
                    boxShadow: "0 4px 16px oklch(0 0 0 / 0.2)",
                  }}
                >
                  {/* Photo area */}
                  {photos.length > 0 ? (
                    <div className="p-2 pb-0">
                      <PhotoGallery photos={photos} title={p.title} compact />
                    </div>
                  ) : (
                    <div
                      className="h-36 flex items-center justify-center text-4xl"
                      style={{ background: "oklch(0.16 0.018 220)" }}
                    >
                      {TYPE_ICONS[p.type] ?? "🏠"}
                    </div>
                  )}

                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="text-sm font-semibold truncate" style={{ color: "oklch(0.90 0.005 220)" }}>
                        {p.title}
                      </h3>
                      <StatusBadge status={p.status} />
                    </div>

                    <div className="flex items-center gap-1.5 mb-3">
                      <MapPin size={11} style={{ color: "oklch(0.55 0.01 220)", flexShrink: 0 }} />
                      <p className="text-xs truncate" style={{ color: "oklch(0.55 0.01 220)" }}>
                        {p.address}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 mb-3">
                      {p.bedrooms && (
                        <span className="flex items-center gap-1 text-xs" style={{ color: "oklch(0.65 0.01 220)" }}>
                          <Bed size={11} /> {p.bedrooms}
                        </span>
                      )}
                      {p.bathrooms && (
                        <span className="flex items-center gap-1 text-xs" style={{ color: "oklch(0.65 0.01 220)" }}>
                          <Bath size={11} /> {p.bathrooms}
                        </span>
                      )}
                      {p.parkingSpots && (
                        <span className="flex items-center gap-1 text-xs" style={{ color: "oklch(0.65 0.01 220)" }}>
                          <Car size={11} /> {p.parkingSpots}
                        </span>
                      )}
                      {p.area && (
                        <span className="text-xs" style={{ color: "oklch(0.65 0.01 220)" }}>
                          {Number(p.area)}m²
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold" style={{ color: "oklch(0.60 0.18 40)" }}>
                        {formatCurrency(p.value)}
                      </span>
                      <div className="flex gap-1">
                        <Select
                          value={p.status}
                          onValueChange={(v) => updateProperty.mutate({ id: p.id, status: v as any })}
                        >
                          <SelectTrigger className="h-7 text-xs w-auto border-0 px-2" style={{ background: "oklch(0.16 0.018 220)", color: "oklch(0.65 0.15 195)" }}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {PROPERTY_STATUS.map((s) => (
                              <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <button
                          onClick={() => { if (confirm("Remover imóvel?")) deleteProperty.mutate({ id: p.id }); }}
                          className="w-7 h-7 flex items-center justify-center rounded"
                          style={{ color: "oklch(0.55 0.20 25)", background: "oklch(0.16 0.018 220)" }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    {item.assignee?.name && (
                      <p className="text-xs mt-2" style={{ color: "oklch(0.45 0.01 220)" }}>
                        Corretor: {item.assignee.name}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent
          className="max-h-[90vh] overflow-y-auto"
          style={{ background: "oklch(0.13 0.018 220)", border: "1px solid oklch(0.22 0.02 220)", color: "oklch(0.95 0.005 220)", maxWidth: "580px" }}
        >
          <DialogHeader>
            <DialogTitle style={{ fontFamily: "'Syne', sans-serif" }}>Cadastrar Imóvel</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label className="text-xs mb-1 block" style={{ color: "oklch(0.70 0.01 220)" }}>Título *</Label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Casa 3 quartos - Jardins" style={{ background: "oklch(0.16 0.018 220)", border: "1px solid oklch(0.22 0.02 220)", color: "oklch(0.95 0.005 220)" }} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs mb-1 block" style={{ color: "oklch(0.70 0.01 220)" }}>Tipo</Label>
                <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v as any })}>
                  <SelectTrigger style={{ background: "oklch(0.16 0.018 220)", border: "1px solid oklch(0.22 0.02 220)", color: "oklch(0.95 0.005 220)" }}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="casa">Casa</SelectItem>
                    <SelectItem value="apartamento">Apartamento</SelectItem>
                    <SelectItem value="terreno">Terreno</SelectItem>
                    <SelectItem value="comercial">Comercial</SelectItem>
                    <SelectItem value="outro">Outro</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs mb-1 block" style={{ color: "oklch(0.70 0.01 220)" }}>Status</Label>
                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                  <SelectTrigger style={{ background: "oklch(0.16 0.018 220)", border: "1px solid oklch(0.22 0.02 220)", color: "oklch(0.95 0.005 220)" }}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PROPERTY_STATUS.map((s) => (
                      <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label className="text-xs mb-1 block" style={{ color: "oklch(0.70 0.01 220)" }}>Endereço Completo *</Label>
              <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Rua das Flores, 123, Jardins, São Paulo - SP" style={{ background: "oklch(0.16 0.018 220)", border: "1px solid oklch(0.22 0.02 220)", color: "oklch(0.95 0.005 220)" }} />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label className="text-xs mb-1 block" style={{ color: "oklch(0.70 0.01 220)" }}>Bairro</Label>
                <Input value={form.neighborhood} onChange={(e) => setForm({ ...form, neighborhood: e.target.value })} placeholder="Jardins" style={{ background: "oklch(0.16 0.018 220)", border: "1px solid oklch(0.22 0.02 220)", color: "oklch(0.95 0.005 220)" }} />
              </div>
              <div>
                <Label className="text-xs mb-1 block" style={{ color: "oklch(0.70 0.01 220)" }}>Cidade</Label>
                <Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="São Paulo" style={{ background: "oklch(0.16 0.018 220)", border: "1px solid oklch(0.22 0.02 220)", color: "oklch(0.95 0.005 220)" }} />
              </div>
              <div>
                <Label className="text-xs mb-1 block" style={{ color: "oklch(0.70 0.01 220)" }}>UF</Label>
                <Input value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} placeholder="SP" maxLength={2} style={{ background: "oklch(0.16 0.018 220)", border: "1px solid oklch(0.22 0.02 220)", color: "oklch(0.95 0.005 220)" }} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs mb-1 block" style={{ color: "oklch(0.70 0.01 220)" }}>Valor (R$)</Label>
                <Input value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} placeholder="500000" style={{ background: "oklch(0.16 0.018 220)", border: "1px solid oklch(0.22 0.02 220)", color: "oklch(0.95 0.005 220)" }} />
              </div>
              <div>
                <Label className="text-xs mb-1 block" style={{ color: "oklch(0.70 0.01 220)" }}>Área (m²)</Label>
                <Input value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} placeholder="120" style={{ background: "oklch(0.16 0.018 220)", border: "1px solid oklch(0.22 0.02 220)", color: "oklch(0.95 0.005 220)" }} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label className="text-xs mb-1 block" style={{ color: "oklch(0.70 0.01 220)" }}>Quartos</Label>
                <Input type="number" value={form.bedrooms} onChange={(e) => setForm({ ...form, bedrooms: e.target.value })} placeholder="3" style={{ background: "oklch(0.16 0.018 220)", border: "1px solid oklch(0.22 0.02 220)", color: "oklch(0.95 0.005 220)" }} />
              </div>
              <div>
                <Label className="text-xs mb-1 block" style={{ color: "oklch(0.70 0.01 220)" }}>Banheiros</Label>
                <Input type="number" value={form.bathrooms} onChange={(e) => setForm({ ...form, bathrooms: e.target.value })} placeholder="2" style={{ background: "oklch(0.16 0.018 220)", border: "1px solid oklch(0.22 0.02 220)", color: "oklch(0.95 0.005 220)" }} />
              </div>
              <div>
                <Label className="text-xs mb-1 block" style={{ color: "oklch(0.70 0.01 220)" }}>Vagas</Label>
                <Input type="number" value={form.parkingSpots} onChange={(e) => setForm({ ...form, parkingSpots: e.target.value })} placeholder="1" style={{ background: "oklch(0.16 0.018 220)", border: "1px solid oklch(0.22 0.02 220)", color: "oklch(0.95 0.005 220)" }} />
              </div>
            </div>
            <div>
              <Label className="text-xs mb-1 block" style={{ color: "oklch(0.70 0.01 220)" }}>Descrição</Label>
              <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} placeholder="Detalhes do imóvel..." style={{ background: "oklch(0.16 0.018 220)", border: "1px solid oklch(0.22 0.02 220)", color: "oklch(0.95 0.005 220)" }} />
            </div>

            {/* Corretor responsável */}
            {usersData && usersData.length > 0 && (
              <div>
                <Label className="text-xs mb-1 block" style={{ color: "oklch(0.70 0.01 220)" }}>Corretor Responsável</Label>
                <Select value={form.assignedTo} onValueChange={(v) => setForm({ ...form, assignedTo: v })}>
                  <SelectTrigger style={{ background: "oklch(0.16 0.018 220)", border: "1px solid oklch(0.22 0.02 220)", color: "oklch(0.95 0.005 220)" }}>
                    <SelectValue placeholder="Selecionar corretor..." />
                  </SelectTrigger>
                  <SelectContent>
                    {usersData.map((u) => (
                      <SelectItem key={u.id} value={String(u.id)}>{u.name ?? u.email ?? `Usuário ${u.id}`}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Photo upload */}
            <div>
              <Label className="text-xs mb-2 block" style={{ color: "oklch(0.70 0.01 220)" }}>
                Fotos do Imóvel
                <span className="ml-1 opacity-60">(opcional • até 10 fotos)</span>
              </Label>
              <PhotoUploader
                photos={form.photos}
                onChange={(photos) => setForm({ ...form, photos })}
                maxPhotos={10}
                disabled={createProperty.isPending}
              />
            </div>

            <Button
              className="w-full mt-2"
              disabled={!form.title || !form.address || createProperty.isPending}
              onClick={handleSubmit}
              style={{ background: "oklch(0.60 0.18 40)", color: "oklch(0.10 0.015 220)" }}
            >
              {createProperty.isPending ? "Cadastrando..." : "Cadastrar Imóvel"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
