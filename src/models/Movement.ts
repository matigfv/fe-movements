import type { Dayjs } from "dayjs";
import type { Category } from "@/models/Category";
import type { Currency } from "@/models/Currency";
import type { AccountWithoutMembers } from "@/models/UserWorkspace";
import type { User } from "@/models/User";

export interface MovementMetadata {
  owner: User;
  workspace: AccountWithoutMembers;
  exchangeRate: number;
  amountUsd: number | null;
}

export interface MovementItem {
  id?: number;
  quantity: number;
  unit: string;
  description: string;
  price: number;
}

export interface ItemPriceSeries {
  unit: string;
  currency: string;
  points: { date: string; unitPrice: number }[];
  variationPercent: number | null;
}

export interface Movement {
  id: number;
  amount: number;
  description: string;
  date: string;
  createdAt: string;
  updatedAt: string;
  bank: string;
  categories: Category[];
  currency: Currency | null;
  type: string;
  cuotasTotales: number | null;
  cuotaActual: number | null;
  metadata: MovementMetadata;
  items: MovementItem[];
  statementClosing?: string | null;
}

export const MAX_MOVEMENT_CATEGORIES = 2;

export interface CreateMovementForm {
  bank: string;
  description: string;
  date: Date | Dayjs;
  currency: string;
  amount: number;
  type: string;
  cuotaActual?: number;
  cuotasTotales?: number;
  categories?: string[];
  items?: MovementItem[];
}
