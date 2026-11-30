import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { masterCompositionSchema } from '../../config/masterRegistry';
import {
  bgModeSchema,
  getCircularPhase,
  getOverlayBackground,
} from '../../utils/loopMath';

export const viewfinderSchema = masterCompositionSchema.extend({
  hudStyle: z
    .enum(['cinemaPro', 'droneTelemetry', 'cctvSecurity', 'minimalRec'])
    .default('cinemaPro'),
  bgMode: bgModeSchema.default('alpha'),
});

export type ViewfinderProps = z.infer<typeof viewfinderSchema>;

const WHITE = '#FFFFFF';
const REC_RED = '#FF2A2A';
const DARK_PLATE = '#0F172A';
const MONO_FONT = 'ui-monospace, Menlo, Monaco, Consolas, monospace';

const formatTimecode = (frame: number, fps: number): string => {
  const safeFps = Math.max(1, fps);
  const totalSeconds = Math.floor(frame / safeFps);
  const frames = frame % safeFps;
  const seconds = totalSeconds % 60;
  const minutes = Math.floor(totalSeconds / 60) % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `00:${pad(minutes)}:${pad(seconds)}:${pad(frames)}`;
};

export const ViewfinderMaster: React.FC<ViewfinderProps> = ({
  hudStyle,
  bgMode,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps, durationInFrames } = useVideoConfig();
  const unit = Math.min(width, height) / 1080;
  const backgroundColor = getOverlayBackground(bgMode);

  const { progress, theta } = getCircularPhase(frame, durationInFrames);
  const recVisible = Math.floor(frame / 15) % 2 === 0;
  const timecode = formatTimecode(frame, fps);

  const margin = 54 * unit;
  const bracketLen = (hudStyle === 'minimalRec' ? 56 : 74) * unit;
  const strokeW = (hudStyle === 'minimalRec' ? 3.5 : 4.2) * unit;
  const cx = width / 2;
  const cy = height / 2;

  const batteryW = 54 * unit;
  const batteryH = 26 * unit;
  const batteryX = width - margin - 26 * unit - batteryW;
  const batteryY = margin + 22 * unit;

  const renderBattery = () => (
    <g>
      <rect
        x={batteryX}
        y={batteryY}
        width={batteryW}
        height={batteryH}
        rx={4 * unit}
        fill="none"
        stroke={WHITE}
        strokeWidth={2.5 * unit}
      />
      <rect
        x={batteryX + batteryW}
        y={batteryY + batteryH * 0.28}
        width={5 * unit}
        height={batteryH * 0.44}
        rx={1.5 * unit}
        fill={WHITE}
      />
      {[0, 1, 2, 3].map((cell) => (
        <rect
          key={cell}
          x={batteryX + (5 + cell * 11.5) * unit}
          y={batteryY + 5 * unit}
          width={8.5 * unit}
          height={batteryH - 10 * unit}
          rx={1 * unit}
          fill={WHITE}
        />
      ))}
    </g>
  );

  const renderCornerBrackets = (rounded: boolean) => {
    const r = rounded ? 14 * unit : 0;
    const x0 = margin;
    const y0 = margin;
    const x1 = width - margin;
    const y1 = height - margin;

    const paths = rounded
      ? [
          `M ${x0} ${y0 + bracketLen} L ${x0} ${y0 + r} Q ${x0} ${y0} ${x0 + r} ${y0} L ${x0 + bracketLen} ${y0}`,
          `M ${x1 - bracketLen} ${y0} L ${x1 - r} ${y0} Q ${x1} ${y0} ${x1} ${y0 + r} L ${x1} ${y0 + bracketLen}`,
          `M ${x0} ${y1 - bracketLen} L ${x0} ${y1 - r} Q ${x0} ${y1} ${x0 + r} ${y1} L ${x0 + bracketLen} ${y1}`,
          `M ${x1 - bracketLen} ${y1} L ${x1 - r} ${y1} Q ${x1} ${y1} ${x1} ${y1 - r} L ${x1} ${y1 - bracketLen}`,
        ]
      : [
          `M ${x0} ${y0 + bracketLen} L ${x0} ${y0} L ${x0 + bracketLen} ${y0}`,
          `M ${x1 - bracketLen} ${y0} L ${x1} ${y0} L ${x1} ${y0 + bracketLen}`,
          `M ${x0} ${y1 - bracketLen} L ${x0} ${y1} L ${x0 + bracketLen} ${y1}`,
          `M ${x1 - bracketLen} ${y1} L ${x1} ${y1} L ${x1} ${y1 - bracketLen}`,
        ];

    return (
      <g
        fill="none"
        stroke={WHITE}
        strokeWidth={strokeW}
        strokeLinecap="square"
      >
        {paths.map((d, idx) => (
          <path key={idx} d={d} />
        ))}
      </g>
    );
  };

  if (hudStyle === 'minimalRec') {
    return (
      <AbsoluteFill style={{ backgroundColor }}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          {renderCornerBrackets(true)}
          <g>
            {recVisible && (
              <circle
                cx={margin + 34 * unit}
                cy={margin + 35 * unit}
                r={10 * unit}
                fill={REC_RED}
              />
            )}
            <text
              x={margin + 56 * unit}
              y={margin + 44 * unit}
              fill={WHITE}
              fontFamily={MONO_FONT}
              fontSize={26 * unit}
              fontWeight={700}
              letterSpacing={2 * unit}
            >
              REC
            </text>
          </g>
          {renderBattery()}
          <circle cx={cx} cy={cy} r={4 * unit} fill={WHITE} />
        </svg>
      </AbsoluteFill>
    );
  }

  if (hudStyle === 'cctvSecurity') {
    return (
      <AbsoluteFill style={{ backgroundColor }}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          {renderCornerBrackets(false)}

          {/* Subtle perimeter framing guides */}
          <rect
            x={margin + 18 * unit}
            y={margin + 18 * unit}
            width={width - (margin + 18 * unit) * 2}
            height={height - (margin + 18 * unit) * 2}
            fill="none"
            stroke={WHITE}
            strokeWidth={1.5 * unit}
            strokeDasharray={`${10 * unit} ${14 * unit}`}
          />

          {/* Top-left CAM 01 + blinking LIVE */}
          <rect
            x={margin + 32 * unit}
            y={margin + 30 * unit}
            width={118 * unit}
            height={38 * unit}
            fill={DARK_PLATE}
            stroke={WHITE}
            strokeWidth={2 * unit}
          />
          <text
            x={margin + 48 * unit}
            y={margin + 57 * unit}
            fill={WHITE}
            fontFamily={MONO_FONT}
            fontSize={22 * unit}
            fontWeight={700}
          >
            CAM 01
          </text>

          <g>
            <rect
              x={margin + 162 * unit}
              y={margin + 30 * unit}
              width={106 * unit}
              height={38 * unit}
              fill={recVisible ? REC_RED : DARK_PLATE}
              stroke={WHITE}
              strokeWidth={2 * unit}
            />
            <text
              x={margin + 188 * unit}
              y={margin + 57 * unit}
              fill={WHITE}
              fontFamily={MONO_FONT}
              fontSize={22 * unit}
              fontWeight={700}
            >
              LIVE
            </text>
          </g>

          {renderBattery()}

          {/* Center surveillance target crosshair */}
          <g fill="none" stroke={WHITE} strokeWidth={2.5 * unit}>
            <path
              d={`M ${cx - 32 * unit} ${cy} L ${cx - 10 * unit} ${cy} M ${cx + 10 * unit} ${cy} L ${cx + 32 * unit} ${cy}`}
            />
            <path
              d={`M ${cx} ${cy - 32 * unit} L ${cx} ${cy - 10 * unit} M ${cx} ${cy + 10 * unit} L ${cx} ${cy + 32 * unit}`}
            />
            <rect
              x={cx - 64 * unit}
              y={cy - 44 * unit}
              width={128 * unit}
              height={88 * unit}
              strokeWidth={2 * unit}
            />
          </g>

          {/* Bottom-left timestamp */}
          <text
            x={margin + 32 * unit}
            y={height - margin - 26 * unit}
            fill={WHITE}
            fontFamily={MONO_FONT}
            fontSize={24 * unit}
            fontWeight={600}
            style={{ fontVariantNumeric: 'tabular-nums' }}
          >
            {`2026-01-01  ${timecode}`}
          </text>
        </svg>
      </AbsoluteFill>
    );
  }

  if (hudStyle === 'droneTelemetry') {
    const compassLabels = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const compassStep = 140 * unit;
    const compassCycleWidth = compassLabels.length * compassStep;
    const compassOffset = -(progress * compassCycleWidth);
    const compassBoxW = 540 * unit;
    const horizonRollDeg = Math.sin(theta) * 6;
    const horizonPitchY = Math.cos(theta * 2) * 18 * unit;

    return (
      <AbsoluteFill style={{ backgroundColor }}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <defs>
            <clipPath id="hud-compass-clip">
              <rect
                x={cx - compassBoxW / 2}
                y={margin + 12 * unit}
                width={compassBoxW}
                height={56 * unit}
              />
            </clipPath>
          </defs>

          {renderCornerBrackets(false)}

          {/* Top sliding compass bar */}
          <g clipPath="url(#hud-compass-clip)">
            {[-1, 0, 1].map((loopCopy) =>
              compassLabels.map((label, idx) => {
                const tickX =
                  cx +
                  compassOffset +
                  (loopCopy * compassLabels.length + idx) * compassStep;
                return (
                  <g key={`${loopCopy}-${idx}`}>
                    <line
                      x1={tickX}
                      y1={margin + 46 * unit}
                      x2={tickX}
                      y2={margin + 60 * unit}
                      stroke={WHITE}
                      strokeWidth={2.5 * unit}
                    />
                    <text
                      x={tickX}
                      y={margin + 38 * unit}
                      textAnchor="middle"
                      fill={WHITE}
                      fontFamily={MONO_FONT}
                      fontSize={20 * unit}
                      fontWeight={700}
                    >
                      {label}
                    </text>
                  </g>
                );
              })
            )}
          </g>
          {/* Center compass pointer */}
          <polygon
            points={`${cx},${margin + 66 * unit} ${cx - 8 * unit},${margin + 78 * unit} ${cx + 8 * unit},${margin + 78 * unit}`}
            fill={REC_RED}
          />

          {/* Top-left REC + Bottom-left timecode */}
          <g>
            {recVisible && (
              <circle
                cx={margin + 36 * unit}
                cy={margin + 36 * unit}
                r={10 * unit}
                fill={REC_RED}
              />
            )}
            <text
              x={margin + 58 * unit}
              y={margin + 45 * unit}
              fill={WHITE}
              fontFamily={MONO_FONT}
              fontSize={24 * unit}
              fontWeight={700}
            >
              REC
            </text>
          </g>
          {renderBattery()}

          {/* Artificial horizon */}
          <g transform={`translate(${cx}, ${cy + horizonPitchY}) rotate(${horizonRollDeg})`}>
            <line
              x1={-150 * unit}
              y1={0}
              x2={-42 * unit}
              y2={0}
              stroke={WHITE}
              strokeWidth={3 * unit}
            />
            <line
              x1={42 * unit}
              y1={0}
              x2={150 * unit}
              y2={0}
              stroke={WHITE}
              strokeWidth={3 * unit}
            />
            <line
              x1={-80 * unit}
              y1={-46 * unit}
              x2={80 * unit}
              y2={-46 * unit}
              stroke={WHITE}
              strokeWidth={2 * unit}
            />
            <line
              x1={-80 * unit}
              y1={46 * unit}
              x2={80 * unit}
              y2={46 * unit}
              stroke={WHITE}
              strokeWidth={2 * unit}
            />
            <circle cx={0} cy={0} r={6 * unit} fill="none" stroke={WHITE} strokeWidth={2.5 * unit} />
          </g>

          {/* Left & right telemetry elevation ladders */}
          {[-2, -1, 0, 1, 2].map((step) => {
            const y = cy + step * 52 * unit;
            const len = step === 0 ? 30 * unit : 16 * unit;
            return (
              <g key={`alt-${step}`} stroke={WHITE} strokeWidth={2.5 * unit}>
                <line x1={margin + 28 * unit} y1={y} x2={margin + 28 * unit + len} y2={y} />
                <line x1={width - margin - 28 * unit - len} y1={y} x2={width - margin - 28 * unit} y2={y} />
              </g>
            );
          })}

          <text
            x={margin + 32 * unit}
            y={height - margin - 28 * unit}
            fill={WHITE}
            fontFamily={MONO_FONT}
            fontSize={24 * unit}
            fontWeight={600}
            style={{ fontVariantNumeric: 'tabular-nums' }}
          >
            {`ALT 120M   SPD 14M/S   ${timecode}`}
          </text>
        </svg>
      </AbsoluteFill>
    );
  }

  // cinemaPro: full cinema DSLR HUD with timecode, exposure specs, focus frame & stereo audio bars
  const audioBars = 12;
  const barWidth = 10 * unit;
  const barGap = 5 * unit;
  const audioStartX = width - margin - 26 * unit - audioBars * (barWidth + barGap);
  const audioBaseY = height - margin - 28 * unit;

  return (
    <AbsoluteFill style={{ backgroundColor }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        {renderCornerBrackets(false)}

        {/* Top-left REC indicator */}
        <g>
          {recVisible && (
            <circle
              cx={margin + 36 * unit}
              cy={margin + 35 * unit}
              r={11 * unit}
              fill={REC_RED}
            />
          )}
          <text
            x={margin + 60 * unit}
            y={margin + 44 * unit}
            fill={WHITE}
            fontFamily={MONO_FONT}
            fontSize={26 * unit}
            fontWeight={700}
            letterSpacing={2 * unit}
          >
            REC
          </text>
        </g>

        {/* Top-center running timecode */}
        <text
          x={cx}
          y={margin + 44 * unit}
          textAnchor="middle"
          fill={WHITE}
          fontFamily={MONO_FONT}
          fontSize={28 * unit}
          fontWeight={700}
          style={{ fontVariantNumeric: 'tabular-nums' }}
        >
          {timecode}
        </text>

        {renderBattery()}

        {/* Center focus frame & crosshair */}
        <g fill="none" stroke={WHITE} strokeWidth={2.5 * unit}>
          <path
            d={`M ${cx - 24 * unit} ${cy} L ${cx + 24 * unit} ${cy} M ${cx} ${cy - 24 * unit} L ${cx} ${cy + 24 * unit}`}
          />
          <path
            d={`M ${cx - 110 * unit} ${cy - 54 * unit} L ${cx - 110 * unit} ${cy - 78 * unit} L ${cx - 86 * unit} ${cy - 78 * unit}`}
          />
          <path
            d={`M ${cx + 86 * unit} ${cy - 78 * unit} L ${cx + 110 * unit} ${cy - 78 * unit} L ${cx + 110 * unit} ${cy - 54 * unit}`}
          />
          <path
            d={`M ${cx - 110 * unit} ${cy + 54 * unit} L ${cx - 110 * unit} ${cy + 78 * unit} L ${cx - 86 * unit} ${cy + 78 * unit}`}
          />
          <path
            d={`M ${cx + 86 * unit} ${cy + 78 * unit} L ${cx + 110 * unit} ${cy + 78 * unit} L ${cx + 110 * unit} ${cy + 54 * unit}`}
          />
        </g>

        {/* Bottom-left generic cinema exposure readout */}
        <text
          x={margin + 32 * unit}
          y={height - margin - 28 * unit}
          fill={WHITE}
          fontFamily={MONO_FONT}
          fontSize={24 * unit}
          fontWeight={600}
          style={{ fontVariantNumeric: 'tabular-nums' }}
        >
          {`${fps}FPS   180.0°   F2.8   ISO 800   5600K`}
        </text>

        {/* Bottom-right animated audio meter bars */}
        <g>
          {Array.from({ length: audioBars }, (_, idx) => {
            const level =
              0.22 +
              0.78 *
                (0.5 + 0.5 * Math.sin(theta * 4 + idx * 0.85)) *
                (0.5 + 0.5 * Math.cos(theta * 3 - idx * 0.4));
            const h = 10 * unit + level * 42 * unit;
            const barColor = idx >= audioBars - 2 && level > 0.72 ? REC_RED : WHITE;
            return (
              <rect
                key={`aud-${idx}`}
                x={audioStartX + idx * (barWidth + barGap)}
                y={audioBaseY - h}
                width={barWidth}
                height={h}
                rx={2 * unit}
                fill={barColor}
              />
            );
          })}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

