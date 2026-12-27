import dayjs from "dayjs";
import type { MovementFilters } from "@/routes/movements";
import type { PageResponse } from "@/models/BaseMode";
import type { CreateMovementForm, ItemPriceSeries, Movement } from "@/models/Movement";
import { api } from "@/apis/axios";

type ParamsValue = string | number | boolean | undefined | null;
type ParamsObject = Record<string, ParamsValue | ParamsValue[]>;

export const getExpenseApi = ({
  page = 0,
  size,
  filters,
}: {
  page?: number;
  size?: number;
  filters?: MovementFilters;
}) => {
  const { dateFrom, dateTo, ...rest } = filters ?? ({} as Partial<MovementFilters>);
  const historicRange =
    filters?.isLive === false && !filters.currentStatement ? { dateFrom, dateTO: dateTo } : {};
  const params: ParamsObject = {
    page,
    size,
    ...rest,
    ...historicRange,
  };

  Object.keys(params).forEach(
    (key) => params[key] == null && delete params[key],
  );

  return api
    .get<PageResponse<Movement>>("/movement", {
      params,
      paramsSerializer: (params) => {
        const searchParams = new URLSearchParams();
        Object.entries(params).forEach(([key, value]) => {
          if (Array.isArray(value)) {
            value.forEach((v) => searchParams.append(key, v));
          } else {
            searchParams.append(key, String(value));
          }
        });
        return searchParams.toString();
      },
    })
    .then((res) => res.data);
};

const toCategoriesPayload = (categories?: string[]) =>
  categories?.map((description) => ({ description }));

export const updateExpense = (id: number, movement: CreateMovementForm) => {
  const payload = {
    ...movement,
    categories: toCategoriesPayload(movement.categories),
    date: dayjs(movement.date).format("YYYY-MM-DD"),
  };
  return api.patch(`/movement/${id}`, payload).then((response) => response.data);
};

export const uploadExpense = (movement: CreateMovementForm) => {
  const payload = {
    ...movement,
    categories: toCategoriesPayload(movement.categories),
    date: dayjs(movement.date).format("YYYY-MM-DD"),
  };
  return api.post("/movement", payload).then((response) => response.data);
};

export const getItemPriceHistoryApi = (description: string) =>
  api
    .get<ItemPriceSeries[]>("/movement/items/price-history", { params: { description } })
    .then((res) => res.data);

export const getItemDescriptionsApi = () =>
  api.get<string[]>("/movement/items/descriptions").then((res) => res.data);

export const deleteExpenseApi = (id: number) =>
  api.delete(`/movement/${id}`).then((response) => response.data);

export const deleteAllMovements = () =>
  api.delete("/movement/all").then((response) => response.data);
