import React from "react";
import { Svg, Line, G } from "@react-pdf/renderer";
import { CellStyle, PatternSize } from "@/store/useConfigStore";

interface PatternProps {
  type: CellStyle;
  size: PatternSize;
  color: string;
  width: number;
  height: number;
}

export const CellPattern = React.memo(
  ({ type, size, color, width, height }: PatternProps) => {
    if (type === "blank") return null;

    // Настройка шага
    let step = 20;
    if (size === "small") step = 10;
    if (size === "large") step = 30;

    // Цвет линий (бледный)
    const strokeColor = color;
    const strokeWidth = 0.5;
    const opacity = 0.3;

    return (
      <Svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ position: "absolute", top: 0, left: 0 }}
      >
        <G opacity={opacity}>
          {/* === ЛИНИИ (LINES) или КЛЕТКА (GRID) === */}
          {(type === "lines" || type === "grid") &&
            Array.from({ length: Math.ceil(height / step) }).map((_, i) => (
              <Line
                key={`h-${i}`}
                x1="0"
                y1={i * step}
                x2={width}
                y2={i * step}
                stroke={strokeColor}
                strokeWidth={strokeWidth}
              />
            ))}

          {/* Только для КЛЕТКИ: Вертикальные линии */}
          {type === "grid" &&
            Array.from({ length: Math.ceil(width / step) }).map((_, i) => (
              <Line
                key={`v-${i}`}
                x1={i * step}
                y1="0"
                x2={i * step}
                y2={height}
                stroke={strokeColor}
                strokeWidth={strokeWidth}
              />
            ))}

          {/* === ТОЧКИ (DOTS) === */}
          {type === "dots" &&
            Array.from({ length: Math.ceil(height / step) }).map((_, i) => (
              <Line
                key={`d-${i}`}
                x1="0"
                y1={i * step}
                x2={width}
                y2={i * step}
                stroke={strokeColor}
                strokeWidth={1.5}
                strokeLinecap="round" // Делает штрих круглым
                strokeDasharray={`0.1, ${step}`} // ИСПРАВЛЕНИЕ: 0.1 вместо 0, чтобы pdfkit не падал
              />
            ))}
        </G>
      </Svg>
    );
  },
);

CellPattern.displayName = "CellPattern";
