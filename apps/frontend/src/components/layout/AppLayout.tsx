import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useHealthCheck } from "@/hooks/use-health";
import { cn } from "@/lib/utils";
import { UserButton } from "@clerk/clerk-react";
import { Activity, CheckSquare, FolderKanban } from "lucide-react";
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
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <NavLink
              to="/"
              className="group flex items-center gap-2.5 font-semibold"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm transition-transform group-hover:-rotate-3">
                <CheckSquare className="h-4 w-4" />
              </span>
              <span className="text-base tracking-tight">Tasker</span>
            </NavLink>

            <nav className="flex items-center gap-1">
              {navItems.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  aria-label={label}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-secondary text-secondary-foreground shadow-sm"
                        : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
                    )
                  }
                >
                  <Icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{label}</span>
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div
              className="hidden items-center gap-2 rounded-full border border-border/80 bg-card/60 px-3 py-1.5 text-xs text-muted-foreground shadow-sm md:flex"
              title="Backend /status health check"
            >
              <Activity className="h-3.5 w-3.5" />
              <span className={cn("h-2 w-2 rounded-full", statusDotClass)} />
              <span>{statusLabel}</span>
            </div>
            <ThemeToggle />
            <UserButton />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6 sm:py-8 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
}
