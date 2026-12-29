import type { TFunction } from "i18next";
import { WorkspaceEnum } from "@/enums/WorkspaceEnum";
import type { Workspace } from "@/models/UserWorkspace";

export const getWorkspaceDisplayName = (workspaceName: string, t: TFunction): string =>
  workspaceName === WorkspaceEnum.DEFAULT ? t("common.workspace.personalName") : workspaceName;

export const isForeignPersonalWorkspace = (
  workspace: Pick<Workspace, "workspaceName" | "metadata">,
): boolean => workspace.workspaceName === WorkspaceEnum.DEFAULT && workspace.metadata.role !== "OWNER";

export const getWorkspaceOwnerEmail = (
  workspace: Pick<Workspace, "metadata">,
): string | undefined => workspace.metadata.memberDetails.find((m) => m.role === "OWNER")?.email;
