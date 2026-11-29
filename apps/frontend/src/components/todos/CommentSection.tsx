import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  useComments,
  useCreateComment,
  useDeleteComment,
  useUpdateComment,
} from "@/hooks/use-comments";
import { formatDateTime } from "@/lib/format";
import type { ZTodoComment } from "@task_app/zod";
import { Edit2, MessageSquare, Trash2 } from "lucide-react";
import { useState } from "react";
import type { z } from "zod";

type Comment = z.infer<typeof ZTodoComment>;

interface CommentSectionProps {
  todoId: string;
}

export function CommentSection({ todoId }: CommentSectionProps) {
  const { data: comments, isLoading, isError } = useComments(todoId);
  const createMutation = useCreateComment(todoId);
  const updateMutation = useUpdateComment(todoId);
  const deleteMutation = useDeleteComment(todoId);

  const [content, setContent] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");
  const [deleting, setDeleting] = useState<Comment | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed) return;
    try {
      await createMutation.mutateAsync(trimmed);
      setContent("");
    } catch {
      // The mutation's onError already surfaces a toast.
    }
  };

  const startEditing = (comment: Comment) => {
    setEditingId(comment.id);
    setEditContent(comment.content);
  };

  const handleSaveEdit = async (id: string) => {
    const trimmed = editContent.trim();
    if (!trimmed) return;
    try {
      await updateMutation.mutateAsync({ id, content: trimmed });
      setEditingId(null);
      setEditContent("");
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
      <div className="flex items-center gap-2">
        <MessageSquare className="h-4 w-4 text-muted-foreground" />
        <h2 className="text-sm font-semibold">
          Comments{" "}
          {comments && comments.length > 0 && (
            <span className="text-muted-foreground">({comments.length})</span>
          )}
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-2">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={3}
          maxLength={1000}
          placeholder="Write a comment…"
          className="w-full resize-none rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
        <div className="flex justify-end">
          <Button
            type="submit"
            size="sm"
            loading={createMutation.isPending}
            disabled={!content.trim()}
          >
            Add comment
          </Button>
        </div>
      </form>

      {isLoading ? (
        <div className="space-y-2">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
      ) : isError ? (
        <p className="rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-xs text-destructive">
          Failed to load comments.
        </p>
      ) : !comments?.length ? (
        <p className="rounded-lg border border-dashed border-border bg-card px-4 py-6 text-center text-xs text-muted-foreground">
          No comments yet. Start the discussion.
        </p>
      ) : (
        <div className="space-y-2">
          {comments.map((comment) => (
            <article
              key={comment.id}
              className="rounded-lg border border-border bg-card px-4 py-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  {editingId === comment.id ? (
                    <div className="space-y-2">
                      <textarea
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        rows={2}
                        maxLength={1000}
                        className="w-full resize-none rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                        autoFocus
                      />
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setEditingId(null);
                            setEditContent("");
                          }}
                        >
                          Cancel
                        </Button>
                        <Button
                          size="sm"
                          loading={updateMutation.isPending}
                          disabled={!editContent.trim()}
                          onClick={() => void handleSaveEdit(comment.id)}
                        >
                          Save
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <p className="whitespace-pre-wrap break-words text-sm">
                      {comment.content}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatDateTime(comment.createdAt)}
                    {new Date(comment.updatedAt).getTime() -
                      new Date(comment.createdAt).getTime() >
                      1000 && ` · edited ${formatDateTime(comment.updatedAt)}`}
                  </p>
                </div>

                {editingId !== comment.id && (
                  <div className="flex flex-shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => startEditing(comment)}
                      className="rounded p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
                      title="Edit comment"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleting(comment)}
                      className="rounded p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                      title="Delete comment"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!deleting}
        title="Delete comment"
        description="Delete this comment? This action cannot be undone."
        loading={deleteMutation.isPending}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      />
    </section>
  );
}
