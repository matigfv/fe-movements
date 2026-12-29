import { api } from "@/apis/axios";
import type { Currency } from "@/models/Currency";

const BASE_PATH = "workspace";

export const getAllCurrencies = () =>
  api
    .get<Currency[]>(`/${BASE_PATH}/currencies`)
    .then((response) => response.data);

export interface AddCurrencyPayload {
  symbol: string;
  description: string;
}

export const addCurrency = (payload: AddCurrencyPayload): Promise<Currency> =>
  api
    .post<Currency>(`/${BASE_PATH}/currencies`, payload)
    .then((response) => response.data);

export const deleteCurrency = (id: number): Promise<void> =>
  api.delete(`/${BASE_PATH}/currencies/${id}`).then(() => undefined);
