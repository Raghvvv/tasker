import { AttachmentSection } from "@/components/todos/AttachmentSection";
import { CommentSection } from "@/components/todos/CommentSection";
import { SubtaskSection } from "@/components/todos/SubtaskSection";
import { TodoForm } from "@/components/todos/TodoForm";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Modal } from "@/components/ui/Modal";
import { useDeleteTodo, useTodoDetail, useUpdateTodo } from "@/hooks/use-todos";
import { formatDate, formatDateTime } from "@/lib/format";
import { getTodoAttachments } from "@/lib/todo-api-types";
import type { Priority, Status } from "@/lib/todo-constants";
import { getPriorityBadge, getStatusBadge } from "@/lib/todo-constants";
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Edit2,
  FolderKanban,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

export function TodoDetailPage() {
  const { id } = useParams<{ id: string }>();
  const todoId = id ?? "";
  const navigate = useNavigate();

  const { data: todo, isLoading, isError } = useTodoDetail(todoId);
  const updateMutation = useUpdateTodo();
  const deleteMutation = useDeleteTodo();

  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-4 w-28 animate-pulse rounded bg-muted" />
        <div className="h-8 w-2/3 animate-pulse rounded bg-muted" />
        <div className="h-24 animate-pulse rounded-lg bg-muted" />
        <div className="h-40 animate-pulse rounded-lg bg-muted" />
      </div>
    );
  }

  if (isError || !todo) {
    return (
      <div className="space-y-4">
        <Link
          to="/"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to todos
        </Link>
        <div className="rounded-lg border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
          {isError
            ? "Failed to load this todo. Is the Go backend running on :8080?"
            : "Todo not found."}
        </div>
      </div>
    );
  }

  const statusBadge = getStatusBadge(todo.status);
  const priorityBadge = getPriorityBadge(todo.priority);
  const attachments = getTodoAttachments(todo);
  const isCompleted = todo.status === "completed";

  const toggleComplete = async () => {
    try {
      await updateMutation.mutateAsync({
        id: todo.id,
        body: { status: isCompleted ? "active" : "completed" },
      });
    } catch {
      // The mutation's onError already surfaces a toast.
    }
  };

  const confirmDelete = async () => {
    try {
      await deleteMutation.mutateAsync(todo.id);
      navigate("/");
    } catch {
      // The mutation's onError already surfaces a toast.
    }
  };

  return (
    <div className="space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to todos
      </Link>

      <header className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1
                className={`text-2xl font-semibold tracking-tight ${
                  isCompleted ? "text-muted-foreground line-through" : ""
                }`}
              >
                {todo.title}
              </h1>
              <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
              <Badge variant={priorityBadge.variant}>
                {priorityBadge.label}
              </Badge>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              {todo.category && (
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium"
                  style={{
                    backgroundColor: todo.category.color + "22",
                    color: todo.category.color,
                  }}
                >
                  <FolderKanban className="h-3 w-3" />
                  {todo.category.name}
                </span>
              )}
              {todo.dueDate && (
                <span className="inline-flex items-center gap-1">
                  <CalendarClock className="h-3 w-3" />
                  Due {formatDateTime(todo.dueDate)}
                </span>
              )}
              <span>Created {formatDate(todo.createdAt)}</span>
              {todo.parentTodoId && (
                <Link
                  to={`/todos/${todo.parentTodoId}`}
                  className="text-primary hover:underline"
                >
                  View parent todo
                </Link>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant={isCompleted ? "outline" : "secondary"}
              loading={updateMutation.isPending}
              onClick={() => void toggleComplete()}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {isCompleted ? "Mark active" : "Mark complete"}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setEditing(true)}
            >
              <Edit2 className="h-3.5 w-3.5" />
              Edit
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onClick={() => setDeleting(true)}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </Button>
          </div>
        </div>
      </header>

      {todo.description && (
        <p className="whitespace-pre-wrap rounded-lg border border-border bg-card p-4 text-sm">
          {todo.description}
        </p>
      )}

      <SubtaskSection todoId={todo.id} subtasks={todo.children ?? []} />
      <CommentSection todoId={todo.id} />
      <AttachmentSection todoId={todo.id} attachments={attachments} />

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

      <ConfirmDialog
        open={deleting}
        title="Delete todo"
        description={
          <>
            Delete{" "}
            <span className="font-medium text-foreground">"{todo.title}"</span>?
            Subtasks, comments, and attachments will also be deleted.
          </>
        }
        loading={deleteMutation.isPending}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(false)}
      />
    </div>
  );
}
