import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useDeleteCategory, useUpdateCategory } from "@/hooks/use-categories";
import type { ZTodoCategory } from "@task_app/zod";
import { Edit2, Trash2 } from "lucide-react";
import { useState } from "react";
import type { z } from "zod";

type Category = z.infer<typeof ZTodoCategory>;

const PRESET_COLORS = [
  "#6b7280",
  "#ef4444",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#06b6d4",
  "#3b82f6",
  "#8b5cf6",
  "#ec4899",
];

interface CategoryFormProps {
  initial?: { name: string; color: string; description?: string };
  onSubmit: (data: {
    name: string;
    color: string;
    description?: string;
  }) => Promise<void>;
  loading: boolean;
}

function CategoryForm({ initial, onSubmit, loading }: CategoryFormProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [color, setColor] = useState(initial?.color ?? PRESET_COLORS[0]);
  const [description, setDescription] = useState(initial?.description ?? "");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Name is required");
      return;
    }
    setError("");
    await onSubmit({
      name: name.trim(),
      color,
      description: description.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="e.g. Work, Personal"
        error={error}
        autoFocus
      />
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-foreground">Color</label>
        <div className="flex gap-2 flex-wrap">
          {PRESET_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              className="h-7 w-7 rounded-full border-2 cursor-pointer transition-transform hover:scale-110"
              style={{
                backgroundColor: c,
                borderColor: color === c ? "white" : "transparent",
                outline: color === c ? `2px solid ${c}` : "none",
                outlineOffset: "1px",
              }}
            />
          ))}
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="h-7 w-7 cursor-pointer rounded border border-border bg-transparent p-0"
            title="Custom color"
          />
        </div>
        <p className="text-xs text-muted-foreground">
          Selected: <span style={{ color }}>{color}</span>
        </p>
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-foreground">
          Description <span className="text-muted-foreground">(optional)</span>
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          placeholder="What is this category for?"
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
        />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="submit" loading={loading}>
          {initial ? "Save changes" : "Create category"}
        </Button>
      </div>
    </form>
  );
}

interface CategoryCardProps {
  category: Category;
}

function CategoryCard({ category }: CategoryCardProps) {
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const updateMutation = useUpdateCategory();
  const deleteMutation = useDeleteCategory();

  const handleUpdate = async (data: {
    name: string;
    color: string;
    description?: string;
  }) => {
    try {
      await updateMutation.mutateAsync({ id: category.id, body: data });
      setEditing(false);
    } catch {
      // The mutation's onError already surfaces a toast.
    }
  };

  const handleDelete = async () => {
    try {
      await deleteMutation.mutateAsync(category.id);
      setDeleting(false);
    } catch {
      // The mutation's onError already surfaces a toast.
    }
  };

  return (
    <>
      <div className="flex items-center justify-between rounded-xl border border-border/80 bg-card px-4 py-3.5 shadow-sm transition-all hover:border-border hover:bg-accent/30 hover:shadow-md">
        <div className="flex items-center gap-3">
          <span
            className="h-3 w-3 flex-shrink-0 rounded-full"
            style={{ backgroundColor: category.color }}
          />
          <div>
            <p className="text-sm font-medium">{category.name}</p>
            {category.description && (
              <p className="text-xs text-muted-foreground">
                {category.description}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="rounded p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground cursor-pointer"
          >
            <Edit2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setDeleting(true)}
            className="rounded p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <Modal
        open={editing}
        onClose={() => setEditing(false)}
        title="Edit category"
      >
        <CategoryForm
          initial={{
            name: category.name,
            color: category.color,
            description: category.description ?? undefined,
          }}
          onSubmit={handleUpdate}
          loading={updateMutation.isPending}
        />
      </Modal>

      <Modal
        open={deleting}
        onClose={() => setDeleting(false)}
        title="Delete category"
      >
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Delete{" "}
            <span className="font-medium text-foreground">
              "{category.name}"
            </span>
            ? Todos in this category will not be deleted but will lose their
            category.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDeleting(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              loading={deleteMutation.isPending}
              onClick={handleDelete}
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}

export { CategoryForm };
export type { Category };
export { CategoryCard };
