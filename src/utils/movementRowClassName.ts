import type { FormattedMovement } from "@/components/movements/tables/types";

export function movementRowClassName(record: FormattedMovement, animateEntrance: boolean) {
  const classes = [animateEntrance && "list-row-enter", record.isHighlighted && "row-highlighted"];
  return classes.filter(Boolean).join(" ") || undefined;
}
