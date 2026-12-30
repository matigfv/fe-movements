import { useEffect, type ReactNode } from "react";
import { authClient } from "@/apis/auth/authClient";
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
  const needsLogin = !authClient.authenticated;
  const path = window.location.pathname;
  const isLanding = path === "/";
  const legalDoc = path === "/privacy" ? "privacy" : path === "/terms" ? "terms" : null;

  useEffect(() => {
    if (needsLogin && !isLanding && !legalDoc) {
      void authClient.login();
    }
  }, [needsLogin, isLanding, legalDoc]);

  if (legalDoc) return <LegalPage doc={legalDoc} />;
  if (!needsLogin) return <>{children}</>;
  if (isLanding) {
    return (
      <LandingPage
        onLogin={() => void authClient.login()}
      />
    );
  }
  return null;
}
