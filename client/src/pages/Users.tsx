import AppLayout from "../components/AppLayout";
import { useAuth } from "../hooks/useAuth";
import { trpc } from "../../main";
import { Shield, User, Users } from "lucide-react";

export default function UsersPage() {
  const { user } = useAuth();
  const { data: usersData, isLoading } = trpc.users.list.useQuery();

  if (user?.role !== "admin") {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center h-full py-20" style={{ color: "oklch(0.40 0.01 220)" }}>
          <Shield size={48} className="mb-4 opacity-20" />
          <p className="text-base font-semibold">Acesso restrito</p>
          <p className="text-sm mt-1">Apenas administradores podem gerenciar usuários.</p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="p-6 max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold mb-1" style={{ fontFamily: "'Syne', sans-serif", color: "oklch(0.95 0.005 220)" }}>
            Usuários
          </h1>
          <p className="text-sm" style={{ color: "oklch(0.55 0.01 220)" }}>
            {usersData?.length ?? 0} usuários cadastrados
          </p>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="rounded-xl animate-pulse" style={{ background: "oklch(0.13 0.018 220)", height: "72px" }} />
            ))}
          </div>
        ) : (usersData?.length ?? 0) === 0 ? (
          <div className="flex flex-col items-center justify-center py-20" style={{ color: "oklch(0.40 0.01 220)" }}>
            <Users size={48} className="mb-4 opacity-20" />
            <p className="text-sm">Nenhum usuário cadastrado</p>
          </div>
        ) : (
          <div className="rounded-xl overflow-hidden" style={{ background: "oklch(0.13 0.018 220)", border: "1px solid oklch(0.22 0.02 220)" }}>
            {usersData?.map((u, idx) => (
              <div
                key={u.id}
                className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-[oklch(0.16_0.018_220)]"
                style={{
                  borderBottom: idx < (usersData?.length ?? 0) - 1 ? "1px solid oklch(0.18 0.02 220)" : "none",
                }}
              >
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                  style={{
                    background: u.role === "admin" ? "oklch(0.60 0.18 40 / 0.15)" : "oklch(0.65 0.15 195 / 0.15)",
                    color: u.role === "admin" ? "oklch(0.60 0.18 40)" : "oklch(0.65 0.15 195)",
                  }}
                >
                  {u.name?.charAt(0)?.toUpperCase() ?? <User size={16} />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold" style={{ color: "oklch(0.90 0.005 220)" }}>
                    {u.name ?? "Sem nome"}
                  </p>
                  <p className="text-xs truncate" style={{ color: "oklch(0.55 0.01 220)" }}>
                    {u.email ?? "Sem e-mail"}
                  </p>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
                    style={{
                      background: u.role === "admin" ? "oklch(0.60 0.18 40 / 0.15)" : "oklch(0.65 0.15 195 / 0.15)",
                      color: u.role === "admin" ? "oklch(0.60 0.18 40)" : "oklch(0.65 0.15 195)",
                      border: `1px solid ${u.role === "admin" ? "oklch(0.60 0.18 40 / 0.3)" : "oklch(0.65 0.15 195 / 0.3)"}`,
                    }}
                  >
                    {u.role === "admin" ? <Shield size={11} /> : <User size={11} />}
                    {u.role === "admin" ? "Administrador" : "Corretor"}
                  </span>
                  <p className="text-xs" style={{ color: "oklch(0.40 0.01 220)" }}>
                    Desde {new Date(u.createdAt).toLocaleDateString("pt-BR")}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-6 rounded-xl p-4" style={{ background: "oklch(0.65 0.15 195 / 0.08)", border: "1px solid oklch(0.65 0.15 195 / 0.2)" }}>
          <p className="text-xs" style={{ color: "oklch(0.65 0.15 195)" }}>
            <strong>Dica:</strong> Para promover um usuário a administrador, acesse o painel de banco de dados e altere o campo <code>role</code> para <code>admin</code> na tabela <code>users</code>.
          </p>
        </div>
      </div>
    </AppLayout>
  );
}
