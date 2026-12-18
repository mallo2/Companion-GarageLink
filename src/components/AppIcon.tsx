import type { ReactNode } from "react";
import type { ColorValue, StyleProp, ViewStyle } from "react-native";
import Svg, { Circle, Line, Path, Rect } from "react-native-svg";

export type AppIconName =
  | "bell"
  | "particles"
  | "server"
  | "signal"
  | "thermometer"
  | "tools"
  | "weight";

type AppIconProps = {
  name: AppIconName;
  color: ColorValue;
  size?: number;
  style?: StyleProp<ViewStyle>;
};

const ICON_SHAPES: Record<AppIconName, ReactNode> = {
  bell: (
    <>
      <Path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
      <Path d="M10 21h4" />
    </>
  ),
  particles: (
    <>
      <Path d="M12.8 19.6A2 2 0 1 0 14 16H2" />
      <Path d="M17.5 8.5A2.5 2.5 0 1 1 19 13H2" />
      <Path d="M9.8 4.4A2 2 0 1 1 11 8H2" />
    </>
  ),
  server: (
    <>
      <Rect width="20" height="8" x="2" y="2" rx="2" ry="2" />
      <Rect width="20" height="8" x="2" y="14" rx="2" ry="2" />
      <Line x1="6" x2="6.01" y1="6" y2="6" />
      <Line x1="6" x2="6.01" y1="18" y2="18" />
    </>
  ),
  signal: (
    <>
      <Path d="M4.9 16.1C1 12.2 1 5.8 4.9 1.9" />
      <Path d="M7.8 4.7a6.14 6.14 0 0 0-.8 7.5" />
      <Circle cx="12" cy="9" r="2" />
      <Path d="M16.2 4.8c2 2 2.26 5.11.8 7.47" />
      <Path d="M19.1 1.9a9.96 9.96 0 0 1 0 14.1" />
      <Path d="M9.5 18h5" />
      <Path d="m8 22 4-11 4 11" />
    </>
  ),
  thermometer: <Path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z" />,
  tools: (
    <Path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94Z" />
  ),
  weight: (
    <>
      <Circle cx="12" cy="5" r="3" />
      <Path d="M6.5 8a2 2 0 0 0-1.905 1.46L2.1 18.5A2 2 0 0 0 4 21h16a2 2 0 0 0 1.925-2.54L19.4 9.5A2 2 0 0 0 17.5 8Z" />
    </>
  ),
};

export function AppIcon({ name, color, size = 22, style }: Readonly<AppIconProps>) {
  const strokeWidth = size <= 17 ? 2.15 : 1.9;
  const iconProps = {
    fill: "none",
    stroke: color,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeWidth,
  };

  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      style={style}
      {...iconProps}
    >
      {ICON_SHAPES[name]}
    </Svg>
  );
}
