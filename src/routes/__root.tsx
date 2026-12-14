import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { SettingsProvider } from "@/context/SettingsContext";
import { HistoryProvider } from "@/context/HistoryContext";
import { ProfileProvider } from "@/context/ProfileContext";
import { OnboardingDialog } from "@/components/profile/OnboardingDialog";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { MathBackground } from "@/components/layout/MathBackground";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/sonner";

function NotFoundComponent() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">This page didn't load</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#0b1020" },
      { title: "Calci Pro — Smart Scientific Calculator" },
      {
        name: "description",
        content:
          "Calci Pro is an AI-powered scientific calculator with voice input, graph plotting, unit conversion and engineering tools.",
      },
      { property: "og:title", content: "Calci Pro — Smart Scientific Calculator" },
      {
        property: "og:description",
        content: "Scientific calculations, voice input, graphs, converters and step-by-step explanations.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/calci-pro.jpeg", type: "image/jpeg" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700;800&family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
  
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark" data-theme="dark">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  return (
    <QueryClientProvider client={queryClient}>
      <SettingsProvider>
        <ProfileProvider>
          <HistoryProvider>
          <SidebarProvider>
            <div className="app-aurora flex min-h-dvh w-full">
              <MathBackground />
              <AppSidebar />
              <div className="flex min-w-0 flex-1 flex-col">
                <header className="app-topbar sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-border/60 px-3 sm:px-5">
                  <SidebarTrigger aria-label="Toggle navigation" />
                  <span className="truncate font-display text-sm font-semibold tracking-tight">
                    Calci <span className="brand-gradient-text">Pro</span>
                  </span>
                  <PwaControls />
                </header>
                <main className="mx-auto w-full max-w-7xl min-w-0 flex-1 px-4 py-5 sm:px-6 sm:py-8 xl:px-8">
                  <div key={pathname} className="page-enter min-w-0">
                    <Outlet />
                  </div>
                </main>
              </div>
            </div>
          </SidebarProvider>
          <Toaster richColors position="top-center" />
          <OnboardingDialog />
          </HistoryProvider>
        </ProfileProvider>
      </SettingsProvider>
    </QueryClientProvider>
  );
}

function PwaControls() {
  const [online, setOnline] = useState(true);
  const [installPrompt, setInstallPrompt] = useState<Event | null>(null);

  useEffect(() => {
    setOnline(navigator.onLine);
    const update = () => setOnline(navigator.onLine);
    const captureInstall = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    window.addEventListener("beforeinstallprompt", captureInstall);
    if ("serviceWorker" in navigator) {
      void navigator.serviceWorker.register("/sw.js").catch((error) => {
        console.error("Service worker registration failed", error);
      });
    }
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
      window.removeEventListener("beforeinstallprompt", captureInstall);
    };
  }, []);

  const install = async () => {
    const prompt = installPrompt as (Event & { prompt?: () => Promise<void> }) | null;
    if (!prompt?.prompt) return;
    await prompt.prompt();
    setInstallPrompt(null);
  };

  return (
    <div className="ml-auto flex items-center gap-3 text-xs text-muted-foreground" aria-live="polite">
      <span className="flex items-center gap-1.5">
        <span className={`h-2 w-2 rounded-full ${online ? "bg-emerald-500" : "bg-amber-500"}`} />
        {online ? "Online" : "Offline"}
      </span>
      {installPrompt && (
        <button className="rounded-md border border-border px-2.5 py-1.5 font-medium text-foreground hover:bg-accent" onClick={install}>
          Install app
        </button>
      )}
    </div>
  );
}
