import AppLayout from "../components/AppLayout";
import { WhatsAppButton, WhatsAppTemplatePicker } from "../components/WhatsAppButton";
import { Button } from "../components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Textarea } from "../components/ui/textarea";
import { trpc } from "../../main";
import { MessageSquare, Phone, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const FUNNEL_STAGES = [
  { key: "novo", label: "Novo", color: "oklch(0.65 0.15 240)" },
  { key: "em contato", label: "Em Contato", color: "oklch(0.65 0.15 195)" },
  { key: "visitado", label: "Visitado", color: "oklch(0.65 0.15 280)" },
  { key: "angariado", label: "Angariado", color: "oklch(0.55 0.15 145)" },
  { key: "perdido", label: "Perdido", color: "oklch(0.55 0.20 25)" },
] as const;

type LeadStatus = (typeof FUNNEL_STAGES)[number]["key"];

function StatusBadge({ status }: { status: string }) {
  const stage = FUNNEL_STAGES.find((s) => s.key === status);
  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
      style={{
        background: `${stage?.color ?? "oklch(0.55 0.01 220)"}20`,
        color: stage?.color ?? "oklch(0.55 0.01 220)",
        border: `1px solid ${stage?.color ?? "oklch(0.55 0.01 220)"}40`,
      }}
    >
      {stage?.label ?? status}
    </span>
  );
}

function LeadCard({ lead, onContact, onStatusChange }: {
  lead: any;
  onContact: (lead: any) => void;
  onStatusChange: (id: number, status: LeadStatus) => void;
}) {
  return (
    <div
      className="rounded-lg p-3 mb-2 cursor-default transition-all duration-150 hover:translate-y-[-1px]"
      style={{
        background: "oklch(0.16 0.018 220)",
        border: "1px solid oklch(0.22 0.02 220)",
        boxShadow: "0 2px 8px oklch(0 0 0 / 0.2)",
      }}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0" style={{ background: "oklch(0.65 0.15 195 / 0.15)", color: "oklch(0.65 0.15 195)" }}>
            {lead.lead.ownerName.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-xs font-semibold" style={{ color: "oklch(0.90 0.005 220)" }}>{lead.lead.ownerName}</p>
            {lead.lead.ownerPhone && (
              <p className="text-xs" style={{ color: "oklch(0.55 0.01 220)" }}>{lead.lead.ownerPhone}</p>
            )}
          </div>
        </div>
      </div>

      {lead.lead.propertyAddress && (
        <p className="text-xs mb-2 truncate" style={{ color: "oklch(0.55 0.01 220)" }}>
          {lead.lead.propertyAddress}
        </p>
      )}

      <div className="flex items-center justify-between">
        <Select
          value={lead.lead.status}
          onValueChange={(v) => onStatusChange(lead.lead.id, v as LeadStatus)}
        >
          <SelectTrigger className="h-6 text-xs border-0 p-0 w-auto" style={{ background: "transparent", color: "oklch(0.65 0.15 195)" }}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {FUNNEL_STAGES.map((s) => (
              <SelectItem key={s.key} value={s.key}>{s.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="flex items-center gap-1.5">
          {lead.lead.ownerPhone && (
            <WhatsAppButton
              phone={lead.lead.ownerPhone}
              ownerName={lead.lead.ownerName}
              status={lead.lead.status}
              propertyAddress={lead.lead.propertyAddress}
              leadId={lead.lead.id}
              size="sm"
              variant="icon"
            />
          )}
          <button
            onClick={() => onContact(lead)}
            className="flex items-center gap-1 text-xs px-2 py-1 rounded transition-colors"
            style={{ color: "oklch(0.55 0.01 220)", background: "oklch(0.20 0.02 220)" }}
          >
            <MessageSquare size={11} />
            Contato
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Leads() {
  const utils = trpc.useUtils();
  const { data: leadsData, isLoading } = trpc.leads.list.useQuery({});
  const { data: usersData } = trpc.users.list.useQuery();

  const createLead = trpc.leads.create.useMutation({
    onSuccess: () => {
      utils.leads.list.invalidate();
      utils.dashboard.stats.invalidate();
      setCreateOpen(false);
      resetForm();
      toast.success("Lead cadastrado com sucesso!");
    },
    onError: (e) => toast.error(e.message),
  });

  const updateLead = trpc.leads.update.useMutation({
    onSuccess: () => {
      utils.leads.list.invalidate();
      setContactOpen(false);
      toast.success("Status atualizado!");
    },
    onError: (e) => toast.error(e.message),
  });

  const addContact = trpc.leads.addContact.useMutation({
    onSuccess: () => {
      utils.leads.getHistory.invalidate();
      setContactNote("");
      toast.success("Contato registrado!");
    },
    onError: (e) => toast.error(e.message),
  });

  const [createOpen, setCreateOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState<any>(null);
  const [contactNote, setContactNote] = useState("");
  const [contactType, setContactType] = useState<"ligação" | "whatsapp" | "email" | "visita" | "outro">("ligação");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  const [form, setForm] = useState({
    ownerName: "",
    ownerPhone: "",
    ownerEmail: "",
    propertyAddress: "",
    propertyType: "casa" as const,
    estimatedValue: "",
    notes: "",
    assignedTo: "",
  });

  const resetForm = () =>
    setForm({ ownerName: "", ownerPhone: "", ownerEmail: "", propertyAddress: "", propertyType: "casa", estimatedValue: "", notes: "", assignedTo: "" });

  const { data: historyData } = trpc.leads.getHistory.useQuery(
    { leadId: selectedLead?.lead?.id ?? 0 },
    { enabled: !!selectedLead && contactOpen }
  );

  const filteredLeads = (leadsData ?? []).filter(
    (l) => filterStatus === "all" || l.lead.status === filterStatus
  );

  const leadsByStage = FUNNEL_STAGES.reduce((acc, stage) => {
    acc[stage.key] = filteredLeads.filter((l) => l.lead.status === stage.key);
    return acc;
  }, {} as Record<string, typeof filteredLeads>);

  return (
    <AppLayout>
      <div className="p-6 max-w-full">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold mb-1" style={{ fontFamily: "'Syne', sans-serif", color: "oklch(0.95 0.005 220)" }}>
              Leads
            </h1>
            <p className="text-sm" style={{ color: "oklch(0.55 0.01 220)" }}>
              {leadsData?.length ?? 0} proprietários no funil
            </p>
          </div>
          <Button
            onClick={() => setCreateOpen(true)}
            className="gap-2"
            style={{ background: "oklch(0.65 0.15 195)", color: "oklch(0.10 0.015 220)" }}
          >
            <Plus size={16} />
            Novo Lead
          </Button>
        </div>

        {/* Kanban */}
        {isLoading ? (
          <div className="flex gap-4 overflow-x-auto pb-4">
            {FUNNEL_STAGES.map((s) => (
              <div key={s.key} className="w-56 flex-shrink-0 rounded-xl animate-pulse" style={{ background: "oklch(0.13 0.018 220)", height: "300px" }} />
            ))}
          </div>
        ) : (
          <div className="flex gap-4 overflow-x-auto pb-4">
            {FUNNEL_STAGES.map((stage) => {
              const stageLeads = leadsByStage[stage.key] ?? [];
              return (
                <div
                  key={stage.key}
                  className="flex-shrink-0 rounded-xl"
                  style={{
                    width: "220px",
                    background: "oklch(0.13 0.018 220)",
                    border: "1px solid oklch(0.22 0.02 220)",
                  }}
                >
                  {/* Column header */}
                  <div className="px-3 py-3 flex items-center justify-between" style={{ borderBottom: "1px solid oklch(0.20 0.02 220)" }}>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ background: stage.color }} />
                      <span className="text-xs font-semibold" style={{ color: "oklch(0.90 0.005 220)" }}>
                        {stage.label}
                      </span>
                    </div>
                    <span className="text-xs px-1.5 py-0.5 rounded-full" style={{ background: "oklch(0.20 0.02 220)", color: "oklch(0.55 0.01 220)" }}>
                      {stageLeads.length}
                    </span>
                  </div>

                  {/* Cards */}
                  <div className="p-2 min-h-[200px]">
                    {stageLeads.map((lead) => (
                      <LeadCard
                        key={lead.lead.id}
                        lead={lead}
                        onContact={(l) => { setSelectedLead(l); setContactOpen(true); }}
                        onStatusChange={(id, status) => updateLead.mutate({ id, status })}
                      />
                    ))}
                    {stageLeads.length === 0 && (
                      <p className="text-xs text-center py-6" style={{ color: "oklch(0.35 0.01 220)" }}>
                        Nenhum lead
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Lead Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent style={{ background: "oklch(0.13 0.018 220)", border: "1px solid oklch(0.22 0.02 220)", color: "oklch(0.95 0.005 220)" }}>
          <DialogHeader>
            <DialogTitle style={{ fontFamily: "'Syne', sans-serif" }}>Novo Lead</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label className="text-xs mb-1 block" style={{ color: "oklch(0.70 0.01 220)" }}>Nome do Proprietário *</Label>
              <Input
                value={form.ownerName}
                onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
                placeholder="João Silva"
                style={{ background: "oklch(0.16 0.018 220)", border: "1px solid oklch(0.22 0.02 220)", color: "oklch(0.95 0.005 220)" }}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs mb-1 block" style={{ color: "oklch(0.70 0.01 220)" }}>Telefone</Label>
                <Input
                  value={form.ownerPhone}
                  onChange={(e) => setForm({ ...form, ownerPhone: e.target.value })}
                  placeholder="(11) 99999-9999"
                  style={{ background: "oklch(0.16 0.018 220)", border: "1px solid oklch(0.22 0.02 220)", color: "oklch(0.95 0.005 220)" }}
                />
              </div>
              <div>
                <Label className="text-xs mb-1 block" style={{ color: "oklch(0.70 0.01 220)" }}>E-mail</Label>
                <Input
                  value={form.ownerEmail}
                  onChange={(e) => setForm({ ...form, ownerEmail: e.target.value })}
                  placeholder="email@exemplo.com"
                  style={{ background: "oklch(0.16 0.018 220)", border: "1px solid oklch(0.22 0.02 220)", color: "oklch(0.95 0.005 220)" }}
                />
              </div>
            </div>
            <div>
              <Label className="text-xs mb-1 block" style={{ color: "oklch(0.70 0.01 220)" }}>Endereço do Imóvel</Label>
              <Input
                value={form.propertyAddress}
                onChange={(e) => setForm({ ...form, propertyAddress: e.target.value })}
                placeholder="Rua, número, bairro, cidade"
                style={{ background: "oklch(0.16 0.018 220)", border: "1px solid oklch(0.22 0.02 220)", color: "oklch(0.95 0.005 220)" }}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs mb-1 block" style={{ color: "oklch(0.70 0.01 220)" }}>Tipo</Label>
                <Select value={form.propertyType} onValueChange={(v) => setForm({ ...form, propertyType: v as any })}>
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
                <Label className="text-xs mb-1 block" style={{ color: "oklch(0.70 0.01 220)" }}>Valor Estimado</Label>
                <Input
                  value={form.estimatedValue}
                  onChange={(e) => setForm({ ...form, estimatedValue: e.target.value })}
                  placeholder="R$ 500.000"
                  style={{ background: "oklch(0.16 0.018 220)", border: "1px solid oklch(0.22 0.02 220)", color: "oklch(0.95 0.005 220)" }}
                />
              </div>
            </div>
            <div>
              <Label className="text-xs mb-1 block" style={{ color: "oklch(0.70 0.01 220)" }}>Observações</Label>
              <Textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                rows={2}
                placeholder="Informações adicionais..."
                style={{ background: "oklch(0.16 0.018 220)", border: "1px solid oklch(0.22 0.02 220)", color: "oklch(0.95 0.005 220)" }}
              />
            </div>
            <Button
              className="w-full"
              disabled={!form.ownerName || createLead.isPending}
              onClick={() =>
                createLead.mutate({
                  ownerName: form.ownerName,
                  ownerPhone: form.ownerPhone || undefined,
                  ownerEmail: form.ownerEmail || undefined,
                  propertyAddress: form.propertyAddress || undefined,
                  propertyType: form.propertyType,
                  estimatedValue: form.estimatedValue || undefined,
                  notes: form.notes || undefined,
                })
              }
              style={{ background: "oklch(0.65 0.15 195)", color: "oklch(0.10 0.015 220)" }}
            >
              {createLead.isPending ? "Cadastrando..." : "Cadastrar Lead"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Contact Dialog */}
      <Dialog open={contactOpen} onOpenChange={setContactOpen}>
        <DialogContent style={{ background: "oklch(0.13 0.018 220)", border: "1px solid oklch(0.22 0.02 220)", color: "oklch(0.95 0.005 220)", maxWidth: "500px" }}>
          <DialogHeader>
            <DialogTitle style={{ fontFamily: "'Syne', sans-serif" }}>
              {selectedLead?.lead?.ownerName}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {/* Lead info */}
            <div className="rounded-lg p-3" style={{ background: "oklch(0.16 0.018 220)" }}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs" style={{ color: "oklch(0.70 0.01 220)" }}>
                  <Phone size={12} />
                  {selectedLead?.lead?.ownerPhone ?? "Sem telefone"}
                </div>
                {selectedLead?.lead?.ownerPhone && (
                  <WhatsAppButton
                    phone={selectedLead.lead.ownerPhone}
                    ownerName={selectedLead.lead.ownerName}
                    status={selectedLead.lead.status}
                    propertyAddress={selectedLead.lead.propertyAddress}
                    leadId={selectedLead.lead.id}
                    size="sm"
                    variant="full"
                  />
                )}
              </div>
              {selectedLead?.lead?.propertyAddress && (
                <p className="text-xs mt-1" style={{ color: "oklch(0.55 0.01 220)" }}>
                  {selectedLead.lead.propertyAddress}
                </p>
              )}
              <div className="mt-2">
                <StatusBadge status={selectedLead?.lead?.status ?? "novo"} />
              </div>
            </div>

            {/* History */}
            <div>
              <p className="text-xs font-semibold mb-2" style={{ color: "oklch(0.70 0.01 220)" }}>Histórico de Contatos</p>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {(historyData ?? []).length === 0 ? (
                  <p className="text-xs" style={{ color: "oklch(0.40 0.01 220)" }}>Nenhum contato registrado</p>
                ) : (
                  historyData?.map((h) => (
                    <div key={h.history.id} className="rounded p-2" style={{ background: "oklch(0.16 0.018 220)" }}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-medium capitalize" style={{ color: "oklch(0.65 0.15 195)" }}>{h.history.type}</span>
                        <span style={{ color: "oklch(0.45 0.01 220)" }}>
                          {new Date(h.history.createdAt).toLocaleDateString("pt-BR")}
                        </span>
                      </div>
                      {h.history.notes && (
                        <p className="text-xs" style={{ color: "oklch(0.70 0.01 220)" }}>{h.history.notes}</p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* WhatsApp Templates */}
            {selectedLead?.lead?.ownerPhone && (
              <div className="rounded-lg p-3" style={{ background: "oklch(0.11 0.016 220)", border: "1px solid oklch(0.20 0.02 220)" }}>
                <WhatsAppTemplatePicker
                  phone={selectedLead.lead.ownerPhone}
                  ownerName={selectedLead.lead.ownerName}
                  propertyAddress={selectedLead.lead.propertyAddress}
                  leadId={selectedLead.lead.id}
                  currentStatus={selectedLead.lead.status}
                />
              </div>
            )}

            {/* Add contact */}
            <div className="space-y-2">
              <p className="text-xs font-semibold" style={{ color: "oklch(0.70 0.01 220)" }}>Registrar Contato Manual</p>
              <Select value={contactType} onValueChange={(v) => setContactType(v as any)}>
                <SelectTrigger style={{ background: "oklch(0.16 0.018 220)", border: "1px solid oklch(0.22 0.02 220)", color: "oklch(0.95 0.005 220)" }}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ligação">Ligação</SelectItem>
                  <SelectItem value="whatsapp">WhatsApp</SelectItem>
                  <SelectItem value="email">E-mail</SelectItem>
                  <SelectItem value="visita">Visita</SelectItem>
                  <SelectItem value="outro">Outro</SelectItem>
                </SelectContent>
              </Select>
              <Textarea
                value={contactNote}
                onChange={(e) => setContactNote(e.target.value)}
                rows={2}
                placeholder="Observações do contato..."
                style={{ background: "oklch(0.16 0.018 220)", border: "1px solid oklch(0.22 0.02 220)", color: "oklch(0.95 0.005 220)" }}
              />
              <Button
                className="w-full"
                disabled={addContact.isPending}
                onClick={() =>
                  addContact.mutate({
                    leadId: selectedLead?.lead?.id,
                    type: contactType,
                    notes: contactNote || undefined,
                  })
                }
                style={{ background: "oklch(0.65 0.15 195)", color: "oklch(0.10 0.015 220)" }}
              >
                {addContact.isPending ? "Registrando..." : "Registrar Contato"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
