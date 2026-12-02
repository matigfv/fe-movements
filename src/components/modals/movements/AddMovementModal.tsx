import { Alert, Button } from "antd";
import ModalComponent from "@/components/modals/Modal";
import { useRef, useState, type ReactNode } from "react";
import PlusCircleOutlined from "@ant-design/icons/PlusCircleOutlined";
import PlusOutlined from "@ant-design/icons/PlusOutlined";
import SettingOutlined from "@ant-design/icons/SettingOutlined";
import { useTranslation } from "react-i18next";
import { useNavigate } from "@tanstack/react-router";
import AddMovementExpenseTab from "@/components/modals/movements/AddMovementExpenseTab";
import { useBanks } from "@/apis/hooks/useBank";
import { useCurrency } from "@/apis/hooks/useCurrency";
import { useIsReadOnly } from "@/apis/workspace/useIsReadOnly";

interface AddMovementModalProps {
  block?: boolean;
  /** Reemplaza el botón trigger por defecto — recibe el onClick que abre el modal. */
  trigger?: (onClick: () => void) => ReactNode;
}

export default function AddMovementModal({ block, trigger }: AddMovementModalProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const isReadOnly = useIsReadOnly();
  const { data: banks = [], isLoading: isLoadingBanks } = useBanks();
  const { data: currencies = [], isLoading: isLoadingCurrencies } = useCurrency();
  const isLoadingSetup = isLoadingBanks || isLoadingCurrencies;
  const hasNoBanks = !isLoadingSetup && banks.length === 0;
  const hasNoCurrencies = !isLoadingSetup && currencies.length === 0;
  const hasMissingSetup = hasNoBanks || hasNoCurrencies;
  const [modalOpen, setModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const handleCloseModal = () => {
    setModalOpen(false);
    setIsSaving(false);
  };
  const handleGoToSettings = () => {
    handleCloseModal();
    void navigate({ to: "/settings", search: { tab: "finanzas" } });
  };
  const expenseRef = useRef<{ handleConfirm: () => void } | null>(null);

  const handleConfirm = () => expenseRef.current?.handleConfirm();

  // Un READ_ONLY no tiene ninguna acción de crear disponible — ni el botón trigger por defecto
  // ni el custom (si alguien lo pasa igual, no se invoca).
  if (isReadOnly) {
    return null;
  }

  return (
    <>
      {trigger ? (
        trigger(() => setModalOpen(true))
      ) : (
        <Button
          type="primary"
          size="large"
          shape="round"
          block={block}
          icon={<PlusCircleOutlined />}
          onClick={() => setModalOpen(true)}
        >
          {t("movements.modal.movementButton")}
        </Button>
      )}
      <ModalComponent
        open={modalOpen}
        onClose={handleCloseModal}
        closable={!isSaving}
        title={t("movements.modal.addTitle")}
        footer={
          hasMissingSetup ? null : (
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleConfirm}
              loading={isSaving}
            >
              {t("movements.modal.confirmAdd")}
            </Button>
          )
        }
      >
        {hasMissingSetup ? (
          <Alert
            type="warning"
            showIcon
            title={
              hasNoBanks
                ? t("movements.modal.noBankTitle")
                : t("movements.modal.noCurrencyTitle")
            }
            description={
              hasNoBanks
                ? t("movements.modal.noBankDescription")
                : t("movements.modal.noCurrencyDescription")
            }
            action={
              <Button
                size="small"
                type="primary"
                icon={<SettingOutlined />}
                onClick={handleGoToSettings}
              >
                {t("movements.modal.noBankCta")}
              </Button>
            }
          />
        ) : (
          <AddMovementExpenseTab
            ref={expenseRef}
            onSuccess={handleCloseModal}
            onPendingChange={setIsSaving}
          />
        )}
      </ModalComponent>
    </>
  );
}
