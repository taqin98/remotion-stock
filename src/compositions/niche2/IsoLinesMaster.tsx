import React, { useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { masterCompositionSchema } from '../../config/masterRegistry';
import { THEMES, oklchToRgba } from '../../config/themes';
import { getCircularPhase } from '../../utils/loopMath';
import { createSeededRandom } from '../../utils/noiseAndRandom';

export const isoLinesSchema = masterCompositionSchema.extend({
  pathDensity: z.enum(['low', 'medium', 'high']).default('low'),
  pulseSpeed: z.number().int().min(1).max(4).default(1),
  lineThickness: z.number().min(0.5).max(6.0).default(1.5),
  perspectiveAngle: z.number().min(15).max(60).default(30),
});

export type IsoLinesProps = z.infer<typeof isoLinesSchema>;

interface CircuitPathSpec {
  id: string;
  d: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  pulseOffset: number;
  pulseLength: number;
  hasPulse: boolean;
  isSecondaryColor: boolean;
}

const DENSITY_COUNTS: Record<IsoLinesProps['pathDensity'], number> = {
  low: 18,
  medium: 28,
  high: 40,
};

const buildRoundedPolylinePath = (
  points: Array<{ x: number; y: number }>,
  cornerRadius: number
): string => {
  if (points.length < 2) return '';
  if (points.length === 2) {
    return `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)} L ${points[1].x.toFixed(1)} ${points[1].y.toFixed(1)}`;
  }

  const commands: string[] = [
    `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`,
  ];

  for (let i = 1; i < points.length - 1; i += 1) {
    const prev = points[i - 1];
    const curr = points[i];
    const next = points[i + 1];

    const dx1 = curr.x - prev.x;
    const dy1 = curr.y - prev.y;
    const len1 = Math.hypot(dx1, dy1);

    const dx2 = next.x - curr.x;
    const dy2 = next.y - curr.y;
    const len2 = Math.hypot(dx2, dy2);

    const r = Math.min(cornerRadius, len1 * 0.4, len2 * 0.4);
    const p1x = curr.x - (dx1 / Math.max(1, len1)) * r;
    const p1y = curr.y - (dy1 / Math.max(1, len1)) * r;
    const p2x = curr.x + (dx2 / Math.max(1, len2)) * r;
    const p2y = curr.y + (dy2 / Math.max(1, len2)) * r;

    commands.push(
      `L ${p1x.toFixed(1)} ${p1y.toFixed(1)} Q ${curr.x.toFixed(1)} ${curr.y.toFixed(1)} ${p2x.toFixed(1)} ${p2y.toFixed(1)}`
    );
  }

  const last = points[points.length - 1];
  commands.push(`L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`);
  return commands.join(' ');
};

export const IsoLinesMaster: React.FC<IsoLinesProps> = ({
  theme,
  pathDensity,
  pulseSpeed,
  lineThickness,
  perspectiveAngle,
}) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const activeTheme = THEMES[theme];
  const unit = Math.min(width, height) / 1080;

  const { progress } = getCircularPhase(frame, durationInFrames);

  const paths = useMemo<CircuitPathSpec[]>(() => {
    const rng = createSeededRandom(
      Math.round(width + height * 3 + perspectiveAngle * 17)
    );
    const total = DENSITY_COUNTS[pathDensity];
    const result: CircuitPathSpec[] = [];

    if (perspectiveAngle >= 42) {
      // Parallel diagonal speed lanes (e.g. Liquid Glass Tech 45-degree fiber lines)
      const rad = (perspectiveAngle * Math.PI) / 180;
      const dx = Math.cos(rad);
      const dy = Math.sin(rad);
      const span = Math.hypot(width, height) * 1.15;

      for (let i = 0; i < total; i += 1) {
        const laneNorm = (i + 0.5) / total;
        const centerDist = (laneNorm - 0.5) * Math.max(width, height) * 1.15;
        // Skip lanes passing tightly through central copy zone unless sparse
        if (Math.abs(laneNorm - 0.5) < 0.08 && i % 2 === 0) continue;

        const perpX = -dy * centerDist;
        const perpY = dx * centerDist;
        const cx = width / 2 + perpX;
        const cy = height / 2 + perpY;

        const dir = i % 3 === 0 ? -1 : 1;
        const startX = cx - dx * (span / 2) * dir;
        const startY = cy - dy * (span / 2) * dir;
        const endX = cx + dx * (span / 2) * dir;
        const endY = cy + dy * (span / 2) * dir;

        result.push({
          id: `diag-${i}`,
          d: `M ${startX.toFixed(1)} ${startY.toFixed(1)} L ${endX.toFixed(1)} ${endY.toFixed(1)}`,
          startX,
          startY,
          endX,
          endY,
          pulseOffset: rng(),
          pulseLength: 110 + rng() * 140,
          hasPulse: true,
          isSecondaryColor: i % 3 === 1,
        });
      }
      return result;
    }

    // 30-deg / 150-deg isometric modern circuit traces leaving center copy space calm
    const isoRad = (perspectiveAngle * Math.PI) / 180;
    const stepUnit = 86 * unit;
    const cosIso = Math.cos(isoRad);
    const sinIso = Math.sin(isoRad);
    const cornerRadius = 16 * unit;

    const dirs = [
      { x: cosIso, y: sinIso },
      { x: -cosIso, y: sinIso },
      { x: cosIso, y: -sinIso },
      { x: -cosIso, y: -sinIso },
      { x: 1, y: 0 },
      { x: -1, y: 0 },
    ];

    const calmRadiusX = width * 0.22;
    const calmRadiusY = height * 0.19;

    for (let i = 0; i < total; i += 1) {
      // Bias start anchors around outer 4 quadrants for clean center readability
      const edgeSide = i % 4;
      let startX = width * 0.1;
      let startY = height * 0.2;

      if (edgeSide === 0) {
        startX = width * (0.04 + rng() * 0.26);
        startY = height * (0.08 + rng() * 0.84);
      } else if (edgeSide === 1) {
        startX = width * (0.7 + rng() * 0.26);
        startY = height * (0.08 + rng() * 0.84);
      } else if (edgeSide === 2) {
        startX = width * (0.12 + rng() * 0.76);
        startY = height * (0.05 + rng() * 0.22);
      } else {
        startX = width * (0.12 + rng() * 0.76);
        startY = height * (0.73 + rng() * 0.22);
      }

      const pts: Array<{ x: number; y: number }> = [{ x: startX, y: startY }];
      let currX = startX;
      let currY = startY;
      let dirIndex = Math.floor(rng() * 4);
      const segmentCount = 3 + Math.floor(rng() * 3);

      for (let s = 0; s < segmentCount; s += 1) {
        const dir = dirs[dirIndex];
        const segLen = stepUnit * (1.2 + Math.floor(rng() * 3));
        const nextX = currX + dir.x * segLen;
        const nextY = currY + dir.y * segLen;

        // Avoid crossing deep inside the center copy-space zone
        const normDx = (nextX - width / 2) / calmRadiusX;
        const normDy = (nextY - height / 2) / calmRadiusY;
        if (normDx * normDx + normDy * normDy < 0.85) {
          dirIndex = (dirIndex + 2) % 4;
          const altDir = dirs[dirIndex];
          currX += altDir.x * segLen;
          currY += altDir.y * segLen;
        } else {
          currX = nextX;
          currY = nextY;
        }

        pts.push({ x: currX, y: currY });
        dirIndex = (dirIndex + (rng() > 0.5 ? 1 : 3)) % 4;
      }

      const last = pts[pts.length - 1];
      result.push({
        id: `iso-${i}`,
        d: buildRoundedPolylinePath(pts, cornerRadius),
        startX: pts[0].x,
        startY: pts[0].y,
        endX: last.x,
        endY: last.y,
        pulseOffset: rng(),
        pulseLength: 90 + rng() * 120,
        hasPulse: i % 5 !== 0,
        isSecondaryColor: i % 2 === 1,
      });
    }

    return result;
  }, [height, pathDensity, perspectiveAngle, unit, width]);

  const bgColor = oklchToRgba(activeTheme.oklch.background);
  const baseLineColor = oklchToRgba(
    activeTheme.oklch.gridLine,
    activeTheme.isDark ? 0.34 : 0.42
  );
  const primaryPulseColor = oklchToRgba(
    activeTheme.oklch.accent,
    activeTheme.isDark ? 0.95 : 0.86
  );
  const secondaryPulseColor = oklchToRgba(
    activeTheme.oklch.secondary,
    activeTheme.isDark ? 0.88 : 0.78
  );
  const glowTint = oklchToRgba(
    activeTheme.oklch.primary,
    activeTheme.isDark ? 0.28 : 0.18
  );

  const strokeW = lineThickness * unit * 1.35;
  const nodeRadius = strokeW * 1.9;

  return (
    <AbsoluteFill style={{ backgroundColor: bgColor }}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          {/* Base isometric circuit traces */}
          <g fill="none" stroke={baseLineColor} strokeWidth={strokeW} strokeLinecap="round">
            {paths.map((item) => (
              <path key={`base-${item.id}`} d={item.d} />
            ))}
          </g>
      
          {/* Soft ambient pulse halo */}
          <g fill="none" stroke={glowTint} strokeWidth={strokeW * 3.2} strokeLinecap="round">
            {paths.map((item) => {
              if (!item.hasPulse) return null;
              const dashOffset =
                -((progress * pulseSpeed + item.pulseOffset) % 1) * 1000;
              return (
                <path
                  key={`glow-${item.id}`}
                  d={item.d}
                  pathLength={1000}
                  strokeDasharray={`${item.pulseLength} ${1000 - item.pulseLength}`}
                  strokeDashoffset={dashOffset}
                />
              );
            })}
          </g>
      
          {/* Crisp animated data packet cores */}
          <g fill="none" strokeWidth={strokeW * 1.35} strokeLinecap="round">
            {paths.map((item) => {
              if (!item.hasPulse) return null;
              const dashOffset =
                -((progress * pulseSpeed + item.pulseOffset) % 1) * 1000;
              return (
                <path
                  key={`pulse-${item.id}`}
                  d={item.d}
                  pathLength={1000}
                  stroke={
                    item.isSecondaryColor ? secondaryPulseColor : primaryPulseColor
                  }
                  strokeDasharray={`${item.pulseLength * 0.65} ${1000 - item.pulseLength * 0.65}`}
                  strokeDashoffset={dashOffset}
                />
              );
            })}
          </g>
      
          {/* Terminal circuit nodes (for isometric traces) */}
          {perspectiveAngle < 42 && (
            <g>
              {paths.map((item) => (
                <g key={`nodes-${item.id}`}>
                  <circle
                    cx={item.startX}
                    cy={item.startY}
                    r={nodeRadius}
                    fill={bgColor}
                    stroke={baseLineColor}
                    strokeWidth={strokeW * 0.9}
                  />
                  <circle
                    cx={item.endX}
                    cy={item.endY}
                    r={nodeRadius * 0.72}
                    fill={
                      item.isSecondaryColor ? secondaryPulseColor : primaryPulseColor
                    }
                    fillOpacity={0.7}
                  />
                </g>
              ))}
            </g>
          )}
        </svg>
      </AbsoluteFill>
  );
};

