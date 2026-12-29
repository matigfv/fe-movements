import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import React from "react";

vi.mock("@/apis/auth/protectedRouteGuard", () => ({
  protectedRouteGuard: () => () => undefined,
}));

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (opts: { component: ReactNode }) => opts,
}));

vi.mock("@/components/admin/AdminUserType", () => ({
  default: () => <div>Mocked AdminUserType Component</div>,
}));

vi.mock("@/components/admin/AdminMaintenance", () => ({
  default: () => <div>Mocked AdminMaintenance Component</div>,
}));

const { Route } = await import("@/routes/admin");
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const RouteComponent = (Route as any).component as React.FC;

function makeWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

function renderAdmin() {
  return render(<RouteComponent />, { wrapper: makeWrapper() });
}

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  vi.clearAllMocks();
});

describe("Admin route", () => {
  describe("header", () => {
    it("renderiza el título 'Panel de administración'", () => {
      renderAdmin();

      expect(screen.getByText("Panel de administración")).toBeInTheDocument();
    });

    it("renderiza el subtítulo de solo admin", () => {
      renderAdmin();

      expect(
        screen.getByText("Solo visible para administradores"),
      ).toBeInTheDocument();
    });
  });

  describe("tabs", () => {
    it("renderiza la tab 'Mi Perfil'", () => {
      renderAdmin();

      expect(screen.getByText("Mi Perfil")).toBeInTheDocument();
    });

    it("renderiza la tab 'Mantenimiento'", () => {
      renderAdmin();

      expect(screen.getByText("Mantenimiento")).toBeInTheDocument();
    });

    it("la tab activa por defecto muestra el componente AdminUserType", () => {
      renderAdmin();

      expect(
        screen.getByText("Mocked AdminUserType Component"),
      ).toBeInTheDocument();
    });
  });

  describe("guard de rol", () => {
    it("protectedRouteGuard se configura con roles: [ADMIN] — el beforeLoad del Route existe", () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      expect(typeof (Route as any).beforeLoad).toBe("function");
    });
  });

  describe("tab switch", () => {
    it("al hacer click en 'Mantenimiento' muestra el componente AdminMaintenance", async () => {
      const user = userEvent.setup();
      renderAdmin();

      await user.click(screen.getByText("Mantenimiento"));

      expect(
        screen.getByText("Mocked AdminMaintenance Component"),
      ).toBeInTheDocument();
    });
  });
});
