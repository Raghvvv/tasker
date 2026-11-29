import type { ZPopulatedTodo, ZTodo } from "@task_app/zod";
import type { z } from "zod";

export type Todo = z.infer<typeof ZTodo>;
export type TodoDetail = z.infer<typeof ZPopulatedTodo>;

/**
 * Runtime shape of an attachment returned by the Go backend.
 *
 * The backend currently uses two spellings:
 * - list/detail responses embed attachments under `attatchments` and the
 *   camel-cased DB row exposes `todoId` + `fileName`;
 * - the upload endpoint serialises the Go struct with `todoID` + `fileName`.
 *
 * Keep the normalisation in one place until the backend/contracts agree.
 */
export type TodoAttachment = {
  id: string;
  todoId?: string;
  todoID?: string;
  fileName?: string;
  name?: string;
  uploadedBy: string;
  downloadKey: string;
  fileSize: number | null;
  mimeType: string | null;
  createdAt: string;
  updatedAt: string;
};

export function getTodoAttachments(
  todo: TodoDetail | null | undefined,
): TodoAttachment[] {
  if (!todo) return [];
  const runtimeTodo = todo as unknown as {
    attatchments?: TodoAttachment[];
    attachments?: TodoAttachment[];
  };
  return runtimeTodo.attatchments ?? runtimeTodo.attachments ?? [];
}

export function attachmentName(attachment: TodoAttachment): string {
  return attachment.fileName ?? attachment.name ?? "Attachment";
}
