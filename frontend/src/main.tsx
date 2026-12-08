import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "react-router";
import { Toaster } from "@/components/ui/sonner";
import { queryClient } from "@/lib/queryClient";
import { router } from "@/routes";
import "./index.css";

async function enableMocking() {
  if (import.meta.env.VITE_USE_MOCK !== "true") {
    return;
  }
  const { worker } = await import("@/mocks/browser");
  await worker.start({
    onUnhandledFrame({ frame, defaults }) {
      if (frame.protocol === "http") {
        const { request } = frame.data as { request: Request };
        if (!new URL(request.url).pathname.startsWith("/api")) {
          return;
        }
      }
      defaults.warn();
    },
  });
}

enableMocking().then(() => {
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
        <Toaster />
      </QueryClientProvider>
    </StrictMode>,
  );
});
