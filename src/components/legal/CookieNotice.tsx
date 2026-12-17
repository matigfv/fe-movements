import { useState } from "react";
import { useTranslation } from "react-i18next";

const STORAGE_KEY = "cookie-notice-dismissed";

function wasDismissed() {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * Aviso informativo, no de consentimiento: la app solo usa almacenamiento necesario. Si se suma
 * analítica o publicidad, hace falta un banner con aceptar y rechazar.
 */
export default function CookieNotice() {
  const { t } = useTranslation();
  const [dismissed, setDismissed] = useState(wasDismissed);

  if (dismissed) return null;

  const dismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // sin storage disponible: el aviso vuelve a mostrarse en la próxima visita
    }
  };

  return (
    <div role="region" aria-label={t("legal.cookieTitle")} className="cookie-notice">
      <span>
        {t("legal.cookieText")} <a href="/privacy">{t("legal.privacy")}</a>
      </span>
      <button type="button" onClick={dismiss}>
        {t("legal.cookieAccept")}
      </button>
    </div>
  );
}
