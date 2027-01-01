import i18next from "i18next";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DECODE_MS, decodeOnLanguageChange } from "@/utils/decodeOnLanguageChange";

describe("decodeOnLanguageChange", () => {
  let stop: () => void;
  const instance = i18next.createInstance();
  const text = (id: string) => document.getElementById(id)!.firstChild as Text;
  const switchTo = () => instance.emit("languageChanged", "en");

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance"] });
    document.body.innerHTML =
      '<p id="title">Iniciar sesión</p><p id="amount">1.234</p><p role="status" id="live">Guardado</p>';
    stop = decodeOnLanguageChange(instance);
  });

  afterEach(() => {
    stop();
    vi.useRealTimers();
    vi.restoreAllMocks();
    document.body.innerHTML = "";
  });

  it("scrambles only the texts that changed and then settles on them", () => {
    switchTo();
    text("title").data = "Log in";
    text("live").data = "Saved";

    vi.advanceTimersByTime(100);

    expect(text("title").data).not.toBe("Log in");
    expect(text("title").data).toHaveLength("Log in".length);
    expect(text("amount").data).toBe("1.234");
    expect(text("live").data).toBe("Saved");

    vi.advanceTimersByTime(DECODE_MS);

    expect(text("title").data).toBe("Log in");
  });

  it("leaves alone a text that the app updates mid effect", () => {
    switchTo();
    text("title").data = "Log in";
    vi.advanceTimersByTime(100);

    text("title").data = "Loading";
    vi.advanceTimersByTime(DECODE_MS);

    expect(text("title").data).toBe("Loading");
  });

  it("does nothing when the user prefers reduced motion", () => {
    vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);

    switchTo();
    text("title").data = "Log in";
    vi.advanceTimersByTime(100);

    expect(text("title").data).toBe("Log in");
  });
});
