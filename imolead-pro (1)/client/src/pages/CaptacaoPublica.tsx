import { useState, useRef } from "react";
import { trpc } from "../../main";
import { toast } from "sonner";
import { Building2, Phone, Mail, MapPin, Home, CheckCircle2, Upload, X, ChevronRight, ChevronLeft, Loader2, Camera } from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────
type Step = 1 | 2 | 3 | 4;

interface FormData {
  // Step 1 - Proprietário
  ownerName: string;
  ownerPhone: string;
  ownerEmail: string;
  // Step 2 - Imóvel
  propertyAddress: string;
  neighborhood: string;
  city: string;
  state: string;
  propertyType: "casa" | "apartamento" | "terreno" | "comercial" | "outro";
  // Step 3 - Características
  estimatedValue: string;
  area: string;
  bedrooms: number | "";
  bathrooms: number | "";
  parkingSpots: number | "";
  notes: string;
  // Step 4 - Fotos
  photos: string[];
}

const PROPERTY_TYPES = [
  { value: "casa", label: "Casa", icon: "🏠" },
  { value: "apartamento", label: "Apartamento", icon: "🏢" },
  { value: "terreno", label: "Terreno", icon: "🌿" },
  { value: "comercial", label: "Comercial", icon: "🏪" },
  { value: "outro", label: "Outro", icon: "🏗️" },
] as const;

const INITIAL_FORM: FormData = {
  ownerName: "",
  ownerPhone: "",
  ownerEmail: "",
  propertyAddress: "",
  neighborhood: "",
  city: "",
  state: "",
  propertyType: "casa",
  estimatedValue: "",
  area: "",
  bedrooms: "",
  bathrooms: "",
  parkingSpots: "",
  notes: "",
  photos: [],
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatPhone(v: string) {
  const digits = v.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 11) return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  return v;
}

// ─── Step Indicator ───────────────────────────────────────────────────────────
function StepIndicator({ current, total }: { current: Step; total: number }) {
  const labels = ["Seus Dados", "Endereço", "Características", "Fotos"];
  return (
    <div className="flex items-center justify-center gap-0 mb-8">
      {Array.from({ length: total }, (_, i) => {
        const step = (i + 1) as Step;
        const done = current > step;
        const active = current === step;
        return (
          <div key={i} className="flex items-center">
            <div className="flex flex-col items-center">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300"
                style={{
                  background: done
                    ? "oklch(0.72 0.14 75)"
                    : active
                    ? "oklch(0.78 0.16 75)"
                    : "oklch(0.19 0.03 255)",
                  color: done || active ? "oklch(0.11 0.025 255)" : "oklch(0.45 0.01 255)",
                  boxShadow: active ? "0 0 16px oklch(0.60 0.18 40 / 0.5)" : "none",
                }}
              >
                {done ? <CheckCircle2 size={14} /> : step}
              </div>
              <span
                className="text-xs mt-1 hidden sm:block"
                style={{ color: active ? "oklch(0.78 0.16 75)" : "oklch(0.40 0.01 255)", fontSize: "10px" }}
              >
                {labels[i]}
              </span>
            </div>
            {i < total - 1 && (
              <div
                className="w-12 sm:w-16 h-0.5 mx-1 transition-all duration-300"
                style={{ background: done ? "oklch(0.72 0.14 75)" : "oklch(0.23 0.03 255)", marginBottom: "18px" }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Photo Uploader (public) ──────────────────────────────────────────────────
function PublicPhotoUploader({
  photos,
  onChange,
}: {
  photos: string[];
  onChange: (photos: string[]) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const remaining = 8 - photos.length;
    if (remaining <= 0) {
      toast.error("Limite de 8 fotos atingido.");
      return;
    }
    const toUpload = Array.from(files).slice(0, remaining);
    setUploading(true);
    const newUrls: string[] = [];
    for (const file of toUpload) {
      if (file.size > 10 * 1024 * 1024) {
        toast.error(`${file.name} é muito grande (máx. 10MB).`);
        continue;
      }
      try {
        const fd = new FormData();
        fd.append("photo", file);
        const res = await fetch("/api/upload/public-photo", { method: "POST", body: fd });
        if (!res.ok) throw new Error("Falha no upload");
        const data = await res.json();
        newUrls.push(data.url);
      } catch {
        toast.error(`Falha ao enviar ${file.name}.`);
      }
    }
    setUploading(false);
    if (newUrls.length > 0) onChange([...photos, ...newUrls]);
  };

  const removePhoto = (idx: number) => {
    onChange(photos.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-3">
      {/* Upload zone */}
      <div
        className="relative rounded-xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all duration-200 hover:border-opacity-80"
        style={{
          borderColor: "oklch(0.65 0.15 195 / 0.4)",
          background: "oklch(0.14 0.028 255)",
          padding: "2rem 1rem",
        }}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); handleFiles(e.dataTransfer.files); }}
      >
        {uploading ? (
          <Loader2 size={28} className="animate-spin mb-2" style={{ color: "oklch(0.72 0.14 75)" }} />
        ) : (
          <Camera size={28} className="mb-2" style={{ color: "oklch(0.72 0.14 75)" }} />
        )}
        <p className="text-sm font-medium" style={{ color: "oklch(0.80 0.005 80)" }}>
          {uploading ? "Enviando fotos..." : "Clique ou arraste as fotos aqui"}
        </p>
        <p className="text-xs mt-1" style={{ color: "oklch(0.45 0.01 255)" }}>
          JPEG, PNG, WEBP • máx. 10MB por foto • até 8 fotos
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      {/* Preview grid */}
      {photos.length > 0 && (
        <div className="grid grid-cols-4 gap-2">
          {photos.map((url, idx) => (
            <div key={idx} className="relative rounded-lg overflow-hidden group" style={{ aspectRatio: "1" }}>
              <img src={url} alt={`Foto ${idx + 1}`} className="w-full h-full object-cover" />
              {idx === 0 && (
                <span
                  className="absolute bottom-1 left-1 text-xs px-1.5 py-0.5 rounded font-medium"
                  style={{ background: "oklch(0.60 0.18 40 / 0.9)", color: "oklch(0.11 0.025 255)", fontSize: "9px" }}
                >
                  Capa
                </span>
              )}
              <button
                onClick={(e) => { e.stopPropagation(); removePhoto(idx); }}
                className="absolute top-1 right-1 w-5 h-5 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ background: "oklch(0.30 0.15 25 / 0.9)" }}
              >
                <X size={10} style={{ color: "white" }} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Input Component ──────────────────────────────────────────────────────────
function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-xs font-medium mb-1.5" style={{ color: "oklch(0.65 0.01 255)" }}>
        {label} {required && <span style={{ color: "oklch(0.78 0.16 75)" }}>*</span>}
      </label>
      {children}
    </div>
  );
}

const inputStyle = {
  background: "oklch(0.14 0.028 255)",
  border: "1px solid oklch(0.26 0.03 255)",
  color: "oklch(0.95 0.005 80)",
  borderRadius: "0.5rem",
  padding: "0.625rem 0.875rem",
  fontSize: "0.875rem",
  width: "100%",
  outline: "none",
  transition: "border-color 0.15s",
};

// ─── Main Component ───────────────────────────────────────────────────────────
export default function CaptacaoPublica() {
  const [step, setStep] = useState<Step>(1);
  const [form, setForm] = useState<FormData>(INITIAL_FORM);
  const [submitted, setSubmitted] = useState(false);

  const submitLead = trpc.publicCaptation.submitLead.useMutation({
    onSuccess: () => setSubmitted(true),
    onError: (e) => toast.error(e.message || "Erro ao enviar. Tente novamente."),
  });

  const update = (field: keyof FormData, value: any) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const canNext = () => {
    if (step === 1) return form.ownerName.trim().length >= 2 && form.ownerPhone.replace(/\D/g, "").length >= 8;
    if (step === 2) return form.propertyAddress.trim().length >= 5;
    return true;
  };

  const handleSubmit = () => {
    submitLead.mutate({
      ownerName: form.ownerName,
      ownerPhone: form.ownerPhone,
      ownerEmail: form.ownerEmail || undefined,
      propertyAddress: form.propertyAddress,
      neighborhood: form.neighborhood || undefined,
      city: form.city || undefined,
      state: form.state || undefined,
      propertyType: form.propertyType,
      estimatedValue: form.estimatedValue || undefined,
      area: form.area || undefined,
      bedrooms: form.bedrooms !== "" ? Number(form.bedrooms) : undefined,
      bathrooms: form.bathrooms !== "" ? Number(form.bathrooms) : undefined,
      parkingSpots: form.parkingSpots !== "" ? Number(form.parkingSpots) : undefined,
      notes: form.notes || undefined,
      photos: form.photos.length > 0 ? form.photos : undefined,
    });
  };

  // ─── Success Screen ─────────────────────────────────────────────────────────
  if (submitted) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center px-4"
        style={{
          background: "radial-gradient(ellipse 120% 80% at 60% 40%, oklch(0.18 0.06 255 / 0.35) 0%, oklch(0.09 0.022 255) 60%, oklch(0.16 0.06 75 / 0.20) 100%)",
        }}
      >
        {/* Geometric accent */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-5" style={{ background: "oklch(0.72 0.14 75)", filter: "blur(80px)" }} />
          <div className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full opacity-5" style={{ background: "oklch(0.78 0.16 75)", filter: "blur(60px)" }} />
        </div>

        <div className="relative text-center max-w-md">
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"
            style={{ background: "oklch(0.65 0.15 195 / 0.15)", border: "2px solid oklch(0.65 0.15 195 / 0.4)" }}
          >
            <CheckCircle2 size={36} style={{ color: "oklch(0.72 0.14 75)" }} />
          </div>
          <h2
            className="text-3xl font-bold mb-3"
            style={{ fontFamily: "'Syne', sans-serif", color: "oklch(0.95 0.005 80)" }}
          >
            Recebemos seu imóvel!
          </h2>
          <p className="text-base mb-2" style={{ color: "oklch(0.65 0.01 255)" }}>
            Obrigado, <strong style={{ color: "oklch(0.90 0.005 80)" }}>{form.ownerName}</strong>!
          </p>
          <p className="text-sm mb-8" style={{ color: "oklch(0.50 0.01 255)" }}>
            Um de nossos corretores entrará em contato pelo número{" "}
            <strong style={{ color: "oklch(0.72 0.14 75)" }}>{form.ownerPhone}</strong> em breve para agendar uma visita e apresentar a melhor proposta.
          </p>
          <button
            onClick={() => { setSubmitted(false); setForm(INITIAL_FORM); setStep(1); }}
            className="px-6 py-2.5 rounded-lg text-sm font-medium transition-all"
            style={{ background: "oklch(0.78 0.16 75)", color: "oklch(0.11 0.025 255)" }}
          >
            Cadastrar outro imóvel
          </button>
        </div>
      </div>
    );
  }

  // ─── Main Page ──────────────────────────────────────────────────────────────
  return (
    <div
      className="min-h-screen"
      style={{
        background: "radial-gradient(ellipse 120% 80% at 60% 30%, oklch(0.18 0.06 255 / 0.30) 0%, oklch(0.09 0.022 255) 55%, oklch(0.16 0.06 75 / 0.15) 100%)",
      }}
    >
      {/* Ambient blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -right-32 w-[500px] h-[500px] rounded-full opacity-[0.06]" style={{ background: "oklch(0.72 0.14 75)", filter: "blur(100px)" }} />
        <div className="absolute -bottom-32 -left-32 w-[400px] h-[400px] rounded-full opacity-[0.06]" style={{ background: "oklch(0.78 0.16 75)", filter: "blur(80px)" }} />
      </div>

      {/* Header */}
      <header
        className="relative z-10 flex items-center justify-between px-6 py-4"
        style={{ borderBottom: "1px solid oklch(0.19 0.03 255)" }}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, oklch(0.72 0.14 75), oklch(0.60 0.10 75))" }}
          >
            <Building2 size={16} style={{ color: "oklch(0.11 0.025 255)" }} />
          </div>
          <div>
            <span className="font-bold text-sm" style={{ fontFamily: "'Syne', sans-serif", color: "oklch(0.95 0.005 80)" }}>
              ImoLead
            </span>
            <span className="font-bold text-sm" style={{ color: "oklch(0.72 0.14 75)" }}> Pro</span>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <Phone size={13} style={{ color: "oklch(0.78 0.16 75)" }} />
          <a href="https://wa.me/5541995230325" target="_blank" rel="noopener noreferrer" className="text-xs hover:opacity-80 transition-opacity" style={{ color: "oklch(0.72 0.14 75)" }}>(41) 99523-0325</a>
        </div>
      </header>

      <div className="relative z-10 max-w-2xl mx-auto px-4 py-10">
        {/* Hero */}
        <div className="text-center mb-10">
          <div
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium mb-4"
            style={{
              background: "oklch(0.65 0.15 195 / 0.10)",
              border: "1px solid oklch(0.65 0.15 195 / 0.25)",
              color: "oklch(0.72 0.14 75)",
            }}
          >
            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: "oklch(0.72 0.14 75)" }} />
            Avaliação gratuita do seu imóvel
          </div>
          <h1
            className="text-4xl sm:text-5xl font-black mb-4 leading-tight"
            style={{
              fontFamily: "'Syne', sans-serif",
              background: "linear-gradient(135deg, oklch(0.95 0.005 80) 0%, oklch(0.72 0.14 75) 50%, oklch(0.78 0.16 75) 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            Venda seu imóvel com a Quatrone
          </h1>
          <p className="text-base max-w-lg mx-auto" style={{ color: "oklch(0.55 0.01 255)" }}>
            Preencha o formulário e nossa equipe de curadoria imobiliária entrará em contato para apresentar a melhor proposta. CRECI J5534.
          </p>
        </div>

        {/* Benefits strip */}
        <div className="grid grid-cols-3 gap-3 mb-10">
          {[
            { icon: "⚡", title: "Resposta rápida", desc: "Contato em até 24h" },
            { icon: "🏆", title: "Avaliação gratuita", desc: "Sem compromisso" },
            { icon: "🔒", title: "Dados seguros", desc: "Privacidade garantida" },
          ].map((b) => (
            <div
              key={b.title}
              className="rounded-xl p-3 text-center"
              style={{ background: "oklch(0.13 0.026 255)", border: "1px solid oklch(0.21 0.028 255)" }}
            >
              <div className="text-xl mb-1">{b.icon}</div>
              <p className="text-xs font-semibold mb-0.5" style={{ color: "oklch(0.85 0.005 80)" }}>{b.title}</p>
              <p className="text-xs" style={{ color: "oklch(0.45 0.01 255)" }}>{b.desc}</p>
            </div>
          ))}
        </div>

        {/* Form card */}
        <div
          className="rounded-2xl p-6 sm:p-8"
          style={{
            background: "oklch(0.11 0.018 220 / 0.95)",
            border: "1px solid oklch(0.21 0.028 255)",
            boxShadow: "0 24px 64px oklch(0 0 0 / 0.4)",
            backdropFilter: "blur(12px)",
          }}
        >
          <StepIndicator current={step} total={4} />

          {/* ── Step 1: Dados do proprietário ── */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="mb-6">
                <h2 className="text-lg font-bold mb-1" style={{ fontFamily: "'Syne', sans-serif", color: "oklch(0.95 0.005 80)" }}>
                  Seus dados de contato
                </h2>
                <p className="text-sm" style={{ color: "oklch(0.50 0.01 255)" }}>
                  Para que nosso corretor possa entrar em contato com você.
                </p>
              </div>
              <Field label="Nome completo" required>
                <input
                  style={inputStyle}
                  placeholder="João da Silva"
                  value={form.ownerName}
                  onChange={(e) => update("ownerName", e.target.value)}
                  onFocus={(e) => (e.target.style.borderColor = "oklch(0.72 0.14 75)")}
                  onBlur={(e) => (e.target.style.borderColor = "oklch(0.26 0.03 255)")}
                />
              </Field>
              <Field label="Telefone / WhatsApp" required>
                <div className="relative">
                  <Phone size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "oklch(0.45 0.01 255)" }} />
                  <input
                    style={{ ...inputStyle, paddingLeft: "2.25rem" }}
                    placeholder="(11) 99999-9999"
                    value={form.ownerPhone}
                    onChange={(e) => update("ownerPhone", formatPhone(e.target.value))}
                    onFocus={(e) => (e.target.style.borderColor = "oklch(0.72 0.14 75)")}
                    onBlur={(e) => (e.target.style.borderColor = "oklch(0.26 0.03 255)")}
                  />
                </div>
              </Field>
              <Field label="E-mail (opcional)">
                <div className="relative">
                  <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "oklch(0.45 0.01 255)" }} />
                  <input
                    type="email"
                    style={{ ...inputStyle, paddingLeft: "2.25rem" }}
                    placeholder="joao@email.com"
                    value={form.ownerEmail}
                    onChange={(e) => update("ownerEmail", e.target.value)}
                    onFocus={(e) => (e.target.style.borderColor = "oklch(0.72 0.14 75)")}
                    onBlur={(e) => (e.target.style.borderColor = "oklch(0.26 0.03 255)")}
                  />
                </div>
              </Field>
            </div>
          )}

          {/* ── Step 2: Endereço ── */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="mb-6">
                <h2 className="text-lg font-bold mb-1" style={{ fontFamily: "'Syne', sans-serif", color: "oklch(0.95 0.005 80)" }}>
                  Localização do imóvel
                </h2>
                <p className="text-sm" style={{ color: "oklch(0.50 0.01 255)" }}>
                  Informe o endereço completo para avaliação precisa.
                </p>
              </div>

              {/* Property type */}
              <Field label="Tipo de imóvel">
                <div className="grid grid-cols-5 gap-2">
                  {PROPERTY_TYPES.map((t) => (
                    <button
                      key={t.value}
                      type="button"
                      onClick={() => update("propertyType", t.value)}
                      className="flex flex-col items-center gap-1 py-2.5 px-1 rounded-xl text-xs font-medium transition-all duration-150"
                      style={{
                        background: form.propertyType === t.value ? "oklch(0.60 0.18 40 / 0.15)" : "oklch(0.14 0.028 255)",
                        border: `1px solid ${form.propertyType === t.value ? "oklch(0.60 0.18 40 / 0.5)" : "oklch(0.23 0.03 255)"}`,
                        color: form.propertyType === t.value ? "oklch(0.78 0.16 75)" : "oklch(0.55 0.01 255)",
                      }}
                    >
                      <span className="text-lg">{t.icon}</span>
                      <span style={{ fontSize: "10px" }}>{t.label}</span>
                    </button>
                  ))}
                </div>
              </Field>

              <Field label="Endereço" required>
                <div className="relative">
                  <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "oklch(0.45 0.01 255)" }} />
                  <input
                    style={{ ...inputStyle, paddingLeft: "2.25rem" }}
                    placeholder="Rua das Flores, 123"
                    value={form.propertyAddress}
                    onChange={(e) => update("propertyAddress", e.target.value)}
                    onFocus={(e) => (e.target.style.borderColor = "oklch(0.72 0.14 75)")}
                    onBlur={(e) => (e.target.style.borderColor = "oklch(0.26 0.03 255)")}
                  />
                </div>
              </Field>

              <div className="grid grid-cols-2 gap-3">
                <Field label="Bairro">
                  <input
                    style={inputStyle}
                    placeholder="Jardins"
                    value={form.neighborhood}
                    onChange={(e) => update("neighborhood", e.target.value)}
                    onFocus={(e) => (e.target.style.borderColor = "oklch(0.72 0.14 75)")}
                    onBlur={(e) => (e.target.style.borderColor = "oklch(0.26 0.03 255)")}
                  />
                </Field>
                <Field label="Cidade">
                  <input
                    style={inputStyle}
                    placeholder="São Paulo"
                    value={form.city}
                    onChange={(e) => update("city", e.target.value)}
                    onFocus={(e) => (e.target.style.borderColor = "oklch(0.72 0.14 75)")}
                    onBlur={(e) => (e.target.style.borderColor = "oklch(0.26 0.03 255)")}
                  />
                </Field>
              </div>

              <Field label="Estado (UF)">
                <input
                  style={{ ...inputStyle, maxWidth: "80px" }}
                  placeholder="SP"
                  maxLength={2}
                  value={form.state}
                  onChange={(e) => update("state", e.target.value.toUpperCase())}
                  onFocus={(e) => (e.target.style.borderColor = "oklch(0.72 0.14 75)")}
                  onBlur={(e) => (e.target.style.borderColor = "oklch(0.26 0.03 255)")}
                />
              </Field>
            </div>
          )}

          {/* ── Step 3: Características ── */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="mb-6">
                <h2 className="text-lg font-bold mb-1" style={{ fontFamily: "'Syne', sans-serif", color: "oklch(0.95 0.005 80)" }}>
                  Características do imóvel
                </h2>
                <p className="text-sm" style={{ color: "oklch(0.50 0.01 255)" }}>
                  Quanto mais detalhes, melhor a avaliação. Todos os campos são opcionais.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Field label="Valor estimado (R$)">
                  <input
                    style={inputStyle}
                    placeholder="500000"
                    value={form.estimatedValue}
                    onChange={(e) => update("estimatedValue", e.target.value.replace(/\D/g, ""))}
                    onFocus={(e) => (e.target.style.borderColor = "oklch(0.72 0.14 75)")}
                    onBlur={(e) => (e.target.style.borderColor = "oklch(0.26 0.03 255)")}
                  />
                </Field>
                <Field label="Área (m²)">
                  <input
                    style={inputStyle}
                    placeholder="120"
                    value={form.area}
                    onChange={(e) => update("area", e.target.value.replace(/\D/g, ""))}
                    onFocus={(e) => (e.target.style.borderColor = "oklch(0.72 0.14 75)")}
                    onBlur={(e) => (e.target.style.borderColor = "oklch(0.26 0.03 255)")}
                  />
                </Field>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Quartos", field: "bedrooms" as const, placeholder: "3" },
                  { label: "Banheiros", field: "bathrooms" as const, placeholder: "2" },
                  { label: "Vagas", field: "parkingSpots" as const, placeholder: "1" },
                ].map(({ label, field, placeholder }) => (
                  <Field key={field} label={label}>
                    <input
                      type="number"
                      min={0}
                      max={99}
                      style={inputStyle}
                      placeholder={placeholder}
                      value={form[field]}
                      onChange={(e) => update(field, e.target.value === "" ? "" : parseInt(e.target.value))}
                      onFocus={(e) => (e.target.style.borderColor = "oklch(0.72 0.14 75)")}
                      onBlur={(e) => (e.target.style.borderColor = "oklch(0.26 0.03 255)")}
                    />
                  </Field>
                ))}
              </div>

              <Field label="Observações adicionais">
                <textarea
                  rows={3}
                  style={{ ...inputStyle, resize: "none" }}
                  placeholder="Descreva diferenciais, reformas recentes, estado de conservação..."
                  value={form.notes}
                  onChange={(e) => update("notes", e.target.value)}
                  onFocus={(e) => (e.target.style.borderColor = "oklch(0.72 0.14 75)")}
                  onBlur={(e) => (e.target.style.borderColor = "oklch(0.26 0.03 255)")}
                />
              </Field>
            </div>
          )}

          {/* ── Step 4: Fotos ── */}
          {step === 4 && (
            <div className="space-y-4">
              <div className="mb-6">
                <h2 className="text-lg font-bold mb-1" style={{ fontFamily: "'Syne', sans-serif", color: "oklch(0.95 0.005 80)" }}>
                  Fotos do imóvel
                </h2>
                <p className="text-sm" style={{ color: "oklch(0.50 0.01 255)" }}>
                  Opcional, mas imóveis com fotos têm avaliação mais precisa e atraem mais compradores.
                </p>
              </div>
              <PublicPhotoUploader
                photos={form.photos}
                onChange={(photos) => update("photos", photos)}
              />
            </div>
          )}

          {/* Navigation buttons */}
          <div className="flex items-center justify-between mt-8 pt-6" style={{ borderTop: "1px solid oklch(0.19 0.03 255)" }}>
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(1, s - 1) as Step)}
              disabled={step === 1}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-medium transition-all disabled:opacity-30"
              style={{
                background: "oklch(0.17 0.025 255)",
                border: "1px solid oklch(0.26 0.03 255)",
                color: "oklch(0.70 0.01 255)",
              }}
            >
              <ChevronLeft size={15} /> Voltar
            </button>

            {step < 4 ? (
              <button
                type="button"
                onClick={() => setStep((s) => (s + 1) as Step)}
                disabled={!canNext()}
                className="flex items-center gap-1.5 px-6 py-2.5 rounded-lg text-sm font-bold transition-all disabled:opacity-40"
                style={{
                  background: canNext() ? "oklch(0.78 0.16 75)" : "oklch(0.35 0.06 75)",
                  color: "oklch(0.11 0.025 255)",
                  boxShadow: canNext() ? "0 4px 16px oklch(0.60 0.18 40 / 0.35)" : "none",
                }}
              >
                Continuar <ChevronRight size={15} />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitLead.isPending}
                className="flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold transition-all disabled:opacity-60"
                style={{
                  background: "oklch(0.78 0.16 75)",
                  color: "oklch(0.11 0.025 255)",
                  boxShadow: "0 4px 16px oklch(0.60 0.18 40 / 0.35)",
                }}
              >
                {submitLead.isPending ? (
                  <><Loader2 size={15} className="animate-spin" /> Enviando...</>
                ) : (
                  <><CheckCircle2 size={15} /> Enviar imóvel</>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 pt-6 text-center" style={{ borderTop: "1px solid oklch(0.23 0.03 255)" }}>
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 mb-3">
            <a href="https://wa.me/5541995230325" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-xs hover:opacity-80 transition-opacity" style={{ color: "oklch(0.72 0.14 75)" }}>
              <Phone size={12} />
              (41) 99523-0325
            </a>
            <a href="mailto:contato@quatroneimoveis.com.br" className="flex items-center gap-1.5 text-xs hover:opacity-80 transition-opacity" style={{ color: "oklch(0.72 0.14 75)" }}>
              <Mail size={12} />
              contato@quatroneimoveis.com.br
            </a>
            <span className="flex items-center gap-1.5 text-xs" style={{ color: "oklch(0.45 0.01 255)" }}>
              <MapPin size={12} />
              Rua Senador Xavier da Silva, 488, conj. 501B - Centro Cívico, Curitiba - PR
            </span>
          </div>
          <p className="text-xs" style={{ color: "oklch(0.35 0.01 255)" }}>
            CRECI J5534 • Seus dados são protegidos e utilizados apenas para contato sobre seu imóvel.
          </p>
        </div>
      </div>
    </div>
  );
}
