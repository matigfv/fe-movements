import { useLayoutEffect, useRef } from "react";
import { authClient } from "@/apis/auth/authClient";
import { api } from "@/apis/axios";
import { logger } from "@/utils/logger";

export function AxiosInterceptorProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const interceptorsRef = useRef<{ request: number; response: number } | null>(null);

  useLayoutEffect(() => {
    if (interceptorsRef.current) return;

    const requestInterceptor = api.interceptors.request.use(
      async (config) => {
        if (authClient.authenticated && authClient.token) {
          try {
            await authClient.refresh(30);
            config.headers.Authorization = `Bearer ${authClient.token}`;
          } catch (error) {
            logger.error("Error renovando token:", error);
            authClient.login();
            return Promise.reject(error);
          }
        } else if (!authClient.authenticated) {
          authClient.login();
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
          authClient.authenticated
        ) {
          originalRequest._retry = true;

          try {
            await authClient.refresh();

            if (authClient.token) {
              originalRequest.headers.Authorization = `Bearer ${authClient.token}`;
              return api(originalRequest);
            }
          } catch (refreshError) {
            logger.error(
              "Error renovando token después de 401:",
              refreshError
            );
            authClient.login();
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
  }, []);

  return <>{children}</>;
}
