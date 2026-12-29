import { useEffect, type ReactNode } from "react";
import { useKeycloak } from "@react-keycloak/web";
import LandingPage from "@/components/landing/LandingPage";
import CookieNotice from "@/components/legal/CookieNotice";
import LegalPage from "@/components/legal/LegalPage";

export function AuthGate(props: { children: ReactNode }) {
  return (
    <>
      <Gate {...props} />
      <CookieNotice />
    </>
  );
}

function Gate({ children }: { children: ReactNode }) {
  const { keycloak, initialized } = useKeycloak();
  const needsLogin = initialized && !keycloak.authenticated;
  const path = window.location.pathname;
  const isLanding = path === "/";
  const legalDoc = path === "/privacy" ? "privacy" : path === "/terms" ? "terms" : null;

  useEffect(() => {
    if (needsLogin && !isLanding && !legalDoc) {
      void keycloak.login({ redirectUri: window.location.href });
    }
  }, [needsLogin, isLanding, legalDoc, keycloak]);

  if (legalDoc) return <LegalPage doc={legalDoc} />;
  if (!needsLogin) return <>{children}</>;
  if (isLanding) {
    return (
      <LandingPage
        onLogin={() => void keycloak.login({ redirectUri: window.location.origin + "/" })}
      />
    );
  }
  return null;
}
