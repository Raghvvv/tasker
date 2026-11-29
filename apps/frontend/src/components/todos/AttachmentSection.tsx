import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  useAttachmentDownload,
  useDeleteAttachment,
  useUploadAttachment,
} from "@/hooks/use-attachments";
import { formatBytes, formatDateTime } from "@/lib/format";
import { attachmentName, type TodoAttachment } from "@/lib/todo-api-types";
import { Download, FileText, Paperclip, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";

interface AttachmentSectionProps {
  todoId: string;
  attachments: TodoAttachment[];
}

export function AttachmentSection({
  todoId,
  attachments,
}: AttachmentSectionProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [deleting, setDeleting] = useState<TodoAttachment | null>(null);

  const uploadMutation = useUploadAttachment(todoId);
  const deleteMutation = useDeleteAttachment(todoId);
  const downloadMutation = useAttachmentDownload(todoId);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      await uploadMutation.mutateAsync(file);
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
          <Paperclip className="h-4 w-4 text-muted-foreground" />
          <h2 className="text-sm font-semibold">
            Attachments{" "}
            {attachments.length > 0 && (
              <span className="text-muted-foreground">
                ({attachments.length})
              </span>
            )}
          </h2>
        </div>
        <Button
          size="sm"
          variant="outline"
          loading={uploadMutation.isPending}
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload className="h-3.5 w-3.5" />
          Upload file
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={(e) => void handleFileChange(e)}
        />
      </div>

      {attachments.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border bg-card px-4 py-6 text-center text-xs text-muted-foreground">
          No attachments yet. Upload files to keep everything in one place.
        </p>
      ) : (
        <div className="space-y-2">
          {attachments.map((attachment) => (
            <div
              key={attachment.id}
              className="group flex items-center gap-3 rounded-lg border border-border bg-card px-3 py-2"
            >
              <FileText className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">
                  {attachmentName(attachment)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatBytes(attachment.fileSize)}
                  {attachment.mimeType && ` · ${attachment.mimeType}`}
                  {` · ${formatDateTime(attachment.createdAt)}`}
                </p>
              </div>

              <button
                type="button"
                onClick={() => downloadMutation.mutate(attachment.id)}
                disabled={downloadMutation.isPending}
                className="rounded p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground disabled:opacity-50"
                title="Download attachment"
              >
                <Download className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setDeleting(attachment)}
                className="rounded p-1.5 text-muted-foreground opacity-100 transition-opacity hover:bg-destructive/10 hover:text-destructive focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
                title="Delete attachment"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!deleting}
        title="Delete attachment"
        description={
          <>
            Delete{" "}
            <span className="font-medium text-foreground">
              "{deleting ? attachmentName(deleting) : ""}"
            </span>
            ? The file will be removed from storage.
          </>
        }
        loading={deleteMutation.isPending}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      />
    </section>
  );
}
