import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { useContext } from "react";
import { AuthProvider } from "@/apis/auth/AuthProvider";
import { AuthContext } from "@/apis/auth/AuthContext";

const auth = vi.hoisted(() => ({ authenticated: false }));

vi.mock("@/apis/auth/authClient", () => ({ authClient: auth }));

afterEach(() => {
  vi.clearAllMocks();
});

function AuthConsumer() {
  const ctx = useContext(AuthContext);
  return (
    <div>
      <span data-testid="authenticated">{String(ctx.authenticated)}</span>
      <span data-testid="loading">{String(ctx.loading)}</span>
    </div>
  );
}

describe("AuthProvider", () => {
  it("sets loading=false, authenticated=false when the session is not authenticated", async () => {
    auth.authenticated = false;

    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>,
    );

    await waitFor(() =>
      expect(screen.getByTestId("loading").textContent).toBe("false"),
    );
    expect(screen.getByTestId("authenticated").textContent).toBe("false");
  });

  it("sets loading=false, authenticated=true when the session is authenticated", async () => {
    auth.authenticated = true;

    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>,
    );

    await waitFor(() =>
      expect(screen.getByTestId("loading").textContent).toBe("false"),
    );
    expect(screen.getByTestId("authenticated").textContent).toBe("true");
  });

  it("does not call /users/me", async () => {
    auth.authenticated = true;

    const fetchSpy = vi.spyOn(globalThis, "fetch");

    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>,
    );

    await waitFor(() =>
      expect(screen.getByTestId("loading").textContent).toBe("false"),
    );

    const usersMe = fetchSpy.mock.calls.find(([url]) =>
      String(url).includes("/users/me"),
    );
    expect(usersMe).toBeUndefined();
  });
});
