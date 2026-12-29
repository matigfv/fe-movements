import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import WorkspaceSelector from "@/components/WorkspaceSelector";
import type { Workspace } from "@/models/UserWorkspace";

vi.mock("@/apis/hooks/useCurrentUser", () => ({
  useCurrentUser: () => ({
    data: { id: 1, email: "test@test.com", userType: "PERSONAL" },
    isLoading: false,
  }),
}));

const mockWorkspaces: Workspace[] = [
  {
    id: 101,
    workspaceId: 1,
    workspaceName: "Personal",
    metadata: { members: ["a@test.com"], memberDetails: [], role: "ADMIN", joinedAt: "2026-01-01T00:00:00", isDefault: true },
  },
  {
    id: 102,
    workspaceId: 2,
    workspaceName: "Familia",
    metadata: { members: ["a@test.com"], memberDetails: [], role: "FAMILY", joinedAt: "2026-01-01T00:00:00", isDefault: false },
  },
  {
    id: 103,
    workspaceId: 3,
    workspaceName: "Trabajo",
    metadata: { members: ["a@test.com"], memberDetails: [], role: "GUEST", joinedAt: "2026-01-01T00:00:00", isDefault: false },
  },
];

const mockSetCurrentWorkspace = vi.fn();
const mockUseCurrentWorkspace = vi.fn();

vi.mock("@/apis/workspace/WorkspaceContext", () => ({
  useCurrentWorkspace: () => mockUseCurrentWorkspace(),
}));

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

function renderComponent(compact = false) {
  const { wrapper, queryClient } = makeWrapper();
  const result = render(<WorkspaceSelector compact={compact} />, { wrapper });
  return { ...result, queryClient };
}

beforeEach(() => {
  vi.clearAllMocks();
  mockUseCurrentWorkspace.mockReturnValue({
    currentWorkspace: mockWorkspaces[0],
    workspaces: mockWorkspaces,
    setCurrentWorkspace: mockSetCurrentWorkspace,
    isLoading: false,
  });
});

afterEach(() => {
  cleanup();
});

describe("WorkspaceSelector", () => {
  describe("visibilidad", () => {
    it("renderiza el selector cuando hay al menos un workspace", () => {
      mockUseCurrentWorkspace.mockReturnValue({
        currentWorkspace: mockWorkspaces[0],
        workspaces: [mockWorkspaces[0]],
        setCurrentWorkspace: mockSetCurrentWorkspace,
        isLoading: false,
      });

      renderComponent();
      expect(screen.getByRole("combobox")).toBeInTheDocument();
    });

    it("no renderiza nada mientras isLoading es true", () => {
      mockUseCurrentWorkspace.mockReturnValue({
        currentWorkspace: null,
        workspaces: [],
        setCurrentWorkspace: mockSetCurrentWorkspace,
        isLoading: true,
      });

      const { container } = renderComponent();
      expect(container.firstChild).toBeNull();
    });

    it("no renderiza nada si workspaces está vacío", () => {
      mockUseCurrentWorkspace.mockReturnValue({
        currentWorkspace: null,
        workspaces: [],
        setCurrentWorkspace: mockSetCurrentWorkspace,
        isLoading: false,
      });

      const { container } = renderComponent();
      expect(container.firstChild).toBeNull();
    });

    it("renderiza el selector cuando hay múltiples workspaces", () => {
      renderComponent();
      expect(screen.getByRole("combobox")).toBeInTheDocument();
    });
  });

  describe("modo normal (desktop)", () => {
    it("muestra el workspace actual seleccionado", () => {
      renderComponent();
      
      expect(screen.getByTitle("Personal")).toBeInTheDocument();
    });

    it("muestra el badge con la cantidad de workspaces", () => {
      renderComponent();
      
      expect(screen.getByText("3")).toBeInTheDocument();
    });

    it("muestra el ícono de AppstoreOutlined", () => {
      renderComponent();
      
      const icon = screen.getByLabelText("appstore");
      expect(icon).toBeInTheDocument();
    });

    it("muestra el badge con la cantidad correcta cuando hay 1 workspace", () => {
      mockUseCurrentWorkspace.mockReturnValue({
        currentWorkspace: mockWorkspaces[0],
        workspaces: [mockWorkspaces[0]],
        setCurrentWorkspace: mockSetCurrentWorkspace,
        isLoading: false,
      });

      renderComponent();
      
      expect(screen.getByText("1")).toBeInTheDocument();
    });

    it("llama a setCurrentWorkspace al seleccionar otro workspace", async () => {
      const user = userEvent.setup();
      renderComponent();
      
      await user.click(screen.getByRole("combobox"));
      
      await user.click(screen.getByText("Familia"));
      
      expect(mockSetCurrentWorkspace).toHaveBeenCalledWith(2);
    });

    it("muestra la opción 'Crear workspace' en el dropdown", async () => {
      const user = userEvent.setup();
      renderComponent();
      
      await user.click(screen.getByRole("combobox"));
      
      expect(screen.getByText("Crear workspace")).toBeInTheDocument();
    });
  });

  describe("modo compact (mobile)", () => {
    it("muestra el label 'Workspace activo' en modo compact", () => {
      renderComponent(true);
      expect(screen.getByText("Workspace activo")).toBeInTheDocument();
    });

    it("muestra el selector en modo compact", () => {
      renderComponent(true);
      expect(screen.getByRole("combobox")).toBeInTheDocument();
    });

    it("llama a setCurrentWorkspace al seleccionar en modo compact", async () => {
      const user = userEvent.setup();
      renderComponent(true);
      
      await user.click(screen.getByRole("combobox"));
      
      await user.click(screen.getByText("Trabajo"));
      
      expect(mockSetCurrentWorkspace).toHaveBeenCalledWith(3);
    });

    it("muestra la opción 'Crear workspace' en el dropdown en modo compact", async () => {
      const user = userEvent.setup();
      renderComponent(true);
      
      await user.click(screen.getByRole("combobox"));
      
      expect(screen.getByText("Crear workspace")).toBeInTheDocument();
    });
  });

  describe("traducción DEFAULT -> Personal", () => {
    it("muestra 'Personal' para el propio workspace DEFAULT", async () => {
      const own: Workspace = {
        id: 201,
        workspaceId: 5,
        workspaceName: "DEFAULT",
        metadata: { members: ["a@test.com"], memberDetails: [], role: "OWNER", joinedAt: "2026-01-01T00:00:00", isDefault: true },
      };
      mockUseCurrentWorkspace.mockReturnValue({
        currentWorkspace: own,
        workspaces: [own],
        setCurrentWorkspace: mockSetCurrentWorkspace,
        isLoading: false,
      });

      renderComponent();
      expect(screen.getByTitle("Personal")).toBeInTheDocument();
    });

    it("muestra 'Personal (email del owner)' cuando el DEFAULT es de otro usuario", async () => {
      const foreign: Workspace = {
        id: 202,
        workspaceId: 6,
        workspaceName: "DEFAULT",
        metadata: {
          members: ["a@test.com", "owner@test.com"],
          memberDetails: [
            { userId: 1, email: "a@test.com", role: "COLLABORATOR" },
            { userId: 2, email: "owner@test.com", role: "OWNER" },
          ],
          role: "COLLABORATOR",
          joinedAt: "2026-01-01T00:00:00",
          isDefault: false,
        },
      };
      mockUseCurrentWorkspace.mockReturnValue({
        currentWorkspace: foreign,
        workspaces: [foreign],
        setCurrentWorkspace: mockSetCurrentWorkspace,
        isLoading: false,
      });

      renderComponent();
      expect(screen.getByTitle("Personal (owner@test.com)")).toBeInTheDocument();
    });
  });

  describe("crear workspace", () => {
    it("abre el modal al hacer click en 'Crear workspace'", async () => {
      const user = userEvent.setup();
      renderComponent();
      
      await user.click(screen.getByRole("combobox"));
      
      await user.click(screen.getByText("Crear workspace"));
      
      expect(screen.getByText("Crear nuevo workspace")).toBeInTheDocument();
    });
  });
});
