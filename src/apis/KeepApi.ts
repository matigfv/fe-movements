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

export interface ExportedReport {
  name: string;
  folder: string;
}

const EXPORT_TIMEOUT_MS = 120_000;

export const getKeepConnection = (workspaceId: number) =>
  api.get<KeepConnection>("/keep/connection", { params: { workspaceId } }).then((r) => r.data);

export const saveKeepConnection = (workspaceId: number, apiKey: string) =>
  api.put<KeepConnection>("/keep/connection", { workspaceId, apiKey }).then((r) => r.data);

export const deleteKeepConnection = (workspaceId: number) =>
  api.delete("/keep/connection", { params: { workspaceId } });

export const exportMonthToKeep = (workspaceId: number, month: string) =>
  api
    .post<ExportedReport>("/keep/reports", null, {
      params: { workspaceId, month },
      timeout: EXPORT_TIMEOUT_MS,
    })
    .then((r) => r.data);

export const errorDetail = (error: unknown, fallback: string) =>
  (error as { response?: { data?: { detail?: string } } }).response?.data?.detail ?? fallback;
