import type { TFunction } from "i18next";
import { getExpenseApi } from "@/apis/movement/MovementApi";
import type { MovementFilters } from "@/routes/movements";
import { getTypeEnumLabel, type TypeEnum } from "@/enums/TypeEnum";
import type { Movement } from "@/models/Movement";

const PAGE_SIZE = 200;

async function fetchAllMovements(filters: MovementFilters): Promise<Movement[]> {
  const all: Movement[] = [];
  let page = 0;

  while (true) {
    const response = await getExpenseApi({ page, size: PAGE_SIZE, filters });
    all.push(...response.content);
    if (response.last) break;
    page += 1;
  }

  return all;
}

function csvEscape(value: string) {
  return /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

function toExportRows(movements: Movement[], t: TFunction): { header: string[]; rows: string[][] } {
  const typeEnumLabel = getTypeEnumLabel(t);
  const header = [
    t("movements.csvHeaders.date"),
    t("movements.csvHeaders.description"),
    t("movements.csvHeaders.type"),
    t("movements.csvHeaders.category"),
    t("movements.csvHeaders.bank"),
    t("movements.csvHeaders.currency"),
    t("movements.csvHeaders.amount"),
    t("movements.csvHeaders.installment"),
  ];
  const rows = movements.map((movement) => [
    movement.date,
    movement.description,
    typeEnumLabel[movement.type as TypeEnum] ?? movement.type,
    movement.categories.map((c) => c.description).join(" / "),
    movement.bank,
    movement.currency?.symbol ?? "",
    String(movement.amount),
    movement.cuotasTotales ? `${movement.cuotaActual}/${movement.cuotasTotales}` : "",
  ]);

  return { header, rows };
}

function toCsv(movements: Movement[], t: TFunction) {
  const { header, rows } = toExportRows(movements, t);

  return "﻿" + [header, ...rows].map((row) => row.map(csvEscape).join(",")).join("\n");
}

async function toPdf(movements: Movement[], t: TFunction): Promise<Blob> {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);
  const { header, rows } = toExportRows(movements, t);

  const doc = new jsPDF({ orientation: "landscape", unit: "pt" });
  doc.setFontSize(14);
  doc.text(t("movements.pdfTitle"), 40, 36);
  doc.setFontSize(9);
  doc.setTextColor(120);
  doc.text(new Date().toLocaleDateString(), 40, 52);

  autoTable(doc, {
    startY: 64,
    head: [header],
    body: rows,
    styles: { fontSize: 8, cellPadding: 5 },
    headStyles: { fillColor: [22, 119, 255] },
    columnStyles: { 7: { cellWidth: 50 } },
  });

  return doc.output("blob");
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export async function exportMovementsToCsv(filters: MovementFilters, t: TFunction): Promise<number> {
  const movements = await fetchAllMovements(filters);
  if (movements.length === 0) return 0;

  downloadBlob(new Blob([toCsv(movements, t)], { type: "text/csv;charset=utf-8" }), `movimientos-${Date.now()}.csv`);
  return movements.length;
}

export async function exportMovementsToPdf(filters: MovementFilters, t: TFunction): Promise<number> {
  const movements = await fetchAllMovements(filters);
  if (movements.length === 0) return 0;

  downloadBlob(await toPdf(movements, t), `movimientos-${Date.now()}.pdf`);
  return movements.length;
}
