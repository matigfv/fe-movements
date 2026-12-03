import { describe, it, expect, vi, beforeEach } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { useMovement } from "@/apis/hooks/useMovement";
import type { MovementFilters } from "@/routes/movements";

const getExpenseApi = vi.fn();

vi.mock("@/apis/movement/MovementApi", () => ({
  getExpenseApi: (args: unknown) => getExpenseApi(args),
  deleteExpenseApi: vi.fn(),
}));

const baseFilters: MovementFilters = {
  description: null,
  type: [],
  bank: [],
  categories: [],
  isLive: true,
  dateFrom: null,
  dateTo: null,
  currency: [],
};

const page = (id: number) => ({ content: [{ id }], totalElements: 1, totalPages: 1 });

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe("useMovement", () => {
  beforeEach(() => getExpenseApi.mockReset());

  it("al cambiar los filtros conserva los datos anteriores en vez de volver a isLoading", async () => {
    let resolveSecond: (value: unknown) => void = () => {};
    getExpenseApi
      .mockResolvedValueOnce(page(1))
      .mockReturnValueOnce(new Promise((resolve) => (resolveSecond = resolve)));

    const { result, rerender } = renderHook(
      ({ filters }) => useMovement(filters, 0, 10),
      { wrapper, initialProps: { filters: baseFilters } },
    );

    await waitFor(() => expect(result.current.data).toEqual(page(1)));

    // El usuario escribe una letra: nueva query, todavía sin respuesta.
    rerender({ filters: { ...baseFilters, description: "c" } });

    expect(result.current.isLoading).toBe(false);
    expect(result.current.isPlaceholderData).toBe(true);
    expect(result.current.data).toEqual(page(1));

    await act(async () => resolveSecond(page(2)));
    await waitFor(() => expect(result.current.data).toEqual(page(2)));
    expect(result.current.isPlaceholderData).toBe(false);
  });

  it("la primera carga sí informa isLoading", async () => {
    let resolveFirst: (value: unknown) => void = () => {};
    getExpenseApi.mockReturnValue(new Promise((resolve) => (resolveFirst = resolve)));
    const { result } = renderHook(() => useMovement(baseFilters, 0, 10), { wrapper });
    expect(result.current.isLoading).toBe(true);

    await act(async () => resolveFirst(page(1)));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
  });
});
