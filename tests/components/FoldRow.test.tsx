import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import FoldRow from "@/components/FoldRow";

describe("FoldRow", () => {
  it("closes the row, its list gap and takes it out of the tab order", () => {
    const { container, rerender } = render(
      <FoldRow folded={false} gap={10}>
        <button>row</button>
      </FoldRow>,
    );
    const row = container.firstElementChild as HTMLElement;
    expect(row).not.toHaveClass("fold-row-closed");

    rerender(
      <FoldRow folded gap={10}>
        <button>row</button>
      </FoldRow>,
    );
    expect(row).toHaveClass("fold-row-closed");
    expect(row.style.marginBottom).toBe("-10px");
    expect(screen.getByText("row").parentElement).toHaveAttribute("inert");
  });
});
