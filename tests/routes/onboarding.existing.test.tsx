import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ComponentType } from "react";

const finishOnboarding = vi.fn();
const listWorkspaces = vi.fn();

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (opts: { component: ComponentType }) => opts,
  useRouter: () => ({ update: vi.fn(), navigate: vi.fn(), options: { context: { auth: {} } } }),
}));
vi.mock("@/apis/auth/authClient", () => ({ authClient: { refresh: vi.fn() } }));
vi.mock("@/apis/auth/onBoardingGuard", () => ({ onBoardingGuard: () => undefined }));
vi.mock("@/apis/onboarding/OnboardingApi", () => ({
  finishOnboarding: (form: unknown) => finishOnboarding(form),
}));
vi.mock("@/apis/WorkspaceApi", () => ({
  getAllUserWorkspaces: () => listWorkspaces(),
}));

const workspaces = () =>
    Promise.resolve([
      { workspaceId: 1, workspaceName: "Familia", metadata: { role: "OWNER", isDefault: false } },
      { workspaceId: 2, workspaceName: "Ajeno", metadata: { role: "COLLABORATOR", isDefault: false } },
    ]);

import { Route } from "@/routes/onboarding";

const Page = (Route as unknown as { component: ComponentType }).component;

function renderPage() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <Page />
    </QueryClientProvider>,
  );
}

async function toReady(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("checkbox"));
  await user.click(screen.getByText("Empezar"));
  await user.click(await screen.findByText("Siguiente"));
}

describe("onboarding with workspaces from another app", () => {
  beforeEach(() => {
    sessionStorage.clear();
    finishOnboarding.mockReset().mockResolvedValue({});
    listWorkspaces.mockReset().mockImplementation(workspaces);
  });

  it("el camino corto usa el propio como principal y no crea otro", async () => {
    const user = userEvent.setup();
    renderPage();

    await toReady(user);
    expect(await screen.findByText(/Ya tenés Familia/)).toBeInTheDocument();
    await user.click(screen.getByText("Continuar con esto"));

    await waitFor(() => expect(finishOnboarding).toHaveBeenCalledTimes(1));
    expect(finishOnboarding.mock.calls[0][0].workspacesToAdd).toEqual([
      { name: "Familia", isDefault: true },
    ]);
  });

  it("vuelve a pedir los workspaces al finalizar, para que aparezcan los nuevos", async () => {
    const user = userEvent.setup();
    renderPage();

    await toReady(user);
    await screen.findByText(/Ya tenés Familia/);
    await user.click(screen.getByText("Continuar con esto"));

    await waitFor(() => expect(listWorkspaces).toHaveBeenCalledTimes(2));
  });

  it("los lista en Workspaces sin opción de eliminarlos", async () => {
    const user = userEvent.setup();
    renderPage();

    await toReady(user);
    await screen.findByText(/Ya tenés Familia/);
    await user.click(screen.getByText("Personalizar"));

    expect(await screen.findByText("Familia")).toBeInTheDocument();
    expect(screen.queryByText("Ajeno")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Eliminar/ })).not.toBeInTheDocument();
  });
});
