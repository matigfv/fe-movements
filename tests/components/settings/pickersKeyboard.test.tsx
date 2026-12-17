import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ColorPicker } from "@/components/settings/ColorPicker";

describe("ColorPicker con teclado", () => {
  it("cada color es un botón enfocable que se elige con Enter", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ColorPicker value={undefined} onChange={onChange} />);

    await user.tab();
    expect(screen.getAllByRole("button")[0]).toHaveFocus();
    await user.keyboard("{Enter}");

    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
