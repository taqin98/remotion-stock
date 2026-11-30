import React, { useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { masterCompositionSchema } from '../../config/masterRegistry';
import { THEMES, oklchToRgba } from '../../config/themes';
import { easeOutSwiss, getCircularPhase } from '../../utils/loopMath';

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
    const verticalMinor: number[] = [];
    const horizontalMinor: number[] = [];

    const maxHalfW = width / 2 + majorStep;
    const maxHalfH = height / 2 + majorStep;

    for (let dx = 0; dx <= maxHalfW; dx += majorStep) {
      verticalMajor.push(cx + dx);
      if (dx > 0) verticalMajor.push(cx - dx);
    }
    for (let dy = 0; dy <= maxHalfH; dy += majorStep) {
      horizontalMajor.push(cy + dy);
      if (dy > 0) horizontalMajor.push(cy - dy);
    }

    for (let dx = 0; dx <= maxHalfW; dx += minorStep) {
      verticalMinor.push(cx + dx);
      if (dx > 0) verticalMinor.push(cx - dx);
    }
    for (let dy = 0; dy <= maxHalfH; dy += minorStep) {
      horizontalMinor.push(cy + dy);
      if (dy > 0) horizontalMinor.push(cy - dy);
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
      verticalMajor,
      horizontalMajor,
      verticalMinor,
      horizontalMinor,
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

  // Cyclic draw-hold-retract progression returning cleanly to 0 at loop end.
  const drawCycle =
    progress < 0.5
      ? easeOutSwiss(progress * 2)
      : 1 - easeOutSwiss((progress - 0.5) * 2);
  const dashOffsetA = (1 - drawCycle) * 1000;

  const isPortrait = height > width;
  const scanPos = isPortrait ? progress * height : progress * width;
  const scanEdgeFade = Math.sin(progress * Math.PI);

  const compassRadiusA = Math.min(width, height) * 0.34;
  const compassRadiusB = Math.min(width, height) * 0.24;
  const strokeMain = 1.4 * unit;
  const strokeThin = 1.0 * unit;
  const markerSize = 7 * unit;

  const margin = 44 * unit;
  const tickCount = 24;

  return (
    <AbsoluteFill style={{ backgroundColor: bgColor }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <linearGradient
            id="bp-scan-grad"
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
        <g stroke={minorLineColor} strokeWidth={strokeThin * 0.75}>
          {gridData.verticalMinor.map((x, idx) => (
            <line key={`vm-${idx}`} x1={x} y1={0} x2={x} y2={height} />
          ))}
          {gridData.horizontalMinor.map((y, idx) => (
            <line key={`hm-${idx}`} x1={0} y1={y} x2={width} y2={y} />
          ))}
        </g>

        {/* Major coordinate grid */}
        <g stroke={majorLineColor} strokeWidth={strokeThin}>
          {gridData.verticalMajor.map((x, idx) => (
            <line key={`vM-${idx}`} x1={x} y1={0} x2={x} y2={height} />
          ))}
          {gridData.horizontalMajor.map((y, idx) => (
            <line key={`hM-${idx}`} x1={0} y1={y} x2={width} y2={y} />
          ))}
        </g>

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
            strokeDasharray="1000"
            strokeDashoffset={dashOffsetA}
            strokeOpacity={0.58}
          />
          <path
            d={`M ${margin + 36 * unit} ${margin + 36 * unit} L ${margin + 220 * unit} ${margin + 36 * unit} M ${width - margin - 220 * unit} ${height - margin - 36 * unit} L ${width - margin - 36 * unit} ${height - margin - 36 * unit}`}
            pathLength={1000}
            strokeDasharray="1000"
            strokeDashoffset={(1 - drawCycle) * 1000}
            strokeOpacity={0.75}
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
                  fill="url(#bp-scan-grad)"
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
                  fill="url(#bp-scan-grad)"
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

