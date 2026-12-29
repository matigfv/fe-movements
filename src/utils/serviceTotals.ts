import type { Service } from "@/models/Service";

export interface CurrencyTotals {
  currency: string | null;
  pending: number;
  total: number;
  paidCount: number;
  count: number;
}

export function groupServiceTotals(services: Service[]): CurrencyTotals[] {
  const groups = new Map<string | null, CurrencyTotals>();
  for (const s of services) {
    const key = s.currency?.symbol ?? null;
    const g = groups.get(key) ?? { currency: key, pending: 0, total: 0, paidCount: 0, count: 0 };
    const amount = s.amount || 0;
    g.total += amount;
    g.count += 1;
    if (s.isPaid) g.paidCount += 1;
    else g.pending += amount;
    groups.set(key, g);
  }
  return [...groups.values()];
}
