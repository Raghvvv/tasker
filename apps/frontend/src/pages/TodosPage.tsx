import { TodoCard } from "@/components/todos/TodoCard";
import { TodoForm } from "@/components/todos/TodoForm";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { useCategories } from "@/hooks/use-categories";
import { useTodoCounts, useTodos } from "@/hooks/use-todos";
import { cn } from "@/lib/utils";
import {
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";

type SortKey =
  "created_at" | "updated_at" | "title" | "priority" | "due_date" | "status";
type OrderKey = "asc" | "desc";
type StatusFilter = "" | "draft" | "active" | "completed" | "archived";
type PriorityFilter = "" | "low" | "medium" | "high";

const PAGE_SIZE = 15;
const STATUS_VALUES: StatusFilter[] = [
  "",
  "draft",
  "active",
  "completed",
  "archived",
];

export function TodosPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const statusParam = searchParams.get("status") ?? "";
  const status = STATUS_VALUES.includes(statusParam as StatusFilter)
    ? (statusParam as StatusFilter)
    : "";

  const [search, setSearch] = useState("");
  const [priority, setPriority] = useState<PriorityFilter>("");
  const [categoryId, setCategoryId] = useState("");
  const [overdue, setOverdue] = useState(false);
  const [sort, setSort] = useState<SortKey>("created_at");
  const [order, setOrder] = useState<OrderKey>("desc");
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const counts = useTodoCounts();
  const { data: catData } = useCategories({
    limit: 100,
    sort: "name",
    order: "asc",
  });

  const { data, isLoading, isError } = useTodos({
    page,
    limit: PAGE_SIZE,
    search: search || undefined,
    status: status || undefined,
    priority: priority || undefined,
    categoryId: categoryId || undefined,
    overdue: overdue || undefined,
    sort,
    order,
  });

  const hasFilters = !!(search || status || priority || categoryId || overdue);

  const updateStatus = (next: StatusFilter) => {
    setSearchParams(
      (prev) => {
        const params = new URLSearchParams(prev);
        if (next) params.set("status", next);
        else params.delete("status");
        return params;
      },
      { replace: true },
    );
    setPage(1);
  };

  const clearFilters = () => {
    setSearch("");
    setPriority("");
    setCategoryId("");
    setOverdue(false);
    updateStatus("");
  };

  const statusViews = [
    {
      value: "" as StatusFilter,
      label: "All tasks",
      count: counts.all,
      dot: "bg-foreground/30",
    },
    {
      value: "active" as StatusFilter,
      label: "Active",
      count: counts.active,
      dot: "bg-sky-500",
    },
    {
      value: "draft" as StatusFilter,
      label: "Draft",
      count: counts.draft,
      dot: "bg-amber-500",
    },
    {
      value: "completed" as StatusFilter,
      label: "Completed",
      count: counts.completed,
      dot: "bg-emerald-500",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Todos</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {data
              ? `${data.total} ${data.total === 1 ? "task" : "tasks"} in this view`
              : "Stay on top of what matters."}
          </p>
        </div>
        <Button onClick={() => setCreating(true)}>
          <Plus className="h-4 w-4" />
          New todo
        </Button>
      </div>

      <div className="grid gap-5 lg:grid-cols-[220px_minmax(0,1fr)] lg:items-start lg:gap-6">
        {/* Status views */}
        <aside className="lg:sticky lg:top-24">
          <div className="rounded-xl border border-border/80 bg-card/60 p-2 shadow-sm backdrop-blur">
            <p className="hidden px-2 pb-2 pt-1 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground lg:block">
              Views
            </p>
            <div className="flex gap-1 overflow-x-auto pb-0.5 lg:flex-col lg:overflow-visible lg:pb-0">
              {statusViews.map((view) => (
                <button
                  key={view.value || "all"}
                  type="button"
                  onClick={() => updateStatus(view.value)}
                  className={cn(
                    "flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors lg:w-full",
                    status === view.value
                      ? "bg-secondary text-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
                  )}
                >
                  <span className={cn("h-2 w-2 rounded-full", view.dot)} />
                  <span>{view.label}</span>
                  <span className="ml-1.5 rounded-full bg-muted px-2 py-0.5 text-[0.7rem] font-semibold tabular-nums text-muted-foreground lg:ml-auto">
                    {view.count ?? "–"}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* List column */}
        <div className="min-w-0 space-y-4">
          {/* Search + filter bar */}
          <div className="rounded-xl border border-border/80 bg-card/60 p-3 shadow-sm">
            <div className="flex flex-wrap gap-2">
              <div className="relative min-w-48 flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search todos…"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  className="pl-9"
                />
              </div>
              <Button
                variant={showFilters ? "secondary" : "outline"}
                onClick={() => setShowFilters((prev) => !prev)}
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filters
                {hasFilters && (
                  <span className="ml-1 rounded-full bg-primary px-1.5 py-0.5 text-xs font-medium text-primary-foreground">
                    {
                      [
                        status,
                        priority,
                        categoryId,
                        overdue ? "overdue" : "",
                      ].filter(Boolean).length
                    }
                  </span>
                )}
              </Button>
              <div className="flex gap-2">
                <Select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortKey)}
                  className="w-auto"
                >
                  <option value="created_at">Newest</option>
                  <option value="due_date">Due date</option>
                  <option value="priority">Priority</option>
                  <option value="status">Status</option>
                  <option value="title">Title</option>
                </Select>
                <Select
                  value={order}
                  onChange={(e) => setOrder(e.target.value as OrderKey)}
                  className="w-auto"
                >
                  <option value="desc">↓ Desc</option>
                  <option value="asc">↑ Asc</option>
                </Select>
              </div>
            </div>

            {/* Filter panel */}
            {showFilters && (
              <div className="mt-3 flex flex-wrap gap-3 rounded-lg border border-border/70 bg-background/50 p-3">
                <Select
                  label="Status"
                  value={status}
                  onChange={(e) => updateStatus(e.target.value as StatusFilter)}
                  className="w-36"
                >
                  <option value="">Any status</option>
                  <option value="draft">Draft</option>
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                  <option value="archived">Archived</option>
                </Select>
                <Select
                  label="Priority"
                  value={priority}
                  onChange={(e) => {
                    setPriority(e.target.value as PriorityFilter);
                    setPage(1);
                  }}
                  className="w-36"
                >
                  <option value="">Any priority</option>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </Select>
                <Select
                  label="Category"
                  value={categoryId}
                  onChange={(e) => {
                    setCategoryId(e.target.value);
                    setPage(1);
                  }}
                  className="w-44"
                >
                  <option value="">Any category</option>
                  {catData?.data.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </Select>
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-foreground">
                    Overdue
                  </label>
                  <label className="flex h-10 cursor-pointer items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={overdue}
                      onChange={(e) => {
                        setOverdue(e.target.checked);
                        setPage(1);
                      }}
                      className="rounded border-border"
                    />
                    Show overdue only
                  </label>
                </div>
                {hasFilters && (
                  <div className="flex flex-col justify-end">
                    <Button variant="ghost" size="sm" onClick={clearFilters}>
                      <X className="h-3.5 w-3.5" />
                      Clear filters
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Todo list */}
          {isLoading ? (
            <div className="space-y-2">
              {[...Array(5)].map((_, index) => (
                <div
                  key={index}
                  className="h-[4.5rem] animate-pulse rounded-xl bg-muted"
                />
              ))}
            </div>
          ) : isError ? (
            <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
              Failed to load todos. Is the Go backend running on :8080?
            </div>
          ) : !data?.data.length ? (
            <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border bg-card/60 py-14 text-center">
              <CheckSquare className="h-10 w-10 text-muted-foreground/40" />
              <div>
                <p className="text-sm font-medium">No todos found</p>
                <p className="text-xs text-muted-foreground">
                  {hasFilters
                    ? "Try clearing some filters."
                    : "Create your first todo to get started."}
                </p>
              </div>
              {!hasFilters ? (
                <Button size="sm" onClick={() => setCreating(true)}>
                  <Plus className="h-3.5 w-3.5" />
                  New todo
                </Button>
              ) : (
                <Button size="sm" variant="outline" onClick={clearFilters}>
                  <X className="h-3.5 w-3.5" />
                  Clear filters
                </Button>
              )}
            </div>
          ) : (
            <>
              <div className="space-y-2">
                {data.data.map((todo) => (
                  <TodoCard key={todo.id} todo={todo} />
                ))}
              </div>

              {/* Pagination */}
              {data.totalPages > 1 && (
                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs text-muted-foreground">
                    Page {data.page} of {data.totalPages} · {data.total} total
                  </span>
                  <div className="flex gap-1">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                      disabled={page === 1}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setPage((prev) => Math.min(data.totalPages, prev + 1))
                      }
                      disabled={page === data.totalPages}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Create modal */}
      <Modal
        open={creating}
        onClose={() => setCreating(false)}
        title="New todo"
        className="max-w-lg"
      >
        <TodoForm onClose={() => setCreating(false)} />
      </Modal>
    </div>
  );
}
