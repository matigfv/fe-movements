import type React from "react";
import type { Movement } from "@/models/Movement";

export interface FormattedMovement extends Movement {
  formattedDate: string;
  currencySymbol: React.ReactNode;
  installments: string;
  isDebit: boolean;
  amountColor: string;
  amountStyle: React.CSSProperties;
  typeIndicator: React.ReactNode;
  amountSign: string;
  isPendingRemoval: boolean;
  isHighlighted?: boolean;
}

export interface MovementTableViewProps {
  movements: FormattedMovement[];
  onDelete: (id: number) => void;
  getCardStyle: (record: FormattedMovement) => React.CSSProperties;
  selectedIds: Set<number>;
  onToggleSelect: (id: number) => void;
  allSelected: boolean;
  someSelected: boolean;
  onToggleSelectAll: () => void;
  expandedIds: Set<number>;
  onToggleExpand: (id: number) => void;
  animateEntrance: boolean;
  emptyAction?: React.ReactNode;
}
