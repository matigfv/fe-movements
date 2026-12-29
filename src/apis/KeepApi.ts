import { api } from "@/apis/axios";

export interface KeepFolder {
  folderId: number;
  name: string;
  permission: "READ" | "READ_WRITE";
}

export interface KeepConnection {
  connected: boolean;
  folders: KeepFolder[];
}

export interface Attachment {
  id: number;
  name: string;
}

// Files go through the backend to Keep and can weigh up to 50MB.
const FILE_TIMEOUT_MS = 120_000;

export const getKeepConnection = (workspaceId: number) =>
  api.get<KeepConnection>("/keep/connection", { params: { workspaceId } }).then((r) => r.data);

export const saveKeepConnection = (workspaceId: number, apiKey: string) =>
  api.put<KeepConnection>("/keep/connection", { workspaceId, apiKey }).then((r) => r.data);

export const deleteKeepConnection = (workspaceId: number) =>
  api.delete("/keep/connection", { params: { workspaceId } });

export const getAttachments = (movementId: number) =>
  api.get<Attachment[]>(`/movement/${movementId}/attachments`).then((r) => r.data);

export const uploadAttachment = (movementId: number, file: File) => {
  const form = new FormData();
  form.append("file", file);
  return api.post<Attachment>(`/movement/${movementId}/attachments`, form, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: FILE_TIMEOUT_MS,
  });
};

export const downloadAttachment = async (movementId: number, { id, name }: Attachment) => {
  const { data } = await api.get<Blob>(`/movement/${movementId}/attachments/${id}/content`, {
    responseType: "blob",
    timeout: FILE_TIMEOUT_MS,
  });
  const url = URL.createObjectURL(data);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
};

export const deleteAttachment = (movementId: number, id: number) =>
  api.delete(`/movement/${movementId}/attachments/${id}`);

/** The backend explains Keep failures in `detail`. */
export const errorDetail = (error: unknown, fallback: string) =>
  (error as { response?: { data?: { detail?: string } } }).response?.data?.detail ?? fallback;
