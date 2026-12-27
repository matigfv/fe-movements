import { describe, it, expect, beforeAll, afterEach, afterAll } from "vitest";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import dayjs from "dayjs";
import { getExpenseApi, uploadExpense, updateExpense } from "@/apis/movement/MovementApi";
import type { CreateMovementForm } from "@/models/Movement";
import { DEFAULT_MOVEMENT_FILTERS } from "@/utils/movementFilters";

// ── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Construye un CreateMovementForm con la fecha indicada.
 * `date` debe ser un objeto Date con la fecha local deseada.
 */
function makeForm(date: Date): CreateMovementForm {
  return {
    bank: "GALICIA",
    description: "Test movimiento",
    date,
    currency: "ARS",
    amount: 1000,
    type: "DEBITO",
    categories: ["Supermercado"],
  };
}

// ── Captura del payload enviado al backend ───────────────────────────────────

let capturedCreateBody: Record<string, unknown> = {};
let capturedUpdateBody: Record<string, unknown> = {};
let capturedSearch = new URLSearchParams();

const server = setupServer(
  http.post("http://localhost:8080/movement", async ({ request }) => {
    capturedCreateBody = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json({ id: 1 }, { status: 201 });
  }),
  http.get("http://localhost:8080/movement", ({ request }) => {
    capturedSearch = new URL(request.url).searchParams;
    return HttpResponse.json({ content: [], totalElements: 0 });
  }),
  http.patch("http://localhost:8080/movement/:id", async ({ request }) => {
    capturedUpdateBody = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json({ id: 1 });
  }),
);

beforeAll(() => server.listen());
afterEach(() => {
  server.resetHandlers();
  capturedCreateBody = {};
  capturedUpdateBody = {};
});
afterAll(() => server.close());

// ── Tests ────────────────────────────────────────────────────────────────────

describe("ExpenseApi — serialización de fechas", () => {
  describe("uploadExpense (crear movimiento)", () => {
    it("envía la fecha en formato YYYY-MM-DD usando la hora local del dispositivo", async () => {
      // Fecha local: 31 de marzo de 2026 a las 23:50 (caso crítico para UTC-X)
      const localDate = new Date(2026, 2, 31, 23, 50, 0); // mes 2 = marzo (0-indexed)
      const form = makeForm(localDate);

      await uploadExpense(form);

      expect(capturedCreateBody.date).toBe("2026-03-31");
    });

    it("no envía timestamp ni tiempo en la fecha", async () => {
      const localDate = new Date(2026, 5, 15, 14, 0, 0); // 15 jun 2026 14:00
      const form = makeForm(localDate);

      await uploadExpense(form);

      // La fecha enviada debe ser solo YYYY-MM-DD, sin T ni Z
      expect(typeof capturedCreateBody.date).toBe("string");
      expect(capturedCreateBody.date as string).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });

    it("coincide con dayjs(date).format('YYYY-MM-DD') — la fecha del calendario local", async () => {
      const localDate = new Date(2026, 0, 1, 0, 30, 0); // 1 ene 2026 a las 00:30 local
      const expectedDate = dayjs(localDate).format("YYYY-MM-DD");
      const form = makeForm(localDate);

      await uploadExpense(form);

      expect(capturedCreateBody.date).toBe(expectedDate);
    });
  });

  describe("updateExpense (actualizar movimiento)", () => {
    it("envía la fecha en formato YYYY-MM-DD usando la hora local del dispositivo", async () => {
      const localDate = new Date(2026, 2, 31, 23, 50, 0); // 31 mar 2026 23:50 local
      const form = makeForm(localDate);

      await updateExpense(99, form);

      expect(capturedUpdateBody.date).toBe("2026-03-31");
    });

    it("no envía timestamp ni tiempo en la fecha", async () => {
      const localDate = new Date(2026, 11, 25, 9, 0, 0); // 25 dic 2026
      const form = makeForm(localDate);

      await updateExpense(99, form);

      expect(typeof capturedUpdateBody.date).toBe("string");
      expect(capturedUpdateBody.date as string).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });

    it("coincide con dayjs(date).format('YYYY-MM-DD') — la fecha del calendario local", async () => {
      const localDate = new Date(2026, 0, 1, 0, 30, 0); // 1 ene 2026 a las 00:30 local
      const expectedDate = dayjs(localDate).format("YYYY-MM-DD");
      const form = makeForm(localDate);

      await updateExpense(99, form);

      expect(capturedUpdateBody.date).toBe(expectedDate);
    });
  });
});

describe("ExpenseApi — serialización de categorías", () => {
  it("uploadExpense envía la lista de categorías como objetos { description }", async () => {
    const form = makeForm(new Date(2026, 0, 1));

    await uploadExpense(form);

    expect(capturedCreateBody.categories).toEqual([
      { description: "Supermercado" },
    ]);
  });

  it("updateExpense envía la lista de categorías como objetos { description }", async () => {
    const form: CreateMovementForm = {
      ...makeForm(new Date(2026, 0, 1)),
      categories: ["Supermercado", "Nafta"],
    };

    await updateExpense(99, form);

    expect(capturedUpdateBody.categories).toEqual([
      { description: "Supermercado" },
      { description: "Nafta" },
    ]);
  });

  it("no envía categories cuando no hay categorías seleccionadas", async () => {
    const form: CreateMovementForm = {
      ...makeForm(new Date(2026, 0, 1)),
      categories: undefined,
    };

    await uploadExpense(form);

    expect(capturedCreateBody.categories).toBeUndefined();
  });
});

describe("getExpenseApi — rango de fechas", () => {
  const range = { dateFrom: "2026-01-01", dateTo: "2026-01-31" };

  it("envía dateFrom y dateTO cuando el modo es histórico", async () => {
    await getExpenseApi({ filters: { ...DEFAULT_MOVEMENT_FILTERS, isLive: false, ...range } });

    expect(capturedSearch.get("isLive")).toBe("false");
    expect(capturedSearch.get("dateFrom")).toBe("2026-01-01");
    expect(capturedSearch.get("dateTO")).toBe("2026-01-31");
    expect(capturedSearch.has("dateTo")).toBe(false);
  });

  it("no envía fechas en modo actual aunque estén cargadas", async () => {
    await getExpenseApi({ filters: { ...DEFAULT_MOVEMENT_FILTERS, isLive: true, ...range } });

    expect(capturedSearch.has("dateFrom")).toBe(false);
    expect(capturedSearch.has("dateTO")).toBe(false);
  });

  it("omite la cota que no se eligió", async () => {
    await getExpenseApi({ filters: { ...DEFAULT_MOVEMENT_FILTERS, isLive: false, dateFrom: "2026-01-01" } });

    expect(capturedSearch.get("dateFrom")).toBe("2026-01-01");
    expect(capturedSearch.has("dateTO")).toBe(false);
  });

  it("sends currentStatement and no date range for the open statement", async () => {
    await getExpenseApi({
      filters: {
        ...DEFAULT_MOVEMENT_FILTERS,
        isLive: false,
        currentStatement: true,
        dateFrom: "2026-01-01",
      },
    });

    expect(capturedSearch.get("currentStatement")).toBe("true");
    expect(capturedSearch.get("dateFrom")).toBeNull();
  });
});
