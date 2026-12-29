export interface Category {
  id: number;
  description: string;
  isActive: boolean;
  isDeletable: boolean;
  workspaceId?: number | null;
  iconName?: string | null;
  iconColor?: string | null;
}
