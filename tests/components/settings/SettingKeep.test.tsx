import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { App as AntdApp } from "antd";
import dayjs from "dayjs";
import { SettingKeep } from "@/components/settings/SettingKeep";
import * as keep from "@/apis/KeepApi";

vi.mock("@/apis/workspace/WorkspaceContext", () => ({
  useCurrentWorkspace: () => ({ currentWorkspace: { id: 3 } }),
}));

function renderCard(permission: "READ" | "READ_WRITE") {
  vi.spyOn(keep, "getKeepConnection").mockResolvedValue({
    connected: true,
    folders: [{ folderId: 1, name: "docs", permission }],
  });
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AntdApp>
        <SettingKeep />
      </AntdApp>
    </QueryClientProvider>,
  );
}

describe("SettingKeep", () => {
  it("exports the chosen month to the workspace's Keep", async () => {
    const exportMonth = vi
      .spyOn(keep, "exportMonthToKeep")
      .mockResolvedValue({ name: "resumen.pdf", folder: "docs" });
    renderCard("READ_WRITE");

    await userEvent.click(await screen.findByRole("button", { name: "Exportar mes a Keep" }));

    await waitFor(() => expect(exportMonth).toHaveBeenCalledWith(3, dayjs().format("YYYY-MM")));
  });

  it("shows it is connected and only offers to disconnect", async () => {
    renderCard("READ_WRITE");

    expect(await screen.findByText("Conectado")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Desconectar" })).toBeInTheDocument();
    expect(screen.queryByLabelText("API key de Keep")).not.toBeInTheDocument();
  });

  it("does not offer the export without a writable folder", async () => {
    renderCard("READ");

    expect(await screen.findByText(/docs/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Exportar mes a Keep" })).not.toBeInTheDocument();
  });
});
