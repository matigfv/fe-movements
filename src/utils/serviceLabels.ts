import type { TFunction } from "i18next";
import type { UserTypeEnum } from "@/enums/UserTypeEnum";

export const getServiceLabels = (userType: UserTypeEnum | null, t: TFunction) => {
  const isCompany = userType === "ENTERPRISE";
  const context = isCompany ? "company" : "personal";
  const s = (key: string) => t(`services.labels.${key}`, { context });

  return {
    context,

    singular: s("singular"),
    singularLower: s("singularLower"),

    plural: s("plural"),
    pluralLower: s("pluralLower"),

    nuevo: s("nuevo"),
    agregar: s("agregar"),
    total: s("total"),
    registrados: s("registrados"),
    eliminar: s("eliminar"),
    updateSuccess: s("updateSuccess"),
    addSuccess: s("addSuccess"),

    emptyStateTitle: s("emptyStateTitle"),
    emptyStateSubtitle: s("emptyStateSubtitle"),

    tourTitle: s("tourTitle"),
    tourDescription: s("tourDescription"),
  };
};
