import { useQuery } from "@tanstack/react-query";
import { authClient } from "@/apis/auth/authClient";
import { api } from "@/apis/axios";
import type { CurrentUser } from "@/models/CurrentUser";

export const CURRENT_USER_QUERY_KEY = ["current-user"] as const;

export const useCurrentUser = () => {

  return useQuery({
    queryKey: CURRENT_USER_QUERY_KEY,
    queryFn: () => api.get<CurrentUser>("/users/me").then((r) => r.data),
    staleTime: Infinity,
    gcTime: Infinity,
    enabled: authClient.authenticated,
  });
};
