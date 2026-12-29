export const WorkspaceRoleEnum = {
  OWNER: "OWNER",
  COLLABORATOR: "COLLABORATOR",
  READ_ONLY: "READ_ONLY",
} as const;

export type WorkspaceRoleEnum = (typeof WorkspaceRoleEnum)[keyof typeof WorkspaceRoleEnum];
