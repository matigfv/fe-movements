import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ConfigProvider } from "antd";
import type { ReactNode } from "react";
import UserTypeOnboarding from "@/components/onboarding/UserTypeOnboarding";

function wrapper({ children }: { children: ReactNode }) {
  return <ConfigProvider>{children}</ConfigProvider>;
}

function renderTipo(
  onNext = vi.fn(),
  initialValues = {},
) {
  return render(
    <UserTypeOnboarding initialValues={initialValues} onNext={onNext} />,
    { wrapper },
  );
}

describe("UserTypeOnboarding", () => {
  describe("render inicial", () => {
    it("muestra las opciones Usuario y Emprendedor", () => {
      renderTipo();
      expect(screen.getByText("Usuario")).toBeInTheDocument();
      expect(screen.getByText("Emprendedor")).toBeInTheDocument();
    });

    it("muestra el botón Siguiente (sin Volver, es el primer paso)", () => {
      renderTipo();
      expect(screen.getByText("Siguiente")).toBeInTheDocument();
      expect(screen.queryByText("Volver")).not.toBeInTheDocument();
    });

    it("selecciona PERSONAL por defecto cuando no hay initialValues", () => {
      renderTipo();
      expect(screen.getByText("¿Cuál será el uso de la cuenta?")).toBeInTheDocument();
    });
  });

  describe("selección de tipo", () => {
    it("llama onNext con userType PERSONAL al hacer click en Siguiente con selección por defecto", async () => {
      const user = userEvent.setup();
      const onNext = vi.fn();
      renderTipo(onNext);

      await user.click(screen.getByText("Siguiente"));

      await waitFor(() => expect(onNext).toHaveBeenCalledTimes(1));
      expect(onNext).toHaveBeenCalledWith({ userType: "PERSONAL" });
    });

    it("llama onNext con userType ENTERPRISE al seleccionar Emprendedor", async () => {
      const user = userEvent.setup();
      const onNext = vi.fn();
      renderTipo(onNext);

      await user.click(screen.getByText("Emprendedor"));
      await user.click(screen.getByText("Siguiente"));

      await waitFor(() => expect(onNext).toHaveBeenCalledTimes(1));
      expect(onNext).toHaveBeenCalledWith({ userType: "ENTERPRISE" });
    });

    it("respeta el initialValue ENTERPRISE", async () => {
      const user = userEvent.setup();
      const onNext = vi.fn();
      renderTipo(onNext, { userType: "ENTERPRISE" });

      await user.click(screen.getByText("Siguiente"));

      await waitFor(() => expect(onNext).toHaveBeenCalledTimes(1));
      expect(onNext).toHaveBeenCalledWith({ userType: "ENTERPRISE" });
    });
  });
});
