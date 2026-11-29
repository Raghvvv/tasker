import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { useCategories } from "@/hooks/use-categories";
import { useCreateTodo, useUpdateTodo } from "@/hooks/use-todos";
import { toDateTimeLocalValue } from "@/lib/format";
import type { Priority, Status } from "@/lib/todo-constants";
import { useState } from "react";

export type { Priority, Status };

interface TodoFormProps {
  initial?: {
    title: string;
    description?: string;
    priority?: Priority;
    status?: Status;
    dueDate?: string;
    categoryId?: string;
  };
  todoId?: string;
  parentTodoId?: string;
  onClose: () => void;
}

export function TodoForm({
  initial,
  todoId,
  parentTodoId,
  onClose,
}: TodoFormProps) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [priority, setPriority] = useState<Priority>(
    initial?.priority ?? "medium",
  );
  const [status, setStatus] = useState<Status>(initial?.status ?? "draft");
  const [dueDate, setDueDate] = useState(
    toDateTimeLocalValue(initial?.dueDate),
  );
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? "");
  const [titleError, setTitleError] = useState("");

  const { data: catData } = useCategories({
    limit: 100,
    sort: "name",
    order: "asc",
  });
  const createMutation = useCreateTodo();
  const updateMutation = useUpdateTodo();
  const isPending = createMutation.isPending || updateMutation.isPending;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setTitleError("Title is required");
      return;
    }
    setTitleError("");
    const body = {
      title: title.trim(),
      // Send an empty string instead of omitting the field so the backend can
      // clear a previously saved description.
      description: description.trim(),
      priority,
      ...(todoId ? { status } : {}),
      dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
      categoryId: categoryId || undefined,
      parentTodoId: parentTodoId || undefined,
    };
    if (todoId) {
      try {
        await updateMutation.mutateAsync({ id: todoId, body });
        onClose();
      } catch {
        // The mutation's onError already surfaces a toast.
      }
    } else {
      try {
        await createMutation.mutateAsync(body);
        onClose();
      } catch {
        // The mutation's onError already surfaces a toast.
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label={parentTodoId ? "Subtask title" : "Title"}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="What needs to be done?"
        error={titleError}
        autoFocus
      />
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-foreground">
          Description <span className="text-muted-foreground">(optional)</span>
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          placeholder="Add more details…"
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Select
          label="Priority"
          value={priority}
          onChange={(e) => setPriority(e.target.value as Priority)}
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </Select>
        {todoId && (
          <Select
            label="Status"
            value={status}
            onChange={(e) => setStatus(e.target.value as Status)}
          >
            <option value="draft">Draft</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="archived">Archived</option>
          </Select>
        )}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-foreground">
            Due date <span className="text-muted-foreground">(optional)</span>
          </label>
          <input
            type="datetime-local"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="h-9 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          {todoId && initial?.dueDate && !dueDate && (
            <p className="text-xs text-muted-foreground">
              Clearing a due date isn't supported by the API yet.
            </p>
          )}
        </div>
        <div className="flex flex-col gap-1">
          <Select
            label="Category"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            <option value="">No category</option>
            {catData?.data.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
          {todoId && initial?.categoryId && !categoryId && (
            <p className="text-xs text-muted-foreground">
              Clearing a category isn't supported by the API yet.
            </p>
          )}
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button variant="outline" onClick={onClose} type="button">
          Cancel
        </Button>
        <Button type="submit" loading={isPending}>
          {todoId ? "Save changes" : "Create todo"}
        </Button>
      </div>
    </form>
  );
}

// Re-export for consumers that only need the Badge component alongside this file
export { Badge };
