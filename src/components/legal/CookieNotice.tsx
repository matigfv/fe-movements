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

export default function CookieNotice() {
  const { t } = useTranslation();
  const [dismissed, setDismissed] = useState(wasDismissed);

  if (dismissed) return null;

  const dismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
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
