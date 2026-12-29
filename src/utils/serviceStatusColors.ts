import type { GlobalToken } from "antd";

export interface ServiceStatusStyles {
  cardBg: string;
  cardBorder: string;
  labelColor: string;
  amountColor: string;
}

export function getServiceStatusStyles(
  token: GlobalToken,
  isPaid: boolean,
): ServiceStatusStyles {
  return {
    cardBg: token.colorBgContainer,
    cardBorder: token.colorBorderSecondary,
    labelColor: isPaid ? token.green8 : token.orange8,
    amountColor: isPaid ? token.colorTextSecondary : token.orange8,
  };
}
