import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { masterCompositionSchema } from '../../config/masterRegistry';
import {
  bgModeSchema,
  easeOutExpo,
  getOverlayBackground,
} from '../../utils/loopMath';

export const lowerThirdSchema = masterCompositionSchema.extend({
  style: z
    .enum(['pillBar', 'dualStrip', 'techBracket', 'editorialLine'])
    .default('pillBar'),
  palette: z.array(z.string()).min(3).default(['#FFFFFF', '#1E3A8A', '#3B82F6']),
  bgMode: bgModeSchema.default('alpha'),
});

export type LowerThirdProps = z.infer<typeof lowerThirdSchema>;

const getEnterExitProgress = (
  frame: number,
  durationInFrames: number,
  delay = 0
): number => {
  const enterEnd = 30;
  const exitStart = durationInFrames - 30;

  if (frame < enterEnd) {
    const t = interpolate(frame, [delay, enterEnd], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    return easeOutExpo(t);
  }
  if (frame > exitStart) {
    const t = interpolate(
      frame,
      [exitStart, Math.max(exitStart + 1, durationInFrames - delay)],
      [0, 1],
      {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      }
    );
    return 1 - easeOutExpo(t);
  }
  return 1;
};

export const LowerThirdMaster: React.FC<LowerThirdProps> = ({
  style,
  palette,
  bgMode,
}) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const unit = Math.min(width, height) / 1080;
  const backgroundColor = getOverlayBackground(bgMode);

  // Title-safe lower-left anchor
  const anchorX = width * 0.06;
  const anchorY = height * 0.78;

  const pMain = getEnterExitProgress(frame, durationInFrames, 0);
  const pSecondary = getEnterExitProgress(frame, durationInFrames, 6);

  if (style === 'pillBar') {
    const barW = 540 * unit;
    const barH = 108 * unit;
    const tabW = 24 * unit;
    const slideOffset = (1 - pMain) * (-barW - 80 * unit);

    return (
      <AbsoluteFill style={{ backgroundColor }}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <defs>
            <clipPath id="lwr3-pill-clip">
              <rect
                x={anchorX - 10 * unit}
                y={anchorY - 10 * unit}
                width={barW + 40 * unit}
                height={barH + 20 * unit}
              />
            </clipPath>
          </defs>
          <g clipPath="url(#lwr3-pill-clip)">
            <g transform={`translate(${slideOffset}, 0)`}>
              <rect
                x={anchorX}
                y={anchorY}
                width={barW}
                height={barH}
                rx={20 * unit}
                fill={palette[0]}
              />
              <rect
                x={anchorX}
                y={anchorY}
                width={tabW}
                height={barH}
                rx={10 * unit}
                fill={palette[1]}
              />
              <rect
                x={anchorX + tabW - 8 * unit}
                y={anchorY}
                width={8 * unit}
                height={barH}
                fill={palette[1]}
              />
              <rect
                x={anchorX + tabW + 18 * unit}
                y={anchorY + 22 * unit}
                width={6 * unit}
                height={(barH - 44 * unit) * pSecondary}
                rx={3 * unit}
                fill={palette[2]}
              />
            </g>
          </g>
        </svg>
      </AbsoluteFill>
    );
  }

  if (style === 'dualStrip') {
    const topW = 480 * unit;
    const topH = 60 * unit;
    const bottomW = 360 * unit;
    const bottomH = 44 * unit;
    const gap = 8 * unit;
    const accentBarW = 12 * unit;

    const topSlide = (1 - pMain) * (-topW - 60 * unit);
    const bottomSlide = (1 - pSecondary) * (-bottomW - 60 * unit);

    return (
      <AbsoluteFill style={{ backgroundColor }}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <defs>
            <clipPath id="lwr3-dual-clip">
              <rect
                x={anchorX}
                y={anchorY - 10 * unit}
                width={topW + 40 * unit}
                height={topH + bottomH + gap + 20 * unit}
              />
            </clipPath>
          </defs>
          <g clipPath="url(#lwr3-dual-clip)">
            <g transform={`translate(${topSlide}, 0)`}>
              <rect
                x={anchorX}
                y={anchorY}
                width={topW}
                height={topH}
                fill={palette[0]}
              />
              <rect
                x={anchorX}
                y={anchorY}
                width={accentBarW}
                height={topH}
                fill={palette[2]}
              />
            </g>
            <g transform={`translate(${bottomSlide}, 0)`}>
              <rect
                x={anchorX}
                y={anchorY + topH + gap}
                width={bottomW}
                height={bottomH}
                fill={palette[1]}
              />
              <rect
                x={anchorX}
                y={anchorY + topH + gap}
                width={accentBarW}
                height={bottomH}
                fill={palette[0]}
              />
            </g>
          </g>
        </svg>
      </AbsoluteFill>
    );
  }

  if (style === 'techBracket') {
    const boxW = 520 * unit;
    const boxH = 104 * unit;
    const bracketLen = 28 * unit;
    const strokeW = 4 * unit;
    const curW = boxW * pMain;

    return (
      <AbsoluteFill style={{ backgroundColor }}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          {curW > 2 && (
            <rect
              x={anchorX}
              y={anchorY}
              width={curW}
              height={boxH}
              fill={palette[1]}
            />
          )}
          <rect
            x={anchorX}
            y={anchorY}
            width={10 * unit * pSecondary}
            height={boxH}
            fill={palette[0]}
          />
          {pMain > 0.05 && (
            <g
              fill="none"
              stroke={palette[0]}
              strokeWidth={strokeW}
              strokeLinecap="square"
            >
              <path
                d={`M ${anchorX} ${anchorY + bracketLen} L ${anchorX} ${anchorY} L ${anchorX + bracketLen} ${anchorY}`}
              />
              <path
                d={`M ${anchorX + curW - bracketLen} ${anchorY} L ${anchorX + curW} ${anchorY} L ${anchorX + curW} ${anchorY + bracketLen}`}
              />
              <path
                d={`M ${anchorX} ${anchorY + boxH - bracketLen} L ${anchorX} ${anchorY + boxH} L ${anchorX + bracketLen} ${anchorY + boxH}`}
              />
              <path
                d={`M ${anchorX + curW - bracketLen} ${anchorY + boxH} L ${anchorX + curW} ${anchorY + boxH} L ${anchorX + curW} ${anchorY + boxH - bracketLen}`}
              />
            </g>
          )}
          {pSecondary > 0.2 && (
            <g fill={palette[2]}>
              <rect
                x={anchorX + curW - 22 * unit}
                y={anchorY + 14 * unit}
                width={8 * unit}
                height={8 * unit}
              />
              <rect
                x={anchorX + curW - 22 * unit}
                y={anchorY + boxH - 22 * unit}
                width={8 * unit}
                height={8 * unit}
              />
            </g>
          )}
        </svg>
      </AbsoluteFill>
    );
  }

  // editorialLine: clean horizontal gold line + minimalist cream editorial plate
  const lineW = 500 * unit;
  const boxH = 92 * unit;
  const curLineW = lineW * pMain;
  const curBoxH = boxH * pSecondary;

  return (
    <AbsoluteFill style={{ backgroundColor }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        {curBoxH > 1 && (
          <rect
            x={anchorX}
            y={anchorY + 10 * unit}
            width={lineW}
            height={curBoxH}
            fill={palette[1]}
          />
        )}
        <rect
          x={anchorX}
          y={anchorY}
          width={curLineW}
          height={5 * unit}
          fill={palette[0]}
        />
        <rect
          x={anchorX}
          y={anchorY + 10 * unit}
          width={5 * unit}
          height={curBoxH}
          fill={palette[2]}
        />
      </svg>
    </AbsoluteFill>
  );
};

