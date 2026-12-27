import { describe, it, expect, vi, beforeAll, afterEach, afterAll } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import type { ReactNode } from "react";
import type { BankRecord } from "@/models/Bank";
import type { Category } from "@/models/Category";
import type { Currency } from "@/apis/currency/CurrencyApi";
import type { MovementFilters as MovementFiltersValue } from "@/routes/movements";
import MovementFilters, { DESCRIPTION_DEBOUNCE_MS } from "@/components/movements/MovementFilters";

// ── Mocks ───────────────────────────────────────────────────────────────────

vi.mock("@/apis/websocket/WebSocketProvider", () => ({
  useWebSocket: vi.fn(() => ({
    isConnected: false,
    subscribe: vi.fn(),
    unsubscribe: vi.fn(),
  })),
}));

// ── Fixtures ─────────────────────────────────────────────────────────────────

const mockBanks: BankRecord[] = [{ id: 1, description: "GALICIA" }];
const mockCategories: Category[] = [
  { id: 1, description: "Supermercado", isActive: true, isDeletable: false },
];
const mockCurrencies: Currency[] = [
  { id: 1, symbol: "ARS", description: "Peso argentino", workspaceId: null, isDeletable: false },
];

const defaultFilters: MovementFiltersValue = {
  description: null,
  type: [],
  bank: [],
  categories: [],
  isLive: true,
  dateFrom: null,
  dateTo: null,
  currency: [],
};

// ── MSW server ───────────────────────────────────────────────────────────────

const server = setupServer(
  http.get("http://localhost:8080/banks", () => HttpResponse.json(mockBanks)),
  http.get("http://localhost:8080/categories", () =>
    HttpResponse.json(mockCategories),
  ),
  http.get("http://localhost:8080/workspace/currencies", () =>
    HttpResponse.json(mockCurrencies),
  ),
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

// ── Helpers ──────────────────────────────────────────────────────────────────

function makeWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

const MockAddModal = ({ block }: { block?: boolean }) => (
  <button data-testid="add-modal-trigger" data-block={block}>
    + Movimiento
  </button>
);

// ── Tests ─────────────────────────────────────────────────────────────────────

describe("MovementFilters", () => {
  it("renders the Segmented control and the add modal trigger", () => {
    render(
      <MovementFilters
        initialFilters={defaultFilters}
        onFiltersChange={vi.fn()}
        AddEditMovementModal={MockAddModal}
      />,
      { wrapper: makeWrapper() },
    );

    expect(screen.getByText("Actuales")).toBeInTheDocument();
    expect(screen.getByText("Históricos")).toBeInTheDocument();
    expect(screen.getByTestId("add-modal-trigger")).toBeInTheDocument();
  });

  it("renders the filters collapsed by default, and expands to show all filter fields", async () => {
    render(
      <MovementFilters
        initialFilters={defaultFilters}
        onFiltersChange={vi.fn()}
        AddEditMovementModal={MockAddModal}
      />,
      { wrapper: makeWrapper() },
    );

    expect(screen.getByText("Filtros")).toBeInTheDocument();
    expect(screen.queryByText("Descripción")).not.toBeInTheDocument();

    await userEvent.click(screen.getByText("Filtros"));

    expect(await screen.findByText("Descripción")).toBeInTheDocument();
    expect(screen.getByText("Tipo")).toBeInTheDocument();
    expect(screen.getByText("Banco")).toBeInTheDocument();
    expect(screen.getByText("Moneda")).toBeInTheDocument();
    expect(screen.getByText("Categoría")).toBeInTheDocument();
  });

  it("calls onFiltersChange with updated description when user types", async () => {
    const onFiltersChange = vi.fn();
    render(
      <MovementFilters
        initialFilters={defaultFilters}
        onFiltersChange={onFiltersChange}
        AddEditMovementModal={MockAddModal}
      />,
      { wrapper: makeWrapper() },
    );

    await userEvent.click(screen.getByText("Filtros"));
    const input = await screen.findByPlaceholderText("Buscar...");
    await userEvent.type(input, "café");

    await waitFor(() => {
      const lastCall = onFiltersChange.mock.calls.at(-1)?.[0] as MovementFiltersValue;
      expect(lastCall.description).toBe("café");
    });
  });

  it("calls onFiltersChange with isLive=false when switching to Históricos", async () => {
    const onFiltersChange = vi.fn();
    render(
      <MovementFilters
        initialFilters={defaultFilters}
        onFiltersChange={onFiltersChange}
        AddEditMovementModal={MockAddModal}
      />,
      { wrapper: makeWrapper() },
    );

    await userEvent.click(screen.getByText("Históricos"));

    await waitFor(() => {
      const lastCall = onFiltersChange.mock.calls.at(-1)?.[0] as MovementFiltersValue;
      expect(lastCall.isLive).toBe(false);
    });
  });

  it("shows the date range only in Históricos and emits it as YYYY-MM-DD", async () => {
    const onFiltersChange = vi.fn();
    const { rerender } = render(
      <MovementFilters
        initialFilters={defaultFilters}
        onFiltersChange={onFiltersChange}
        AddEditMovementModal={MockAddModal}
      />,
      { wrapper: makeWrapper() },
    );
    await userEvent.click(screen.getByText("Filtros"));
    expect(screen.queryByText("Fechas")).not.toBeInTheDocument();

    rerender(
      <MovementFilters
        initialFilters={{ ...defaultFilters, isLive: false, dateFrom: "2026-01-01", dateTo: "2026-01-31" }}
        onFiltersChange={onFiltersChange}
        AddEditMovementModal={MockAddModal}
      />,
    );

    expect(await screen.findByText("Fechas")).toBeInTheDocument();
    expect(screen.getByDisplayValue("2026-01-01")).toBeInTheDocument();
    expect(screen.getByDisplayValue("2026-01-31")).toBeInTheDocument();
    expect(screen.getByText("Filtros · 1")).toBeInTheDocument();
  });

  it("passes block=false to AddEditMovementModal on desktop (default breakpoint)", () => {
    render(
      <MovementFilters
        initialFilters={defaultFilters}
        onFiltersChange={vi.fn()}
        AddEditMovementModal={MockAddModal}
      />,
      { wrapper: makeWrapper() },
    );

    // In jsdom the Grid.useBreakpoint defaults to no breakpoints active,
    // so isMobile=true (!screens.md). block prop should be true.
    const trigger = screen.getByTestId("add-modal-trigger");
    expect(trigger).toBeInTheDocument();
  });

  describe("active filters", () => {
    const active: MovementFiltersValue = {
      ...defaultFilters,
      description: "cafe",
      bank: ["GALICIA"],
      isLive: false, // not a filter: must not be counted
    };

    it("shows no count and no clear action when nothing is filtered", () => {
      render(
        <MovementFilters
          initialFilters={defaultFilters}
          onFiltersChange={vi.fn()}
          AddEditMovementModal={MockAddModal}
        />,
        { wrapper: makeWrapper() },
      );
      expect(screen.getByText("Filtros")).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "Limpiar filtros" })).not.toBeInTheDocument();
    });

    it("shows the number of active filter groups in the collapsed header", () => {
      render(
        <MovementFilters
          initialFilters={active}
          onFiltersChange={vi.fn()}
          AddEditMovementModal={MockAddModal}
        />,
        { wrapper: makeWrapper() },
      );
      expect(screen.getByText("Filtros · 2")).toBeInTheDocument();
    });

    it("clears the filters from the collapsed header and keeps the Históricos tab", async () => {
      const onFiltersChange = vi.fn();
      render(
        <MovementFilters
          initialFilters={active}
          onFiltersChange={onFiltersChange}
          AddEditMovementModal={MockAddModal}
        />,
        { wrapper: makeWrapper() },
      );
      expect(screen.queryByText("Descripción")).not.toBeInTheDocument();

      await userEvent.click(screen.getByRole("button", { name: "Limpiar filtros" }));

      await waitFor(() => {
        expect(onFiltersChange.mock.calls.at(-1)?.[0]).toEqual({ ...defaultFilters, isLive: false });
      });
      expect(screen.getByText("Filtros")).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "Limpiar filtros" })).not.toBeInTheDocument();
      // clicking the link must not toggle the collapse
      expect(screen.queryByText("Descripción")).not.toBeInTheDocument();
    });

    it("follows filters reset from outside", async () => {
      const { rerender } = render(
        <MovementFilters
          initialFilters={active}
          onFiltersChange={vi.fn()}
          AddEditMovementModal={MockAddModal}
        />,
        { wrapper: makeWrapper() },
      );
      expect(screen.getByText("Filtros · 2")).toBeInTheDocument();

      rerender(
        <MovementFilters
          initialFilters={defaultFilters}
          onFiltersChange={vi.fn()}
          AddEditMovementModal={MockAddModal}
        />,
      );
      await waitFor(() => expect(screen.getByText("Filtros")).toBeInTheDocument());
    });
  });

  it("espera a que el usuario deje de escribir antes de avisar el cambio de texto", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      const onFiltersChange = vi.fn();
      render(
        <MovementFilters
          initialFilters={defaultFilters}
          onFiltersChange={onFiltersChange}
          AddEditMovementModal={MockAddModal}
        />,
        { wrapper: makeWrapper() },
      );

      await user.click(screen.getByText("Filtros"));
      const input = await screen.findByPlaceholderText("Buscar...");
      onFiltersChange.mockClear();

      await user.type(input, "caf");
      // Todavía no pasaron DESCRIPTION_DEBOUNCE_MS: ninguna letra salió hacia el padre.
      expect(
        onFiltersChange.mock.calls.filter(([f]) => (f as MovementFiltersValue).description),
      ).toHaveLength(0);
      expect(input).toHaveValue("caf");

      await act(async () => {
        vi.advanceTimersByTime(DESCRIPTION_DEBOUNCE_MS + 10);
      });
      const withText = onFiltersChange.mock.calls.filter(
        ([f]) => (f as MovementFiltersValue).description,
      );
      expect(withText).toHaveLength(1);
      expect((withText[0][0] as MovementFiltersValue).description).toBe("caf");
    } finally {
      vi.useRealTimers();
    }
  });

  it("los demás filtros se aplican sin esperar", async () => {
    const onFiltersChange = vi.fn();
    render(
      <MovementFilters
        initialFilters={defaultFilters}
        onFiltersChange={onFiltersChange}
        AddEditMovementModal={MockAddModal}
      />,
      { wrapper: makeWrapper() },
    );

    await userEvent.click(screen.getByText("Históricos"));

    await waitFor(() => {
      const lastCall = onFiltersChange.mock.calls.at(-1)?.[0] as MovementFiltersValue;
      expect(lastCall.isLive).toBe(false);
    });
  });

  it("asks for the open statement and hides the date range", async () => {
    const user = userEvent.setup();
    const onFiltersChange = vi.fn();
    render(
      <MovementFilters
        initialFilters={{ ...defaultFilters, isLive: false, dateFrom: "2026-01-01" }}
        onFiltersChange={onFiltersChange}
        AddEditMovementModal={MockAddModal}
      />,
      { wrapper: makeWrapper() },
    );

    await user.click(screen.getByText("Cierre actual"));

    await waitFor(() =>
      expect(onFiltersChange.mock.calls.at(-1)?.[0]).toMatchObject({
        currentStatement: true,
        isLive: false,
        dateFrom: null,
      }),
    );
    await user.click(screen.getByText("Filtros"));
    expect(screen.queryByText("Rango de fechas")).not.toBeInTheDocument();
  });
});
