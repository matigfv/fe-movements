import { describe, it, expect, beforeEach, afterEach, beforeAll, afterAll } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import type { ReactNode } from "react";
import { useMarkTourSeen } from "@/apis/hooks/useTour";
import { CURRENT_USER_QUERY_KEY } from "@/apis/hooks/useCurrentUser";
import type { CurrentUser } from "@/models/CurrentUser";

const server = setupServer(
  http.put("http://localhost:8080/onboarding/tour", () =>
    new HttpResponse(null, { status: 204 }),
  ),
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

const mockCurrentUser: CurrentUser = {
  id: 42,
  email: "test@example.com",
  givenName: "Test",
  familyName: "User",
  userType: "ADMIN",
  metadata: {
    isFirstLogin: false,
    hasSeenTour: false,
    userRole: ["ROLE_ADMIN"],
  },
};

function makeWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  queryClient.setQueryData(CURRENT_USER_QUERY_KEY, mockCurrentUser);

  return {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
    queryClient,
  };
}

describe("useMarkTourSeen", () => {
  beforeEach(() => {
    server.resetHandlers();
  });

  afterEach(() => {
    server.resetHandlers();
  });

  it("should call PUT /onboarding/tour on mutate", async () => {
    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useMarkTourSeen(), { wrapper });

    result.current.mutate();

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
  });

  it("should update currentUser cache with hasSeenTour: true on success", async () => {
    const { wrapper, queryClient } = makeWrapper();
    const { result } = renderHook(() => useMarkTourSeen(), { wrapper });

    const initialUser = queryClient.getQueryData<CurrentUser>(CURRENT_USER_QUERY_KEY);
    expect(initialUser?.metadata.hasSeenTour).toBe(false);

    result.current.mutate();

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    const updatedUser = queryClient.getQueryData<CurrentUser>(CURRENT_USER_QUERY_KEY);
    expect(updatedUser?.metadata.hasSeenTour).toBe(true);
  });

  it("should not update cache if currentUser is not in cache", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });

    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    const { result } = renderHook(() => useMarkTourSeen(), { wrapper });

    result.current.mutate();

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    const user = queryClient.getQueryData<CurrentUser>(CURRENT_USER_QUERY_KEY);
    expect(user).toBeUndefined();
  });

  it("should handle error when request fails", async () => {
    server.use(
      http.put("http://localhost:8080/onboarding/tour", () =>
        HttpResponse.json({ message: "Server error" }, { status: 500 }),
      ),
    );

    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useMarkTourSeen(), { wrapper });

    result.current.mutate();

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });
  });
});
