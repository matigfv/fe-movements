import CheckOutlined from "@ant-design/icons/CheckOutlined";
import { Flex, theme, Typography } from "antd";
import { useTranslation } from "react-i18next";
import { PRESET_COLORS } from "@/components/settings/presetColors";

const { Text } = Typography;

interface ColorPickerProps {
  value?: string | null;
  onChange: (color: string) => void;
}

export function ColorPicker({ value, onChange }: ColorPickerProps) {
  const { token } = theme.useToken();
  const { t } = useTranslation();

  return (
    <div>
      <Text
        strong
        style={{
          fontSize: 13,
          color: token.colorText,
          display: "block",
          marginBottom: 8,
        }}
      >
        {t("settings.colorPicker.label")}
      </Text>
      <Flex wrap="wrap" gap={8}>
        {PRESET_COLORS.map((color) => {
          const isSelected = value === color.value;
          const colorName = t(`settings.colorPicker.colors.${color.key}`);
          return (
            <button
              type="button"
              aria-pressed={isSelected}
              key={color.value}
              onClick={() => onChange(color.value)}
              style={{
                padding: 0,
                width: 40,
                height: 40,
                borderRadius: 8,
                backgroundColor: color.value,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: isSelected
                  ? `3px solid ${token.colorPrimary}`
                  : `1px solid ${token.colorBorder}`,
                transition: "all 0.2s ease",
                boxShadow: isSelected
                  ? `0 2px 8px ${color.value}80`
                  : "0 1px 3px rgba(0, 0, 0, 0.1)",
              }}
              onMouseEnter={(e) => {
                if (!isSelected) {
                  e.currentTarget.style.transform = "scale(1.1)";
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "scale(1)";
              }}
              title={colorName}
              aria-label={t("settings.colorPicker.colorAriaLabel", { name: colorName })}
            >
              {isSelected && (
                <CheckOutlined
                  style={{
                    color: "#fff",
                    fontSize: 18,
                    fontWeight: "bold",
                    filter: "drop-shadow(0 1px 2px rgba(0, 0, 0, 0.3))",
                  }}
                />
              )}
            </button>
          );
        })}
      </Flex>
    </div>
  );
}
