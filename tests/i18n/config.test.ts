import dayjs from "dayjs";
import { afterAll, describe, expect, it } from "vitest";
import i18n from "@/i18n/config";

describe("i18n config", () => {
  const initial = i18n.language;
  afterAll(() => i18n.changeLanguage(initial));

  it("formats dates in the selected language", async () => {
    await i18n.changeLanguage("en");
    expect(dayjs("2027-01-15").format("MMMM")).toBe("January");

    await i18n.changeLanguage("es");
    expect(dayjs("2027-01-15").format("MMMM")).toBe("enero");
  });
});
