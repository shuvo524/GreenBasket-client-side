"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { Toaster } from "sonner";
import RouteEffects from "./route-effects";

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
      <Toaster richColors={false} theme="dark" position="bottom-right" closeButton toastOptions={{ style: { background: "#0b3d2e", color: "#f2f5dc", border: "1px solid rgba(227,179,65,0.55)" } }} />
    </QueryClientProvider>
  );
}
