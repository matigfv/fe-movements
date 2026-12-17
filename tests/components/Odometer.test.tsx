import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Odometer from "@/components/Odometer";

const digits = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLElement>(".odometer-digit"));

describe("Odometer", () => {
  it("keeps the DOM text equal to the value and points each column at its digit", () => {
    const { container, rerender } = render(<Odometer value="1.950,00" />);
    expect(screen.getByText("1.950,00")).toBeInTheDocument();
    expect(container.textContent).toBe("1.950,00");
    expect(digits(container).map((d) => d.style.getPropertyValue("--digit")).join("")).toBe(
      "195000",
    );

    const units = digits(container)[3];
    rerender(<Odometer value="12.958,00" />);
    // same node for the units digit, so it rolls instead of being swapped
    expect(digits(container)[4]).toBe(units);
  });
});
