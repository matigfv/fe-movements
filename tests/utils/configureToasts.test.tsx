import { notification } from "antd";
import { act, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { configureToasts } from "@/utils/configureToasts";

describe("configureToasts", () => {
  it("piles notifications up from the second one", async () => {
    configureToasts();
    act(() => {
      notification.open({ title: "first", duration: 0 });
      notification.open({ title: "second", duration: 0 });
    });
    await screen.findByText("second");

    const list = document.querySelector(".ant-notification-stack");
    expect(list).not.toBeNull();
    expect(list?.className).not.toContain("stack-expanded");
  });
});
