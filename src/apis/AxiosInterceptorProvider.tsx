import { useLayoutEffect, useRef } from "react";
import { useKeycloak } from "@react-keycloak/web";
import { api } from "@/apis/axios";
import { logger } from "@/utils/logger";

export function AxiosInterceptorProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { keycloak, initialized } = useKeycloak();
  const interceptorsRef = useRef<{ request: number; response: number } | null>(null);

  useLayoutEffect(() => {
    if (!initialized) return;

    if (interceptorsRef.current) return;

    const requestInterceptor = api.interceptors.request.use(
      async (config) => {
        if (keycloak.authenticated && keycloak.token) {
          try {
            await keycloak.updateToken(30);
            config.headers.Authorization = `Bearer ${keycloak.token}`;
          } catch (error) {
            logger.error("Error renovando token:", error);
            keycloak.login();
            return Promise.reject(error);
          }
        } else if (!keycloak.authenticated) {
          keycloak.login();
          return Promise.reject(new Error("No autenticado"));
        }

        return config;
      },
      (error) => Promise.reject(error)
    );

    const responseInterceptor = api.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;

        if (
          error.response?.status === 401 &&
          !originalRequest._retry &&
          keycloak.authenticated
        ) {
          originalRequest._retry = true;

          try {
            await keycloak.updateToken(-1);

            if (keycloak.token) {
              originalRequest.headers.Authorization = `Bearer ${keycloak.token}`;
              return api(originalRequest);
            }
          } catch (refreshError) {
            logger.error(
              "Error renovando token después de 401:",
              refreshError
            );
            keycloak.login();
            return Promise.reject(refreshError);
          }
        }

        return Promise.reject(error);
      }
    );

    interceptorsRef.current = { request: requestInterceptor, response: responseInterceptor };

    return () => {
      if (interceptorsRef.current) {
        api.interceptors.request.eject(interceptorsRef.current.request);
        api.interceptors.response.eject(interceptorsRef.current.response);
        interceptorsRef.current = null;
      }
    };
  }, [keycloak, initialized]);

  if (!initialized) return null;

  return <>{children}</>;
}
