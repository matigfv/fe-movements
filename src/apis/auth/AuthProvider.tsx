import { authClient } from "@/apis/auth/authClient";
import { AuthContext } from "@/apis/auth/AuthContext";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const state = { authenticated: authClient.authenticated, loading: false };

  return (
    <AuthContext.Provider value={state}>{children}</AuthContext.Provider>
  );
}
