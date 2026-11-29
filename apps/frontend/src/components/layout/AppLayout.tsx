import { useHealthCheck } from "@/hooks/use-health";
import { cn } from "@/lib/utils";
import { UserButton } from "@clerk/clerk-react";
import { CheckSquare, FolderKanban, Activity } from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";

const navItems = [
  { to: "/", label: "Todos", icon: CheckSquare, end: true },
  { to: "/categories", label: "Categories", icon: FolderKanban, end: false },
];

export function AppLayout() {
  const { data: health, isLoading, isError } = useHealthCheck();

  const statusLabel = isLoading
    ? "Checking API..."
    : isError || !health
      ? "API Offline"
      : health.status === "healthy"
        ? "API Healthy"
        : "API Degraded";

  const statusDotClass = isLoading
    ? "bg-muted-foreground animate-pulse"
    : isError || !health
      ? "bg-destructive"
      : health.status === "healthy"
        ? "bg-emerald-500"
        : "bg-amber-500";

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <NavLink to="/" className="flex items-center gap-2 font-semibold">
              <CheckSquare className="h-5 w-5 text-primary" />
              <span>Tasker</span>
            </NavLink>

            <nav className="flex items-center gap-1">
              {navItems.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-secondary text-secondary-foreground"
                        : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground",
                    )
                  }
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <div
              className="hidden sm:flex items-center gap-2 rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground"
              title="Backend /status health check"
            >
              <Activity className="h-3.5 w-3.5" />
              <span className={cn("h-2 w-2 rounded-full", statusDotClass)} />
              <span>{statusLabel}</span>
            </div>
            <UserButton />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
        <Outlet />
      </main>
    </div>
  );
}
