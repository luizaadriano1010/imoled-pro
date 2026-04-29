import { MessageCircle } from "lucide-react";

interface WhatsAppButtonProps {
  phone: string;
  ownerName: string;
  status?: string;
  propertyAddress?: string;
  leadId?: number;
  size?: "sm" | "md";
  variant?: "icon" | "full";
}

function formatPhone(phone: string) {
  return phone.replace(/\D/g, "");
}

function buildMessage(ownerName: string, status?: string, propertyAddress?: string) {
  const greet = `Olá ${ownerName}! Aqui é da Quatrone Imóveis.`;
  if (status === "novo") return `${greet} Entramos em contato sobre seu imóvel em ${propertyAddress ?? "avaliação"}. Podemos conversar?`;
  if (status === "em contato") return `${greet} Dando continuidade ao nosso contato sobre ${propertyAddress ?? "seu imóvel"}.`;
  if (status === "visitado") return `${greet} Foi um prazer conhecer o imóvel! Temos interesse em continuar a negociação.`;
  return `${greet} Gostaríamos de conversar sobre seu imóvel.`;
}

export function WhatsAppButton({ phone, ownerName, status, propertyAddress, size = "md", variant = "full" }: WhatsAppButtonProps) {
  const digits = formatPhone(phone);
  const msg = encodeURIComponent(buildMessage(ownerName, status, propertyAddress));
  const url = `https://wa.me/55${digits}?text=${msg}`;

  if (variant === "icon") {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center w-7 h-7 rounded-lg transition-opacity hover:opacity-80"
        style={{ background: "oklch(0.55 0.15 145 / 0.15)", color: "oklch(0.55 0.15 145)" }}
        title="Enviar WhatsApp"
      >
        <MessageCircle size={13} />
      </a>
    );
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-opacity hover:opacity-80"
      style={{ background: "oklch(0.55 0.15 145 / 0.15)", color: "oklch(0.55 0.15 145)" }}
    >
      <MessageCircle size={13} />
      WhatsApp
    </a>
  );
}

export function WhatsAppTemplatePicker({ phone, ownerName, propertyAddress }: { phone: string; ownerName: string; propertyAddress?: string }) {
  const templates = [
    { label: "Primeiro contato", status: "novo" },
    { label: "Acompanhamento", status: "em contato" },
    { label: "Pós visita", status: "visitado" },
  ];

  return (
    <div className="flex flex-col gap-2">
      {templates.map((t) => (
        <WhatsAppButton key={t.status} phone={phone} ownerName={ownerName} status={t.status} propertyAddress={propertyAddress} />
      ))}
    </div>
  );
}
