import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { masterCompositionSchema } from '../../config/masterRegistry';
import { THEMES, mixOklch, oklchToRgba } from '../../config/themes';
import { getCircularPhase } from '../../utils/loopMath';
import { simplexNoise3D } from '../../utils/noiseAndRandom';

export const dotMatrixSchema = masterCompositionSchema.extend({
  dotGridSize: z.number().int().min(20).max(90).default(50),
  waveAmplitude: z.number().min(0.1).max(2.5).default(0.6),
  cameraTilt: z.number().min(0).max(75).default(35),
  dotShape: z.enum(['circle', 'square']).default('circle'),
});

export type DotMatrixProps = z.infer<typeof dotMatrixSchema>;

const COLOR_RAMP_STEPS = 32;

export const DotMatrixMaster: React.FC<DotMatrixProps> = ({
  theme,
  dotGridSize,
  waveAmplitude,
  cameraTilt,
  dotShape,
}) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeTheme = THEMES[theme];
  const unit = Math.min(width, height) / 1080;

  const { theta, cosTheta, sinTheta } = getCircularPhase(
    frame,
    durationInFrames
  );

  const bgColor = useMemo(
    () => oklchToRgba(activeTheme.oklch.background),
    [activeTheme]
  );

  const colorRamp = useMemo(() => {
    const stops = activeTheme.isDark
      ? [
          activeTheme.oklch.gridLine,
          activeTheme.oklch.primary,
          activeTheme.oklch.secondary,
          activeTheme.oklch.accent,
          activeTheme.oklch.highlight,
        ]
      : [
          activeTheme.oklch.gridLine,
          activeTheme.oklch.primary,
          activeTheme.oklch.secondary,
          activeTheme.oklch.accent,
        ];
    return Array.from({ length: COLOR_RAMP_STEPS }, (_, idx) => {
      const t = idx / (COLOR_RAMP_STEPS - 1);
      const scaled = t * (stops.length - 1);
      const seg = Math.min(stops.length - 2, Math.floor(scaled));
      const localT = scaled - seg;
      return oklchToRgba(mixOklch(stops[seg], stops[seg + 1], localT), 1);
    });
  }, [activeTheme]);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, width, height);

    const aspect = width / Math.max(1, height);
    const cols = Math.max(24, Math.round(dotGridSize * Math.sqrt(aspect)));
    const rows = Math.max(24, Math.round(dotGridSize / Math.sqrt(aspect)));

    const isTopDown = cameraTilt === 0;

    if (isTopDown) {
      const marginX = 48 * unit;
      const marginY = 48 * unit;
      const usableW = width - marginX * 2;
      const usableH = height - marginY * 2;
      const stepX = usableW / Math.max(1, cols - 1);
      const stepY = usableH / Math.max(1, rows - 1);
      const maxSize = Math.min(stepX, stepY) * 0.78;

      for (let r = 0; r < rows; r += 1) {
        const ny = (r / Math.max(1, rows - 1)) * 2 - 1;
        const py = marginY + r * stepY;

        for (let c = 0; c < cols; c += 1) {
          const nx = (c / Math.max(1, cols - 1)) * 2 - 1;
          const px = marginX + c * stepX;

          const noiseVal = simplexNoise3D(
            nx * 1.85 + cosTheta * 0.55,
            ny * 1.85 + sinTheta * 0.55,
            Math.sin(theta) * 0.35
          );
          const harmonic =
            Math.sin(nx * 3.4 + ny * 2.1 - theta * 2) * 0.45 +
            Math.cos(nx * 1.6 - ny * 2.8 + theta) * 0.25;

          const elevation = Math.max(
            0,
            Math.min(1, 0.5 + (noiseVal * 0.55 + harmonic * 0.45) * 0.48 * waveAmplitude)
          );

          const size = maxSize * (0.24 + 0.76 * elevation);
          const rampIndex = Math.min(
            COLOR_RAMP_STEPS - 1,
            Math.floor(elevation * (COLOR_RAMP_STEPS - 1))
          );

          ctx.globalAlpha = 0.28 + 0.72 * elevation;
          ctx.fillStyle = colorRamp[rampIndex];

          if (dotShape === 'square') {
            const half = size / 2;
            ctx.fillRect(px - half, py - half, size, size);
          } else {
            ctx.beginPath();
            ctx.arc(px, py, size / 2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      ctx.globalAlpha = 1;
      return;
    }

    // 3D perspective wave ocean with depth attenuation and calm upper copy space.
    const tiltRad = (cameraTilt * Math.PI) / 180;
    const cosTilt = Math.cos(tiltRad);
    const sinTilt = Math.sin(tiltRad);

    const worldScaleX = aspect >= 1 ? 2.55 : 1.75;
    const worldScaleZ = aspect >= 1 ? 1.95 : 2.35;
    const cameraDistance = 2.95;
    const fovScale = Math.min(width, height) * 0.96;
    const verticalOffset = height * (aspect >= 1 ? 0.62 : 0.64);

    const projectedPoints: Array<{
      x: number;
      y: number;
      radius: number;
      alpha: number;
      colorIdx: number;
      depth: number;
    }> = [];

    for (let r = 0; r < rows; r += 1) {
      const ny = (r / Math.max(1, rows - 1)) * 2 - 1;
      const wz = ny * worldScaleZ;

      for (let c = 0; c < cols; c += 1) {
        const nx = (c / Math.max(1, cols - 1)) * 2 - 1;
        const wx = nx * worldScaleX;

        const noiseVal = simplexNoise3D(
          nx * 1.9 + cosTheta * 0.55,
          ny * 1.9 + sinTheta * 0.55,
          Math.sin(theta) * 0.4
        );
        const harmonic =
          Math.sin(nx * 3.1 + ny * 2.4 - theta) * 0.45 +
          Math.cos(nx * 1.8 - ny * 2.2 + theta * 2) * 0.25;

        const waveHeight =
          (noiseVal * 0.6 + harmonic * 0.4) * 0.42 * waveAmplitude;

        // Positive wz recedes toward upper horizon; negative wz sweeps forward toward bottom.
        const ry = waveHeight * cosTilt + wz * sinTilt;
        const rz = -waveHeight * sinTilt + wz * cosTilt + cameraDistance;
        if (rz <= 0.25) continue;

        const persp = fovScale / rz;
        const screenX = width / 2 + wx * persp;
        const screenY = verticalOffset - ry * persp;

        if (
          screenX < -20 * unit ||
          screenX > width + 20 * unit ||
          screenY < -20 * unit ||
          screenY > height + 20 * unit
        ) {
          continue;
        }

        const depthFactor = Math.max(
          0.12,
          Math.min(1, 1 - (rz - 1.0) / 4.2)
        );
        const elevationNorm = Math.max(
          0,
          Math.min(1, 0.5 + waveHeight / Math.max(0.25, 0.55 * waveAmplitude))
        );

        const baseRadius = (2.8 + 4.4 * elevationNorm) * unit * (persp / (380 * unit));
        const radius = Math.max(1.0 * unit, baseRadius * (0.55 + 0.55 * depthFactor));

        const alpha =
          Math.min(1, (0.2 + 0.8 * depthFactor) * (0.42 + 0.58 * elevationNorm));
        const colorIdx = Math.min(
          COLOR_RAMP_STEPS - 1,
          Math.floor(elevationNorm * (COLOR_RAMP_STEPS - 1))
        );

        projectedPoints.push({
          x: screenX,
          y: screenY,
          radius,
          alpha,
          colorIdx,
          depth: rz,
        });
      }
    }

    projectedPoints.sort((a, b) => b.depth - a.depth);

    for (const pt of projectedPoints) {
      ctx.globalAlpha = pt.alpha;
      ctx.fillStyle = colorRamp[pt.colorIdx];
      if (dotShape === 'square') {
        const size = pt.radius * 1.85;
        ctx.fillRect(pt.x - size / 2, pt.y - size / 2, size, size);
      } else {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.globalAlpha = 1;
  }, [
    bgColor,
    cameraTilt,
    colorRamp,
    cosTheta,
    dotGridSize,
    dotShape,
    height,
    sinTheta,
    theta,
    unit,
    waveAmplitude,
    width,
  ]);

  return (
    <AbsoluteFill style={{ backgroundColor: bgColor }}>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={{ width, height, display: 'block' }}
      />
    </AbsoluteFill>
  );
};

