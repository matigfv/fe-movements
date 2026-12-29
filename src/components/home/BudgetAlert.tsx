import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Button, Col, Divider, Flex, Row, theme, Typography } from "antd";
import ArrowRightOutlined from "@ant-design/icons/ArrowRightOutlined";
import WarningOutlined from "@ant-design/icons/WarningOutlined";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import { useBudgets, useDeleteBudget } from "@/apis/hooks/useBudget";
import { BudgetCard } from "@/components/budgets/BudgetCard";
import { EditBudgetModal } from "@/components/budgets/BudgetFormModal";
import type { BudgetRecord } from "@/models/Budget";
import { useUndoableDelete } from "@/utils/useUndoableDelete";

const { Text, Title } = Typography;

const ALERT_THRESHOLD = 50;

export default function BudgetAlert() {
  const { token } = theme.useToken();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const now = dayjs();
  const year = now.year();
  const month = now.month() + 1;

  const { data: budgets } = useBudgets({ year, month });

  const deleteBudget = useDeleteBudget();
  const { requestDelete: requestDeleteBudget, isPending: isPendingBudgetRemoval } =
    useUndoableDelete<number>({
      getId: (id) => id,
      onDelete: (id) => deleteBudget.mutateAsync(id),
    });
  const [editingBudget, setEditingBudget] = useState<BudgetRecord | null>(null);

  const alertBudgets = (budgets ?? []).filter(
    (b) => b.percentage >= ALERT_THRESHOLD,
  );

  if (alertBudgets.length === 0) return null;

  return (
    <>
      <Divider style={{ margin: "20px 0 14px" }} />

      <Flex
        align="center"
        justify="space-between"
        style={{ marginBottom: 16 }}
        className="fade-in-up"
      >
        <Flex align="center" gap={8}>
          <WarningOutlined
            style={{ color: token.colorWarning, fontSize: 16 }}
          />
          <Title level={5} style={{ margin: 0, fontWeight: 600 }}>
            {t("home.budgetAlert.title")}
          </Title>
          <Text
            type="secondary"
            style={{
              fontSize: 12,
              background: token.colorFillSecondary,
              padding: "1px 8px",
              borderRadius: 99,
            }}
          >
            {alertBudgets.length}
          </Text>
        </Flex>

        <Button
          type="link"
          size="small"
          icon={<ArrowRightOutlined />}
          iconPlacement="end"
          onClick={() => navigate({ to: "/budgets" })}
          style={{ padding: 0, fontSize: 13 }}
          data-testid="ver-todos-link"
        >
          {t("home.budgetAlert.viewAllButton")}
        </Button>
      </Flex>

      <Row
        gutter={[16, 16]}
        className="fade-in-up"
        style={{ animationDelay: "60ms" }}
      >
        {alertBudgets.map((budget) => (
          <Col key={budget.id} xs={24} md={12} xl={8}>
            <BudgetCard
              budget={budget}
              onEdit={setEditingBudget}
              onDelete={(id) => requestDeleteBudget(id)}
              isDeleting={
                deleteBudget.isPending &&
                deleteBudget.variables === budget.id
              }
              isPendingRemoval={isPendingBudgetRemoval(budget.id)}
            />
          </Col>
        ))}
      </Row>

      {editingBudget && (
        <EditBudgetModal
          open
          budget={editingBudget}
          onClose={() => setEditingBudget(null)}
        />
      )}
    </>
  );
}
