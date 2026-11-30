import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { masterCompositionSchema } from '../../config/masterRegistry';
import {
  bgModeSchema,
  easeWipeSymmetric,
  getOverlayBackground,
} from '../../utils/loopMath';

export const wipeTransitionSchema = masterCompositionSchema.extend({
  shapeType: z
    .enum(['circleExpand', 'diagonalSlices', 'bentoShutters', 'radialIris'])
    .default('circleExpand'),
  palette: z.array(z.string()).min(3).default(['#0F172A', '#2563EB', '#FFFFFF']),
  bgMode: bgModeSchema.default('alpha'),
});

export type WipeTransitionProps = z.infer<typeof wipeTransitionSchema>;

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

const getLayerEnterExit = (
  frame: number,
  layerIndex: number,
  durationInFrames: number
): { enter: number; exit: number; rawEnter: number; rawExit: number } => {
  const half = Math.floor(durationInFrames / 2); // 45 at 90 frames
  const holdStart = half - 1; // 44
  const holdEnd = half + 1; // 46
  const stagger = 4;

  // Enter: all 3 layers reach 1.0 by frame 44 so frames 44..46 hold 100% coverage.
  const enterStart = layerIndex * stagger;
  const enterEnd = holdStart - (2 - layerIndex) * stagger;
  const rawEnter = clamp01(
    interpolate(frame, [enterStart, enterEnd], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );

  // Exit: top layer (index 2) opens first, base layer (index 0) closes last.
  const reverseIdx = 2 - layerIndex;
  const exitStart = holdEnd + reverseIdx * stagger;
  const exitEnd = durationInFrames - (2 - reverseIdx) * stagger;
  const rawExit = clamp01(
    interpolate(frame, [exitStart, exitEnd], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );

  return {
    enter: easeWipeSymmetric(rawEnter),
    exit: easeWipeSymmetric(rawExit),
    rawEnter,
    rawExit,
  };
};

export const WipeTransitionMaster: React.FC<WipeTransitionProps> = ({
  shapeType,
  palette,
  bgMode,
}) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const unit = Math.min(width, height) / 1080;
  const backgroundColor = getOverlayBackground(bgMode);
  const layers = [0, 1, 2] as const;

  if (shapeType === 'circleExpand') {
    const cx = width / 2;
    const cy = height / 2;
    const maxRadius = Math.hypot(width, height) * 0.56;

    return (
      <AbsoluteFill style={{ backgroundColor }}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <defs>
            {layers.map((layerIdx) => {
              const { exit } = getLayerEnterExit(frame, layerIdx, durationInFrames);
              const holeRadius = exit * maxRadius;
              return (
                <mask key={`mask-${layerIdx}`} id={`wipe-circ-mask-${layerIdx}`}>
                  <rect width={width} height={height} fill="#FFFFFF" />
                  {holeRadius > 0.1 && (
                    <circle cx={cx} cy={cy} r={holeRadius} fill="#000000" />
                  )}
                </mask>
              );
            })}
          </defs>
          {layers.map((layerIdx) => {
            const { enter, exit } = getLayerEnterExit(
              frame,
              layerIdx,
              durationInFrames
            );
            if (enter <= 0.001 || exit >= 0.999) return null;
            return (
              <circle
                key={`circ-${layerIdx}`}
                cx={cx}
                cy={cy}
                r={enter * maxRadius}
                fill={palette[layerIdx]}
                mask={`url(#wipe-circ-mask-${layerIdx})`}
              />
            );
          })}
        </svg>
      </AbsoluteFill>
    );
  }

  if (shapeType === 'diagonalSlices') {
    const sliceCount = 5;
    const diagSpan = Math.hypot(width, height) * 1.15;
    const sliceWidth = diagSpan / sliceCount;
    const sliceHeight = diagSpan * 1.05;
    const cx = width / 2;
    const cy = height / 2;

    return (
      <AbsoluteFill style={{ backgroundColor }}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <g transform={`translate(${cx}, ${cy}) rotate(35)`}>
            {layers.map((layerIdx) => {
              const { rawEnter, rawExit } = getLayerEnterExit(
                frame,
                layerIdx,
                durationInFrames
              );
              if (rawEnter <= 0.001 || rawExit >= 0.999) return null;

              return Array.from({ length: sliceCount }, (_, sIdx) => {
                // Stagger slices slightly inside the layer window while guaranteeing full seal at rawEnter=1
                const slicePhaseDelay = (sIdx / (sliceCount - 1)) * 0.22;
                const localEnter = easeWipeSymmetric(
                  clamp01((rawEnter - slicePhaseDelay) / (1 - slicePhaseDelay))
                );
                const localExit = easeWipeSymmetric(
                  clamp01((rawExit - slicePhaseDelay) / (1 - slicePhaseDelay))
                );

                const x = -diagSpan / 2 + sIdx * sliceWidth - 2 * unit;
                const yOffset =
                  (1 - localEnter) * -sliceHeight + localExit * sliceHeight;

                return (
                  <rect
                    key={`slice-${layerIdx}-${sIdx}`}
                    x={x}
                    y={-sliceHeight / 2 + yOffset}
                    width={sliceWidth + 4 * unit}
                    height={sliceHeight}
                    fill={palette[layerIdx]}
                  />
                );
              });
            })}
          </g>
        </svg>
      </AbsoluteFill>
    );
  }

  if (shapeType === 'bentoShutters') {
    const cols = 4;
    const rows = 3;
    const cellW = width / cols;
    const cellH = height / rows;
    const bleed = 3 * unit;

    return (
      <AbsoluteFill style={{ backgroundColor }}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          {layers.map((layerIdx) => {
            const { rawEnter, rawExit } = getLayerEnterExit(
              frame,
              layerIdx,
              durationInFrames
            );
            if (rawEnter <= 0.001 || rawExit >= 0.999) return null;

            return Array.from({ length: rows }, (_, r) =>
              Array.from({ length: cols }, (__, c) => {
                const order = ((r * 3 + c * 2) % 7) / 6;
                const delay = order * 0.25;
                const localEnter = easeWipeSymmetric(
                  clamp01((rawEnter - delay) / (1 - delay))
                );
                const localExit = easeWipeSymmetric(
                  clamp01((rawExit - delay) / (1 - delay))
                );

                const coverage = clamp01(localEnter - localExit);
                if (coverage <= 0.001) return null;

                const fullW = cellW + bleed * 2;
                const fullH = cellH + bleed * 2;
                const curW = fullW * coverage;
                const curH = fullH * coverage;
                const cx = c * cellW + cellW / 2;
                const cy = r * cellH + cellH / 2;

                return (
                  <rect
                    key={`shutter-${layerIdx}-${r}-${c}`}
                    x={cx - curW / 2}
                    y={cy - curH / 2}
                    width={curW}
                    height={curH}
                    fill={palette[layerIdx]}
                  />
                );
              })
            );
          })}
        </svg>
      </AbsoluteFill>
    );
  }

  // radialIris: 8 rotating geometric blades sealing completely over center
  const bladeCount = 8;
  const cx = width / 2;
  const cy = height / 2;
  const outerR = Math.hypot(width, height) * 0.72;
  const wedgeAngle = (Math.PI * 2) / bladeCount;

  return (
    <AbsoluteFill style={{ backgroundColor }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        {layers.map((layerIdx) => {
          const { enter, exit } = getLayerEnterExit(
            frame,
            layerIdx,
            durationInFrames
          );
          if (enter <= 0.001 || exit >= 0.999) return null;

          const closeAmount = clamp01(enter - exit);
          const innerR = Math.max(0, (1 - closeAmount) * outerR);
          const rotationDeg = (enter * 38 + exit * 42) * (layerIdx % 2 === 0 ? 1 : -1);

          return (
            <g
              key={`iris-${layerIdx}`}
              transform={`translate(${cx}, ${cy}) rotate(${rotationDeg})`}
            >
              {Array.from({ length: bladeCount }, (_, b) => {
                const a0 = b * wedgeAngle - 0.03;
                const a1 = (b + 1) * wedgeAngle + 0.03;
                const x1 = Math.cos(a0) * outerR;
                const y1 = Math.sin(a0) * outerR;
                const x2 = Math.cos(a1) * outerR;
                const y2 = Math.sin(a1) * outerR;
                const ix2 = Math.cos(a1) * innerR;
                const iy2 = Math.sin(a1) * innerR;
                const ix1 = Math.cos(a0) * innerR;
                const iy1 = Math.sin(a0) * innerR;

                return (
                  <polygon
                    key={`blade-${b}`}
                    points={`${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)} ${ix2.toFixed(1)},${iy2.toFixed(1)} ${ix1.toFixed(1)},${iy1.toFixed(1)}`}
                    fill={palette[layerIdx]}
                  />
                );
              })}
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

