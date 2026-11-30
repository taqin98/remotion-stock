import React, { useId, useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { masterCompositionSchema } from '../../config/masterRegistry';
import { THEMES, oklchToRgba } from '../../config/themes';
import { getCircularPhase } from '../../utils/loopMath';

export const blueprintSchema = masterCompositionSchema.extend({
  gridSpacing: z.number().min(32).max(200).default(80),
  crosshairStyle: z
    .enum(['plus', 'target', 'cross', 'dot'])
    .default('plus'),
  scanLineEnabled: z.boolean().default(true),
  density: z.enum(['low', 'medium', 'high']).default('medium'),
});

export type BlueprintProps = z.infer<typeof blueprintSchema>;

const DENSITY_FACTOR: Record<BlueprintProps['density'], number> = {
  low: 0.55,
  medium: 0.78,
  high: 1.0,
};

export const BlueprintMaster: React.FC<BlueprintProps> = ({
  theme,
  gridSpacing,
  crosshairStyle,
  scanLineEnabled,
  density,
}) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const scanGradId = `bp-scan-grad-${useId().replace(/:/g, '')}`;
  const activeTheme = THEMES[theme];
  const unit = Math.min(width, height) / 1080;

  const { progress, theta } = getCircularPhase(frame, durationInFrames);
  const densityAlpha = DENSITY_FACTOR[density];

  const majorStep = gridSpacing * unit;
  const minorStep = majorStep / 4;
  const cx = width / 2;
  const cy = height / 2;

  const gridData = useMemo(() => {
    const verticalMajor: number[] = [];
    const horizontalMajor: number[] = [];
    const majorSegments: string[] = [];
    const minorSegments: string[] = [];

    const maxMajorX = Math.ceil((width / 2 + majorStep) / majorStep);
    const maxMajorY = Math.ceil((height / 2 + majorStep) / majorStep);

    for (let stepIdx = 0; stepIdx <= maxMajorX; stepIdx += 1) {
      const dx = stepIdx * majorStep;
      const xPos = cx + dx;
      verticalMajor.push(xPos);
      majorSegments.push(`M ${xPos.toFixed(2)} 0 V ${height}`);
      if (stepIdx > 0) {
        const xNeg = cx - dx;
        verticalMajor.push(xNeg);
        majorSegments.push(`M ${xNeg.toFixed(2)} 0 V ${height}`);
      }
    }

    for (let stepIdx = 0; stepIdx <= maxMajorY; stepIdx += 1) {
      const dy = stepIdx * majorStep;
      const yPos = cy + dy;
      horizontalMajor.push(yPos);
      majorSegments.push(`M 0 ${yPos.toFixed(2)} H ${width}`);
      if (stepIdx > 0) {
        const yNeg = cy - dy;
        horizontalMajor.push(yNeg);
        majorSegments.push(`M 0 ${yNeg.toFixed(2)} H ${width}`);
      }
    }

    const maxMinorX = maxMajorX * 4;
    const maxMinorY = maxMajorY * 4;

    for (let stepIdx = 1; stepIdx <= maxMinorX; stepIdx += 1) {
      if (stepIdx % 4 === 0) continue;
      const dx = stepIdx * minorStep;
      minorSegments.push(`M ${(cx + dx).toFixed(2)} 0 V ${height}`);
      minorSegments.push(`M ${(cx - dx).toFixed(2)} 0 V ${height}`);
    }

    for (let stepIdx = 1; stepIdx <= maxMinorY; stepIdx += 1) {
      if (stepIdx % 4 === 0) continue;
      const dy = stepIdx * minorStep;
      minorSegments.push(`M 0 ${(cy + dy).toFixed(2)} H ${width}`);
      minorSegments.push(`M 0 ${(cy - dy).toFixed(2)} H ${width}`);
    }

    const intersections: Array<{ x: number; y: number; distNorm: number }> = [];
    const maxDist = Math.hypot(cx, cy);
    for (const x of verticalMajor) {
      if (x < 0 || x > width) continue;
      for (const y of horizontalMajor) {
        if (y < 0 || y > height) continue;
        intersections.push({
          x,
          y,
          distNorm: Math.hypot(x - cx, y - cy) / Math.max(1, maxDist),
        });
      }
    }

    return {
      majorGridPath: majorSegments.join(' '),
      minorGridPath: minorSegments.join(' '),
      intersections,
    };
  }, [cx, cy, height, majorStep, minorStep, width]);

  const bgColor = oklchToRgba(activeTheme.oklch.background);
  const majorLineColor = oklchToRgba(
    activeTheme.oklch.gridLine,
    (activeTheme.isDark ? 0.34 : 0.45) * densityAlpha
  );
  const minorLineColor = oklchToRgba(
    activeTheme.oklch.gridLine,
    (activeTheme.isDark ? 0.14 : 0.18) * densityAlpha
  );
  const accentColor = oklchToRgba(
    activeTheme.oklch.accent,
    activeTheme.isDark ? 0.86 : 0.72
  );
  const primaryColor = oklchToRgba(
    activeTheme.oklch.primary,
    activeTheme.isDark ? 0.7 : 0.65
  );

  // Smooth C1-continuous draw-hold-retract progression returning cleanly to 0 at loop end.
  const drawCycle = 0.5 - 0.5 * Math.cos(theta);
  const dashOffsetA = (1 - drawCycle) * 1000;

  const isPortrait = height > width;
  const scanPos = isPortrait ? progress * height : progress * width;
  const scanEdgeFade = Math.sin(progress * Math.PI);

  const compassRadiusA = Math.min(width, height) * 0.34;
  const compassRadiusB = Math.min(width, height) * 0.24;
  const strokeMain = 1.6 * unit;
  const strokeThin = 1.2 * unit;
  const markerSize = 7 * unit;

  const margin = 44 * unit;
  const tickCount = 24;

  return (
    <AbsoluteFill style={{ backgroundColor: bgColor }}>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        shapeRendering="geometricPrecision"
      >
        <defs>
          <linearGradient
            id={scanGradId}
            x1="0%"
            y1="0%"
            x2={isPortrait ? '0%' : '100%'}
            y2={isPortrait ? '100%' : '0%'}
          >
            <stop offset="0%" stopColor={accentColor} stopOpacity={0} />
            <stop offset="50%" stopColor={accentColor} stopOpacity={0.28} />
            <stop offset="100%" stopColor={accentColor} stopOpacity={0} />
          </linearGradient>
        </defs>

        {/* Minor subdivision grid */}
        <path
          d={gridData.minorGridPath}
          fill="none"
          stroke={minorLineColor}
          strokeWidth={strokeThin * 0.8}
        />

        {/* Major coordinate grid */}
        <path
          d={gridData.majorGridPath}
          fill="none"
          stroke={majorLineColor}
          strokeWidth={strokeThin}
        />

        {/* Intersection markers */}
        <g>
          {gridData.intersections.map((pt, idx) => {
            const pulse =
              0.38 +
              0.62 *
                (0.5 + 0.5 * Math.cos(theta - pt.distNorm * Math.PI * 2));

            if (crosshairStyle === 'dot') {
              return (
                <circle
                  key={`pt-${idx}`}
                  cx={pt.x}
                  cy={pt.y}
                  r={2.5 * unit}
                  fill={primaryColor}
                  fillOpacity={pulse * densityAlpha}
                />
              );
            }

            if (crosshairStyle === 'cross') {
              const s = markerSize * 0.72;
              return (
                <path
                  key={`pt-${idx}`}
                  d={`M ${pt.x - s} ${pt.y - s} L ${pt.x + s} ${pt.y + s} M ${pt.x + s} ${pt.y - s} L ${pt.x - s} ${pt.y + s}`}
                  stroke={primaryColor}
                  strokeWidth={strokeThin}
                  strokeOpacity={pulse * densityAlpha}
                />
              );
            }

            if (crosshairStyle === 'target') {
              return (
                <g
                  key={`pt-${idx}`}
                  stroke={accentColor}
                  strokeWidth={strokeThin}
                  strokeOpacity={pulse * 0.85}
                  fill="none"
                >
                  <circle cx={pt.x} cy={pt.y} r={markerSize * 0.65} />
                  <path
                    d={`M ${pt.x - markerSize} ${pt.y} L ${pt.x + markerSize} ${pt.y} M ${pt.x} ${pt.y - markerSize} L ${pt.x} ${pt.y + markerSize}`}
                  />
                </g>
              );
            }

            return (
              <path
                key={`pt-${idx}`}
                d={`M ${pt.x - markerSize} ${pt.y} L ${pt.x + markerSize} ${pt.y} M ${pt.x} ${pt.y - markerSize} L ${pt.x} ${pt.y + markerSize}`}
                stroke={primaryColor}
                strokeWidth={strokeThin * 1.1}
                strokeOpacity={pulse * densityAlpha}
              />
            );
          })}
        </g>

        {/* Synchronized rotating compass / protractor rings */}
        <g transform={`translate(${cx}, ${cy})`}>
          <circle
            r={compassRadiusA}
            fill="none"
            stroke={primaryColor}
            strokeWidth={strokeMain}
            strokeDasharray={`${14 * unit} ${10 * unit}`}
            strokeOpacity={0.55}
            transform={`rotate(${progress * 360})`}
          />
          <circle
            r={compassRadiusB}
            fill="none"
            stroke={accentColor}
            strokeWidth={strokeMain}
            strokeDasharray={`${42 * unit} ${16 * unit} ${8 * unit} ${16 * unit}`}
            strokeOpacity={0.62}
            transform={`rotate(${-progress * 360})`}
          />
          <path
            d={`M ${-compassRadiusA * 1.15} 0 L ${-compassRadiusB * 0.72} 0 M ${compassRadiusB * 0.72} 0 L ${compassRadiusA * 1.15} 0 M 0 ${-compassRadiusA * 1.15} L 0 ${-compassRadiusB * 0.72} M 0 ${compassRadiusB * 0.72} L 0 ${compassRadiusA * 1.15}`}
            stroke={accentColor}
            strokeWidth={strokeMain}
            strokeOpacity={0.45}
          />
        </g>

        {/* Animated architectural dimension framing */}
        <g fill="none" stroke={accentColor} strokeWidth={strokeMain}>
          <rect
            x={margin}
            y={margin}
            width={width - margin * 2}
            height={height - margin * 2}
            pathLength={1000}
            strokeDasharray="1000 1004"
            strokeDashoffset={dashOffsetA}
            strokeOpacity={drawCycle <= 0.001 ? 0 : 0.58}
          />
          <path
            d={`M ${margin + 36 * unit} ${margin + 36 * unit} L ${margin + 220 * unit} ${margin + 36 * unit} M ${width - margin - 220 * unit} ${height - margin - 36 * unit} L ${width - margin - 36 * unit} ${height - margin - 36 * unit}`}
            pathLength={1000}
            strokeDasharray="1000 1004"
            strokeDashoffset={dashOffsetA}
            strokeOpacity={drawCycle <= 0.001 ? 0 : 0.75}
          />
          {Array.from({ length: tickCount + 1 }, (_, i) => {
            const x = margin + ((width - margin * 2) * i) / tickCount;
            const tickH = i % 4 === 0 ? 16 * unit : 8 * unit;
            return (
              <g key={`tick-${i}`} strokeOpacity={0.45}>
                <line x1={x} y1={margin} x2={x} y2={margin + tickH} />
                <line
                  x1={x}
                  y1={height - margin}
                  x2={x}
                  y2={height - margin - tickH}
                />
              </g>
            );
          })}
        </g>

        {/* Optional seamless technical scan beam */}
        {scanLineEnabled && (
          <g opacity={scanEdgeFade}>
            {isPortrait ? (
              <>
                <rect
                  x={0}
                  y={scanPos - 45 * unit}
                  width={width}
                  height={90 * unit}
                  fill={`url(#${scanGradId})`}
                />
                <line
                  x1={0}
                  y1={scanPos}
                  x2={width}
                  y2={scanPos}
                  stroke={accentColor}
                  strokeWidth={strokeMain * 1.2}
                />
              </>
            ) : (
              <>
                <rect
                  x={scanPos - 55 * unit}
                  y={0}
                  width={110 * unit}
                  height={height}
                  fill={`url(#${scanGradId})`}
                />
                <line
                  x1={scanPos}
                  y1={0}
                  x2={scanPos}
                  y2={height}
                  stroke={accentColor}
                  strokeWidth={strokeMain * 1.2}
                />
              </>
            )}
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};

