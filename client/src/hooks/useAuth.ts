import { trpc } from "../../main";
import { useLocation } from "wouter";

export function useAuth() {
  const { data: user, isLoading } = trpc.auth.me.useQuery(undefined, {
    retry: false,
    staleTime: 1000 * 60 * 5,
  });
  const [, navigate] = useLocation();
  const logoutMutation = trpc.auth.logout.useMutation({
    onSuccess: () => navigate("/"),
  });

  return {
    user: user ?? null,
    loading: isLoading,
    isAuthenticated: !!user,
    logout: () => logoutMutation.mutate(),
  };
}
