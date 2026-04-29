import AppLayout from "../components/AppLayout";
import { useAuth } from "../hooks/useAuth";
import { trpc } from "../../main";
import { BarChart3, Building2, Target, TrendingUp, Users } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { useLocation } from "wouter";

export default function Reports() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { data: agentData, isLoading } = trpc.reports.agents.useQuery();

  if (user?.role !== "admin") {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center h-full py-20" style={{ color: "oklch(0.40 0.01 220)" }}>
          <BarChart3 size={48} className="mb-4 opacity-20" />
          <p className="text-base font-semibold">Acesso restrito</p>
          <p className="text-sm mt-1">Apenas administradores podem acessar relatórios.</p>
        </div>
      </AppLayout>
    );
  }

  const chartData = (agentData ?? []).map((a) => ({
    name: a.userName?.split(" ")[0] ?? "?",
    leads: a.totalLeads,
    angariados: a.angariados,
    imóveis: a.totalProperties,
  }));

  return (
    <AppLayout>
      <div className="p-6 max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold mb-1" style={{ fontFamily: "'Syne', sans-serif", color: "oklch(0.95 0.005 220)" }}>
            Relatórios
          </h1>
          <p className="text-sm" style={{ color: "oklch(0.55 0.01 220)" }}>
            Desempenho por corretor
          </p>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="rounded-xl animate-pulse" style={{ background: "oklch(0.13 0.018 220)", height: "80px" }} />
            ))}
          </div>
        ) : (agentData?.length ?? 0) === 0 ? (
          <div className="flex flex-col items-center justify-center py-20" style={{ color: "oklch(0.40 0.01 220)" }}>
            <Users size={48} className="mb-4 opacity-20" />
            <p className="text-sm">Nenhum dado de desempenho disponível</p>
          </div>
        ) : (
          <>
            {/* Chart */}
            <div className="rounded-xl p-5 mb-6" style={{ background: "oklch(0.13 0.018 220)", border: "1px solid oklch(0.22 0.02 220)" }}>
              <h2 className="text-sm font-semibold mb-4" style={{ color: "oklch(0.90 0.005 220)" }}>
                Leads e Angariações por Corretor
              </h2>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={chartData} barSize={20} barGap={4}>
                  <XAxis dataKey="name" tick={{ fill: "oklch(0.55 0.01 220)", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "oklch(0.55 0.01 220)", fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ background: "oklch(0.16 0.018 220)", border: "1px solid oklch(0.22 0.02 220)", borderRadius: "8px", color: "oklch(0.95 0.005 220)", fontSize: "12px" }}
                  />
                  <Bar dataKey="leads" name="Leads" fill="oklch(0.65 0.15 195)" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="angariados" name="Angariados" fill="oklch(0.60 0.18 40)" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="imóveis" name="Imóveis" fill="oklch(0.55 0.15 145)" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Table */}
            <div className="rounded-xl overflow-hidden" style={{ background: "oklch(0.13 0.018 220)", border: "1px solid oklch(0.22 0.02 220)" }}>
              <table className="w-full">
                <thead>
                  <tr style={{ borderBottom: "1px solid oklch(0.20 0.02 220)" }}>
                    {["Corretor", "Leads", "Angariados", "Perdidos", "Imóveis", "Conversão"].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: "oklch(0.55 0.01 220)" }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {agentData?.map((agent, idx) => (
                    <tr
                      key={agent.userId ?? idx}
                      className="transition-colors"
                      style={{ borderBottom: "1px solid oklch(0.18 0.02 220)" }}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0" style={{ background: "oklch(0.65 0.15 195 / 0.15)", color: "oklch(0.65 0.15 195)" }}>
                            {agent.userName.charAt(0).toUpperCase()}
                          </div>
                          <span className="text-sm font-medium" style={{ color: "oklch(0.90 0.005 220)" }}>{agent.userName}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <TrendingUp size={13} style={{ color: "oklch(0.65 0.15 195)" }} />
                          <span className="text-sm font-semibold" style={{ color: "oklch(0.90 0.005 220)" }}>{agent.totalLeads}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm font-semibold" style={{ color: "oklch(0.55 0.15 145)" }}>{agent.angariados}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm" style={{ color: "oklch(0.55 0.20 25)" }}>{agent.perdidos}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <Building2 size={13} style={{ color: "oklch(0.60 0.18 40)" }} />
                          <span className="text-sm" style={{ color: "oklch(0.90 0.005 220)" }}>{agent.totalProperties}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: "oklch(0.20 0.02 220)", maxWidth: "80px" }}>
                            <div
                              className="h-full rounded-full"
                              style={{ width: `${agent.conversionRate}%`, background: agent.conversionRate > 50 ? "oklch(0.55 0.15 145)" : agent.conversionRate > 25 ? "oklch(0.60 0.18 40)" : "oklch(0.55 0.20 25)" }}
                            />
                          </div>
                          <span className="text-sm font-semibold" style={{ color: "oklch(0.90 0.005 220)" }}>{agent.conversionRate}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
