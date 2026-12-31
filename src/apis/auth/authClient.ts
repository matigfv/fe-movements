import { ErrorResponse, InMemoryWebStorage, UserManager, WebStorageStateStore, type User } from "oidc-client-ts";

export interface TokenClaims {
  preferred_username?: string;
  email?: string;
  [claim: string]: unknown;
}

const DEFAULT_ROLES_CLAIM = "realm_access.roles";

async function loadSettings() {
  const response = await fetch(`${window.env.backend.api}/public/oidc`);
  const oidc = response.ok ? ((await response.json()) as NonNullable<Window["env"]["oidc"]>) : undefined;
  if (!oidc?.issuerUrl) throw new Error("OIDC is not configured");
  window.env.oidc = oidc;
}

function settings() {
  const { oidc, keycloak } = window.env;
  if (oidc) return oidc;
  if (!keycloak) throw new Error("window.env.oidc is missing");
  return {
    issuerUrl: `${keycloak.url.replace(/\/$/, "")}/realms/${keycloak.realm}`,
    clientId: keycloak.clientId,
  };
}

function decode(token: string): TokenClaims {
  const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
  const bytes = Uint8Array.from(atob(payload), (char) => char.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes)) as TokenClaims;
}

class AuthClient {
  private manager?: UserManager;
  private user: User | null = null;
  private initializing?: Promise<void>;
  private refreshing?: Promise<void>;

  get authenticated() {
    return !!this.user;
  }

  get token() {
    return this.user?.access_token;
  }

  get tokenParsed(): TokenClaims | undefined {
    return this.token ? decode(this.token) : undefined;
  }

  get roles(): string[] {
    const path = window.env.oidc?.rolesClaim ?? DEFAULT_ROLES_CLAIM;
    const claims = this.tokenParsed;
    const value = path.includes("://")
      ? claims?.[path]
      : path
          .split(".")
          .reduce<unknown>(
            (current, key) => (current as Record<string, unknown> | undefined)?.[key],
            claims,
          );
    return Array.isArray(value) ? value.map(String) : [];
  }

  init() {
    this.initializing ??=
      window.env.oidc || window.env.keycloak ? this.signIn() : loadSettings().then(() => this.signIn());
    return this.initializing;
  }

  async refresh(minValiditySeconds?: number) {
    const expiresIn = this.user?.expires_in;
    if (minValiditySeconds !== undefined && expiresIn !== undefined) {
      if (expiresIn > minValiditySeconds) return;
    }
    this.refreshing ??= this.getManager()
      .signinSilent()
      .then((user) => {
        if (!user) throw new Error("Token refresh returned no user");
      })
      .finally(() => {
        this.refreshing = undefined;
      });
    return this.refreshing;
  }

  login() {
    return this.redirect();
  }

  async logout() {
    try {
      await this.getManager().signoutRedirect();
    } catch {
      await this.getManager().removeUser();
      window.location.assign("/");
    }
  }

  private redirect(prompt?: string) {
    const { pathname, search, hash } = window.location;
    const isCallback = new URLSearchParams(search).has("state");
    const state = isCallback ? "/" : pathname + search + hash;
    return this.getManager().signinRedirect({ state, prompt });
  }

  private getManager() {
    if (this.manager) return this.manager;
    const { issuerUrl, clientId, scope } = settings() as NonNullable<Window["env"]["oidc"]>;
    const home = `${window.location.origin}/`;
    this.manager = new UserManager({
      authority: issuerUrl,
      client_id: clientId,
      redirect_uri: home,
      post_logout_redirect_uri: home,
      scope: scope ?? "openid profile email",
      userStore: new WebStorageStateStore({ store: new InMemoryWebStorage() }),
      automaticSilentRenew: false,
    });
    this.manager.events.addUserLoaded((user) => {
      this.user = user;
    });
    return this.manager;
  }

  private async signIn() {
    const params = new URLSearchParams(window.location.search);
    if (params.has("state") && (params.has("code") || params.has("error"))) {
      await this.completeSignIn();
      return;
    }
    await this.redirect("none");
    await new Promise<never>(() => {});
  }

  private async completeSignIn() {
    let state: unknown;
    try {
      const user = await this.getManager().signinCallback();
      this.user = user ?? null;
      state = user?.state;
    } catch (error) {
      if (!(error instanceof ErrorResponse)) throw error;
      state = error.state;
    }
    window.history.replaceState(null, "", typeof state === "string" ? state : "/");
  }
}

export const authClient = new AuthClient();
