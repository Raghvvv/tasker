// Shared constants for todo badge display — separated for fast-refresh compatibility
export type Priority = "low" | "medium" | "high";
export type Status = "draft" | "active" | "completed" | "archived";

export const PRIORITY_BADGE: Record<
  Priority,
  { label: string; variant: "warning" | "destructive" | "secondary" }
> = {
  low: { label: "Low", variant: "secondary" },
  medium: { label: "Medium", variant: "warning" },
  high: { label: "High", variant: "destructive" },
};

export const STATUS_BADGE: Record<
  Status,
  {
    label: string;
    variant: "secondary" | "default" | "success" | "destructive";
  }
> = {
  draft: { label: "Draft", variant: "secondary" },
  active: { label: "Active", variant: "default" },
  completed: { label: "Done", variant: "success" },
  archived: { label: "Archived", variant: "destructive" },
};

const UNKNOWN_BADGE = { label: "Unknown", variant: "secondary" } as const;

/**
 * Safe lookups for values coming from the API. The Go model stores priority as
 * a nullable pointer and has a legacy "archieved" status constant, so never
 * assume the value is one of the keys above.
 */
export function getStatusBadge(status?: string | null) {
  return (
    STATUS_BADGE[status as Status] ?? {
      ...UNKNOWN_BADGE,
      label: status ?? UNKNOWN_BADGE.label,
    }
  );
}

export function getPriorityBadge(priority?: string | null) {
  return (
    PRIORITY_BADGE[priority as Priority] ?? {
      ...UNKNOWN_BADGE,
      label: priority ?? UNKNOWN_BADGE.label,
    }
  );
}
