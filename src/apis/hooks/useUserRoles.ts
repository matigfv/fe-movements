import { authClient } from "@/apis/auth/authClient";

export const useUserRoles = () => {

  const roles = authClient.roles;

  const hasRole = (role: string) => {
    return roles.includes(`ROLE_${role}`) || roles.includes(role);
  };

  const hasAnyRole = (...rolesToCheck: string[]) => {
    return rolesToCheck.some((role) => hasRole(role));
  };

  return {
    roles,
    hasRole,
    hasAnyRole,
    isAdmin: hasRole("ADMIN"),
    isFamily: hasRole("FAMILY"),
    isGuest: hasRole("GUEST"),
  };
};
