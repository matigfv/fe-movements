import PlusOutlined from "@ant-design/icons/PlusOutlined";
import DollarOutlined from "@ant-design/icons/DollarOutlined";
import DeleteOutlined from "@ant-design/icons/DeleteOutlined";
import {
  AutoComplete,
  Button,
  Col,
  Empty,
  Flex,
  Form,
  Input,
  Row,
  Space,
  Tooltip,
  Typography,
  theme,
} from "antd";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import type { OnboardingCurrencyEntry, OnboardingForm } from "@/apis/onboarding/OnboardingApi";
import { getEntityLabels } from "@/utils/entityLabels";
import { CURRENCY_SUGGESTIONS } from "@/utils/onboardingSuggestions";

const { Text } = Typography;

interface Props {
  initialValues: Partial<OnboardingForm>;
  onNext: (values: Pick<OnboardingForm, "currenciesToAdd">) => void;
  onPrev: (values: Pick<OnboardingForm, "currenciesToAdd">) => void;
  onFinishNow?: (values: Pick<OnboardingForm, "currenciesToAdd">) => void;
  onChange?: (values: Pick<OnboardingForm, "currenciesToAdd">) => void;
}

interface CurrencyFormValues {
  symbol: string;
  description: string;
}

export default function CurrencyOnboarding({ initialValues, onNext, onPrev, onFinishNow, onChange }: Props) {
  const { token } = theme.useToken();
  const { t } = useTranslation();
  const [form] = Form.useForm<CurrencyFormValues>();
  const [currencies, setCurrencies] = useState<OnboardingCurrencyEntry[]>(
    initialValues.currenciesToAdd ?? [],
  );
  const labels = getEntityLabels(initialValues.userType ?? null, t);

  useEffect(() => {
    onChange?.({ currenciesToAdd: currencies });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currencies]);

  const collectCurrencies = () => {
    const symbol = ((form.getFieldValue("symbol") as string | undefined) ?? "")
      .trim()
      .toUpperCase();
    const description = (
      (form.getFieldValue("description") as string | undefined) ?? ""
    ).trim();
    if (Boolean(symbol) !== Boolean(description)) {
      form.validateFields().catch(() => {});
      return null;
    }
    if (!symbol || currencies.some((c) => c.symbol === symbol)) {
      return currencies;
    }
    form.resetFields();
    return [...currencies, { symbol, description }];
  };

  const handleAdd = () => {
    form.validateFields().then(({ symbol, description }) => {
      const trimmedSymbol = symbol.trim().toUpperCase();
      const trimmedDescription = description.trim();
      if (!trimmedSymbol || !trimmedDescription) return;
      if (currencies.some((c) => c.symbol === trimmedSymbol)) {
        form.setFields([
          { name: "symbol", errors: [t("onboarding.common.duplicate")] },
        ]);
        return;
      }
      setCurrencies((prev) => [
        ...prev,
        { symbol: trimmedSymbol, description: trimmedDescription },
      ]);
      form.resetFields();
    }).catch(() => {});
  };

  const handleRemove = (symbol: string) => {
    setCurrencies((prev) => prev.filter((c) => c.symbol !== symbol));
  };

  const submitWith = (go: (values: Pick<OnboardingForm, "currenciesToAdd">) => void) => {
    const list = collectCurrencies();
    if (list) go({ currenciesToAdd: list });
  };

  return (
    <Space orientation="vertical" style={{ width: "100%" }}>
      <div style={{ textAlign: "center", marginBottom: 20 }}>
        <Text type="secondary" style={{ display: "block" }}>
          {labels.monedasSubtitle}
        </Text>
      </div>

      <Form form={form} layout="vertical" onFinish={handleAdd}>
        <Row gutter={[12, 0]} align="middle">
          <Col xs={8} sm={6}>
            <Form.Item
              name="symbol"
              style={{ margin: 0 }}
              rules={[
                { required: true, message: t("onboarding.currency.symbolRequired") },
              ]}
            >
              <AutoComplete
                options={CURRENCY_SUGGESTIONS.filter(
                  (c) => !currencies.some((x) => x.symbol === c.symbol),
                ).map((c) => ({ value: c.symbol, label: `${c.symbol} — ${c.name}` }))}
                filterOption={(input, option) =>
                  (option?.label as string).toLowerCase().includes(input.toLowerCase())
                }
                onSelect={(symbol: string) => {
                  if (form.getFieldValue("description")) return;
                  const name = CURRENCY_SUGGESTIONS.find((c) => c.symbol === symbol)?.name;
                  if (name) form.setFieldValue("description", name);
                }}
              >
                <Input
                  placeholder={t("onboarding.currency.symbolPlaceholder")}
                  style={{ borderRadius: 10 }}
                  maxLength={10}
                />
              </AutoComplete>
            </Form.Item>
          </Col>
          <Col flex="auto">
            <Form.Item
              name="description"
              style={{ margin: 0 }}
              rules={[
                { required: true, message: t("onboarding.currency.nameRequired") },
              ]}
            >
              <Input
                placeholder={t("onboarding.currency.namePlaceholder")}
                style={{ borderRadius: 10 }}
              />
            </Form.Item>
          </Col>
          <Col>
            <Button
              icon={<PlusOutlined />}
              type="primary"
              htmlType="submit"
              style={{ borderRadius: 10, fontWeight: 600 }}
            >
              {t("onboarding.currency.addButton")}
            </Button>
          </Col>
        </Row>
      </Form>

      <div
        style={{
          minHeight: 80,
          padding: "12px 14px",
          borderRadius: 12,
          border: `1.5px dashed ${token.colorBorderSecondary}`,
          background: token.colorFillAlter,
        }}
      >
        {currencies.length === 0 ? (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={
              <Text type="secondary" style={{ fontSize: 12 }}>
                {t("onboarding.currency.emptyDescription")}
              </Text>
            }
            style={{ margin: "8px 0" }}
          />
        ) : (
          <Flex vertical gap={8}>
            {currencies.map((currency) => (
              <div
                key={currency.symbol}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "8px 12px",
                  borderRadius: 10,
                  border: `1.5px solid ${token.colorBorderSecondary}`,
                  background: token.colorBgContainer,
                }}
              >
                <Flex align="center" gap={10}>
                  <DollarOutlined
                    style={{ color: token.colorTextSecondary, fontSize: 16 }}
                  />
                  <Text strong style={{ fontSize: 14 }}>
                    {currency.symbol}
                  </Text>
                  <Text type="secondary" style={{ fontSize: 14 }}>
                    {currency.description}
                  </Text>
                </Flex>
                <Tooltip title={t("onboarding.currency.deleteTooltip")}>
                  <Button
                    type="text"
                    danger
                    aria-label={t("onboarding.currency.deleteAriaLabel", {
                      name: currency.symbol,
                    })}
                    onClick={() => handleRemove(currency.symbol)}
                    icon={<DeleteOutlined />}
                  />
                </Tooltip>
              </div>
            ))}
          </Flex>
        )}
      </div>

      <Row gutter={[16, 10]}>
        <Col xs={12}>
          <Button block type="default" onClick={() => onPrev({ currenciesToAdd: collectCurrencies() ?? currencies })}>
            {t("onboarding.backButton")}
          </Button>
        </Col>
        <Col xs={12}>
          <Button
            block
            type="primary"
            onClick={() => submitWith(onNext)}
          >
            {t("onboarding.nextButton")}
          </Button>
        </Col>
      </Row>
      {onFinishNow && (
        <Button
          type="text"
          block
          onClick={() => submitWith(onFinishNow)}
        >
          {t("onboarding.finishNowButton")}
        </Button>
      )}
    </Space>
  );
}
