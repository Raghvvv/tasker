import { TodoForm } from "@/components/todos/TodoForm";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useDeleteTodo, useUpdateTodo } from "@/hooks/use-todos";
import type { Priority, Status } from "@/lib/todo-constants";
import { getPriorityBadge, getStatusBadge } from "@/lib/todo-constants";
import type { ZPopulatedTodo } from "@task_app/zod";
import { CalendarClock, ChevronRight, Edit2, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import type { z } from "zod";

type Todo = z.infer<typeof ZPopulatedTodo>;

function formatDue(dueDate: string) {
  const d = new Date(dueDate);
  const now = new Date();
  const isOverdue = d < now;
  const label = d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "2-digit",
  });
  return { label, isOverdue };
}

export function TodoCard({ todo }: { todo: Todo }) {
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const updateMutation = useUpdateTodo();
  const deleteMutation = useDeleteTodo();

  const { label: statusLabel, variant: statusVariant } = getStatusBadge(
    todo.status,
  );
  const { label: priorityLabel, variant: priorityVariant } = getPriorityBadge(
    todo.priority,
  );

  const toggleComplete = async () => {
    const nextStatus: Status =
      todo.status === "completed" ? "active" : "completed";
    try {
      await updateMutation.mutateAsync({
        id: todo.id,
        body: { status: nextStatus },
      });
    } catch {
      // The mutation's onError already surfaces a toast.
    }
  };

  return (
    <>
      <div className="group flex items-start gap-3 rounded-xl border border-border/80 bg-card px-4 py-3.5 shadow-sm transition-all hover:border-border hover:bg-accent/20 hover:shadow-md">
        {/* Checkbox */}
        <button
          type="button"
          onClick={toggleComplete}
          disabled={updateMutation.isPending}
          className="mt-0.5 flex h-5 w-5 flex-shrink-0 cursor-pointer items-center justify-center rounded-md border border-border bg-background transition-colors hover:border-primary"
          title={
            todo.status === "completed" ? "Mark incomplete" : "Mark complete"
          }
        >
          {todo.status === "completed" && (
            <svg
              className="h-3.5 w-3.5 text-primary"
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

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <Link
              to={`/todos/${todo.id}`}
              className={`text-sm font-medium hover:underline ${todo.status === "completed" ? "line-through text-muted-foreground" : ""}`}
            >
              {todo.title}
            </Link>
            <Badge variant={statusVariant as never}>{statusLabel}</Badge>
            <Badge variant={priorityVariant as never}>{priorityLabel}</Badge>
            {todo.category && (
              <span
                className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium"
                style={{
                  backgroundColor: todo.category.color + "22",
                  color: todo.category.color,
                }}
              >
                {todo.category.name}
              </span>
            )}
          </div>
          {todo.description && (
            <p className="mt-0.5 text-xs text-muted-foreground line-clamp-1">
              {todo.description}
            </p>
          )}
          <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
            {todo.dueDate &&
              (() => {
                const { label, isOverdue } = formatDue(todo.dueDate);
                return (
                  <span
                    className={`flex items-center gap-1 ${isOverdue && todo.status !== "completed" ? "text-destructive" : ""}`}
                  >
                    <CalendarClock className="h-3 w-3" />
                    {label}
                    {isOverdue && todo.status !== "completed" && " (overdue)"}
                  </span>
                );
              })()}
            {(todo.children?.length ?? 0) > 0 && (
              <span>
                {todo.children.length} subtask
                {todo.children.length !== 1 ? "s" : ""}
              </span>
            )}
            {(todo.comments?.length ?? 0) > 0 && (
              <span>
                {todo.comments.length} comment
                {todo.comments.length !== 1 ? "s" : ""}
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100">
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
          <Link
            to={`/todos/${todo.id}`}
            className="rounded p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <Modal
        open={editing}
        onClose={() => setEditing(false)}
        title="Edit todo"
        className="max-w-lg"
      >
        <TodoForm
          initial={{
            title: todo.title,
            description: todo.description ?? undefined,
            priority: todo.priority as Priority,
            status: todo.status as Status,
            dueDate: todo.dueDate ?? undefined,
            categoryId: todo.categoryId ?? undefined,
          }}
          todoId={todo.id}
          onClose={() => setEditing(false)}
        />
      </Modal>

      <Modal
        open={deleting}
        onClose={() => setDeleting(false)}
        title="Delete todo"
      >
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Delete{" "}
            <span className="font-medium text-foreground">"{todo.title}"</span>?
            Subtasks, comments, and attachments will also be deleted.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDeleting(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              loading={deleteMutation.isPending}
              onClick={async () => {
                try {
                  await deleteMutation.mutateAsync(todo.id);
                  setDeleting(false);
                } catch {
                  // The mutation's onError already surfaces a toast.
                }
              }}
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
