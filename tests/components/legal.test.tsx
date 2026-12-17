import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AuthGate } from "@/apis/auth/AuthGate";
import IntroOnboarding from "@/components/onboarding/IntroOnboarding";
import CookieNotice from "@/components/legal/CookieNotice";

const login = vi.fn();
vi.mock("@react-keycloak/web", () => ({
  useKeycloak: () => ({ initialized: true, keycloak: { authenticated: false, login } }),
}));

describe("legal", () => {
  beforeEach(() => {
    localStorage.clear();
    login.mockClear();
    window.history.pushState({}, "", "/");
  });

  it.each([
    ["/privacy", "Política de privacidad"],
    ["/terms", "Condiciones de uso"],
  ])("%s se lee sin sesión y no manda al login", (path, title) => {
    window.history.pushState({}, "", path);
    render(<AuthGate>app</AuthGate>);
    expect(screen.getByRole("heading", { level: 1, name: title })).toBeInTheDocument();
    expect(login).not.toHaveBeenCalled();
  });

  it("el aviso de cookies se cierra y no vuelve", async () => {
    const { unmount } = render(<CookieNotice />);
    await userEvent.click(screen.getByRole("button", { name: "Entendido" }));
    unmount();
    render(<CookieNotice />);
    expect(screen.queryByRole("region", { name: "Cookies" })).not.toBeInTheDocument();
  });

  it("el onboarding no avanza sin aceptar las condiciones", async () => {
    const onNext = vi.fn();
    render(<IntroOnboarding onNext={onNext} />);
    const start = screen.getByRole("button", { name: "Empezar" });
    expect(start).toBeDisabled();
    await userEvent.click(screen.getByRole("checkbox"));
    await userEvent.click(start);
    expect(onNext).toHaveBeenCalledTimes(1);
  });
});
