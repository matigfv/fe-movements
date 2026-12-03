import { describe, it, expect, beforeAll, afterEach, afterAll, vi } from "vitest";
import { render, screen, waitFor, fireEvent, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import es from "@/i18n/locales/es.json";
import { createRef, type ReactNode } from "react";
import type { Workspace } from "@/models/UserWorkspace";
import type { Category } from "@/models/Category";
import type { UserSetting } from "@/models/UserSetting";
import type { Movement } from "@/models/Movement";
import type { BankRecord } from "@/models/Bank";
import type { Currency } from "@/apis/currency/CurrencyApi";
import AddMovementExpenseTab from "@/components/modals/movements/AddMovementExpenseTab";

// ── Fixtures ────────────────────────────────────────────────────────────────

const mockMemberships: Workspace[] = [
  {
    id: 1,
    workspaceId: 10,
    workspaceName: "Familia",
    metadata: { members: ["a@test.com"], role: "ADMIN", joinedAt: "2026-01-01T00:00:00", isDefault: true },
  },
  {
    id: 2,
    workspaceId: 20,
    workspaceName: "Personal",
    metadata: { members: ["a@test.com"], role: "FAMILY", joinedAt: "2026-01-01T00:00:00", isDefault: false },
  },
];

const mockCategories: Category[] = [
  { id: 1, description: "Supermercado", isActive: true, isDeletable: false },
  { id: 2, description: "Transporte", isActive: true, isDeletable: true },
  { id: 3, description: "Ocio", isActive: true, isDeletable: true },
];

const mockCurrencies: Currency[] = [
  { id: 1, symbol: "ARS", description: "Peso argentino", workspaceId: null, isDeletable: false },
  { id: 2, symbol: "USD", description: "Dólar", workspaceId: null, isDeletable: false },
];

const mockBanks: BankRecord[] = [
  { id: 1, description: "GALICIA" },
  { id: 2, description: "SANTANDER" },
];

const defaultAccountSetting: UserSetting = { key: "DEFAULT_WORKSPACE", value: 10 };
const defaultBankSetting: UserSetting = { key: "DEFAULT_BANK", value: 1 };
const defaultCurrencySetting: UserSetting = { key: "DEFAULT_CURRENCY", value: 1 };

const mockMovementToEdit: Movement = {
  id: 99,
  amount: 1500,
  description: "Supermercado Dia",
  date: "2024-03-15",
  createdAt: "2024-03-15T10:00:00",
  updatedAt: "2024-03-15T10:00:00",
  bank: "GALICIA",
  categories: [
    { id: 1, description: "Supermercado", isActive: true, isDeletable: false },
  ],
  currency: { id: 1, symbol: "ARS", description: "Peso argentino" },
  type: "DEBITO",
  cuotasTotales: null,
  cuotaActual: null,
  metadata: {
    owner: { id: 1, givenName: "Test" },
    workspace: { id: 10, name: "Familia" },
    exchangeRate: 1,
    amountUsd: null,
  },
  items: [],
};

// ── MSW server ─────────────────────────────────────────────────────────────

const server = setupServer(
  http.get("http://localhost:8080/movement/items/descriptions", () =>
    HttpResponse.json(["Leche entera", "Pan lactal"]),
  ),
  http.get("http://localhost:8080/workspace", () =>
    HttpResponse.json(mockMemberships),
  ),
  http.get("http://localhost:8080/workspace/categories", () =>
    HttpResponse.json(mockCategories),
  ),
  http.get("http://localhost:8080/workspace/currencies", () =>
    HttpResponse.json(mockCurrencies),
  ),
  http.get("http://localhost:8080/banks", () =>
    HttpResponse.json(mockBanks),
  ),
  http.get("http://localhost:8080/settings/defaults/DEFAULT_WORKSPACE", () =>
    HttpResponse.json(defaultAccountSetting),
  ),
  http.get("http://localhost:8080/settings/defaults/DEFAULT_BANK", () =>
    HttpResponse.json(defaultBankSetting),
  ),
  http.get("http://localhost:8080/settings/defaults/DEFAULT_CURRENCY", () =>
    HttpResponse.json(defaultCurrencySetting),
  ),
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

// ── Helpers ────────────────────────────────────────────────────────────────

function makeWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return {
    queryClient,
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  };
}

function renderTab(props: React.ComponentProps<typeof AddMovementExpenseTab> = {}) {
  const { wrapper, queryClient } = makeWrapper();
  const result = render(
    <AddMovementExpenseTab ref={null} {...props} />,
    { wrapper },
  );
  return { ...result, queryClient };
}

// ── Tests ──────────────────────────────────────────────────────────────────

describe("AddMovementExpenseTab", () => {
  describe("render inicial", () => {
    it("muestra el campo Banco", async () => {
      renderTab();
      await waitFor(() =>
        expect(screen.getByText("Banco")).toBeInTheDocument(),
      );
    });

    it("muestra el campo Tipo", async () => {
      renderTab();
      await waitFor(() =>
        expect(screen.getByText("Tipo")).toBeInTheDocument(),
      );
    });

    it("muestra el campo Descripción", async () => {
      renderTab();
      await waitFor(() =>
        expect(screen.getByText("Descripción")).toBeInTheDocument(),
      );
    });

    it("muestra el campo Categoría", async () => {
      renderTab();
      await waitFor(() =>
        expect(screen.getByText("Categoría")).toBeInTheDocument(),
      );
    });

    it("muestra el campo Fecha", async () => {
      renderTab();
      await waitFor(() =>
        expect(screen.getByText("Fecha")).toBeInTheDocument(),
      );
    });

    it("muestra el campo Moneda", async () => {
      renderTab();
      await waitFor(() =>
        expect(screen.getByText("Moneda")).toBeInTheDocument(),
      );
    });

    it("muestra el campo Monto", async () => {
      renderTab();
      await waitFor(() =>
        expect(screen.getByText("Monto")).toBeInTheDocument(),
      );
    });

    it("el DatePicker muestra la fecha de hoy en formato DD/MM/YYYY", async () => {
      renderTab();
      await waitFor(() =>
        expect(screen.getByText("Fecha")).toBeInTheDocument(),
      );
      const dateInput = document.querySelector<HTMLInputElement>(
        ".ant-picker-input input",
      );
      expect(dateInput).not.toBeNull();
      // El valor por defecto es la fecha de hoy formateada como DD/MM/YYYY
      const today = new Date();
      const dd = String(today.getDate()).padStart(2, "0");
      const mm = String(today.getMonth() + 1).padStart(2, "0");
      const yyyy = today.getFullYear();
      expect(dateInput?.value).toBe(`${dd}/${mm}/${yyyy}`);
    });

    it("no muestra los campos de cuotas para tipo no CREDITO", async () => {
      renderTab();
      await waitFor(() =>
        expect(screen.getByText("Fecha")).toBeInTheDocument(),
      );
      expect(screen.queryByText("Cuota Actual")).not.toBeInTheDocument();
      expect(screen.queryByText("Cuotas Totales")).not.toBeInTheDocument();
    });
  });

  describe("modo edición (movementToEdit)", () => {
    it("precarga la descripción del movimiento a editar", async () => {
      renderTab({ movementToEdit: mockMovementToEdit });
      await waitFor(() =>
        expect(
          screen.getByDisplayValue("Supermercado Dia"),
        ).toBeInTheDocument(),
      );
    });

    it("precarga el monto del movimiento a editar", async () => {
      renderTab({ movementToEdit: mockMovementToEdit });
      await waitFor(() => {
        // InputNumber de Ant Design formatea el número con separadores
        const amountInput = document.querySelector<HTMLInputElement>(
          "#amount",
        );
        expect(amountInput?.value).toBe("1500.00");
      });
    });

    it("precarga la fecha del movimiento a editar en formato DD/MM/YYYY", async () => {
      renderTab({ movementToEdit: mockMovementToEdit });
      await waitFor(() => {
        const dateInput = document.querySelector<HTMLInputElement>(
          ".ant-picker-input input",
        );
        expect(dateInput?.value).toBe("15/03/2024");
      });
    });

    it("precarga las categorías del movimiento a editar", async () => {
      renderTab({ movementToEdit: mockMovementToEdit });
      await waitFor(() =>
        expect(screen.getByText("Supermercado")).toBeInTheDocument(),
      );
    });
  });

  describe("categorías (selección múltiple, máximo 2)", () => {
    const openCategorySelect = async () => {
      const user = userEvent.setup();
      renderTab();
      await waitFor(() =>
        expect(screen.getAllByRole("combobox")).toHaveLength(5),
      );
      const comboboxes = screen.getAllByRole("combobox");
      // Orden de los combobox en el form: Moneda, Banco, Tipo, Descripción, Categoría
      const categoryCombobox = comboboxes[4];
      await user.click(categoryCombobox.parentElement!);
      return categoryCombobox;
    };

    const getOption = (text: string) => {
      const opts = Array.from(document.querySelectorAll(".ant-select-item"));
      const found = opts.find((el) => el.textContent === text);
      if (!found) throw new Error(`Opción "${text}" no encontrada`);
      return found as HTMLElement;
    };

    it("permite seleccionar más de una categoría", async () => {
      const categoryCombobox = await openCategorySelect();

      await waitFor(() => getOption("Supermercado"));
      fireEvent.click(getOption("Supermercado"));
      await waitFor(() => getOption("Transporte"));
      fireEvent.click(getOption("Transporte"));

      const container = categoryCombobox.closest(".ant-select") as HTMLElement;
      await waitFor(() =>
        expect(
          container.querySelectorAll(".ant-select-selection-item"),
        ).toHaveLength(2),
      );
    });

    it("bloquea la selección de una tercera categoría", async () => {
      const categoryCombobox = await openCategorySelect();

      await waitFor(() => getOption("Supermercado"));
      fireEvent.click(getOption("Supermercado"));
      await waitFor(() => getOption("Transporte"));
      fireEvent.click(getOption("Transporte"));

      await waitFor(() =>
        expect(getOption("Ocio").getAttribute("aria-disabled")).toBe("true"),
      );

      fireEvent.click(getOption("Ocio"));

      const container = categoryCombobox.closest(".ant-select") as HTMLElement;
      expect(
        container.querySelectorAll(".ant-select-selection-item"),
      ).toHaveLength(2);
    });
  });

  describe("campos condicionales de crédito", () => {
    it("no muestra campos de cuotas inicialmente", async () => {
      renderTab();
      await waitFor(() =>
        expect(screen.getByText("Fecha")).toBeInTheDocument(),
      );
      expect(screen.queryByText("Cuota Actual")).not.toBeInTheDocument();
      expect(screen.queryByText("Cuotas Totales")).not.toBeInTheDocument();
    });
  });

  describe("desglose de movimiento", () => {
    it("no muestra los campos de ítems hasta activar el switch", async () => {
      renderTab();
      await waitFor(() =>
        expect(screen.getByText("Desglosar compra")).toBeInTheDocument(),
      );
      expect(screen.queryByText("Agregar ítem")).not.toBeInTheDocument();
    });

    it("al activar el switch permite agregar una línea de desglose", async () => {
      const user = userEvent.setup();
      renderTab();
      await waitFor(() =>
        expect(screen.getByText("Desglosar compra")).toBeInTheDocument(),
      );

      await user.click(screen.getByRole("switch"));
      await waitFor(() =>
        expect(screen.getByText("Agregar ítem")).toBeInTheDocument(),
      );

      await user.click(screen.getByText("Agregar ítem"));
      await waitFor(() =>
        expect(
          screen.getByPlaceholderText("Cantidad"),
        ).toBeInTheDocument(),
      );
      expect(screen.getByText("Ej: Papa")).toBeInTheDocument();
    });

    it("muestra la suma y el monto total con el mismo formato es-AR en el aviso de desglose", async () => {
      renderTab({
        movementToEdit: {
          ...mockMovementToEdit,
          amount: 1450.75,
          items: [{ id: 1, quantity: 1, unit: "KILOGRAMO", description: "Papa", price: 123 }],
        },
      });

      expect(
        await screen.findByText("Suma del desglose: 123,00 — No coincide con el monto total (1.450,75)"),
      ).toBeInTheDocument();
    });

    it("precarga y muestra el desglose existente al editar un movimiento que ya lo tiene", async () => {
      renderTab({
        movementToEdit: {
          ...mockMovementToEdit,
          items: [{ id: 1, quantity: 1, unit: "KILOGRAMO", description: "Papa", price: 500 }],
        },
      });

      await waitFor(() =>
        expect(screen.getByDisplayValue("Papa")).toBeInTheDocument(),
      );
    });
  });

  describe("doble envío", () => {
    it("guarda una sola vez si se confirma dos veces seguidas y avisa el estado de guardado", async () => {
      let saves = 0;
      server.use(
        http.patch("http://localhost:8080/movement/99", async () => {
          saves += 1;
          // Lento a propósito: la segunda confirmación llega con la primera todavía en curso.
          await new Promise((resolve) => setTimeout(resolve, 150));
          return new HttpResponse(null, { status: 204 });
        }),
      );
      const ref = createRef<{ handleConfirm: () => Promise<void> }>();
      const onSuccess = vi.fn();
      const onPendingChange = vi.fn();
      const { wrapper } = makeWrapper();
      render(
        <AddMovementExpenseTab
          ref={ref}
          movementToEdit={mockMovementToEdit}
          onSuccess={onSuccess}
          onPendingChange={onPendingChange}
        />,
        { wrapper },
      );
      await waitFor(() =>
        expect(screen.getByDisplayValue("Supermercado Dia")).toBeInTheDocument(),
      );

      // Sin esperar la primera: reproduce el doble clic antes de que termine la validación.
      await act(async () => {
        await Promise.all([ref.current?.handleConfirm(), ref.current?.handleConfirm()]);
      });

      await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1), { timeout: 5000 });
      expect(saves).toBe(1);
      expect(onPendingChange).toHaveBeenCalledWith(true);
      await waitFor(() => expect(onPendingChange).toHaveBeenLastCalledWith(false));
    });

    it("permite volver a guardar cuando la validación falla", async () => {
      const ref = createRef<{ handleConfirm: () => Promise<void> }>();
      const onPendingChange = vi.fn();
      const { wrapper } = makeWrapper();
      render(<AddMovementExpenseTab ref={ref} onPendingChange={onPendingChange} />, { wrapper });
      await waitFor(() => expect(screen.getByText("Descripción")).toBeInTheDocument());

      // Alta sin completar: la validación falla y el botón no tiene que quedar bloqueado.
      await act(async () => {
        await ref.current?.handleConfirm();
      });

      await waitFor(() => expect(onPendingChange).toHaveBeenLastCalledWith(false));
    });
  });

  describe("refresco de la lista al editar", () => {
    it("invalida el historial de movimientos al guardar una edición", async () => {
      server.use(
        http.patch("http://localhost:8080/movement/99", () => new HttpResponse(null, { status: 204 })),
      );
      const ref = createRef<{ handleConfirm: () => Promise<void> }>();
      const onSuccess = vi.fn();
      const { wrapper, queryClient } = makeWrapper();
      const invalidate = vi.spyOn(queryClient, "invalidateQueries");
      render(
        <AddMovementExpenseTab ref={ref} movementToEdit={mockMovementToEdit} onSuccess={onSuccess} />,
        { wrapper },
      );
      await waitFor(() =>
        expect(screen.getByDisplayValue("Supermercado Dia")).toBeInTheDocument(),
      );

      await act(async () => {
        await ref.current?.handleConfirm();
      });

      await waitFor(() => expect(onSuccess).toHaveBeenCalled(), { timeout: 5000 });
      expect(invalidate).toHaveBeenCalledWith({ queryKey: ["movement-history"] });
    });
  });

  it("sugiere el listado existente en Descripción sin necesidad de abrir el desglose", async () => {
    const { wrapper } = makeWrapper();
    render(<AddMovementExpenseTab />, { wrapper });

    const input = await screen.findByPlaceholderText(es.movements.form.descriptionPlaceholder);
    await userEvent.type(input, "lec");

    const option = { selector: ".ant-select-item-option-content" };
    expect(await screen.findByText("Leche entera", option)).toBeInTheDocument();
    expect(screen.queryByText("Pan lactal", option)).not.toBeInTheDocument();
    expect(input).toHaveValue("lec");
  });
});
