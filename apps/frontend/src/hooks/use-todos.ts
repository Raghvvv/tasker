import { useApiClient } from "@/api";
import { getApiErrorMessage, QUERY_KEYS } from "@/api/utils";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

type TodoFilters = {
  page?: number;
  limit?: number;
  search?: string;
  sort?:
    "created_at" | "updated_at" | "title" | "priority" | "due_date" | "status";
  order?: "asc" | "desc";
  status?: "draft" | "active" | "completed" | "archived";
  priority?: "low" | "medium" | "high";
  categoryId?: string;
  overdue?: boolean;
  completed?: boolean;
};

export function useTodos(filters?: TodoFilters) {
  const api = useApiClient();
  return useQuery({
    queryKey: QUERY_KEYS.TODOS.list(filters),
    queryFn: async () => {
      const res = await api.Todo.getTodos({ query: filters ?? {} });
      if (res.status === 200 && res.body) return res.body;
      throw new Error(getApiErrorMessage(res.body, "Failed to load todos"));
    },
  });
}

export function useTodoDetail(id: string) {
  const api = useApiClient();
  return useQuery({
    queryKey: QUERY_KEYS.TODOS.detail(id),
    queryFn: async () => {
      const res = await api.Todo.getTodoById({ params: { id } });
      if (res.status === 200 && res.body) return res.body;
      throw new Error(getApiErrorMessage(res.body, "Failed to load todo"));
    },
    enabled: !!id,
  });
}

type CreateTodoBody = {
  title: string;
  description?: string;
  priority?: "low" | "medium" | "high";
  dueDate?: string;
  categoryId?: string;
  parentTodoId?: string;
};

export function useCreateTodo() {
  const api = useApiClient();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: CreateTodoBody) => {
      const res = await api.Todo.createTodo({ body });
      if (res.status === 201) return res.body;
      throw new Error(getApiErrorMessage(res.body, "Failed to create todo"));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.TODOS.all });
      toast.success("Todo created");
    },
    onError: (e) => toast.error(e.message),
  });
}

type UpdateTodoBody = {
  title?: string;
  description?: string;
  status?: "draft" | "active" | "completed" | "archived";
  priority?: "low" | "medium" | "high";
  dueDate?: string;
  categoryId?: string;
  parentTodoId?: string;
};

export function useUpdateTodo() {
  const api = useApiClient();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, body }: { id: string; body: UpdateTodoBody }) => {
      const res = await api.Todo.updateTodo({ params: { id }, body });
      if (res.status === 200) return res.body;
      throw new Error(getApiErrorMessage(res.body, "Failed to update todo"));
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.TODOS.all });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.TODOS.detail(vars.id) });
    },
    onError: (e) => toast.error(e.message),
  });
}

export function useDeleteTodo() {
  const api = useApiClient();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await api.Todo.deleteTodo({ params: { id } });
      if (res.status === 204) return;
      throw new Error(getApiErrorMessage(res.body, "Failed to delete todo"));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.TODOS.all });
      toast.success("Todo deleted");
    },
    onError: (e) => toast.error(e.message),
  });
}
