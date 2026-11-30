import {
  CategoryCard,
  CategoryForm,
} from "@/components/categories/CategoryCard";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useCategories, useCreateCategory } from "@/hooks/use-categories";
import { FolderKanban, Plus, Search } from "lucide-react";
import { useState } from "react";

export function CategoriesPage() {
  const [search, setSearch] = useState("");
  const [creating, setCreating] = useState(false);
  const createMutation = useCreateCategory();

  const { data, isLoading, isError } = useCategories({
    search: search || undefined,
    sort: "name",
    order: "asc",
    limit: 100,
  });

  const handleCreate = async (body: {
    name: string;
    color: string;
    description?: string;
  }) => {
    try {
      await createMutation.mutateAsync(body);
      setCreating(false);
    } catch {
      // The mutation's onError already surfaces a toast.
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Categories</h1>
          <p className="text-sm text-muted-foreground">
            Organise your todos with colour-coded categories.
          </p>
        </div>
        <Button onClick={() => setCreating(true)}>
          <Plus className="h-4 w-4" />
          New category
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search categories…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* List */}
      {isLoading ? (
        <div className="space-y-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-14 rounded-lg bg-muted animate-pulse" />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-lg border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
          Failed to load categories. Is the Go backend running on :8080?
        </div>
      ) : !data?.data.length ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border bg-card py-14 text-center">
          <FolderKanban className="h-10 w-10 text-muted-foreground/40" />
          <div>
            <p className="text-sm font-medium">No categories yet</p>
            <p className="text-xs text-muted-foreground">
              {search
                ? "No categories match your search."
                : "Create one to start organising your todos."}
            </p>
          </div>
          {!search && (
            <Button size="sm" onClick={() => setCreating(true)}>
              <Plus className="h-3.5 w-3.5" />
              New category
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          {data.data.map((cat) => (
            <CategoryCard key={cat.id} category={cat} />
          ))}
          <p className="text-xs text-muted-foreground pt-1">
            {data.total} {data.total === 1 ? "category" : "categories"} total
          </p>
        </div>
      )}

      {/* Create modal */}
      <Modal
        open={creating}
        onClose={() => setCreating(false)}
        title="New category"
      >
        <CategoryForm
          onSubmit={handleCreate}
          loading={createMutation.isPending}
        />
      </Modal>
    </div>
  );
}
