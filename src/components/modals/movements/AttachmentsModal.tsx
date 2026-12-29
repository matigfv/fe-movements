import { App, Button, Empty, Flex, Modal, Popconfirm, Spin, Typography, Upload } from "antd";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import DeleteOutlined from "@ant-design/icons/DeleteOutlined";
import DownloadOutlined from "@ant-design/icons/DownloadOutlined";
import UploadOutlined from "@ant-design/icons/UploadOutlined";
import { useTranslation } from "react-i18next";
import {
  deleteAttachment,
  downloadAttachment,
  errorDetail,
  getAttachments,
  uploadAttachment,
  type Attachment,
} from "@/apis/KeepApi";

interface AttachmentsModalProps {
  movementId: number;
  onClose: () => void;
}

export default function AttachmentsModal({ movementId, onClose }: AttachmentsModalProps) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const queryKey = ["attachments", movementId];
  const { data, error, isLoading } = useQuery({
    queryKey,
    queryFn: () => getAttachments(movementId),
    retry: false,
  });

  const onError = (e: unknown) => void message.error(errorDetail(e, t("keep.error")));
  const refresh = () => queryClient.invalidateQueries({ queryKey });
  const upload = useMutation({
    mutationFn: (file: File) => uploadAttachment(movementId, file),
    onSuccess: refresh,
    onError,
  });
  const download = useMutation({
    mutationFn: (attachment: Attachment) => downloadAttachment(movementId, attachment),
    // the response is a blob here, so the reason has to be read out of it
    onError: async (e) => {
      const body = (e as { response?: { data?: Blob } }).response?.data;
      const detail = await body?.text().then((text) => (JSON.parse(text) as { detail?: string }).detail).catch(() => undefined);
      void message.error(detail ?? t("keep.error"));
    },
  });
  const remove = useMutation({
    mutationFn: (id: number) => deleteAttachment(movementId, id),
    onSuccess: refresh,
    onError,
  });

  return (
    <Modal open centered title={t("keep.receipts")} footer={null} onCancel={onClose}>
      <Flex vertical gap={12}>
        {isLoading && <Spin />}
        {error != null && <Typography.Text type="danger">{errorDetail(error, t("keep.error"))}</Typography.Text>}
        {data?.length === 0 && <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={t("keep.empty")} />}
        {data?.map((attachment) => (
          <Flex key={attachment.id} align="center" gap={8}>
            <Typography.Text ellipsis={{ tooltip: attachment.name }} style={{ flex: 1 }}>
              {attachment.name}
            </Typography.Text>
            <Button
              type="text"
              aria-label={t("keep.download")}
              icon={<DownloadOutlined />}
              onClick={() => download.mutate(attachment)}
            />
            <Popconfirm title={t("keep.removeConfirm")} onConfirm={() => remove.mutate(attachment.id)}>
              <Button type="text" danger aria-label={t("keep.remove")} icon={<DeleteOutlined />} />
            </Popconfirm>
          </Flex>
        ))}
        <Upload
          accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.txt"
          showUploadList={false}
          beforeUpload={(file) => {
            upload.mutate(file);
            return false;
          }}
        >
          <Button icon={<UploadOutlined />} loading={upload.isPending}>
            {t("keep.attach")}
          </Button>
        </Upload>
        <Typography.Text type="secondary" style={{ fontSize: 12 }}>
          {t("keep.hint")}
        </Typography.Text>
      </Flex>
    </Modal>
  );
}
