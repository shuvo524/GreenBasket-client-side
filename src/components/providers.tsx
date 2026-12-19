"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { Toaster } from "sonner";
import RouteEffects from "./route-effects";
import ConfirmDialogHost from "./confirm-dialog";

export default function Providers({ children }: { children: React.ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { retry: 1, staleTime: 300_000, gcTime: 900_000, refetchOnWindowFocus: false },
        },
      }),
  );
  return (
    <QueryClientProvider client={client}>
      <RouteEffects />
      {children}
      <ConfirmDialogHost />
      <Toaster richColors position="top-right" closeButton />
    </QueryClientProvider>
  );
}
