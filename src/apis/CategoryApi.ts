import type { Category } from "@/models/Category";
import { api } from "@/apis/axios";

const BASE_PATH = "workspace";

export const getCategoriesApi = () =>
  api
    .get<Category[]>(`/${BASE_PATH}/categories`)
    .then((response) => response.data);

export const addCategoryApi = (description: string) =>
  api
    .post<Category>(`/${BASE_PATH}/categories`, null, {
      params: { description },
    })
    .then((response) => response.data);

export const deleteCategoryApi = (categoryId: number) =>
  api
    .delete(`/${BASE_PATH}/categories/${categoryId}`)
    .then((response) => response.data);

export interface MigrateCategoryPayload {
  fromCategoryId: number;
  toCategoryId: number;
}

export const migrateCategoryApi = (payload: MigrateCategoryPayload) =>
  api
    .patch<void>(`/${BASE_PATH}/categories/migrate`, payload)
    .then((response) => response.data);

export interface UpdateCategoryPayload {
  description?: string;
  iconName?: string | null;
  iconColor?: string | null;
}

export const updateCategoryApi = (
  categoryId: number,
  payload: UpdateCategoryPayload,
) =>
  api
    .patch<Category>(`/${BASE_PATH}/categories/${categoryId}`, payload)
    .then((response) => response.data);
