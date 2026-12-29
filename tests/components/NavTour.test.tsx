import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { MutableRefObject, ReactNode } from "react";
import NavTour from "@/components/NavTour";

const mockMutate = vi.fn();
vi.mock("@/apis/hooks/useTour", () => ({
  useMarkTourSeen: () => ({
    mutate: mockMutate,
  }),
}));

vi.mock("@/apis/hooks/useCurrentUser", () => ({
  useCurrentUser: vi.fn().mockReturnValue({
    data: {
      id: 1,
      email: "test@test.com",
      givenName: "Test",
      familyName: "User",
      userType: "PERSONAL",
      metadata: {
        isFirstLogin: false,
        hasSeenTour: true,
        userRole: ["ROLE_FAMILY"],
      },
    },
    isLoading: false,
  }),
}));

function makeWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

describe("NavTour", () => {
  const createMockRefsMap = () => {
    const servicios = document.createElement("button");
    servicios.textContent = "Servicios";
    document.body.appendChild(servicios);

    const budgets = document.createElement("button");
    budgets.textContent = "Presupuestos";
    document.body.appendChild(budgets);

    const movements = document.createElement("button");
    movements.textContent = "Movimientos";
    document.body.appendChild(movements);

    const profile = document.createElement("button");
    profile.textContent = "Perfil";
    document.body.appendChild(profile);

    const elements = { servicios, budgets, movements, profile };

    const navRefsMap: MutableRefObject<Record<string, HTMLButtonElement | null>> = {
      current: {
        servicios,
        budgets,
        movements,
        profile,
      },
    };

    return { elements, navRefsMap };
  };

  let mockElements: ReturnType<typeof createMockRefsMap>["elements"];
  let mockNavRefsMap: ReturnType<typeof createMockRefsMap>["navRefsMap"];

  beforeEach(() => {
    vi.clearAllMocks();
    const created = createMockRefsMap();
    mockElements = created.elements;
    mockNavRefsMap = created.navRefsMap;
  });

  afterEach(() => {
    Object.values(mockElements).forEach((el) => {
      if (el.parentNode) {
        el.parentNode.removeChild(el);
      }
    });
  });

  it("should render tour when open is true", () => {
    render(<NavTour open={true} onClose={vi.fn()} navRefsMap={mockNavRefsMap} />, {
      wrapper: makeWrapper(),
    });

    expect(screen.getByText(/Gestiona tus suscripciones y servicios recurrentes/)).toBeInTheDocument();
    expect(document.querySelector(".ant-tour-title")).toHaveTextContent("Servicios");
  });

  it("should not render tour when open is false", () => {
    render(<NavTour open={false} onClose={vi.fn()} navRefsMap={mockNavRefsMap} />, {
      wrapper: makeWrapper(),
    });

    expect(
      screen.queryByText(/Gestiona tus suscripciones y servicios recurrentes/),
    ).not.toBeInTheDocument();
  });

  it("should call onClose and markSeen when tour is closed via X button", async () => {
    const onClose = vi.fn();
    render(<NavTour open={true} onClose={onClose} navRefsMap={mockNavRefsMap} />, {
      wrapper: makeWrapper(),
    });

    const closeButton = document.querySelector(".ant-tour-close");
    if (closeButton) {
      fireEvent.click(closeButton);
    }

    await waitFor(() => {
      expect(mockMutate).toHaveBeenCalled();
      expect(onClose).toHaveBeenCalled();
    });
  });

  it("should show step indicator with correct format", () => {
    render(<NavTour open={true} onClose={vi.fn()} navRefsMap={mockNavRefsMap} />, {
      wrapper: makeWrapper(),
    });

    expect(screen.getByText("1 / 4")).toBeInTheDocument();
  });

  it("should have 4 steps total", () => {
    render(<NavTour open={true} onClose={vi.fn()} navRefsMap={mockNavRefsMap} />, {
      wrapper: makeWrapper(),
    });

    expect(screen.getByText("1 / 4")).toBeInTheDocument();
  });

  it("should navigate through steps when clicking next", async () => {
    render(<NavTour open={true} onClose={vi.fn()} navRefsMap={mockNavRefsMap} />, {
      wrapper: makeWrapper(),
    });

    expect(screen.getByText("1 / 4")).toBeInTheDocument();

    const nextButton = screen.getByRole("button", { name: /next/i });
    fireEvent.click(nextButton);

    await waitFor(() => {
      expect(screen.getByText("2 / 4")).toBeInTheDocument();
    });
  });

  it("should show the Movimientos step with the updated title", async () => {
    render(<NavTour open={true} onClose={vi.fn()} navRefsMap={mockNavRefsMap} />, {
      wrapper: makeWrapper(),
    });

    const nextButton = screen.getByRole("button", { name: /next/i });
    fireEvent.click(nextButton);
    fireEvent.click(nextButton);

    await waitFor(() => {
      expect(document.querySelector(".ant-tour-title")).toHaveTextContent("Movimientos");
    });
    expect(
      screen.getByText(/Registra y consulta todos tus movimientos/),
    ).toBeInTheDocument();
  });

  it("should show the final 'Tu perfil' step pointing at the profile menu", async () => {
    render(<NavTour open={true} onClose={vi.fn()} navRefsMap={mockNavRefsMap} />, {
      wrapper: makeWrapper(),
    });

    const nextButton = screen.getByRole("button", { name: /next/i });
    fireEvent.click(nextButton);
    fireEvent.click(nextButton);
    fireEvent.click(nextButton);

    await waitFor(() => {
      expect(document.querySelector(".ant-tour-title")).toHaveTextContent("Tu perfil");
    });
    expect(
      screen.getByText(/Ajustes, Ayuda, Metas de ahorro, Utilidades/),
    ).toBeInTheDocument();
  });
});
