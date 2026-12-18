import {
  CHART_INSET,
  getChartGuides,
  getChartIndexFromX,
  getChartIndexX,
  getChartScale,
  getChartValueY,
} from "../src/features/sensors/chartMath";

test("maps readings to the chart plot area", () => {
  const scale = getChartScale([10, 20, 30]);

  expect(scale).toEqual({ minimum: 10, maximum: 30, flat: false });
  expect(getChartValueY(30, scale, 100)).toBe(CHART_INSET);
  expect(getChartValueY(20, scale, 100)).toBe(50);
  expect(getChartValueY(10, scale, 100)).toBe(100 - CHART_INSET);
});

test("centers a flat series and uses a single guide", () => {
  const scale = getChartScale([7, 7, 7]);

  expect(scale).toEqual({ minimum: 7, maximum: 7, flat: true });
  expect(getChartValueY(7, scale, 100)).toBe(50);
  expect(getChartGuides(100, true)).toEqual([50]);
  expect(getChartGuides(100, false)).toEqual([CHART_INSET, 50, 100 - CHART_INSET]);
});

test("maps horizontal positions to reading indices and clamps outside the plot", () => {
  expect(getChartIndexX(0, 4, 108)).toBe(8);
  expect(getChartIndexX(4, 4, 108)).toBe(100);
  expect(getChartIndexFromX(8, 108, 4)).toBe(0);
  expect(getChartIndexFromX(54, 108, 4)).toBe(2);
  expect(getChartIndexFromX(100, 108, 4)).toBe(4);
  expect(getChartIndexFromX(-50, 108, 4)).toBe(0);
  expect(getChartIndexFromX(500, 108, 4)).toBe(4);
});
