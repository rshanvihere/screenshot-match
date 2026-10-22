import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { useCompany } from "@/lib/company-context";
import { ChevronRight } from "lucide-react";

export const Route = createFileRoute("/company")({
  component: AppLayout,
});

function AppLayout() {
  const { hydrated, selected } = useCompany();
  const navigate = useNavigate();
  const path = useRouterState({ select: (r) => r.location.pathname });

  useEffect(() => {
    if (hydrated && !selected) navigate({ to: "/", replace: true });
  }, [hydrated, selected, navigate]);

  const page = path.endsWith("/skills") ? "Skill Intelligence" : "Company Intelligence";

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <AppSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-12 items-center gap-2 border-b bg-card px-3">
            <SidebarTrigger />
            <nav className="flex min-w-0 items-center gap-1 text-sm text-muted-foreground">
              <Link to="/" className="hover:text-foreground">
                Companies
              </Link>
              <ChevronRight className="size-3.5 shrink-0" />
              <span className="truncate">{selected?.companyName ?? "…"}</span>
              <ChevronRight className="size-3.5 shrink-0" />
              <span className="truncate font-medium text-foreground">{page}</span>
            </nav>
          </header>
          <main className="flex-1">
            {hydrated && selected ? (
              <Outlet />
            ) : (
              <div className="p-6 text-sm text-muted-foreground">Loading…</div>
            )}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
