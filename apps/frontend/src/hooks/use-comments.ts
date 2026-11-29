import { useApiClient } from "@/api";
import { getApiErrorMessage, QUERY_KEYS } from "@/api/utils";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export function useComments(todoId: string) {
  const api = useApiClient();
  return useQuery({
    queryKey: QUERY_KEYS.COMMENTS.byTodo(todoId),
    queryFn: async () => {
      const res = await api.Comment.getCommentsByTodoId({
        params: { id: todoId },
      });
      if (res.status === 200) return res.body;
      throw new Error(getApiErrorMessage(res.body, "Failed to load comments"));
    },
    enabled: !!todoId,
  });
}

export function useCreateComment(todoId: string) {
  const api = useApiClient();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (content: string) => {
      const res = await api.Comment.addComment({
        params: { id: todoId },
        body: { content },
      });
      if (res.status === 201) return res.body;
      throw new Error(getApiErrorMessage(res.body, "Failed to add comment"));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.COMMENTS.byTodo(todoId) });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.TODOS.all });
      toast.success("Comment added");
    },
    onError: (e) => toast.error(e.message),
  });
}

export function useUpdateComment(todoId: string) {
  const api = useApiClient();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, content }: { id: string; content: string }) => {
      const res = await api.Comment.updateComment({
        params: { id },
        body: { content },
      });
      if (res.status === 200) return res.body;
      throw new Error(getApiErrorMessage(res.body, "Failed to update comment"));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.COMMENTS.byTodo(todoId) });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.TODOS.all });
      toast.success("Comment updated");
    },
    onError: (e) => toast.error(e.message),
  });
}

export function useDeleteComment(todoId: string) {
  const api = useApiClient();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await api.Comment.deleteComment({ params: { id } });
      if (res.status === 204) return;
      throw new Error(getApiErrorMessage(res.body, "Failed to delete comment"));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.COMMENTS.byTodo(todoId) });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.TODOS.all });
      toast.success("Comment deleted");
    },
    onError: (e) => toast.error(e.message),
  });
}
