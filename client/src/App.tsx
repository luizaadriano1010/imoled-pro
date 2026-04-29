import { Toaster } from "sonner";
import { Route, Switch } from "wouter";
import { useAuth } from "./hooks/useAuth";
import Dashboard from "./pages/Dashboard";
import Leads from "./pages/Leads";
import Properties from "./pages/Properties";
import Appointments from "./pages/Appointments";
import Reports from "./pages/Reports";
import UsersPage from "./pages/Users";
import CaptacaoPublica from "./pages/CaptacaoPublica";
import Login from "./pages/Login";

const G = {
  gold: "oklch(0.72 0.14 75)",
  goldDim: "oklch(0.55 0.10 75)",
  navyDark: "oklch(0.11 0.025 255)",
  textMuted: "oklch(0.55 0.01 255)",
};

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: G.navyDark }}>
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 rounded-full border-2 border-t-transparent animate-spin"
          style={{ borderColor: G.gold, borderTopColor: "transparent" }} />
        <p className="text-sm" style={{ color: G.textMuted }}>Carregando...</p>
      </div>
    </div>
  );
}

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!isAuthenticated) return <Login />;
  return <>{children}</>;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Login} />
      <Route path="/vender" component={CaptacaoPublica} />
      <Route path="/dashboard">
        <AuthGuard><Dashboard /></AuthGuard>
      </Route>
      <Route path="/leads">
        <AuthGuard><Leads /></AuthGuard>
      </Route>
      <Route path="/properties">
        <AuthGuard><Properties /></AuthGuard>
      </Route>
      <Route path="/appointments">
        <AuthGuard><Appointments /></AuthGuard>
      </Route>
      <Route path="/reports">
        <AuthGuard><Reports /></AuthGuard>
      </Route>
      <Route path="/users">
        <AuthGuard><UsersPage /></AuthGuard>
      </Route>
    </Switch>
  );
}

export default function App() {
  return (
    <>
      <Toaster richColors position="top-right" />
      <Router />
    </>
  );
}
