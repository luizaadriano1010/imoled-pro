import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "../../main";
import { toast } from "sonner";
import { Loader2, ChevronRight, Lock, Mail } from "lucide-react";

const G = {
  gold: "oklch(0.72 0.14 75)",
  goldBright: "oklch(0.78 0.16 75)",
  goldDim: "oklch(0.55 0.10 75)",
  goldGlow: "oklch(0.72 0.14 75 / 0.25)",
  navyDark: "oklch(0.11 0.025 255)",
  navy: "oklch(0.14 0.028 255)",
  navyBorder: "oklch(0.23 0.03 255)",
  text: "oklch(0.95 0.005 80)",
  textMuted: "oklch(0.55 0.01 255)",
};

export default function Login() {
  const [, navigate] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const login = trpc.auth.login.useMutation({
    onSuccess: () => { navigate("/dashboard"); },
    onError: (e) => toast.error(e.message),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) { toast.error("Preencha email e senha."); return; }
    login.mutate({ email, password });
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{
        background: `radial-gradient(ellipse at 20% 50%, oklch(0.18 0.06 255 / 0.5) 0%, transparent 60%),
                     radial-gradient(ellipse at 80% 20%, oklch(0.20 0.08 75 / 0.25) 0%, transparent 50%),
                     ${G.navyDark}`,
      }}
    >
      {/* Decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-px h-32 opacity-20" style={{ background: `linear-gradient(to bottom, ${G.gold}, transparent)` }} />
        <div className="absolute bottom-1/3 right-1/4 w-32 h-px opacity-20" style={{ background: `linear-gradient(to right, transparent, ${G.gold})` }} />
        <div className="absolute top-1/3 right-1/3 w-2 h-2 rounded-full opacity-40" style={{ background: G.gold }} />
        <div className="absolute bottom-1/4 left-1/3 w-1.5 h-1.5 rounded-full opacity-30" style={{ background: G.goldBright }} />
      </div>

      <div className="relative z-10 w-full max-w-sm mx-auto px-6">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
            style={{ background: `oklch(0.72 0.14 75 / 0.15)`, border: `1px solid oklch(0.72 0.14 75 / 0.3)` }}>
            <span className="text-2xl font-black" style={{ color: G.gold, fontFamily: "'Syne', sans-serif" }}>Q</span>
          </div>
          <h1 className="text-xl font-bold mb-1" style={{ color: G.text, fontFamily: "'Syne', sans-serif" }}>
            QUATRONE IMÓVEIS
          </h1>
          <p className="text-xs" style={{ color: G.textMuted }}>Sistema de gestão imobiliária</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}
          className="rounded-2xl p-6 space-y-4"
          style={{ background: G.navy, border: `1px solid ${G.navyBorder}` }}>
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: G.textMuted }}>Email</label>
            <div className="relative">
              <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: G.textMuted }} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
                className="w-full pl-9 pr-4 py-2.5 rounded-lg text-sm outline-none transition-all"
                style={{
                  background: "oklch(0.11 0.025 255)",
                  border: `1px solid oklch(0.23 0.03 255)`,
                  color: G.text,
                }}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: G.textMuted }}>Senha</label>
            <div className="relative">
              <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: G.textMuted }} />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-4 py-2.5 rounded-lg text-sm outline-none transition-all"
                style={{
                  background: "oklch(0.11 0.025 255)",
                  border: `1px solid oklch(0.23 0.03 255)`,
                  color: G.text,
                }}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={login.isPending}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-lg font-semibold text-sm transition-all duration-200 hover:opacity-90 disabled:opacity-50"
            style={{
              background: `linear-gradient(135deg, ${G.gold}, ${G.goldDim})`,
              color: G.navyDark,
              boxShadow: `0 4px 20px ${G.goldGlow}`,
            }}
          >
            {login.isPending ? <Loader2 size={16} className="animate-spin" /> : <>Entrar <ChevronRight size={16} /></>}
          </button>
        </form>

        <p className="text-center mt-6 text-xs" style={{ color: "oklch(0.35 0.01 255)" }}>
          CRECI J5534 · Curadoria Imobiliária
        </p>
      </div>
    </div>
  );
}
