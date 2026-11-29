import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { TodoCard } from "@/components/todos/TodoCard";
import { TodoForm } from "@/components/todos/TodoForm";
import { useCategories } from "@/hooks/use-categories";
import { useTodos } from "@/hooks/use-todos";
import { CheckSquare, ChevronLeft, ChevronRight, Plus, Search, SlidersHorizontal, X } from "lucide-react";
import { useState } from "react";

type SortKey = "created_at" | "updated_at" | "title" | "priority" | "due_date" | "status";
type OrderKey = "asc" | "desc";
type StatusFilter = "" | "draft" | "active" | "completed" | "archived";
type PriorityFilter = "" | "low" | "medium" | "high";

const PAGE_SIZE = 15;

export function TodosPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("");
  const [priority, setPriority] = useState<PriorityFilter>("");
  const [categoryId, setCategoryId] = useState("");
  const [overdue, setOverdue] = useState(false);
  const [sort, setSort] = useState<SortKey>("created_at");
  const [order, setOrder] = useState<OrderKey>("desc");
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const { data: catData } = useCategories({ limit: 100, sort: "name", order: "asc" });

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

  const clearFilters = () => {
    setSearch("");
    setStatus("");
    setPriority("");
    setCategoryId("");
    setOverdue(false);
    setPage(1);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Todos</h1>
          {data && (
            <p className="text-sm text-muted-foreground">
              {data.total} {data.total === 1 ? "task" : "tasks"}
            </p>
          )}
        </div>
        <Button onClick={() => setCreating(true)}>
          <Plus className="h-4 w-4" />
          New todo
        </Button>
      </div>

      {/* Search + filter bar */}
      <div className="flex gap-2 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search todos…"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="pl-9"
          />
        </div>
        <Button
          variant={showFilters ? "secondary" : "outline"}
          onClick={() => setShowFilters((p) => !p)}
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filters
          {hasFilters && (
            <span className="ml-1 rounded-full bg-primary text-primary-foreground px-1.5 py-0.5 text-xs font-medium">
              {[status, priority, categoryId, overdue ? "overdue" : ""].filter(Boolean).length}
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
        <div className="flex flex-wrap gap-3 rounded-lg border border-border bg-card p-4">
          <Select
            label="Status"
            value={status}
            onChange={(e) => { setStatus(e.target.value as StatusFilter); setPage(1); }}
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
            onChange={(e) => { setPriority(e.target.value as PriorityFilter); setPage(1); }}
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
            onChange={(e) => { setCategoryId(e.target.value); setPage(1); }}
            className="w-44"
          >
            <option value="">Any category</option>
            {catData?.data.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-foreground">Overdue</label>
            <label className="flex h-9 cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={overdue}
                onChange={(e) => { setOverdue(e.target.checked); setPage(1); }}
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

      {/* Todo list */}
      {isLoading ? (
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 rounded-lg bg-muted animate-pulse" />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-lg border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
          Failed to load todos. Is the Go backend running on :8080?
        </div>
      ) : !data?.data.length ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border bg-card py-14 text-center">
          <CheckSquare className="h-10 w-10 text-muted-foreground/40" />
          <div>
            <p className="text-sm font-medium">No todos found</p>
            <p className="text-xs text-muted-foreground">
              {hasFilters
                ? "Try clearing some filters."
                : "Create your first todo to get started."}
            </p>
          </div>
          {!hasFilters && (
            <Button size="sm" onClick={() => setCreating(true)}>
              <Plus className="h-3.5 w-3.5" />
              New todo
            </Button>
          )}
          {hasFilters && (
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
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
                  disabled={page === data.totalPages}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Create modal */}
      <Modal open={creating} onClose={() => setCreating(false)} title="New todo" className="max-w-lg">
        <TodoForm onClose={() => setCreating(false)} />
      </Modal>
    </div>
  );
}
