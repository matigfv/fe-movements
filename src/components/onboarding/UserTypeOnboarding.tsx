import ShopOutlined from "@ant-design/icons/ShopOutlined";
import UserOutlined from "@ant-design/icons/UserOutlined";
import { Button, Card, Col, Form, Row, Space, Typography, theme } from "antd";
import type { KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";
import type { OnboardingForm } from "@/apis/onboarding/OnboardingApi";
import { UserTypeEnum } from "@/enums/UserTypeEnum";

const { Text } = Typography;

interface Props {
  initialValues: Partial<OnboardingForm>;
  onNext: (values: Pick<OnboardingForm, "userType">) => void;
  onPrev?: () => void;
}

export default function UserTypeOnboarding({
  initialValues,
  onNext,
  onPrev,
}: Props) {
  const { token } = theme.useToken();
  const { t } = useTranslation();
  const [form] = Form.useForm<{ userType: UserTypeEnum }>();

  const selectedType =
    Form.useWatch("userType", form) ?? initialValues.userType ?? UserTypeEnum.PERSONAL;
  const isPersonal = selectedType === UserTypeEnum.PERSONAL;

  const handleSelect = (value: UserTypeEnum) => {
    form.setFieldValue("userType", value);
  };

  const onSelectKey = (e: KeyboardEvent<HTMLElement>, value: UserTypeEnum) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleSelect(value);
    }
  };

  const handleSubmit = () => {
    form.validateFields().then(() => {
      onNext({ userType: form.getFieldValue("userType") });
    });
  };

  return (
    <Space orientation="vertical" style={{ width: "100%" }}>
      <div style={{ textAlign: "center", marginBottom: 20 }}>
        <Text type="secondary" style={{ display: "block" }}>
          {t("onboarding.userType.question")}
        </Text>
      </div>

      <Form
        form={form}
        layout="vertical"
        requiredMark={false}
        initialValues={{ userType: initialValues.userType || UserTypeEnum.PERSONAL }}
      >
        <Form.Item
          name="userType"
          label={<Text strong>{t("onboarding.userType.label")}</Text>}
          rules={[{ required: true, message: t("onboarding.userType.selectRequired") }]}
        >
          <Row gutter={[16, 16]} role="radiogroup" aria-label={t("onboarding.userType.label")}>
            <Col xs={24} md={12}>
              <Card
                role="radio"
                aria-checked={isPersonal}
                tabIndex={0}
                onClick={() => handleSelect(UserTypeEnum.PERSONAL)}
                onKeyDown={(e) => onSelectKey(e, UserTypeEnum.PERSONAL)}
                hoverable
                style={{
                  border: `2px ${isPersonal ? "solid" : "dashed"} ${isPersonal ? token.colorPrimary : token.colorBorderSecondary}`,
                  borderRadius: 12,
                  textAlign: "center",
                  padding: 20,
                  transition: "all .25s ease",
                  background: isPersonal ? token.colorPrimaryBg : "transparent",
                }}
              >
                 <Space orientation="vertical" align="center">
                  <UserOutlined style={{ fontSize: 40 }} />
                  <Text strong>{t("onboarding.userType.personalCard")}</Text>
                  <Text type="secondary">{t("onboarding.userType.personalHint")}</Text>
                </Space>
              </Card>
            </Col>
            <Col xs={24} md={12}>
              <Card
                role="radio"
                aria-checked={!isPersonal}
                tabIndex={0}
                onClick={() => handleSelect(UserTypeEnum.ENTERPRISE)}
                onKeyDown={(e) => onSelectKey(e, UserTypeEnum.ENTERPRISE)}
                hoverable
                style={{
                  border: `2px ${!isPersonal ? "solid" : "dashed"} ${!isPersonal ? token.colorPrimary : token.colorBorderSecondary}`,
                  borderRadius: 12,
                  textAlign: "center",
                  padding: 20,
                  transition: "all .25s ease",
                  background: !isPersonal ? token.colorPrimaryBg : "transparent",
                }}
              >
                 <Space orientation="vertical" align="center">
                  <ShopOutlined style={{ fontSize: 40 }} />
                  <Text strong>{t("onboarding.userType.enterpriseCard")}</Text>
                  <Text type="secondary">{t("onboarding.userType.enterpriseHint")}</Text>
                </Space>
              </Card>
            </Col>
          </Row>
        </Form.Item>

        <Row gutter={[16, 10]}>
          {onPrev && (
            <Col xs={12}>
              <Button block onClick={onPrev}>
                {t("onboarding.backButton")}
              </Button>
            </Col>
          )}
          <Col xs={onPrev ? 12 : 24}>
            <Button block type="primary" onClick={handleSubmit}>
              {t("onboarding.nextButton")}
            </Button>
          </Col>
        </Row>
      </Form>
    </Space>
  );
}
