export interface Currency {
  id: number;
  symbol: string;
  description: string;
  workspaceId?: number | null;
  isDeletable: boolean;
}

export interface CurrencyRecord {
  symbol: string;
}
