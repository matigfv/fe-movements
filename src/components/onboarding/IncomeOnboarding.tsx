import {
  Alert,
  AutoComplete,
  Button,
  Col,
  Form,
  InputNumber,
  Row,
  Select,
  Space,
  Typography,
} from "antd";
import { useTranslation } from "react-i18next";
import type { OnboardingBankEntry, OnboardingCurrencyEntry, OnboardingForm, OnboardingIngresoForm, OnboardingWorkspaceEntry } from "@/apis/onboarding/OnboardingApi";
import { getEntityLabels } from "@/utils/entityLabels";
import { WorkspaceEnum } from "@/enums/WorkspaceEnum";
import { BANK_SUGGESTIONS, CURRENCY_SUGGESTIONS } from "@/utils/onboardingSuggestions";

const { Text } = Typography;

interface Props {
  initialValues: Partial<OnboardingForm>;
  draft?: Partial<OnboardingIngresoForm>;
  onFinish: (values: OnboardingIngresoForm) => void;
  onPrev: (values: Partial<OnboardingIngresoForm>) => void;
  isLoading?: boolean;
  hasError?: boolean;
  errorMessage?: string;
  onChange?: (values: Partial<OnboardingIngresoForm>) => void;
}

export default function IncomeOnboarding({
  initialValues,
  draft,
  onFinish,
  onPrev,
  isLoading,
  hasError,
  errorMessage,
  onChange,
}: Props) {
  const [form] = Form.useForm<OnboardingIngresoForm>();
  const { t } = useTranslation();
  const labels = getEntityLabels(initialValues.userType ?? null, t);

  const banksToAdd: OnboardingBankEntry[] = initialValues.banksToAdd ?? [];
  const currenciesToAdd: OnboardingCurrencyEntry[] = initialValues.currenciesToAdd ?? [];
  const workspacesToAddOptions: OnboardingWorkspaceEntry[] = (
    initialValues.workspacesToAdd || []
  ).filter((w) => w.name && w.name.trim());

  const selectedCurrency = Form.useWatch("currency", form);
  const currencyOptions: OnboardingCurrencyEntry[] = currenciesToAdd.length
    ? currenciesToAdd
    : CURRENCY_SUGGESTIONS.map(({ symbol, name }) => ({ symbol, description: name }));
  const requiredWithAmount =
    (messageKey: string) =>
    ({ getFieldValue }: { getFieldValue: (name: string) => unknown }) => ({
      validator: (_: unknown, value: string | undefined) =>
        getFieldValue("amount") != null && !value?.trim()
          ? Promise.reject(new Error(t(messageKey)))
          : Promise.resolve(),
    });

  const defaultBank = banksToAdd.find((b) => b.isDefault)?.description;
  const defaultWorkspaceName =
    workspacesToAddOptions.find((w) => w.isDefault)?.name ?? workspacesToAddOptions[0]?.name;

  const handleSubmit = () => {
    form
      .validateFields()
      .then(() => onFinish(form.getFieldsValue()))
      .catch(() => {});
  };

  const recapParts = [
    ...[
      [
        "recapWorkspaces",
        workspacesToAddOptions.length
          ? workspacesToAddOptions.filter((w) => !w.existing).length
          : 1,
      ],
      ["recapCategories", (initialValues.categoriesToAdd ?? []).length],
      ["recapBanks", banksToAdd.length],
      ["recapCurrencies", currenciesToAdd.length],
    ]
      .filter(([, count]) => (count as number) > 0)
      .map(([key, count]) => t(`onboarding.income.${key}`, { count: count as number })),
  ];
  const recap = `${t("onboarding.income.recapPrefix")} ${recapParts.join(" · ")}`;

  return (
    <Space orientation="vertical" style={{ width: "100%" }}>
      <div style={{ textAlign: "center", marginBottom: 20 }}>
        <Text type="secondary" style={{ display: "block" }}>
          {labels.ingresoOnboardingDescription}
        </Text>
        <Text type="secondary" style={{ display: "block" }}>
          {t("onboarding.income.optional")}
        </Text>
      </div>

      <Form
        form={form}
        layout="vertical"
        onValuesChange={(_, values) => onChange?.(values)}
        initialValues={{ ...initialValues, bank: defaultBank, ...draft }}
      >
        <Row gutter={[0, 0]}>
          <Col xs={24}>
            <Form.Item
              name="amount"
              label={<Text strong>{labels.ingresoAmountLabel}</Text>}
            >
              <InputNumber
                min={0}
                precision={2}
                placeholder="50000"
                prefix={selectedCurrency}
                style={{ width: "100%" }}
                controls={false}
              />
            </Form.Item>
          </Col>

          <Col xs={24}>
            <Form.Item
              name="currency"
              label={<Text strong>{t("onboarding.income.currencyLabel")}</Text>}
              dependencies={["amount"]}
              rules={[requiredWithAmount("onboarding.income.currencyRequired")]}
            >
              <Select
                placeholder={t("onboarding.income.currencyPlaceholder")}
                options={currencyOptions.map((currency) => ({
                  value: currency.symbol,
                  label: `${currency.symbol} — ${currency.description}`,
                }))}
              />
            </Form.Item>
          </Col>

          <Col xs={24}>
            <Form.Item
              name="bank"
              label={<Text strong>{t("onboarding.income.bankLabel")}</Text>}
              dependencies={["amount"]}
              rules={[requiredWithAmount("onboarding.income.bankRequired")]}
            >
              {banksToAdd.length > 0 ? (
                <Select
                  placeholder={t("onboarding.income.bankPlaceholder")}
                  options={banksToAdd.map((bank) => ({
                    value: bank.description,
                    label: bank.description.charAt(0) + bank.description.slice(1).toLowerCase(),
                  }))}
                />
              ) : (
                <AutoComplete
                  placeholder={t("onboarding.income.bankPlaceholder")}
                  options={BANK_SUGGESTIONS.map((bank) => ({ value: bank }))}
                  filterOption={(input, option) =>
                    (option?.value as string).toLowerCase().includes(input.toLowerCase())
                  }
                />
              )}
            </Form.Item>
          </Col>

          <Col xs={24}>
            <Form.Item
              name="accountToAdd"
              label={<Text strong>{labels.workspace}</Text>}
              initialValue={defaultWorkspaceName ?? WorkspaceEnum.DEFAULT}
            >
              {workspacesToAddOptions.length > 0 ? (
                <Select
                  placeholder={t("onboarding.income.workspacePlaceholder")}
                  options={workspacesToAddOptions.map((w) => ({ label: w.name, value: w.name }))}
                />
              ) : (
                <Select
                  disabled
                  options={[
                    {
                      value: WorkspaceEnum.DEFAULT,
                      label: t("onboarding.income.workspaceDefaultOption", {
                        workspace: labels.workspaceSingular,
                      }),
                    },
                  ]}
                />
              )}
            </Form.Item>
          </Col>
        </Row>

        <Text style={{ fontSize: 13, display: "block", marginBottom: 12, textAlign: "center" }}>
          {recapParts.length > 0 && recap}
        </Text>

        {hasError && (
          <Alert
            type="error"
            showIcon
            title={errorMessage ?? t("onboarding.income.submitError")}
            style={{ marginBottom: 12 }}
          />
        )}

        <Row gutter={[16, 10]}>
          <Col xs={12}>
            <Button
              block
              type="default"
              onClick={() => onPrev(form.getFieldsValue())}
              disabled={isLoading}
            >
              {t("onboarding.backButton")}
            </Button>
          </Col>
          <Col xs={12}>
            <Button block type="primary" onClick={handleSubmit} loading={isLoading}>
              {hasError
                ? t("onboarding.income.retryButton")
                : t("onboarding.income.finishButton")}
            </Button>
          </Col>
        </Row>
      </Form>
    </Space>
  );
}
