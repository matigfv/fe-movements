import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/es";

dayjs.extend(relativeTime);
dayjs.locale("es");

import "@testing-library/jest-dom";
import { act } from "@testing-library/react";
import { message, notification } from "antd";
import { afterAll, afterEach, vi } from "vitest";
import i18n from "../src/i18n/config";

await i18n.changeLanguage("es");

Object.defineProperty(window, "env", {
  value: {
    backend: {
      api: "http://localhost:8080",
      websocketUrl: "http://localhost:8080",
    },
    keycloak: {
      clientId: "test-client",
      realm: "test-realm",
      url: "http://localhost:8180",
    },
  },
  writable: true,
});

global.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
};

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }),
});

afterEach(async () => {
  if (
    typeof document === "undefined" ||
    !document.querySelector(".ant-notification, .ant-message")
  ) {
    return;
  }
  await act(async () => {
    notification.destroy();
    message.destroy();
    if (!vi.isFakeTimers()) await new Promise((resolve) => setTimeout(resolve, 100));
  });
});

afterAll(async () => {
  if (vi.isFakeTimers()) return;
  await new Promise((resolve) => setTimeout(resolve, 100));
});
