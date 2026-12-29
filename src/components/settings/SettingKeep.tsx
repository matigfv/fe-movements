import { useState } from "react";
import { App, Button, DatePicker, Flex, Input, Popconfirm, Tag, Typography } from "antd";
import dayjs from "dayjs";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import PaperClipOutlined from "@ant-design/icons/PaperClipOutlined";
import { useTranslation } from "react-i18next";
import { SettingSection } from "@/components/settings/SettingSection";
import { useCurrentWorkspace } from "@/apis/workspace/WorkspaceContext";
import {
  deleteKeepConnection,
  errorDetail,
  exportMonthToKeep,
  getKeepConnection,
  saveKeepConnection,
} from "@/apis/KeepApi";

export function SettingKeep() {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const { currentWorkspace } = useCurrentWorkspace();
  const workspaceId = currentWorkspace?.id;
  const [apiKey, setApiKey] = useState("");
  const [month, setMonth] = useState(() => dayjs());

  const queryKey = ["keep-connection", workspaceId];
  const { data, error, isLoading } = useQuery({
    queryKey,
    queryFn: () => getKeepConnection(workspaceId!),
    enabled: workspaceId != null,
    retry: false,
  });

  const onError = (e: unknown) => void message.error(errorDetail(e, t("keep.error")));
  const connect = useMutation({
    mutationFn: () => saveKeepConnection(workspaceId!, apiKey.trim()),
    onSuccess: (connection) => {
      setApiKey("");
      queryClient.setQueryData(queryKey, connection);
    },
    onError,
  });
  const disconnect = useMutation({
    mutationFn: () => deleteKeepConnection(workspaceId!),
    onSuccess: () => queryClient.resetQueries({ queryKey }),
    onError,
  });

  const exportMonth = useMutation({
    mutationFn: () => exportMonthToKeep(workspaceId!, month.format("YYYY-MM")),
    onSuccess: (report) => void message.success(t("keep.exported", { name: report.name, folder: report.folder })),
    onError,
  });

  const connected = data?.connected || error != null;
  const writable = data?.folders.some((folder) => folder.permission === "READ_WRITE") ?? false;

  return (
    <SettingSection
      icon={<PaperClipOutlined />}
      title={t("keep.title")}
      subtitle={t("keep.subtitle")}
      extra={data?.connected && <Tag color="success">{t("keep.connected")}</Tag>}
      loading={isLoading}
    >
      <Flex vertical gap={12}>
        {error != null && <Typography.Text type="danger">{errorDetail(error, t("keep.error"))}</Typography.Text>}
        {data?.connected && (
          <Flex gap={8} wrap>
            {data.folders.map((folder) => (
              <Tag key={folder.folderId}>
                {folder.name} · {t(folder.permission === "READ" ? "keep.read" : "keep.readWrite")}
              </Tag>
            ))}
            {!writable && (
              <Typography.Text type="warning">{t("keep.noWritableFolder")}</Typography.Text>
            )}
          </Flex>
        )}
        {writable && (
          <Flex gap={8} wrap>
            <DatePicker
              picker="month"
              aria-label={t("keep.month")}
              allowClear={false}
              value={month}
              format="MMMM YYYY"
              onChange={(value) => value && setMonth(value)}
            />
            <Button type="primary" loading={exportMonth.isPending} onClick={() => exportMonth.mutate()}>
              {t("keep.export")}
            </Button>
          </Flex>
        )}
        {connected ? (
          <Popconfirm title={t("keep.disconnectConfirm")} onConfirm={() => disconnect.mutate()}>
            <Button danger loading={disconnect.isPending} style={{ alignSelf: "flex-start" }}>
              {t("keep.disconnect")}
            </Button>
          </Popconfirm>
        ) : (
          <Flex gap={8} wrap>
            <Input.Password
              aria-label={t("keep.apiKey")}
              placeholder={t("keep.apiKey")}
              autoComplete="off"
              maxLength={100}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              style={{ flex: 1, minWidth: 220 }}
            />
            <Button
              type="primary"
              disabled={!apiKey.trim() || workspaceId == null}
              loading={connect.isPending}
              onClick={() => connect.mutate()}
            >
              {t("keep.connect")}
            </Button>
          </Flex>
        )}
      </Flex>
    </SettingSection>
  );
}
