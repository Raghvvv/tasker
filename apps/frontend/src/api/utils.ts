export const QUERY_KEYS = {
  HEALTH: ["health"] as const,
  TODOS: {
    all: ["todos"] as const,
    list: (filters?: Record<string, unknown>) =>
      ["todos", "list", filters ?? {}] as const,
    detail: (id: string) => ["todos", "detail", id] as const,
  },
  CATEGORIES: {
    all: ["categories"] as const,
    list: (filters?: Record<string, unknown>) =>
      ["categories", "list", filters ?? {}] as const,
  },
  COMMENTS: {
    byTodo: (todoId: string) => ["comments", "todo", todoId] as const,
  },
} as const;

/**
 * Extract a useful message from a ts-rest error body. The Go backend returns
 * `{ message, errors: [{ field, error }] }`; without this the UI would always
 * show a generic "Failed to ..." toast.
 */
export function getApiErrorMessage(body: unknown, fallback: string): string {
  if (!body || typeof body !== "object") return fallback;

  const payload = body as {
    message?: unknown;
    errors?: Array<{ field?: unknown; error?: unknown }>;
  };

  const message =
    typeof payload.message === "string" ? payload.message.trim() : "";
  const firstError = Array.isArray(payload.errors)
    ? payload.errors[0]
    : undefined;
  const field =
    typeof firstError?.field === "string" ? firstError.field : undefined;
  const detail =
    typeof firstError?.error === "string" ? firstError.error : undefined;

  if (message && field && detail) return `${message}: ${field} ${detail}`;
  if (message && detail) return `${message}: ${detail}`;
  if (message) return message;
  return fallback;
}
