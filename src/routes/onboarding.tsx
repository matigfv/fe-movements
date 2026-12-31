import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { Card, Col, ConfigProvider, Grid, message, Row, Steps, Typography } from "antd";
import { isAxiosError } from "axios";
import { useTranslation } from "react-i18next";
import IncomeOnboarding from "@/components/onboarding/IncomeOnboarding";
import IntroOnboarding from "@/components/onboarding/IntroOnboarding";
import WorkspaceOnboarding from "@/components/onboarding/WorkspaceOnboarding";
import CategoryOnboarding from "@/components/onboarding/CategoryOnboarding";
import BankOnboarding from "@/components/onboarding/BankOnboarding";
import CurrencyOnboarding from "@/components/onboarding/CurrencyOnboarding";
import ReadyOnboarding from "@/components/onboarding/ReadyOnboarding";
import {
  finishOnboarding,
  type OnboardingForm,
  type OnboardingIngresoForm,
  type OnboardingWorkspaceEntry,
} from "@/apis/onboarding/OnboardingApi";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { onBoardingGuard } from "@/apis/auth/onBoardingGuard";
import { authClient } from "@/apis/auth/authClient";
import UserTypeOnboarding from "@/components/onboarding/UserTypeOnboarding";
import { WorkspaceEnum } from "@/enums/WorkspaceEnum";
import { UserTypeEnum } from "@/enums/UserTypeEnum";
import { CURRENT_USER_QUERY_KEY } from "@/apis/hooks/useCurrentUser";
import { useTheme } from "@/apis/theme/ThemeContext";
import { CURRENCY_SUGGESTIONS } from "@/utils/onboardingSuggestions";
import { USER_WORKSPACES_QUERY_KEY, useWorkspaces } from "@/apis/hooks/useWorkspaces";
import { WorkspaceRoleEnum } from "@/enums/WorkspaceRoleEnum";

const { Text } = Typography;
const { useBreakpoint } = Grid;

type StepKey =
  | "intro"
  | "profile"
  | "ready"
  | "workspaces"
  | "categories"
  | "banks"
  | "currency"
  | "income";

const CUSTOM_STEPS: StepKey[] = ["workspaces", "categories", "banks", "currency"];
const STORAGE_KEY = "onboarding.draft";

interface Draft {
  stepKey: StepKey;
  customize: boolean;
  formData: Partial<OnboardingForm>;
  incomeDraft: Partial<OnboardingIngresoForm>;
}

function loadDraft(): Draft | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Draft) : null;
  } catch {
    return null;
  }
}

function saveDraft(draft: Draft) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  } catch {
  }
}

function clearDraft() {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
  }
}

export const Route = createFileRoute("/onboarding")({
  beforeLoad: onBoardingGuard,
  component: RouteComponent,
});

function RouteComponent() {
  const queryClient = useQueryClient();
  const screens = useBreakpoint();
  const { isDark } = useTheme();
  const [saved] = useState(loadDraft);
  const [customize, setCustomize] = useState(saved?.customize ?? false);
  const [stepKey, setStepKey] = useState<StepKey>(saved?.stepKey ?? "intro");
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const [formData, setFormData] = useState<Partial<OnboardingForm>>(saved?.formData ?? {});
  const [incomeDraft, setIncomeDraft] = useState<Partial<OnboardingIngresoForm>>(
    saved?.incomeDraft ?? {},
  );
  const router = useRouter();
  const { t } = useTranslation();
  const { data: userWorkspaces } = useWorkspaces();
  const owned = (userWorkspaces ?? []).filter((w) => w.metadata.role === WorkspaceRoleEnum.OWNER);

  const keys: StepKey[] = customize
    ? ["intro", "profile", "ready", ...CUSTOM_STEPS, "income"]
    : ["intro", "profile", "ready"];
  const currentStep = Math.max(keys.indexOf(stepKey), 0);

  const displayKeys = customize ? keys.filter((k) => k !== "ready") : keys;
  const displayStep = Math.max(
    displayKeys.indexOf(customize && stepKey === "ready" ? "profile" : stepKey),
    0,
  );

  const withExisting = (entries: OnboardingWorkspaceEntry[] = []): OnboardingWorkspaceEntry[] => {
    const added = entries.filter(
      (entry) => !owned.some((w) => w.workspaceName.toLowerCase() === entry.name.toLowerCase()),
    );
    const chosen =
      entries.find((entry) => entry.isDefault)?.name ??
      (owned.find((w) => w.metadata.isDefault) ?? owned[0])?.workspaceName;
    return [
      ...owned.map((w) => ({ name: w.workspaceName, isDefault: false, existing: true })),
      ...added,
    ].map((entry) => ({ ...entry, isDefault: entry.name.toLowerCase() === chosen?.toLowerCase() }));
  };
  const initialValues = { ...formData, workspacesToAdd: withExisting(formData.workspacesToAdd) };

  const goTo = (key: StepKey, dir: "forward" | "back", next: Partial<Draft> = {}) => {
    setDirection(dir);
    setStepKey(key);
    saveDraft({ stepKey: key, customize, formData, incomeDraft, ...next });
  };

  const handleNext = (values: Partial<OnboardingForm>) => {
    const merged = { ...formData, ...values };
    setFormData(merged);
    goTo(keys[currentStep + 1], "forward", { formData: merged });
  };

  const handlePrev = (values?: Partial<OnboardingForm>) => {
    const merged = { ...formData, ...values };
    if (values) setFormData(merged);
    goTo(keys[currentStep - 1], "back", { formData: merged });
  };

  const handleChange = (values: Partial<OnboardingForm>) => {
    const merged = { ...formData, ...values };
    setFormData(merged);
    saveDraft({ stepKey, customize, formData: merged, incomeDraft });
  };

  const handleIncomeChange = (values: Partial<OnboardingIngresoForm>) => {
    setIncomeDraft(values);
    saveDraft({ stepKey, customize, formData, incomeDraft: values });
  };

  const handleCustomize = () => {
    setCustomize(true);
    setDirection("forward");
    setStepKey("workspaces");
    saveDraft({ stepKey: "workspaces", customize: true, formData, incomeDraft });
  };

  const finishMutation = useMutation({
    mutationFn: (onboardingForm: OnboardingForm) => finishOnboarding(onboardingForm),
    onSuccess: async () => {
      clearDraft();
      try {
        await authClient.refresh(0);
      } catch {
      }
      await queryClient.invalidateQueries({ queryKey: CURRENT_USER_QUERY_KEY });
      await queryClient.invalidateQueries({ queryKey: [USER_WORKSPACES_QUERY_KEY] });
      router.update({
        context: {
          ...router.options.context,
          auth: { ...router.options.context.auth, firstLogin: false },
        },
      });
      router.navigate({ to: "/", replace: true });
      message.success(t("onboarding.finishSuccess"));
    },
  });

  const submitErrorMessage =
    finishMutation.error && isAxiosError(finishMutation.error) && finishMutation.error.response
      ? t("onboarding.income.submitErrorServer")
      : undefined;

  const submit = (values: Partial<OnboardingIngresoForm>, data: Partial<OnboardingForm> = formData) => {
    const newGroups = withExisting(data.workspacesToAdd)
      .filter((w) => w.name && w.name.trim())
      .map(({ name, isDefault }) => ({ name, isDefault }));
    if (newGroups.length === 0) {
      newGroups.push({ name: WorkspaceEnum.DEFAULT, isDefault: true });
    }
    const selectedGroup =
      values.accountToAdd ||
      newGroups.find((w) => w.isDefault)?.name ||
      newGroups[0].name;

    const bank = values.bank?.trim().toUpperCase();
    const banksToAdd = [...(data.banksToAdd ?? [])];
    if (bank && !banksToAdd.some((b) => b.description === bank)) {
      banksToAdd.push({ description: bank, isDefault: banksToAdd.length === 0 });
    }
    const currenciesToAdd = [...(data.currenciesToAdd ?? [])];
    const suggested = CURRENCY_SUGGESTIONS.find((c) => c.symbol === values.currency);
    if (suggested && !currenciesToAdd.some((c) => c.symbol === suggested.symbol)) {
      currenciesToAdd.push({ symbol: suggested.symbol, description: suggested.name });
    }

    const finalData: OnboardingForm = {
      workspacesToAdd: newGroups,
      userType: data.userType ?? UserTypeEnum.PERSONAL,
      categoriesToAdd: data.categoriesToAdd ?? [],
      banksToAdd,
      currenciesToAdd,
      onBoardingAmount: {
        amount: values.amount as number,
        bank: bank as string,
        currency: values.currency as string,
        accountToAdd: selectedGroup,
      },
    };
    setFormData(finalData);
    finishMutation.mutate(finalData);
  };

  const handleFinishNow = (values: Partial<OnboardingForm>) => {
    const merged = { ...formData, ...values };
    setFormData(merged);
    submit({}, merged);
  };

  const stepContent: Record<StepKey, { title: string; content: React.ReactNode }> = {
    intro: {
      title: t("onboarding.steps.introTitle"),
      content: <IntroOnboarding onNext={handleNext} />,
    },
    profile: {
      title: t("onboarding.steps.profileTitle"),
      content: <UserTypeOnboarding
          initialValues={formData}
          onPrev={() => handlePrev()}
          onNext={handleNext}
        />,
    },
    ready: {
      title: t("onboarding.steps.readyTitle"),
      content: (
        <ReadyOnboarding
          initialValues={initialValues}
          onPrev={() => handlePrev()}
          onCustomize={handleCustomize}
          onFinish={() => submit({})}
          isLoading={finishMutation.isPending}
          hasError={finishMutation.isError}
          errorMessage={submitErrorMessage}
        />
      ),
    },
    workspaces: {
      title: t("onboarding.steps.workspacesTitle"),
      content: (
        <WorkspaceOnboarding
          key={owned.length}
          initialValues={initialValues}
          onPrev={handlePrev}
          onNext={handleNext}
          onFinishNow={handleFinishNow}
          onChange={handleChange}
        />
      ),
    },
    categories: {
      title: t("onboarding.steps.categoriesTitle"),
      content: (
        <CategoryOnboarding
          initialValues={formData}
          onPrev={handlePrev}
          onNext={handleNext}
          onFinishNow={handleFinishNow}
          onChange={handleChange}
        />
      ),
    },
    banks: {
      title: t("onboarding.steps.banksTitle"),
      content: (
        <BankOnboarding
          initialValues={formData}
          onPrev={handlePrev}
          onNext={handleNext}
          onFinishNow={handleFinishNow}
          onChange={handleChange}
        />
      ),
    },
    currency: {
      title: t("onboarding.steps.currencyTitle"),
      content: (
        <CurrencyOnboarding
          initialValues={formData}
          onPrev={handlePrev}
          onNext={handleNext}
          onFinishNow={handleFinishNow}
          onChange={handleChange}
        />
      ),
    },
    income: {
      title: t("onboarding.steps.incomeTitle"),
      content: (
        <IncomeOnboarding
          key={owned.length}
          initialValues={initialValues}
          draft={incomeDraft}
          onPrev={(values) => {
            setIncomeDraft(values);
            goTo(keys[currentStep - 1], "back", { incomeDraft: values });
          }}
          onFinish={submit}
          onChange={handleIncomeChange}
          isLoading={finishMutation.isPending}
          hasError={finishMutation.isError}
          errorMessage={submitErrorMessage}
        />
      ),
    },
  };

  const isMobile = !screens.md;

  return (
    <Row justify="center">
      <Col xs={24} sm={22} md={19} lg={16}>
        <ConfigProvider
          theme={{
            token: {
              controlHeight: isMobile ? 44 : 40,
              colorTextPlaceholder: isDark ? "rgba(255, 255, 255, 0.55)" : "rgba(0, 0, 0, 0.55)",
            },
          }}
        >
        <Card
          style={{
            margin: isMobile ? 8 : 20,
            paddingInline: isMobile ? 0 : 20,
            maxWidth: 1040,
            animation: "onboarding-card-in 0.35s cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        >
          {isMobile ? (
            <Text strong style={{ display: "block", textAlign: "center", marginBottom: 24 }}>
              {t("onboarding.steps.stepCounter", {
                current: displayStep + 1,
                total: displayKeys.length,
              })}
              {" · "}
              {stepContent[stepKey].title}
            </Text>
          ) : (
            <Steps
              current={displayStep}
              onChange={(index) => {
                if (index < displayStep) goTo(displayKeys[index], "back");
              }}
              items={displayKeys.map((k) => ({ title: stepContent[k].title }))}
              style={{ marginBottom: 40 }}
              size="small"
              titlePlacement="vertical"
            />
          )}

          <div
            key={stepKey}
            className={direction === "forward" ? "step-enter-right" : "step-enter-left"}
          >
            {stepContent[stepKey].content}
          </div>
        </Card>
        </ConfigProvider>
      </Col>
    </Row>
  );
}
