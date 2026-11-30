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
    // Cada filtro o página es una query nueva: sin esto `isLoading` vuelve a true en cada tecla,
    // la tabla se reemplaza por un spinner y el padre desmonta los filtros (se cierran y pierden el foco).
    placeholderData: keepPreviousData,
  });

export const useDeleteMovement = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteExpenseApi,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [MOVEMENT_QUERY_KEY] });
    },
  });
};
