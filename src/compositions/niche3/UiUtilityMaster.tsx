import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { z } from 'zod';
import { masterCompositionSchema } from '../../config/masterRegistry';
import {
  bgModeSchema,
  easeOutExpo,
  getOverlayBackground,
} from '../../utils/loopMath';

export const uiUtilitySchema = masterCompositionSchema.extend({
  utilType: z
    .enum([
      'linearProgress',
      'circularProgress',
      'calloutPointer',
      'countdown10',
    ])
    .default('linearProgress'),
  bgMode: bgModeSchema.default('alpha'),
});

export type UiUtilityProps = z.infer<typeof uiUtilitySchema>;

const SANS_FONT =
  'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

export const UiUtilityMaster: React.FC<UiUtilityProps> = ({
  utilType,
  bgMode,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps, durationInFrames } = useVideoConfig();
  const unit = Math.min(width, height) / 1080;
  const backgroundColor = getOverlayBackground(bgMode);
  const cx = width / 2;
  const cy = height / 2;

  if (utilType === 'linearProgress') {
    const enterP = easeOutExpo(
      interpolate(frame, [0, 18], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    );
    const fillP = interpolate(frame, [15, durationInFrames - 15], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

    const barW = 860 * unit;
    const barH = 44 * unit;
    const barX = cx - barW / 2;
    const barY = cy - barH / 2;
    const pad = 6 * unit;
    const innerMaxW = barW - pad * 2;
    const percent = Math.round(fillP * 100);

    return (
      <AbsoluteFill style={{ backgroundColor }}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <g transform={`translate(${cx}, ${cy}) scale(${enterP}) translate(${-cx}, ${-cy})`}>
            <rect
              x={barX}
              y={barY}
              width={barW}
              height={barH}
              rx={barH / 2}
              fill="#0F172A"
              stroke="#FFFFFF"
              strokeWidth={4 * unit}
            />
            {fillP > 0.005 && (
              <rect
                x={barX + pad}
                y={barY + pad}
                width={Math.max(barH - pad * 2, innerMaxW * fillP)}
                height={barH - pad * 2}
                rx={(barH - pad * 2) / 2}
                fill="#2563EB"
              />
            )}
            <rect
              x={cx - 72 * unit}
              y={barY - 64 * unit}
              width={144 * unit}
              height={46 * unit}
              rx={23 * unit}
              fill="#0F172A"
              stroke="#FFFFFF"
              strokeWidth={3 * unit}
            />
            <text
              x={cx}
              y={barY - 32 * unit}
              textAnchor="middle"
              fill="#FFFFFF"
              fontFamily={SANS_FONT}
              fontSize={26 * unit}
              fontWeight={700}
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {`${percent}%`}
            </text>
          </g>
        </svg>
      </AbsoluteFill>
    );
  }

  if (utilType === 'circularProgress') {
    const enterP = easeOutExpo(
      interpolate(frame, [0, 18], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    );
    const fillP = interpolate(frame, [15, durationInFrames - 15], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

    const radius = 165 * unit;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference * (1 - fillP);
    const percent = Math.round(fillP * 100);

    return (
      <AbsoluteFill style={{ backgroundColor }}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <g transform={`translate(${cx}, ${cy}) scale(${enterP})`}>
            <circle
              r={radius + 24 * unit}
              fill="#0F172A"
              stroke="#FFFFFF"
              strokeWidth={3 * unit}
            />
            <circle
              r={radius}
              fill="none"
              stroke="#1E293B"
              strokeWidth={22 * unit}
            />
            <circle
              r={radius}
              fill="none"
              stroke="#06B6D4"
              strokeWidth={22 * unit}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              transform="rotate(-90)"
            />
            <text
              x={0}
              y={22 * unit}
              textAnchor="middle"
              fill="#FFFFFF"
              fontFamily={SANS_FONT}
              fontSize={68 * unit}
              fontWeight={700}
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {`${percent}%`}
            </text>
          </g>
        </svg>
      </AbsoluteFill>
    );
  }

  if (utilType === 'calloutPointer') {
    // Target point -> elbow line -> blank label box (7s hold) -> clean reverse exit
    const enterLine = easeOutExpo(
      interpolate(frame, [8, 36], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    );
    const enterBox = easeOutExpo(
      interpolate(frame, [26, 48], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    );
    const exitBox = easeOutExpo(
      interpolate(frame, [durationInFrames - 45, durationInFrames - 20], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    );
    const exitLine = easeOutExpo(
      interpolate(frame, [durationInFrames - 28, durationInFrames - 4], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    );

    const lineP = Math.max(0, enterLine - exitLine);
    const boxP = Math.max(0, enterBox - exitBox);

    const targetX = cx - 210 * unit;
    const targetY = cy + 120 * unit;
    const elbowX = targetX + 110 * unit;
    const elbowY = targetY - 140 * unit;
    const endX = elbowX + 360 * unit;
    const endY = elbowY;

    const pulseRingScale = 1 + 0.55 * (0.5 + 0.5 * Math.sin((frame / 30) * Math.PI * 2));
    const dotVisible = frame < durationInFrames - 6;

    const boxW = 340 * unit;
    const boxH = 82 * unit;

    return (
      <AbsoluteFill style={{ backgroundColor }}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          {/* Animated elbow pointer line */}
          <path
            d={`M ${targetX} ${targetY} L ${elbowX} ${elbowY} L ${endX} ${endY}`}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={5 * unit}
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1000}
            strokeDasharray="1000"
            strokeDashoffset={(1 - lineP) * 1000}
          />

          {/* Blank label plate ready for buyer text */}
          {boxP > 0.01 && (
            <g>
              <rect
                x={elbowX + 16 * unit}
                y={elbowY - boxH - 14 * unit}
                width={boxW * boxP}
                height={boxH}
                rx={10 * unit}
                fill="#0F172A"
                stroke="#FFFFFF"
                strokeWidth={3.5 * unit}
              />
              <rect
                x={elbowX + 16 * unit}
                y={elbowY - boxH - 14 * unit}
                width={10 * unit}
                height={boxH}
                rx={4 * unit}
                fill="#2563EB"
              />
            </g>
          )}

          {/* Pulsing target anchor */}
          {dotVisible && (
            <g>
              <circle
                cx={targetX}
                cy={targetY}
                r={22 * unit * pulseRingScale}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={3 * unit}
              />
              <circle
                cx={targetX}
                cy={targetY}
                r={13 * unit}
                fill="#2563EB"
                stroke="#FFFFFF"
                strokeWidth={4 * unit}
              />
            </g>
          )}
        </svg>
      </AbsoluteFill>
    );
  }

  // countdown10: 10 down to 0 circular countdown timer
  const framesPerDigit = Math.floor(durationInFrames / 11); // 27f per step across 300f
  const stepIndex = Math.min(10, Math.floor(frame / framesPerDigit));
  const currentDigit = 10 - stepIndex;
  const frameInStep = frame % framesPerDigit;
  const sweepProgress = frameInStep / Math.max(1, framesPerDigit - 1);

  const digitPop = spring({
    frame: frameInStep,
    fps,
    config: { damping: 14, stiffness: 220, mass: 0.6 },
  });
  const numeralScale = 0.85 + 0.15 * digitPop;

  const radius = 190 * unit;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - sweepProgress);

  return (
    <AbsoluteFill style={{ backgroundColor }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <g transform={`translate(${cx}, ${cy})`}>
          <circle
            r={radius + 26 * unit}
            fill="#0F172A"
            stroke="#FFFFFF"
            strokeWidth={4 * unit}
          />
          <circle
            r={radius}
            fill="none"
            stroke="#1E293B"
            strokeWidth={18 * unit}
          />
          <circle
            r={radius}
            fill="none"
            stroke="#F97316"
            strokeWidth={18 * unit}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            transform="rotate(-90)"
          />
          <g transform={`scale(${numeralScale})`}>
            <text
              x={0}
              y={52 * unit}
              textAnchor="middle"
              fill="#FFFFFF"
              fontFamily={SANS_FONT}
              fontSize={148 * unit}
              fontWeight={800}
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {currentDigit}
            </text>
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

