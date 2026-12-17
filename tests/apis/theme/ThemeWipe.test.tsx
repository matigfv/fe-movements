import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useTheme } from "@/apis/theme/ThemeContext";
import { ThemeProvider } from "@/apis/theme/ThemeProvider";

function Toggle() {
  const { toggleTheme } = useTheme();
  return <button onClick={toggleTheme}>toggle</button>;
}

describe("ThemeProvider wipe", () => {
  afterEach(() => {
    Reflect.deleteProperty(document, "startViewTransition");
    Reflect.deleteProperty(document.documentElement, "animate");
    localStorage.clear();
  });

  it("switches inside a view transition and grows a circle over the new theme", async () => {
    localStorage.setItem("theme", "light");
    const animate = vi.fn();
    const start = vi.fn((update: () => void) => {
      update();
      // the new theme must be in the DOM when the browser takes its snapshot
      expect(document.body.getAttribute("data-theme")).toBe("dark");
      return { ready: Promise.resolve() };
    });
    Object.assign(document, { startViewTransition: start });
    Object.assign(document.documentElement, { animate });

    render(
      <ThemeProvider>
        <Toggle />
      </ThemeProvider>,
    );
    await userEvent.click(screen.getByRole("button", { name: "toggle" }));

    expect(start).toHaveBeenCalledOnce();
    expect(animate).toHaveBeenCalledWith(
      { clipPath: [expect.stringMatching(/^circle\(0px/), expect.any(String)] },
      expect.objectContaining({ pseudoElement: "::view-transition-new(root)" }),
    );
  });
});
