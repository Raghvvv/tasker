import { useApiClient } from "@/api";
import { getApiErrorMessage, QUERY_KEYS } from "@/api/utils";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export function useCategories(filters?: {
  page?: number;
  limit?: number;
  search?: string;
  sort?: "created_at" | "updated_at" | "name";
  order?: "asc" | "desc";
}) {
  const api = useApiClient();
  return useQuery({
    queryKey: QUERY_KEYS.CATEGORIES.list(filters),
    queryFn: async () => {
      const res = await api.Category.getCategories({ query: filters ?? {} });
      if (res.status === 200) return res.body;
      throw new Error(
        getApiErrorMessage(res.body, "Failed to load categories"),
      );
    },
  });
}

export function useCreateCategory() {
  const api = useApiClient();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: {
      name: string;
      color: string;
      description?: string;
    }) => {
      const res = await api.Category.createCategory({ body });
      if (res.status === 201) return res.body;
      throw new Error(
        getApiErrorMessage(res.body, "Failed to create category"),
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.CATEGORIES.all });
      toast.success("Category created");
    },
    onError: (e) => toast.error(e.message),
  });
}

export function useUpdateCategory() {
  const api = useApiClient();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      body,
    }: {
      id: string;
      body: { name?: string; color?: string; description?: string };
    }) => {
      const res = await api.Category.updateCategory({ params: { id }, body });
      if (res.status === 200) return res.body;
      throw new Error(
        getApiErrorMessage(res.body, "Failed to update category"),
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.CATEGORIES.all });
      toast.success("Category updated");
    },
    onError: (e) => toast.error(e.message),
  });
}

export function useDeleteCategory() {
  const api = useApiClient();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await api.Category.deleteCategory({ params: { id } });
      if (res.status === 204) return;
      throw new Error(
        getApiErrorMessage(res.body, "Failed to delete category"),
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.CATEGORIES.all });
      // Also invalidate todos since deleting a category sets categoryId to null
      qc.invalidateQueries({ queryKey: QUERY_KEYS.TODOS.all });
      toast.success("Category deleted");
    },
    onError: (e) => toast.error(e.message),
  });
}
