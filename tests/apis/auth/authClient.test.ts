import { describe, it, expect, vi, beforeEach } from "vitest";

const manager = {
  signinRedirect: vi.fn(),
  signinCallback: vi.fn(),
  signinSilent: vi.fn(),
  signoutRedirect: vi.fn(),
  removeUser: vi.fn(),
  events: { addUserLoaded: vi.fn() },
};
const created = vi.fn();

vi.mock("oidc-client-ts", () => ({
  ErrorResponse: class extends Error {
    state?: unknown;
    constructor(state?: unknown) {
      super("login_required");
      this.state = state;
    }
  },
  UserManager: class {
    constructor(options: unknown) {
      created(options);
      return manager;
    }
  },
  WebStorageStateStore: class {},
  InMemoryWebStorage: class {},
}));

const token = (claims: object) => `h.${btoa(JSON.stringify(claims))}.s`;

async function load(env: Partial<Window["env"]>, url = "/") {
  vi.resetModules();
  window.env = env as Window["env"];
  window.history.replaceState(null, "", url);
  return (await import("@/apis/auth/authClient")).authClient;
}

const keycloak = { url: "https://auth.test/", realm: "m2", clientId: "fe-keep" };

describe("authClient", () => {
  beforeEach(() => vi.clearAllMocks());

  it("derives the issuer from a legacy keycloak block and keeps the requested path", async () => {
    const client = await load({ keycloak }, "/settings?tab=1");
    void client.init();

    expect(created).toHaveBeenCalledWith(
      expect.objectContaining({
        authority: "https://auth.test/realms/m2",
        client_id: "fe-keep",
        automaticSilentRenew: false,
      }),
    );
    expect(manager.signinRedirect).toHaveBeenCalledWith({
      state: "/settings?tab=1",
      prompt: "none",
    });
  });

  it("asks its own backend for the settings when config.js has none", async () => {
    const oidc = { issuerUrl: "https://id.test", clientId: "from-backend" };
    const fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => oidc });
    vi.stubGlobal("fetch", fetch);
    const client = await load({ backend: { api: "/v1", websocketUrl: "" } });
    void client.init();

    await vi.waitFor(() => expect(manager.signinRedirect).toHaveBeenCalled());
    expect(fetch).toHaveBeenCalledWith("/v1/public/oidc");
    expect(created).toHaveBeenCalledWith(expect.objectContaining({ client_id: "from-backend" }));
    vi.unstubAllGlobals();
  });

  it("completes the callback, restores the path and reads roles from the configured claim", async () => {
    manager.signinCallback.mockResolvedValue({
      access_token: token({ groups: ["ROLE_ADMIN"] }),
      state: "/settings",
    });
    const oidc = { issuerUrl: "https://id.test", clientId: "keep", rolesClaim: "groups" };
    const client = await load({ oidc }, "/?code=c&state=s");

    await client.init();

    expect(client.authenticated).toBe(true);
    expect(client.roles).toEqual(["ROLE_ADMIN"]);
    expect(window.location.pathname).toBe("/settings");
  });

  it("stays signed out without looping when the provider has no session", async () => {
    const client = await load({ keycloak }, "/?error=login_required&state=s");
    const { ErrorResponse } = await import("oidc-client-ts");
    const failure = new (ErrorResponse as unknown as new (state: string) => Error)("/movements");
    manager.signinCallback.mockRejectedValue(failure);

    await client.init();

    expect(client.authenticated).toBe(false);
    expect(manager.signinRedirect).not.toHaveBeenCalled();
    expect(window.location.pathname).toBe("/movements");
  });

  it("refreshes only when the token is about to expire, once for concurrent calls", async () => {
    manager.signinCallback.mockResolvedValue({ access_token: token({}), expires_in: 100 });
    manager.signinSilent.mockResolvedValue({});
    const client = await load({ keycloak }, "/?code=c&state=s");
    await client.init();

    await client.refresh(30);
    expect(manager.signinSilent).not.toHaveBeenCalled();

    await Promise.all([client.refresh(), client.refresh()]);
    expect(manager.signinSilent).toHaveBeenCalledTimes(1);
  });
});
