import { useCurrentWorkspace } from "@/apis/workspace/WorkspaceContext";
import { WorkspaceRoleEnum } from "@/enums/WorkspaceRoleEnum";

export function useIsReadOnly(): boolean {
  const { currentWorkspace } = useCurrentWorkspace();
  return currentWorkspace?.metadata.role === WorkspaceRoleEnum.READ_ONLY;
}
