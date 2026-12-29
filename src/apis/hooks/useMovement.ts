import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { MovementFilters } from "@/routes/movements";
import { deleteExpenseApi, getExpenseApi } from "@/apis/movement/MovementApi";

const MOVEMENT_QUERY_KEY = "movement-history" as const;

export const useMovement = (
  filters: MovementFilters,
  page: number,
  defaultPage: number,
) =>
  useQuery({
    queryKey: [MOVEMENT_QUERY_KEY, page, defaultPage, filters],
    queryFn: () => getExpenseApi({ page, size: defaultPage, filters }),
    refetchOnMount: "always",
    placeholderData: keepPreviousData,
  });

export const useDeleteMovement = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteExpenseApi,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [MOVEMENT_QUERY_KEY] }),
  });
};
