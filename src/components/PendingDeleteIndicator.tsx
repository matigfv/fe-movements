import { Spin } from "antd";
import LoadingOutlined from "@ant-design/icons/LoadingOutlined";

export default function PendingDeleteIndicator() {
  return (
    <Spin
      size="small"
      indicator={<LoadingOutlined spin />}
      style={{ position: "absolute", top: 10, right: 10, zIndex: 1 }}
    />
  );
}
