import { useState } from "react";
import { App, Button, Flex, Input, Popconfirm, Tag, Typography } from "antd";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import PaperClipOutlined from "@ant-design/icons/PaperClipOutlined";
import { useTranslation } from "react-i18next";
import { SettingSection } from "@/components/settings/SettingSection";
import { useCurrentWorkspace } from "@/apis/workspace/WorkspaceContext";
import { deleteKeepConnection, errorDetail, getKeepConnection, saveKeepConnection } from "@/apis/KeepApi";

export function SettingKeep() {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const { currentWorkspace } = useCurrentWorkspace();
  const workspaceId = currentWorkspace?.id;
  const [apiKey, setApiKey] = useState("");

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

  // A revoked key makes the status fail: it can still be replaced or removed.
  const connected = data?.connected || error != null;

  return (
    <SettingSection
      icon={<PaperClipOutlined />}
      title={t("keep.title")}
      subtitle={t("keep.subtitle")}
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
            {!data.folders.some((folder) => folder.permission === "READ_WRITE") && (
              <Typography.Text type="warning">{t("keep.noWritableFolder")}</Typography.Text>
            )}
          </Flex>
        )}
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
            {t(connected ? "keep.replace" : "keep.connect")}
          </Button>
          {connected && (
            <Popconfirm title={t("keep.disconnectConfirm")} onConfirm={() => disconnect.mutate()}>
              <Button danger loading={disconnect.isPending}>
                {t("keep.disconnect")}
              </Button>
            </Popconfirm>
          )}
        </Flex>
      </Flex>
    </SettingSection>
  );
}
