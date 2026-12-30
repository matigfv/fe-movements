import { StrictMode, useEffect, useState } from "react";
import App from "@/App";
import { authClient } from "@/apis/auth/authClient";
import { AuthProvider } from "@/apis/auth/AuthProvider";
import { AuthGate } from "@/apis/auth/AuthGate";
import Forbidden from "@/components/Forbidden";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { logger } from "@/utils/logger";
import i18n from "@/i18n/config";

const loadingIndicator = (
  <div
    style={{
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      height: "100vh",
      fontSize: "18px",
    }}
  >
    {i18n.t("common.loading")}
  </div>
);

export default function Root() {
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");

  useEffect(() => {
    authClient.init().then(
      () => setStatus("ready"),
      (error) => {
        logger.error("Error de autenticación:", error);
        setStatus("failed");
      },
    );
  }, []);

  if (status === "failed") return <Forbidden onRetry={() => void authClient.login()} />;
  if (status === "loading") return loadingIndicator;

  return (
    <StrictMode>
      <ErrorBoundary>
        <AuthGate>
          <AuthProvider>
            <App />
          </AuthProvider>
        </AuthGate>
      </ErrorBoundary>
    </StrictMode>
  );
}
