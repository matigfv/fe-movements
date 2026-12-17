import { useState, useEffect, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { ThemeContext } from "@/apis/theme/ThemeContext";

const STORAGE_KEY = "theme";

function getInitialTheme(): boolean {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === "dark") return true;
  if (stored === "light") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [isDark, setIsDark] = useState<boolean>(getInitialTheme);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, isDark ? "dark" : "light");
    document.body.setAttribute("data-theme", isDark ? "dark" : "light");
  }, [isDark]);

  // Set initial data-theme attribute on mount
  useEffect(() => {
    document.body.setAttribute("data-theme", isDark ? "dark" : "light");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The new theme spreads like ink from whatever control was used.
  const toggleTheme = () => {
    const apply = () => setIsDark((prev) => !prev);
    if (
      !document.startViewTransition ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      apply();
      return;
    }

    const active = document.activeElement;
    const rect =
      active && active !== document.body
        ? (active.closest("label") ?? active).getBoundingClientRect()
        : null;
    // Safari doesn't focus clicked buttons: fall back to the top-right corner, where the toggles live.
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth;
    const y = rect ? rect.top + rect.height / 2 : 0;
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    document
      .startViewTransition(() => flushSync(apply))
      .ready.then(
        () =>
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${radius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 500,
              easing: "cubic-bezier(0.77, 0, 0.175, 1)",
              pseudoElement: "::view-transition-new(root)",
            },
          ),
        () => {}, // transition skipped (e.g. hidden tab): the theme is already applied
      );
  };

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
