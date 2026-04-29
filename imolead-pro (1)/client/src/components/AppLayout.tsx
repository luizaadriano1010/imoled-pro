import { useAuth } from "../hooks/useAuth";
import { getLoginUrl } from "../const";
import {
  BarChart3,
  Building2,
  Calendar,
  ChevronRight,
  ExternalLink,
  Home,
  LogOut,
  Map,
  Menu,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";
import React from "react";
import { Link, useLocation } from "wouter";

// Quatrone brand colors
const G = {
  gold: "oklch(0.72 0.14 75)",
  goldBright: "oklch(0.78 0.16 75)",
  goldDim: "oklch(0.55 0.10 75)",
  goldGlow: "oklch(0.72 0.14 75 / 0.25)",
  navy: "oklch(0.14 0.028 255)",
  navyDark: "oklch(0.11 0.025 255)",
  navyBorder: "oklch(0.23 0.03 255)",
  navyMid: "oklch(0.17 0.025 255)",
  text: "oklch(0.95 0.005 80)",
  textMuted: "oklch(0.55 0.01 255)",
  textDim: "oklch(0.40 0.01 255)",
};

const LOGO_URL = "/logo.png";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: Home },
  { href: "/leads", label: "Leads", icon: TrendingUp },
  { href: "/properties", label: "Imóveis", icon: Building2 },
  { href: "/appointments", label: "Agendamentos", icon: Calendar },
  { href: "/map", label: "Mapa", icon: Map },
  { href: "/reports", label: "Relatórios", icon: BarChart3, adminOnly: true },
  { href: "/users", label: "Usuários", icon: Users, adminOnly: true },
  { href: "/vender", label: "Pág. de Captação", icon: ExternalLink, external: true },
] as { href: string; label: string; icon: React.ElementType; adminOnly?: boolean; external?: boolean }[];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const [location] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: G.navyDark }}>
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: G.gold, borderTopColor: "transparent" }} />
          <p className="text-sm" style={{ color: G.textMuted }}>Carregando...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div
        className="min-h-screen flex items-center justify-center relative overflow-hidden"
        style={{
          background: `radial-gradient(ellipse at 20% 50%, oklch(0.18 0.06 255 / 0.5) 0%, transparent 60%),
                       radial-gradient(ellipse at 80% 20%, oklch(0.20 0.08 75 / 0.25) 0%, transparent 50%),
                       ${G.navyDark}`,
        }}
      >
        {/* Geometric decorations */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-px h-32 opacity-20" style={{ background: `linear-gradient(to bottom, ${G.gold}, transparent)` }} />
          <div className="absolute bottom-1/3 right-1/4 w-32 h-px opacity-20" style={{ background: `linear-gradient(to right, transparent, ${G.gold})` }} />
          <div className="absolute top-1/3 right-1/3 w-2 h-2 rounded-full opacity-40" style={{ background: G.gold }} />
          <div className="absolute bottom-1/4 left-1/3 w-1.5 h-1.5 rounded-full opacity-30" style={{ background: G.goldBright }} />
        </div>

        <div className="relative z-10 text-center max-w-sm mx-auto px-6">
          {/* Logo */}
          <div className="mb-8">
            <div className="flex justify-center mb-4">
              <img
                src={LOGO_URL}
                alt="Quatrone Imóveis"
                className="h-16 object-contain"
                style={{ filter: "drop-shadow(0 4px 16px oklch(0.72 0.14 75 / 0.3))" }}
              />
            </div>
            <p className="text-sm" style={{ color: G.textMuted }}>
              Sistema de gestão imobiliária
            </p>
          </div>

          <a
            href="/"
            className="inline-flex items-center gap-2 px-8 py-3 rounded-lg font-semibold text-sm transition-all duration-200 hover:opacity-90 hover:scale-105"
            style={{
              background: `linear-gradient(135deg, ${G.gold}, ${G.goldDim})`,
              color: G.navyDark,
              boxShadow: `0 4px 20px ${G.goldGlow}`,
            }}
          >
            Entrar no sistema
            <ChevronRight size={16} />
          </a>
        </div>
      </div>
    );
  }

  const visibleItems = navItems.filter(
    (item) => !item.adminOnly || user?.role === "admin"
  );
  const regularItems = visibleItems.filter((item) => !item.external);
  const externalItems = visibleItems.filter((item) => item.external);

  const Sidebar = ({ mobile = false }: { mobile?: boolean }) => (
    <aside
      className={mobile ? "flex flex-col h-full" : "hidden lg:flex flex-col h-screen sticky top-0"}
      style={{
        width: mobile ? "100%" : "240px",
        background: G.navy,
        borderRight: `1px solid ${G.navyBorder}`,
        flexShrink: 0,
      }}
    >
      {/* Logo */}
      <div className="px-5 py-4 flex items-center justify-between" style={{ borderBottom: `1px solid ${G.navyBorder}` }}>
        <img
          src={LOGO_URL}
          alt="Quatrone Imóveis"
          className="h-10 object-contain"
          style={{ filter: "drop-shadow(0 2px 8px oklch(0.72 0.14 75 / 0.2))" }}
        />
        {mobile && (
          <button onClick={() => setSidebarOpen(false)} style={{ color: G.textMuted }}>
            <X size={20} />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto">
        <div className="space-y-0.5">
          {regularItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150"
                style={{
                  color: isActive ? G.gold : G.textMuted,
                  background: isActive ? `oklch(0.72 0.14 75 / 0.12)` : "transparent",
                  borderLeft: isActive ? `2px solid ${G.gold}` : "2px solid transparent",
                }}
              >
                <Icon size={17} />
                {item.label}
              </Link>
            );
          })}
        </div>
        {externalItems.length > 0 && (
          <div className="mt-4 pt-4" style={{ borderTop: `1px solid ${G.navyBorder}` }}>
            <p className="px-3 mb-1 text-xs font-medium" style={{ color: G.textDim }}>Público</p>
            {externalItems.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150"
                  style={{
                    color: G.goldBright,
                    background: `oklch(0.72 0.14 75 / 0.07)`,
                    borderLeft: `2px solid oklch(0.72 0.14 75 / 0.4)`,
                  }}
                >
                  <Icon size={17} />
                  {item.label}
                </a>
              );
            })}
          </div>
        )}
      </nav>

      {/* User */}
      <div className="px-4 py-4" style={{ borderTop: `1px solid ${G.navyBorder}` }}>
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: `oklch(0.72 0.14 75 / 0.2)`, color: G.gold }}>
            {user?.name?.charAt(0)?.toUpperCase() ?? "U"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold truncate" style={{ color: G.text }}>{user?.name ?? "Usuário"}</p>
            <p className="text-xs truncate" style={{ color: G.textMuted }}>
              {user?.role === "admin" ? "Administrador" : "Corretor"}
            </p>
          </div>
        </div>
        <button
          onClick={() => logout()}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-150 hover:opacity-80"
          style={{ color: G.textMuted, background: G.navyMid }}
        >
          <LogOut size={14} />
          Sair
        </button>
      </div>
    </aside>
  );

  return (
    <div className="flex min-h-screen" style={{ background: G.navyDark }}>
      {/* Desktop sidebar */}
      <Sidebar />

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/60" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-10 w-64 flex-shrink-0">
            <Sidebar mobile />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile header */}
        <header className="lg:hidden flex items-center gap-3 px-4 py-3 sticky top-0 z-40" style={{ background: G.navy, borderBottom: `1px solid ${G.navyBorder}` }}>
          <button onClick={() => setSidebarOpen(true)} style={{ color: G.textMuted }}>
            <Menu size={20} />
          </button>
          <img src={LOGO_URL} alt="Quatrone Imóveis" className="h-8 object-contain" />
        </header>

        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
