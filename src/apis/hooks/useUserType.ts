import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/apis/axios";
import { CURRENT_USER_QUERY_KEY } from "@/apis/hooks/useCurrentUser";
import type { UserTypeEnum } from "@/enums/UserTypeEnum";

interface ChangeUserTypeRequest {
  userType: UserTypeEnum;
}

export const useChangeUserType = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: ChangeUserTypeRequest) =>
      api.patch("/users/me/type", request).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CURRENT_USER_QUERY_KEY });
    },
  });
};
