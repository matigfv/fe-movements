import PlusOutlined from "@ant-design/icons/PlusOutlined";
import TagOutlined from "@ant-design/icons/TagOutlined";
import DeleteOutlined from "@ant-design/icons/DeleteOutlined";
import {
  Button,
  Col,
  Empty,
  Flex,
  Form,
  Input,
  Row,
  Space,
  Tag,
  Typography,
  theme,
} from "antd";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import type { OnboardingForm } from "@/apis/onboarding/OnboardingApi";
import { getEntityLabels } from "@/utils/entityLabels";

const { Text } = Typography;

const NAME_REGEX = /^[\p{L}\p{N}\s&/.\-+]+$/u;

interface Props {
  initialValues: Partial<OnboardingForm>;
  onNext: (values: { categoriesToAdd: string[] }) => void;
  onPrev: (values: { categoriesToAdd: string[] }) => void;
  onFinishNow?: (values: { categoriesToAdd: string[] }) => void;
  onChange?: (values: { categoriesToAdd: string[] }) => void;
}

export default function CategoryOnboarding({ initialValues, onNext, onPrev, onFinishNow, onChange }: Props) {
  const { token } = theme.useToken();
  const [form] = Form.useForm<{ description: string }>();
  const [categories, setCategories] = useState<string[]>(
    initialValues.categoriesToAdd ?? [],
  );
  const { t } = useTranslation();
  const labels = getEntityLabels(initialValues.userType ?? null, t);

  useEffect(() => {
    onChange?.({ categoriesToAdd: categories });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categories]);

  const collectCategories = () => {
    const pending = (
      (form.getFieldValue("description") as string | undefined) ?? ""
    )
      .trim()
      .toUpperCase();
    if (pending && !NAME_REGEX.test(pending)) {
      form.validateFields().catch(() => {});
      return null;
    }
    if (!pending || categories.includes(pending)) {
      return categories;
    }
    form.resetFields();
    return [...categories, pending];
  };

  const handleAdd = () => {
    form.validateFields().then(({ description }) => {
      const trimmed = description.trim();
      if (!trimmed) return;
      if (categories.includes(trimmed.toUpperCase())) {
        form.setFields([
          { name: "description", errors: [t("onboarding.common.duplicate")] },
        ]);
        return;
      }
      setCategories((prev) => [...prev, trimmed.toUpperCase()]);
      form.resetFields();
    }).catch(() => {});
  };

  const handleRemove = (cat: string) => {
    setCategories((prev) => prev.filter((c) => c !== cat));
  };

  const submitWith = (go: (values: { categoriesToAdd: string[] }) => void) => {
    const list = collectCategories();
    if (list) go({ categoriesToAdd: list });
  };

  return (
    <Space orientation="vertical" style={{ width: "100%" }}>
      <div style={{ textAlign: "center", marginBottom: 20 }}>
        <Text type="secondary" style={{ display: "block" }}>
          {labels.categoriasOnboarding}
        </Text>
        <Text type="secondary" style={{ display: "block" }}>
          {t("onboarding.category.alreadyDefault")}
        </Text>
      </div>

      <Form form={form} layout="vertical" onFinish={handleAdd}>
        <Row gutter={[12, 0]} align="middle">
          <Col flex="auto">
            <Form.Item
              name="description"
              style={{ margin: 0 }}
              rules={[
                {
                  required: true,
                  message: t("onboarding.category.nameRequired"),
                },
                {
                  validator: (_, value) => {
                    if (!value || !value.trim()) return Promise.resolve();
                    if (!NAME_REGEX.test(value)) {
                      return Promise.reject(
                        new Error(t("onboarding.common.nameFormat")),
                      );
                    }
                    return Promise.resolve();
                  },
                },
              ]}
            >
              <Input
                placeholder={labels.categoriaPlaceholder}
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
              {t("onboarding.category.addButton")}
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
        {categories.length === 0 ? (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={
              <Text type="secondary" style={{ fontSize: 12 }}>
                {t("onboarding.category.emptyDescription")}
              </Text>
            }
            style={{ margin: "8px 0" }}
          />
        ) : (
          <Flex wrap gap={8}>
            {categories.map((cat) => (
              <Tag
                key={cat}
                closeIcon={
                  <DeleteOutlined
                    aria-label={t("onboarding.category.removeAriaLabel", {
                      name: cat,
                    })}
                  />
                }
                onClose={() => handleRemove(cat)}
                icon={<TagOutlined />}
                color="blue"
                style={{ fontSize: 14, padding: "4px 10px", borderRadius: 8 }}
              >
                {cat.charAt(0) + cat.slice(1).toLowerCase()}
              </Tag>
            ))}
          </Flex>
        )}
      </div>

      <Row gutter={[16, 10]}>
        <Col xs={12}>
          <Button block type="default" onClick={() => onPrev({ categoriesToAdd: collectCategories() ?? categories })}>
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
