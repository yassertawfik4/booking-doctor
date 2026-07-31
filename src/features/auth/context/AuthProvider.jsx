import { useCallback, useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getMe } from "../api/meApi";
import { signOut as signOutRequest } from "../api/authApi";
import { AuthContext } from "./authContextValue";
import { notifySuccess } from "../../../lib/notifications";

const ME_QUERY_KEY = ["auth", "me"];

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [deactivated, setDeactivated] = useState(false);

  const {
    data: user,
    isLoading,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ME_QUERY_KEY,
    queryFn: getMe,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    const handleUnauthorized = () => {
      queryClient.setQueryData(ME_QUERY_KEY, null);
    };
    const handleDeactivated = () => setDeactivated(true);
    window.addEventListener("auth:unauthorized", handleUnauthorized);
    window.addEventListener("auth:deactivated", handleDeactivated);
    return () => {
      window.removeEventListener("auth:unauthorized", handleUnauthorized);
      window.removeEventListener("auth:deactivated", handleDeactivated);
    };
  }, [queryClient]);

  const refresh = useCallback(() => refetch(), [refetch]);

  const handleSignOut = useCallback(async () => {
    try {
      await signOutRequest();
    } catch {
      // ignore — sign out is best-effort; we clear local state either way
    } finally {
      setDeactivated(false);
      queryClient.setQueryData(ME_QUERY_KEY, null);
      queryClient.clear();
      notifySuccess("Signed out.");
    }
  }, [queryClient]);

  const setUser = useCallback(
    (nextUser) => {
      setDeactivated(false);
      queryClient.setQueryData(ME_QUERY_KEY, nextUser ?? null);
    },
    [queryClient],
  );

  const clearDeactivated = useCallback(() => setDeactivated(false), []);

  const value = {
    user: user ?? null,
    // Credential users are not considered signed in until their email OTP
    // has been verified. Social providers normally return verified emails.
    isAuthenticated: Boolean(user?.emailVerified),
    isAdmin: user?.role === "admin",
    isLoading,
    isFetching,
    deactivated,
    signOut: handleSignOut,
    setUser,
    refresh,
    clearDeactivated,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
