import AppLayout from "../components/AppLayout";
import { trpc } from "../../main";
import { BarChart3, Building2, Calendar, TrendingUp, Users } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

const STATUS_LABELS: Record<string, string> = {
  novo: "Novo",
  "em contato": "Em Contato",
  visitado: "Visitado",
  angariado: "Angariado",
  perdido: "Perdido",
};

const STATUS_COLORS: Record<string, string> = {
  novo: "oklch(0.65 0.15 240)",
  "em contato": "oklch(0.65 0.15 195)",
  visitado: "oklch(0.65 0.15 280)",
  angariado: "oklch(0.55 0.15 145)",
  perdido: "oklch(0.55 0.20 25)",
};

function MetricCard({
  title,
  value,
  icon: Icon,
  color,
  subtitle,
}: {
  title: string;
  value: number | string;
  icon: React.ElementType;
  color: string;
  subtitle?: string;
}) {
  return (
    <div
      className="rounded-xl p-5 relative overflow-hidden"
      style={{ background: "oklch(0.13 0.018 220)", border: "1px solid oklch(0.22 0.02 220)" }}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium mb-1" style={{ color: "oklch(0.55 0.01 220)" }}>
            {title}
          </p>
          <p className="text-3xl font-bold" style={{ fontFamily: "'Syne', sans-serif", color: "oklch(0.95 0.005 220)" }}>
            {value}
          </p>
          {subtitle && (
            <p className="text-xs mt-1" style={{ color: "oklch(0.55 0.01 220)" }}>
              {subtitle}
            </p>
          )}
        </div>
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: `${color}20`, border: `1px solid ${color}40` }}
        >
          <Icon size={18} style={{ color }} />
        </div>
      </div>
      {/* Decorative glow */}
      <div
        className="absolute -bottom-4 -right-4 w-20 h-20 rounded-full opacity-10"
        style={{ background: color }}
      />
    </div>
  );
}

export default function Dashboard() {
  const { data: stats, isLoading } = trpc.dashboard.stats.useQuery();

  const leadChartData =
    stats?.leadsByStatus?.map((s) => ({
      name: STATUS_LABELS[s.status ?? ""] ?? s.status,
      value: Number(s.count),
      status: s.status,
    })) ?? [];

  return (
    <AppLayout>
      <div className="p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1
            className="text-2xl font-bold mb-1"
            style={{ fontFamily: "'Syne', sans-serif", color: "oklch(0.95 0.005 220)" }}
          >
            Dashboard
          </h1>
          <p className="text-sm" style={{ color: "oklch(0.55 0.01 220)" }}>
            Visão geral da imobiliária
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="rounded-xl p-5 animate-pulse"
                style={{ background: "oklch(0.13 0.018 220)", height: "120px" }}
              />
            ))}
          </div>
        ) : (
          <>
            {/* Metric cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <MetricCard
                title="Total de Leads"
                value={stats?.totalLeads ?? 0}
                icon={TrendingUp}
                color="oklch(0.65 0.15 195)"
                subtitle="proprietários cadastrados"
              />
              <MetricCard
                title="Imóveis Angariados"
                value={stats?.totalProperties ?? 0}
                icon={Building2}
                color="oklch(0.60 0.18 40)"
                subtitle="na carteira"
              />
              <MetricCard
                title="Visitas Agendadas"
                value={stats?.scheduledAppointments ?? 0}
                icon={Calendar}
                color="oklch(0.55 0.15 145)"
                subtitle="pendentes"
              />
              <MetricCard
                title="Taxa de Conversão"
                value={
                  stats?.totalLeads
                    ? `${Math.round(
                        ((stats.leadsByStatus?.find((s) => s.status === "angariado")?.count ?? 0) /
                          stats.totalLeads) *
                          100
                      )}%`
                    : "0%"
                }
                icon={BarChart3}
                color="oklch(0.65 0.15 280)"
                subtitle="leads → angariados"
              />
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Leads by status */}
              <div
                className="rounded-xl p-5"
                style={{ background: "oklch(0.13 0.018 220)", border: "1px solid oklch(0.22 0.02 220)" }}
              >
                <h2
                  className="text-sm font-semibold mb-4"
                  style={{ color: "oklch(0.90 0.005 220)" }}
                >
                  Leads por Status do Funil
                </h2>
                {leadChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={leadChartData} barSize={28}>
                      <XAxis
                        dataKey="name"
                        tick={{ fill: "oklch(0.55 0.01 220)", fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fill: "oklch(0.55 0.01 220)", fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                        allowDecimals={false}
                      />
                      <Tooltip
                        contentStyle={{
                          background: "oklch(0.16 0.018 220)",
                          border: "1px solid oklch(0.22 0.02 220)",
                          borderRadius: "8px",
                          color: "oklch(0.95 0.005 220)",
                          fontSize: "12px",
                        }}
                      />
                      <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                        {leadChartData.map((entry, index) => (
                          <Cell
                            key={index}
                            fill={STATUS_COLORS[entry.status ?? ""] ?? "oklch(0.65 0.15 195)"}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-48" style={{ color: "oklch(0.55 0.01 220)" }}>
                    <p className="text-sm">Nenhum lead cadastrado ainda</p>
                  </div>
                )}
              </div>

              {/* Properties by status */}
              <div
                className="rounded-xl p-5"
                style={{ background: "oklch(0.13 0.018 220)", border: "1px solid oklch(0.22 0.02 220)" }}
              >
                <h2
                  className="text-sm font-semibold mb-4"
                  style={{ color: "oklch(0.90 0.005 220)" }}
                >
                  Imóveis por Status
                </h2>
                {(stats?.propertiesByStatus?.length ?? 0) > 0 ? (
                  <div className="space-y-3">
                    {stats?.propertiesByStatus?.map((s) => {
                      const pct = stats.totalProperties
                        ? Math.round((Number(s.count) / stats.totalProperties) * 100)
                        : 0;
                      return (
                        <div key={s.status}>
                          <div className="flex justify-between text-xs mb-1" style={{ color: "oklch(0.70 0.01 220)" }}>
                            <span className="capitalize">{s.status}</span>
                            <span>{Number(s.count)} ({pct}%)</span>
                          </div>
                          <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "oklch(0.20 0.02 220)" }}>
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{ width: `${pct}%`, background: "oklch(0.60 0.18 40)" }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-48" style={{ color: "oklch(0.55 0.01 220)" }}>
                    <p className="text-sm">Nenhum imóvel cadastrado ainda</p>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
