import AppLayout from "../components/AppLayout";
import { Button } from "../components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Textarea } from "../components/ui/textarea";
import { trpc } from "../../main";
import { Calendar, CheckCircle, Clock, Plus, Trash2, XCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const STATUS_CONFIG = {
  agendado: { label: "Agendado", color: "oklch(0.65 0.15 195)", icon: Clock },
  realizado: { label: "Realizado", color: "oklch(0.55 0.15 145)", icon: CheckCircle },
  cancelado: { label: "Cancelado", color: "oklch(0.55 0.20 25)", icon: XCircle },
};

export default function Appointments() {
  const utils = trpc.useUtils();
  const { data: appointmentsData, isLoading } = trpc.appointments.list.useQuery({});
  const { data: propertiesData } = trpc.properties.list.useQuery({});
  const { data: leadsData } = trpc.leads.list.useQuery({});
  const { data: usersData } = trpc.users.list.useQuery();

  const createAppointment = trpc.appointments.create.useMutation({
    onSuccess: () => {
      utils.appointments.list.invalidate();
      utils.dashboard.stats.invalidate();
      setCreateOpen(false);
      resetForm();
      toast.success("Visita agendada com sucesso!");
    },
    onError: (e) => toast.error(e.message),
  });

  const updateAppointment = trpc.appointments.update.useMutation({
    onSuccess: () => {
      utils.appointments.list.invalidate();
      utils.dashboard.stats.invalidate();
      toast.success("Agendamento atualizado!");
    },
    onError: (e) => toast.error(e.message),
  });

  const deleteAppointment = trpc.appointments.delete.useMutation({
    onSuccess: () => {
      utils.appointments.list.invalidate();
      utils.dashboard.stats.invalidate();
      toast.success("Agendamento removido!");
    },
    onError: (e) => toast.error(e.message),
  });

  const [createOpen, setCreateOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState("all");

  const [form, setForm] = useState({
    title: "",
    propertyId: "",
    leadId: "",
    assignedTo: "",
    scheduledAt: "",
    duration: "60",
    notes: "",
  });

  const resetForm = () =>
    setForm({ title: "", propertyId: "", leadId: "", assignedTo: "", scheduledAt: "", duration: "60", notes: "" });

  const filtered = (appointmentsData ?? []).filter(
    (a) => filterStatus === "all" || a.appointment.status === filterStatus
  );

  const grouped = filtered.reduce((acc, item) => {
    const date = new Date(item.appointment.scheduledAt).toLocaleDateString("pt-BR", {
      weekday: "long", day: "2-digit", month: "long",
    });
    if (!acc[date]) acc[date] = [];
    acc[date].push(item);
    return acc;
  }, {} as Record<string, typeof filtered>);

  return (
    <AppLayout>
      <div className="p-6 max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold mb-1" style={{ fontFamily: "'Syne', sans-serif", color: "oklch(0.95 0.005 220)" }}>
              Agendamentos
            </h1>
            <p className="text-sm" style={{ color: "oklch(0.55 0.01 220)" }}>
              {appointmentsData?.filter((a) => a.appointment.status === "agendado").length ?? 0} visitas pendentes
            </p>
          </div>
          <Button
            onClick={() => setCreateOpen(true)}
            className="gap-2"
            style={{ background: "oklch(0.55 0.15 145)", color: "oklch(0.10 0.015 220)" }}
          >
            <Plus size={16} />
            Agendar Visita
          </Button>
        </div>

        {/* Filter */}
        <div className="flex gap-2 mb-6">
          {[{ value: "all", label: "Todos" }, ...Object.entries(STATUS_CONFIG).map(([k, v]) => ({ value: k, label: v.label }))].map((s) => (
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

        {/* Calendar list */}
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="rounded-xl animate-pulse" style={{ background: "oklch(0.13 0.018 220)", height: "100px" }} />
            ))}
          </div>
        ) : Object.keys(grouped).length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20" style={{ color: "oklch(0.40 0.01 220)" }}>
            <Calendar size={40} className="mb-3 opacity-30" />
            <p className="text-sm">Nenhum agendamento encontrado</p>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(grouped).map(([date, items]) => (
              <div key={date}>
                <h3 className="text-xs font-semibold uppercase tracking-wider mb-3 capitalize" style={{ color: "oklch(0.55 0.01 220)" }}>
                  {date}
                </h3>
                <div className="space-y-2">
                  {items.map((item) => {
                    const a = item.appointment;
                    const cfg = STATUS_CONFIG[a.status];
                    const Icon = cfg.icon;
                    const time = new Date(a.scheduledAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
                    return (
                      <div
                        key={a.id}
                        className="rounded-xl p-4 flex items-start gap-4"
                        style={{
                          background: "oklch(0.13 0.018 220)",
                          border: "1px solid oklch(0.22 0.02 220)",
                          borderLeft: `3px solid ${cfg.color}`,
                        }}
                      >
                        <div className="flex-shrink-0 text-center">
                          <p className="text-lg font-bold" style={{ fontFamily: "'Syne', sans-serif", color: cfg.color }}>
                            {time}
                          </p>
                          <p className="text-xs" style={{ color: "oklch(0.45 0.01 220)" }}>{a.duration}min</p>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <Icon size={14} style={{ color: cfg.color, flexShrink: 0 }} />
                            <p className="text-sm font-semibold truncate" style={{ color: "oklch(0.90 0.005 220)" }}>{a.title}</p>
                          </div>
                          {item.property?.title && (
                            <p className="text-xs truncate" style={{ color: "oklch(0.55 0.01 220)" }}>
                              {item.property.title} — {item.property.address}
                            </p>
                          )}
                          {item.assignee?.name && (
                            <p className="text-xs mt-1" style={{ color: "oklch(0.45 0.01 220)" }}>
                              Corretor: {item.assignee.name}
                            </p>
                          )}
                          {a.notes && (
                            <p className="text-xs mt-1" style={{ color: "oklch(0.45 0.01 220)" }}>{a.notes}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          {a.status === "agendado" && (
                            <>
                              <button
                                onClick={() => updateAppointment.mutate({ id: a.id, status: "realizado" })}
                                className="text-xs px-2 py-1 rounded"
                                style={{ background: "oklch(0.55 0.15 145 / 0.15)", color: "oklch(0.55 0.15 145)" }}
                              >
                                Realizado
                              </button>
                              <button
                                onClick={() => updateAppointment.mutate({ id: a.id, status: "cancelado" })}
                                className="text-xs px-2 py-1 rounded"
                                style={{ background: "oklch(0.55 0.20 25 / 0.15)", color: "oklch(0.55 0.20 25)" }}
                              >
                                Cancelar
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => { if (confirm("Remover agendamento?")) deleteAppointment.mutate({ id: a.id }); }}
                            className="w-7 h-7 flex items-center justify-center rounded"
                            style={{ color: "oklch(0.45 0.01 220)", background: "oklch(0.16 0.018 220)" }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent style={{ background: "oklch(0.13 0.018 220)", border: "1px solid oklch(0.22 0.02 220)", color: "oklch(0.95 0.005 220)" }}>
          <DialogHeader>
            <DialogTitle style={{ fontFamily: "'Syne', sans-serif" }}>Agendar Visita</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label className="text-xs mb-1 block" style={{ color: "oklch(0.70 0.01 220)" }}>Título *</Label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Visita ao imóvel" style={{ background: "oklch(0.16 0.018 220)", border: "1px solid oklch(0.22 0.02 220)", color: "oklch(0.95 0.005 220)" }} />
            </div>
            <div>
              <Label className="text-xs mb-1 block" style={{ color: "oklch(0.70 0.01 220)" }}>Imóvel</Label>
              <Select value={form.propertyId} onValueChange={(v) => setForm({ ...form, propertyId: v })}>
                <SelectTrigger style={{ background: "oklch(0.16 0.018 220)", border: "1px solid oklch(0.22 0.02 220)", color: "oklch(0.95 0.005 220)" }}>
                  <SelectValue placeholder="Selecionar imóvel" />
                </SelectTrigger>
                <SelectContent>
                  {(propertiesData ?? []).map((p) => (
                    <SelectItem key={p.property.id} value={String(p.property.id)}>
                      {p.property.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs mb-1 block" style={{ color: "oklch(0.70 0.01 220)" }}>Data e Hora *</Label>
                <Input
                  type="datetime-local"
                  value={form.scheduledAt}
                  onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })}
                  style={{ background: "oklch(0.16 0.018 220)", border: "1px solid oklch(0.22 0.02 220)", color: "oklch(0.95 0.005 220)" }}
                />
              </div>
              <div>
                <Label className="text-xs mb-1 block" style={{ color: "oklch(0.70 0.01 220)" }}>Duração (min)</Label>
                <Input
                  type="number"
                  value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: e.target.value })}
                  style={{ background: "oklch(0.16 0.018 220)", border: "1px solid oklch(0.22 0.02 220)", color: "oklch(0.95 0.005 220)" }}
                />
              </div>
            </div>
            <div>
              <Label className="text-xs mb-1 block" style={{ color: "oklch(0.70 0.01 220)" }}>Corretor Responsável</Label>
              <Select value={form.assignedTo} onValueChange={(v) => setForm({ ...form, assignedTo: v })}>
                <SelectTrigger style={{ background: "oklch(0.16 0.018 220)", border: "1px solid oklch(0.22 0.02 220)", color: "oklch(0.95 0.005 220)" }}>
                  <SelectValue placeholder="Selecionar corretor" />
                </SelectTrigger>
                <SelectContent>
                  {(usersData ?? []).map((u) => (
                    <SelectItem key={u.id} value={String(u.id)}>{u.name ?? u.email ?? "Usuário"}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs mb-1 block" style={{ color: "oklch(0.70 0.01 220)" }}>Observações</Label>
              <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} placeholder="Informações adicionais..." style={{ background: "oklch(0.16 0.018 220)", border: "1px solid oklch(0.22 0.02 220)", color: "oklch(0.95 0.005 220)" }} />
            </div>
            <Button
              className="w-full"
              disabled={!form.title || !form.scheduledAt || createAppointment.isPending}
              onClick={() =>
                createAppointment.mutate({
                  title: form.title,
                  propertyId: form.propertyId ? parseInt(form.propertyId) : undefined,
                  leadId: form.leadId ? parseInt(form.leadId) : undefined,
                  assignedTo: form.assignedTo ? parseInt(form.assignedTo) : undefined,
                  scheduledAt: new Date(form.scheduledAt).getTime(),
                  duration: parseInt(form.duration) || 60,
                  notes: form.notes || undefined,
                })
              }
              style={{ background: "oklch(0.55 0.15 145)", color: "oklch(0.10 0.015 220)" }}
            >
              {createAppointment.isPending ? "Agendando..." : "Agendar Visita"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
