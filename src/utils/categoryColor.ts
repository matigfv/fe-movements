export const buildCategoryColorMap = (
  names: string[],
  palette: string[],
): Record<string, string> =>
  Object.fromEntries(
    [...new Set(names)]
      .sort((a, b) => a.localeCompare(b))
      .map((name, i) => [name, palette[i % palette.length]]),
  );
