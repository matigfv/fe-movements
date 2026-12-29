import type { UserTypeEnum } from "@/enums/UserTypeEnum";
import type { WorkspaceRoleEnum } from "@/enums/WorkspaceRoleEnum";

export interface PendingMonthlySummary {
  year: number;
  month: number;
}

export interface CurrentUserMetadata {
  isFirstLogin: boolean;
  hasSeenTour: boolean;
  userRole: string[];
  workspaceRole: WorkspaceRoleEnum | null;
  pendingMonthlySummary?: PendingMonthlySummary | null;
}

export interface CurrentUser {
  id: number | null;
  email: string | null;
  givenName: string | null;
  familyName: string | null;
  userType: UserTypeEnum | null;
  metadata: CurrentUserMetadata;
}
