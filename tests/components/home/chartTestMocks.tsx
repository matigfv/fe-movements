import type { ReactNode } from "react";

const passthrough = ({ children }: { children?: ReactNode }) => <div>{children}</div>;

export const rechartsStub = {
  ResponsiveContainer: passthrough,
  PieChart: passthrough,
  LineChart: passthrough,
  Pie: passthrough,
  Cell: ({ fill }: { fill?: string }) => <i data-testid="cell" data-fill={fill} />,
  Legend: () => null,
  Line: ({ dataKey, stroke }: { dataKey: string; stroke?: string }) => (
    <i data-testid={`line-${dataKey}`} data-stroke={stroke} />
  ),
  usePlotArea: () => ({ x: 0, y: 0, width: 500, height: 300 }),
  useXAxisScale: () => () => 400,
  useYAxisScale: () => (v: number) => 300 - v / 10,
  CartesianGrid: () => null,
  ReferenceLine: () => null,
  XAxis: () => null,
  YAxis: () => null,
  Tooltip: ({
    formatter,
  }: {
    formatter: (v: number, n: string, item: { dataKey: string }) => unknown;
  }) => (
    <div data-testid="tooltip">
      {String(formatter(1234, "Hogar", { dataKey: "EUR_spent" }))}
    </div>
  ),
};
