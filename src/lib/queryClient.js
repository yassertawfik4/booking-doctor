import { MutationCache, QueryClient } from "@tanstack/react-query";
import { notifyError, notifySuccess } from "./notifications";

const mutationCache = new MutationCache({
  onSuccess: (data, variables, context, mutation) => {
    const successMessage = mutation.meta?.successMessage;
    if (!successMessage) return;

    notifySuccess(
      typeof successMessage === "function"
        ? successMessage(data, variables, context)
        : successMessage,
    );
  },
  onError: (error, _variables, _context, mutation) => {
    if (mutation.meta?.showErrorToast === false) return;
    notifyError(error, mutation.meta?.errorMessage);
  },
});

export const queryClient = new QueryClient({
  mutationCache,
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        const status = error?.statusCode ?? 0;
        if (status >= 400 && status < 500) return false;
        return failureCount < 2;
      },
      refetchOnWindowFocus: false,
      staleTime: 30_000,
    },
    mutations: {
      retry: false,
    },
  },
});
