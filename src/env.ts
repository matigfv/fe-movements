export {};
declare global {
  interface KeycloakConfig {
    clientId: string;
    realm: string;
    url: string;
  }

  interface OidcConfig {
    issuerUrl: string;
    clientId: string;
    rolesClaim?: string;
    scope?: string;
  }

  interface BackendConfig {
    api: string;
    websocketUrl: string;
  }

  interface Window {
    env: {
      environment: string;
      oidc?: OidcConfig;
      keycloak?: KeycloakConfig;
      backend: BackendConfig;
    };
  }
}
