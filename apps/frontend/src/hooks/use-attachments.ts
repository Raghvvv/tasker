import { useApiClient } from "@/api";
import { getApiErrorMessage, QUERY_KEYS } from "@/api/utils";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export function useUploadAttachment(todoId: string) {
  const api = useApiClient();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);

      const res = await api.Todo.uploadTodoAttachment({
        params: { id: todoId },
        // ts-rest types multipart bodies from the contract schema, but its
        // client forwards a real FormData instance untouched. Our custom axios
        // adapter then lets the browser set the multipart boundary.
        body: formData as unknown as { file: { type: "file" } },
      });
      if (res.status === 201) return res.body;
      throw new Error(
        getApiErrorMessage(res.body, "Failed to upload attachment"),
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.TODOS.all });
      toast.success("Attachment uploaded");
    },
    onError: (e) => toast.error(e.message),
  });
}

export function useDeleteAttachment(todoId: string) {
  const api = useApiClient();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (attachmentId: string) => {
      const res = await api.Todo.deleteTodoAttachment({
        params: { id: todoId, attachmentId },
      });
      if (res.status === 204) return;
      throw new Error(
        getApiErrorMessage(res.body, "Failed to delete attachment"),
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.TODOS.all });
      toast.success("Attachment deleted");
    },
    onError: (e) => toast.error(e.message),
  });
}

export function useAttachmentDownload(todoId: string) {
  const api = useApiClient();
  return useMutation({
    mutationFn: async (attachmentId: string) => {
      const res = await api.Todo.getAttachmentPresignedURL({
        params: { id: todoId, attachmentId },
      });
      if (res.status === 200) return res.body.url;
      throw new Error(
        getApiErrorMessage(res.body, "Failed to create download link"),
      );
    },
    onSuccess: (url) => {
      window.open(url, "_blank", "noopener,noreferrer");
    },
    onError: (e) => toast.error(e.message),
  });
}
