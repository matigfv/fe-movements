import type { TFunction } from "i18next";
import type { UserTypeEnum } from "@/enums/UserTypeEnum";

export const getEntityLabels = (userType: UserTypeEnum | null, t: TFunction) => {
  const isCompany = userType === "ENTERPRISE";
  const context = isCompany ? "company" : "personal";
  const e = (key: string) => t(`common.entity.${key}`, { context });
  const eInterpolated = (key: string, options: Record<string, unknown>) =>
    t(`common.entity.${key}`, { context, ...options });

  const workspaceSingular = e("workspaceSingular");

  return {
    workspace: e("workspace"),
    workspaces: e("workspaces"),
    workspaceSingular,
    workspacesLower: e("workspacesLower"),

    workspaceQuestion: e("workspaceQuestion"),
    workspaceDescription: e("workspaceDescription"),
    workspaceDefault: e("workspaceDefault"),
    workspacePlaceholder: e("workspacePlaceholder"),

    workspaceCrear: e("workspaceCrear"),
    workspaceNuevo: e("workspaceNuevo"),
    workspaceNombreLabel: e("workspaceNombreLabel"),
    workspaceActivo: e("workspaceActivo"),
    workspaceGestionar: e("workspaceGestionar"),
    workspaceSalir: e("workspaceSalir"),
    workspaceNoMiembros: e("workspaceNoMiembros"),
    workspaceNameRequired: eInterpolated("workspaceNameRequired", {
      workspace: workspaceSingular,
    }),
    workspacesLowerCreateHint: eInterpolated("workspacesLowerCreateHint", {
      workspaces: e("workspacesLower"),
    }),

    miembro: e("miembro"),
    miembros: e("miembros"),
    miembroInvitar: e("miembroInvitar"),
    miembroEmail: e("miembroEmail"),

    ingresoTitulo: e("ingresoTitulo"),
    ingresoLabel: e("ingresoLabel"),
    ingresoDescripcion: e("ingresoDescripcion"),
    ingresoOnboarding: e("ingresoOnboarding"),
    ingresoOnboardingDiario: e("ingresoOnboardingDiario"),
    ingresoOnboardingDescription: e("ingresoOnboardingDescription"),
    ingresoAmountLabel: e("ingresoAmountLabel"),

    bancosSubtitle: e("bancosSubtitle"),
    bancosQuitar: e("bancosQuitar"),

    categoriasSubtitle: e("categoriasSubtitle"),
    categoriasOnboarding: e("categoriasOnboarding"),
    categoriaPlaceholder: e("categoriaPlaceholder"),
    categoriasQuitar: e("categoriasQuitar"),

    monedasSubtitle: e("monedasSubtitle"),
    monedasQuitar: e("monedasQuitar"),

    settingsTabWorkspace: e("settingsTabWorkspace"),
    settingsTabFinanzas: e("settingsTabFinanzas"),
    settingsCuentaAcciones: e("settingsCuentaAcciones"),

    onboardingBienvenida: e("onboardingBienvenida"),

    tourBalance: e("tourBalance"),
    tourGastos: e("tourGastos"),

    presupuestoGrupo: e("presupuestoGrupo"),

    tus: e("tus"),
    tuCuenta: e("tuCuenta"),

    userTypeDisplay: e("userTypeDisplay"),
  };
};
