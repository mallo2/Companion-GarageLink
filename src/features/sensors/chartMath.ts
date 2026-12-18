export const CHART_INSET = 8;
export const CHART_TICK_LENGTH = 4;

export type ChartScale = {
  minimum: number;
  maximum: number;
  flat: boolean;
};

export function getChartScale(values: readonly number[]): ChartScale {
  const minimum = Math.min(...values);
  const maximum = Math.max(...values);
  return { minimum, maximum, flat: minimum === maximum };
}

export function getChartValueY(
  value: number,
  scale: ChartScale,
  height: number,
): number {
  if (scale.flat) return height / 2;
  const fraction = (scale.maximum - value) / (scale.maximum - scale.minimum);
  return CHART_INSET + fraction * (height - 2 * CHART_INSET);
}

export function getChartIndexX(
  index: number,
  lastIndex: number,
  width: number,
): number {
  const endX = width - CHART_INSET;
  return CHART_INSET + (index / lastIndex) * (endX - CHART_INSET);
}

export function getChartIndexFromX(
  x: number,
  plotWidth: number,
  lastIndex: number,
): number {
  const fraction = Math.max(
    0,
    Math.min(1, (x - CHART_INSET) / (plotWidth - 2 * CHART_INSET)),
  );
  return Math.round(fraction * lastIndex);
}

export function getChartGuides(height: number, flat: boolean): number[] {
  return flat ? [height / 2] : [CHART_INSET, height / 2, height - CHART_INSET];
}
