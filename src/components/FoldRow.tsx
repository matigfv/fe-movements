import type { ReactNode } from "react";

interface FoldRowProps {
  folded: boolean;
  /** Flex gap of the parent list, so it closes together with the row. */
  gap?: number;
  children: ReactNode;
}

export default function FoldRow({ folded, gap = 0, children }: FoldRowProps) {
  return (
    <div
      className={folded ? "fold-row fold-row-closed" : "fold-row"}
      style={folded && gap ? { marginBottom: -gap } : undefined}
    >
      <div inert={folded}>{children}</div>
    </div>
  );
}
