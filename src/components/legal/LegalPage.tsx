import { ConfigProvider, Typography, theme } from "antd";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { ThemeProvider } from "@/apis/theme/ThemeProvider";
import { useTheme } from "@/apis/theme/ThemeContext";
import { LEGAL_CONTENT, LEGAL_UPDATED, type LegalDoc } from "@/components/legal/legalContent";

const { Title, Paragraph, Text } = Typography;

function LegalText({ doc }: { doc: LegalDoc }) {
  const { i18n } = useTranslation();
  const { token } = theme.useToken();
  const content = LEGAL_CONTENT[i18n.resolvedLanguage === "en" ? "en" : "es"][doc];

  return (
    <div style={{ minHeight: "100vh", background: token.colorBgLayout, color: token.colorText }}>
      <main style={{ maxWidth: 720, margin: "0 auto", padding: "24px 20px 120px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginBottom: 32 }}>
          <a href="/">{content.back}</a>
          <LanguageSwitcher />
        </div>
        <Title level={1}>{content.title}</Title>
        <Text type="secondary">
          {content.updated}: {LEGAL_UPDATED}
        </Text>
        {content.sections.map((section) => (
          <section key={section.title}>
            <Title level={2} style={{ fontSize: 20, marginTop: 32 }}>
              {section.title}
            </Title>
            {section.paragraphs.map((p) => (
              <Paragraph key={p}>{p}</Paragraph>
            ))}
          </section>
        ))}
      </main>
    </div>
  );
}

function ThemedLegal({ doc }: { doc: LegalDoc }) {
  const { isDark } = useTheme();
  return (
    <ConfigProvider
      theme={{
        algorithm: isDark ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: { fontFamily: "Inter" },
      }}
    >
      <LegalText doc={doc} />
    </ConfigProvider>
  );
}

/** Privacy policy and terms: readable without a session, so they render outside the app shell. */
export default function LegalPage({ doc }: { doc: LegalDoc }) {
  return (
    <ThemeProvider>
      <ThemedLegal doc={doc} />
    </ThemeProvider>
  );
}
