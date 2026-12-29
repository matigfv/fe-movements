import { useKeycloak } from "@react-keycloak/web";
import { AuthContext } from "@/apis/auth/AuthContext";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { keycloak, initialized } = useKeycloak();

  const state = {
    authenticated: initialized ? (keycloak.authenticated ?? false) : false,
    loading: !initialized,
  };

  return (
    <AuthContext.Provider value={state}>{children}</AuthContext.Provider>
  );
}
