import { TodoForm } from "@/components/todos/TodoForm";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Modal } from "@/components/ui/Modal";
import { useDeleteTodo, useUpdateTodo } from "@/hooks/use-todos";
import type { Todo } from "@/lib/todo-api-types";
import { getPriorityBadge, getStatusBadge } from "@/lib/todo-constants";
import { ListTodo, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

interface SubtaskSectionProps {
  todoId: string;
  subtasks: Todo[];
}

export function SubtaskSection({ todoId, subtasks }: SubtaskSectionProps) {
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<Todo | null>(null);
  const updateMutation = useUpdateTodo();
  const deleteMutation = useDeleteTodo();

  const toggleSubtask = async (subtask: Todo) => {
    const nextStatus = subtask.status === "completed" ? "active" : "completed";
    try {
      await updateMutation.mutateAsync({
        id: subtask.id,
        body: { status: nextStatus },
      });
    } catch {
      // The mutation's onError already surfaces a toast.
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await deleteMutation.mutateAsync(deleting.id);
      setDeleting(null);
    } catch {
      // The mutation's onError already surfaces a toast.
    }
  };

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ListTodo className="h-4 w-4 text-muted-foreground" />
          <h2 className="text-sm font-semibold">
            Subtasks{" "}
            {subtasks.length > 0 && (
              <span className="text-muted-foreground">({subtasks.length})</span>
            )}
          </h2>
        </div>
        <Button size="sm" variant="outline" onClick={() => setCreating(true)}>
          <Plus className="h-3.5 w-3.5" />
          Add subtask
        </Button>
      </div>

      {subtasks.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border bg-card px-4 py-6 text-center text-xs text-muted-foreground">
          No subtasks yet. Break this todo into smaller steps.
        </p>
      ) : (
        <div className="space-y-2">
          {subtasks.map((subtask) => {
            const statusBadge = getStatusBadge(subtask.status);
            const priorityBadge = getPriorityBadge(subtask.priority);
            return (
              <div
                key={subtask.id}
                className="group flex items-center gap-3 rounded-lg border border-border bg-card px-3 py-2"
              >
                <button
                  type="button"
                  onClick={() => void toggleSubtask(subtask)}
                  disabled={updateMutation.isPending}
                  className="flex h-4 w-4 flex-shrink-0 items-center justify-center rounded border border-border bg-background transition-colors hover:border-primary"
                  title={
                    subtask.status === "completed"
                      ? "Mark incomplete"
                      : "Mark complete"
                  }
                >
                  {subtask.status === "completed" && (
                    <svg
                      className="h-3 w-3 text-primary"
                      viewBox="0 0 12 12"
                      fill="none"
                    >
                      <path
                        d="M2 6l3 3 5-5"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </button>

                <Link
                  to={`/todos/${subtask.id}`}
                  className={`min-w-0 flex-1 truncate text-sm hover:underline ${
                    subtask.status === "completed"
                      ? "text-muted-foreground line-through"
                      : ""
                  }`}
                >
                  {subtask.title}
                </Link>

                <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
                <Badge variant={priorityBadge.variant}>
                  {priorityBadge.label}
                </Badge>

                <button
                  type="button"
                  onClick={() => setDeleting(subtask)}
                  className="rounded p-1.5 text-muted-foreground opacity-100 transition-opacity hover:bg-destructive/10 hover:text-destructive focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
                  title="Delete subtask"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={creating}
        onClose={() => setCreating(false)}
        title="New subtask"
        className="max-w-lg"
      >
        <TodoForm parentTodoId={todoId} onClose={() => setCreating(false)} />
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        title="Delete subtask"
        description={
          <>
            Delete{" "}
            <span className="font-medium text-foreground">
              "{deleting?.title}"
            </span>
            ? This also deletes its comments and attachments.
          </>
        }
        loading={deleteMutation.isPending}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      />
    </section>
  );
}
