import React, { useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { masterCompositionSchema } from '../../config/masterRegistry';
import { THEMES, oklchToRgba } from '../../config/themes';
import { easeOutSwiss, getCircularPhase } from '../../utils/loopMath';

export const bentoGridSchema = masterCompositionSchema.extend({
  columns: z.number().int().min(2).max(12).default(6),
  rows: z.number().int().min(2).max(12).default(4),
  borderRadius: z.number().min(0).max(64).default(16),
  staggerDelay: z.number().min(0).max(12).default(3),
  copySpaceCenter: z.boolean().default(true),
});

export type BentoGridProps = z.infer<typeof bentoGridSchema>;

interface BentoCellSpec {
  id: string;
  colStart: number;
  rowStart: number;
  colSpan: number;
  rowSpan: number;
  isCenterHero: boolean;
  splitAxis: 'none' | 'horizontal' | 'vertical';
  index: number;
}

const getCyclicSplitRatio = (localProgress: number): number => {
  const segment = Math.min(3, Math.floor(localProgress * 4));
  const t = easeOutSwiss((localProgress * 4) % 1);

  if (segment === 0) return 0.5 + 0.16 * t;
  if (segment === 1) return 0.66 - 0.16 * t;
  if (segment === 2) return 0.5 - 0.16 * t;
  return 0.34 + 0.16 * t;
};

export const BentoGridMaster: React.FC<BentoGridProps> = ({
  theme,
  columns,
  rows,
  borderRadius,
  staggerDelay,
  copySpaceCenter,
}) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const activeTheme = THEMES[theme];
  const unit = Math.min(width, height) / 1080;

  const isPortrait = height > width;
  const gridCols = isPortrait ? rows : columns;
  const gridRows = isPortrait ? columns : rows;

  const isArchitectural = borderRadius === 0;
  const margin = (isArchitectural ? 56 : 48) * unit;
  const gap = (isArchitectural ? 0 : 14) * unit;
  const radius = borderRadius * unit;
  const strokeWidth = (isArchitectural ? 1.75 : 1.5) * unit;

  const cells = useMemo<BentoCellSpec[]>(() => {
    const occupied = Array.from({ length: gridRows }, () =>
      Array<boolean>(gridCols).fill(false)
    );
    const result: BentoCellSpec[] = [];

    if (copySpaceCenter && gridCols >= 3 && gridRows >= 3) {
      const heroColSpan = gridCols >= 4 ? 2 : 1;
      const heroRowSpan = gridRows >= 4 ? 2 : 1;
      const heroColStart = Math.floor((gridCols - heroColSpan) / 2);
      const heroRowStart = Math.floor((gridRows - heroRowSpan) / 2);

      for (let r = heroRowStart; r < heroRowStart + heroRowSpan; r += 1) {
        for (let c = heroColStart; c < heroColStart + heroColSpan; c += 1) {
          occupied[r][c] = true;
        }
      }

      result.push({
        id: 'center-hero',
        colStart: heroColStart,
        rowStart: heroRowStart,
        colSpan: heroColSpan,
        rowSpan: heroRowSpan,
        isCenterHero: true,
        splitAxis: 'none',
        index: 0,
      });
    }

    let index = 1;
    for (let r = 0; r < gridRows; r += 1) {
      for (let c = 0; c < gridCols; c += 1) {
        if (occupied[r][c]) continue;

        const canMergeRight =
          c + 1 < gridCols &&
          !occupied[r][c + 1] &&
          (r + c) % 3 === 0;
        const canMergeDown =
          !canMergeRight &&
          r + 1 < gridRows &&
          !occupied[r + 1][c] &&
          (r * 2 + c) % 4 === 1;

        if (canMergeRight) {
          occupied[r][c] = true;
          occupied[r][c + 1] = true;
          result.push({
            id: `cell-${r}-${c}`,
            colStart: c,
            rowStart: r,
            colSpan: 2,
            rowSpan: 1,
            isCenterHero: false,
            splitAxis: 'horizontal',
            index,
          });
        } else if (canMergeDown) {
          occupied[r][c] = true;
          occupied[r + 1][c] = true;
          result.push({
            id: `cell-${r}-${c}`,
            colStart: c,
            rowStart: r,
            colSpan: 1,
            rowSpan: 2,
            isCenterHero: false,
            splitAxis: 'vertical',
            index,
          });
        } else {
          occupied[r][c] = true;
          result.push({
            id: `cell-${r}-${c}`,
            colStart: c,
            rowStart: r,
            colSpan: 1,
            rowSpan: 1,
            isCenterHero: false,
            splitAxis: 'none',
            index,
          });
        }
        index += 1;
      }
    }

    return result;
  }, [copySpaceCenter, gridCols, gridRows]);

  const usableWidth = width - margin * 2 - gap * (gridCols - 1);
  const usableHeight = height - margin * 2 - gap * (gridRows - 1);
  const cellWidth = usableWidth / gridCols;
  const cellHeight = usableHeight / gridRows;

  const { theta } = getCircularPhase(frame, durationInFrames);

  const bgColor = oklchToRgba(activeTheme.oklch.background);
  const surfaceColor = oklchToRgba(activeTheme.oklch.surface, isArchitectural ? 0.45 : 0.82);
  const gridStroke = oklchToRgba(
    activeTheme.oklch.gridLine,
    activeTheme.isDark ? 0.52 : 0.72
  );
  const accentStroke = oklchToRgba(
    activeTheme.oklch.accent,
    activeTheme.isDark ? 0.88 : 0.75
  );
  const highlightTint = oklchToRgba(
    activeTheme.oklch.highlight,
    activeTheme.isDark ? 0.16 : 0.55
  );

  return (
    <AbsoluteFill style={{ backgroundColor: bgColor }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <linearGradient id="bento-active-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop
              offset="0%"
              stopColor={oklchToRgba(
                activeTheme.oklch.primary,
                activeTheme.isDark ? 0.28 : 0.34
              )}
            />
            <stop
              offset="100%"
              stopColor={oklchToRgba(
                activeTheme.oklch.accent,
                activeTheme.isDark ? 0.18 : 0.22
              )}
            />
          </linearGradient>
        </defs>

        {cells.map((cell) => {
          const x = margin + cell.colStart * (cellWidth + gap);
          const y = margin + cell.rowStart * (cellHeight + gap);
          const w = cell.colSpan * cellWidth + (cell.colSpan - 1) * gap;
          const h = cell.rowSpan * cellHeight + (cell.rowSpan - 1) * gap;

          const delayedFrame =
            (((frame - cell.index * staggerDelay) % durationInFrames) +
              durationInFrames) %
            durationInFrames;
          const localProgress = delayedFrame / durationInFrames;

          const waveAngle =
            theta - ((cell.colStart / gridCols + cell.rowStart / gridRows) * Math.PI);
          const activeIntensity = Math.max(0, Math.cos(waveAngle));
          const isHighlighted = !cell.isCenterHero && activeIntensity > 0.58;

          const splitRatio =
            cell.splitAxis !== 'none' ? getCyclicSplitRatio(localProgress) : 0.5;
          const innerGap = isArchitectural ? 0 : 8 * unit;

          if (cell.isCenterHero) {
            const bracketLen = 22 * unit;
            const pad = 20 * unit;
            return (
              <g key={cell.id}>
                <rect
                  x={x}
                  y={y}
                  width={w}
                  height={h}
                  rx={radius}
                  fill={oklchToRgba(
                    activeTheme.oklch.background,
                    activeTheme.isDark ? 0.85 : 0.94
                  )}
                  stroke={gridStroke}
                  strokeWidth={strokeWidth}
                />
                <path
                  d={[
                    `M ${x + pad} ${y + pad + bracketLen} L ${x + pad} ${y + pad} L ${x + pad + bracketLen} ${y + pad}`,
                    `M ${x + w - pad - bracketLen} ${y + pad} L ${x + w - pad} ${y + pad} L ${x + w - pad} ${y + pad + bracketLen}`,
                    `M ${x + pad} ${y + h - pad - bracketLen} L ${x + pad} ${y + h - pad} L ${x + pad + bracketLen} ${y + h - pad}`,
                    `M ${x + w - pad - bracketLen} ${y + h - pad} L ${x + w - pad} ${y + h - pad} L ${x + w - pad} ${y + h - pad - bracketLen}`,
                  ].join(' ')}
                  fill="none"
                  stroke={accentStroke}
                  strokeWidth={strokeWidth * 1.1}
                  strokeOpacity={0.55 + 0.35 * Math.cos(theta)}
                />
              </g>
            );
          }

          if (cell.splitAxis === 'horizontal') {
            const firstW = (w - innerGap) * splitRatio;
            const secondW = w - innerGap - firstW;
            const secondX = x + firstW + innerGap;

            return (
              <g key={cell.id}>
                <rect
                  x={x}
                  y={y}
                  width={firstW}
                  height={h}
                  rx={radius}
                  fill={isHighlighted ? 'url(#bento-active-grad)' : surfaceColor}
                  stroke={isHighlighted ? accentStroke : gridStroke}
                  strokeWidth={strokeWidth}
                />
                <rect
                  x={secondX}
                  y={y}
                  width={secondW}
                  height={h}
                  rx={radius}
                  fill={surfaceColor}
                  stroke={gridStroke}
                  strokeWidth={strokeWidth}
                />
                <circle
                  cx={x + 18 * unit}
                  cy={y + 18 * unit}
                  r={3.5 * unit}
                  fill={accentStroke}
                  fillOpacity={0.35 + 0.65 * activeIntensity}
                />
              </g>
            );
          }

          if (cell.splitAxis === 'vertical') {
            const firstH = (h - innerGap) * splitRatio;
            const secondH = h - innerGap - firstH;
            const secondY = y + firstH + innerGap;

            return (
              <g key={cell.id}>
                <rect
                  x={x}
                  y={y}
                  width={w}
                  height={firstH}
                  rx={radius}
                  fill={isHighlighted ? 'url(#bento-active-grad)' : surfaceColor}
                  stroke={isHighlighted ? accentStroke : gridStroke}
                  strokeWidth={strokeWidth}
                />
                <rect
                  x={x}
                  y={secondY}
                  width={w}
                  height={secondH}
                  rx={radius}
                  fill={surfaceColor}
                  stroke={gridStroke}
                  strokeWidth={strokeWidth}
                />
                <line
                  x1={x + 16 * unit}
                  y1={secondY + secondH - 16 * unit}
                  x2={x + 42 * unit}
                  y2={secondY + secondH - 16 * unit}
                  stroke={accentStroke}
                  strokeWidth={strokeWidth * 1.25}
                  strokeOpacity={0.3 + 0.6 * activeIntensity}
                />
              </g>
            );
          }

          return (
            <g key={cell.id}>
              <rect
                x={x}
                y={y}
                width={w}
                height={h}
                rx={radius}
                fill={isHighlighted ? 'url(#bento-active-grad)' : surfaceColor}
                stroke={isHighlighted ? accentStroke : gridStroke}
                strokeWidth={strokeWidth}
              />
              {isHighlighted && (
                <rect
                  x={x + 6 * unit}
                  y={y + 6 * unit}
                  width={w - 12 * unit}
                  height={h - 12 * unit}
                  rx={Math.max(0, radius - 4 * unit)}
                  fill="none"
                  stroke={highlightTint}
                  strokeWidth={strokeWidth * 0.75}
                />
              )}
              <circle
                cx={x + w - 18 * unit}
                cy={y + 18 * unit}
                r={3 * unit}
                fill={isHighlighted ? accentStroke : gridStroke}
                fillOpacity={0.45 + 0.45 * activeIntensity}
              />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

