import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { MasterCompositionProps } from '../config/masterRegistry';
import { THEMES, oklchToCss } from '../config/themes';
import { CHROMA_GREEN_HEX, getCircularPhase } from '../utils/loopMath';

export const MasterScaffold: React.FC<MasterCompositionProps> = ({
  masterId,
  theme,
  bgMode,
}) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const activeTheme = THEMES[theme];
  const { theta, cosTheta, sinTheta } = getCircularPhase(
    frame,
    durationInFrames
  );

  const isOverlay = bgMode !== undefined;

  if (isOverlay) {
    const backgroundColor =
      bgMode === 'greenScreen' ? CHROMA_GREEN_HEX : 'transparent';

    if (masterId === 'M09') {
      const midpoint = durationInFrames / 2;
      const progress =
        frame <= midpoint
          ? frame / midpoint
          : 1 - (frame - midpoint) / midpoint;
      const clampedProgress = Math.min(1, Math.max(0, progress));
      const maxDimension = Math.hypot(width, height);
      const radius = maxDimension * 0.55 * clampedProgress;

      return (
        <AbsoluteFill style={{ backgroundColor }}>
          <svg
            width={width}
            height={height}
            viewBox={`0 0 ${width} ${height}`}
          >
            <circle
              cx={width / 2}
              cy={height / 2}
              r={radius * 1.15}
              fill={activeTheme.hex.primary}
            />
            <circle
              cx={width / 2}
              cy={height / 2}
              r={radius}
              fill={activeTheme.hex.accent}
            />
          </svg>
        </AbsoluteFill>
      );
    }

    const barWidth = width * 0.28;
    const barHeight = height * 0.08;
    const offsetX = width * 0.06;
    const offsetY = height * 0.82;

    return (
      <AbsoluteFill style={{ backgroundColor }}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <rect
            x={offsetX}
            y={offsetY}
            width={barWidth}
            height={barHeight}
            rx={16}
            fill="#1E293B"
          />
          <rect
            x={offsetX}
            y={offsetY}
            width={16}
            height={barHeight}
            rx={8}
            fill="#2563EB"
          />
          <circle
            cx={offsetX + barWidth - 48}
            cy={offsetY + barHeight / 2}
            r={12 + 4 * sinTheta}
            fill="#FFFFFF"
          />
        </svg>
      </AbsoluteFill>
    );
  }

  const baseBg = oklchToCss(activeTheme.oklch.background);
  const primaryGlow = oklchToCss(activeTheme.oklch.primary, 0.55);
  const secondaryGlow = oklchToCss(activeTheme.oklch.secondary, 0.45);
  const accentGlow = oklchToCss(activeTheme.oklch.accent, 0.35);

  const orb1X = 50 + 18 * cosTheta;
  const orb1Y = 50 + 14 * sinTheta;
  const orb2X = 50 - 20 * sinTheta;
  const orb2Y = 50 + 16 * Math.cos(theta + Math.PI / 3);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: baseBg,
        backgroundImage: [
          `radial-gradient(circle at ${orb1X}% ${orb1Y}%, ${primaryGlow} 0%, transparent 55%)`,
          `radial-gradient(circle at ${orb2X}% ${orb2Y}%, ${secondaryGlow} 0%, transparent 50%)`,
          `linear-gradient(${(theta * 180) / Math.PI}deg, transparent 35%, ${accentGlow} 100%)`,
        ].join(', '),
      }}
    />
  );
};

