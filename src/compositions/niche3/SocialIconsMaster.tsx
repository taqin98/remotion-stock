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

export const socialIconsSchema = masterCompositionSchema.extend({
  actionType: z
    .enum(['subscribeBell', 'likeHeartPop', 'cursorClick', 'searchBar'])
    .default('subscribeBell'),
  bgMode: bgModeSchema.default('alpha'),
});

export type SocialIconsProps = z.infer<typeof socialIconsSchema>;

const SANS_FONT =
  'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

interface PointerCursorProps {
  x: number;
  y: number;
  scale: number;
  unit: number;
}

const PointerCursor: React.FC<PointerCursorProps> = ({ x, y, scale, unit }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale * unit})`}>
    <path
      d="M 0 0 L 0 54 L 14 41 L 24 62 L 33 57 L 23 36 L 41 36 Z"
      fill="#FFFFFF"
      stroke="#0F172A"
      strokeWidth={4}
      strokeLinejoin="round"
    />
  </g>
);

const getInOutScale = (
  frame: number,
  fps: number,
  durationInFrames: number
): number => {
  const enterSpring = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 180, mass: 0.7 },
  });
  const exitT = interpolate(
    frame,
    [durationInFrames - 22, durationInFrames],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );
  return enterSpring * (1 - easeOutExpo(exitT));
};

export const SocialIconsMaster: React.FC<SocialIconsProps> = ({
  actionType,
  bgMode,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps, durationInFrames } = useVideoConfig();
  const unit = Math.min(width, height) / 1080;
  const backgroundColor = getOverlayBackground(bgMode);
  const cx = width / 2;
  const cy = height / 2;

  if (actionType === 'subscribeBell') {
    const groupScale = getInOutScale(frame, fps, durationInFrames);
    const subClickFrame = 58;
    const bellClickFrame = 98;
    const isSubscribed = frame >= subClickFrame;
    const bellActive = frame >= bellClickFrame;

    const btnPress =
      frame >= subClickFrame - 4 && frame <= subClickFrame + 8
        ? 1 - 0.08 * Math.sin(((frame - (subClickFrame - 4)) / 12) * Math.PI)
        : 1;

    const bellSwing = bellActive
      ? Math.sin((frame - bellClickFrame) * 0.65) *
        Math.exp(-(frame - bellClickFrame) * 0.08) *
        24
      : 0;

    // Cursor path: enter from bottom-right -> subscribe btn -> bell icon -> exit right
    const cursorX =
      frame < 30
        ? cx + 320 * unit
        : frame < 52
          ? interpolate(frame, [30, 52], [cx + 320 * unit, cx - 55 * unit], {
              extrapolateRight: 'clamp',
            })
          : frame < 76
            ? cx - 55 * unit
            : frame < 94
              ? interpolate(frame, [76, 94], [cx - 55 * unit, cx + 195 * unit], {
                  extrapolateRight: 'clamp',
                })
              : frame < 130
                ? cx + 195 * unit
                : interpolate(frame, [130, 155], [cx + 195 * unit, cx + 440 * unit], {
                    extrapolateRight: 'clamp',
                  });

    const cursorY =
      frame < 30
        ? cy + 260 * unit
        : frame < 52
          ? interpolate(frame, [30, 52], [cy + 260 * unit, cy + 14 * unit], {
              extrapolateRight: 'clamp',
            })
          : frame < 130
            ? cy + 14 * unit
            : interpolate(frame, [130, 155], [cy + 14 * unit, cy + 260 * unit], {
                extrapolateRight: 'clamp',
              });

    const cursorScale =
      (frame >= subClickFrame - 3 && frame <= subClickFrame + 5) ||
      (frame >= bellClickFrame - 3 && frame <= bellClickFrame + 5)
        ? 0.84
        : 1;
    const cursorVisible = frame >= 30 && frame < 155;

    const pillW = 340 * unit;
    const pillH = 92 * unit;
    const pillX = cx - 220 * unit;
    const pillY = cy - pillH / 2;
    const bellCx = cx + 195 * unit;

    const burstProgress = bellActive
      ? interpolate(frame, [bellClickFrame, bellClickFrame + 18], [0, 1], {
          extrapolateRight: 'clamp',
        })
      : 0;

    return (
      <AbsoluteFill style={{ backgroundColor }}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <g transform={`translate(${cx}, ${cy}) scale(${groupScale}) translate(${-cx}, ${-cy})`}>
            {/* Subscribe pill button */}
            <g
              transform={`translate(${pillX + pillW / 2}, ${cy}) scale(${btnPress}) translate(${-(pillX + pillW / 2)}, ${-cy})`}
            >
              <rect
                x={pillX}
                y={pillY}
                width={pillW}
                height={pillH}
                rx={pillH / 2}
                fill={isSubscribed ? '#475569' : '#E62117'}
                stroke="#FFFFFF"
                strokeWidth={3.5 * unit}
              />
              <text
                x={pillX + pillW / 2}
                y={cy + 11 * unit}
                textAnchor="middle"
                fill="#FFFFFF"
                fontFamily={SANS_FONT}
                fontSize={32 * unit}
                fontWeight={800}
                letterSpacing={2 * unit}
              >
                {isSubscribed ? 'SUBSCRIBED' : 'SUBSCRIBE'}
              </text>
            </g>

            {/* Generic notification bell icon */}
            <g transform={`translate(${bellCx}, ${cy})`}>
              <circle
                r={46 * unit}
                fill={bellActive ? '#1E293B' : '#F8FAFC'}
                stroke="#0F172A"
                strokeWidth={3.5 * unit}
              />
              <g transform={`rotate(${bellSwing}) scale(${unit})`}>
                <path
                  d="M 0 -22 C -11 -22 -17 -13 -17 -2 L -17 11 L -23 17 L 23 17 L 17 11 L 17 -2 C 17 -13 11 -22 0 -22 Z"
                  fill={bellActive ? '#FACC15' : '#0F172A'}
                />
                <circle
                  cx={0}
                  cy={23}
                  r={5}
                  fill={bellActive ? '#FACC15' : '#0F172A'}
                />
              </g>
              {burstProgress > 0 && burstProgress < 1 && (
                <g stroke="#FACC15" strokeWidth={4 * unit} strokeLinecap="round">
                  {Array.from({ length: 6 }, (_, i) => {
                    const angle = (i * Math.PI) / 3 - Math.PI / 6;
                    const r0 = (52 + burstProgress * 18) * unit;
                    const r1 = (68 + burstProgress * 22) * unit;
                    return (
                      <line
                        key={i}
                        x1={Math.cos(angle) * r0}
                        y1={Math.sin(angle) * r0}
                        x2={Math.cos(angle) * r1}
                        y2={Math.sin(angle) * r1}
                      />
                    );
                  })}
                </g>
              )}
            </g>

            {cursorVisible && (
              <PointerCursor
                x={cursorX}
                y={cursorY}
                scale={cursorScale}
                unit={unit}
              />
            )}
          </g>
        </svg>
      </AbsoluteFill>
    );
  }

  if (actionType === 'likeHeartPop') {
    const exitScale =
      1 -
      easeOutExpo(
        interpolate(frame, [durationInFrames - 22, durationInFrames], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      );

    const likePop =
      spring({
        frame: Math.max(0, frame - 8),
        fps,
        config: { damping: 10, stiffness: 200, mass: 0.7 },
      }) * exitScale;

    const heartPop =
      spring({
        frame: Math.max(0, frame - 26),
        fps,
        config: { damping: 10, stiffness: 200, mass: 0.7 },
      }) * exitScale;

    const burstA = interpolate(frame, [16, 42], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const burstB = interpolate(frame, [34, 60], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

    const renderBurst = (
      bx: number,
      by: number,
      p: number,
      color: string
    ) => {
      if (p <= 0 || p >= 1) return null;
      return (
        <g stroke={color} strokeWidth={5 * unit} strokeLinecap="round">
          {Array.from({ length: 8 }, (_, idx) => {
            const angle = (idx * Math.PI) / 4;
            const r0 = (105 + p * 36) * unit;
            const r1 = (128 + p * 44) * unit;
            return (
              <line
                key={idx}
                x1={bx + Math.cos(angle) * r0}
                y1={by + Math.sin(angle) * r0}
                x2={bx + Math.cos(angle) * r1}
                y2={by + Math.sin(angle) * r1}
              />
            );
          })}
        </g>
      );
    };

    const leftCx = cx - 150 * unit;
    const rightCx = cx + 150 * unit;

    return (
      <AbsoluteFill style={{ backgroundColor }}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          {renderBurst(leftCx, cy, burstA, '#3B82F6')}
          {renderBurst(rightCx, cy, burstB, '#F43F5E')}

          {/* Generic thumbs-up badge */}
          <g transform={`translate(${leftCx}, ${cy}) scale(${likePop})`}>
            <circle
              r={92 * unit}
              fill="#2563EB"
              stroke="#FFFFFF"
              strokeWidth={5 * unit}
            />
            <g transform={`scale(${unit * 1.65})`}>
              <rect x={-22} y={-4} width={11} height={26} rx={3} fill="#FFFFFF" />
              <path
                d="M -7 -4 L 2 -24 C 5 -24 8 -21 8 -16 L 6 -6 L 19 -6 C 23 -6 25 -2 24 2 L 21 17 C 20 20 17 22 14 22 L -7 22 Z"
                fill="#FFFFFF"
              />
            </g>
          </g>

          {/* Generic heart badge */}
          <g transform={`translate(${rightCx}, ${cy}) scale(${heartPop})`}>
            <circle
              r={92 * unit}
              fill="#F43F5E"
              stroke="#FFFFFF"
              strokeWidth={5 * unit}
            />
            <g transform={`scale(${unit * 1.65})`}>
              <path
                d="M 0 22 C -26 4 -26 -20 -12 -22 C -4 -23 0 -15 0 -15 C 0 -15 4 -23 12 -22 C 26 -20 26 4 0 22 Z"
                fill="#FFFFFF"
              />
            </g>
          </g>
        </svg>
      </AbsoluteFill>
    );
  }

  if (actionType === 'cursorClick') {
    const enterT = easeOutExpo(
      interpolate(frame, [0, 32], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    );
    const exitT = easeOutExpo(
      interpolate(frame, [durationInFrames - 32, durationInFrames], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    );

    const posX = cx + (1 - enterT) * -280 * unit + exitT * 340 * unit;
    const posY = cy + (1 - enterT) * 240 * unit + exitT * 240 * unit;

    const click1Frame = 45;
    const click2Frame = 98;
    const isClick1 = frame >= click1Frame - 4 && frame <= click1Frame + 6;
    const isClick2 = frame >= click2Frame - 4 && frame <= click2Frame + 6;
    const cursorScale = isClick1 || isClick2 ? 0.84 : 1;

    const renderRipples = (clickFrame: number) => {
      if (frame < clickFrame || frame > clickFrame + 36) return null;
      const p1 = (frame - clickFrame) / 36;
      const p2 = Math.max(0, (frame - clickFrame - 6) / 30);

      return (
        <g fill="none">
          <circle
            cx={cx}
            cy={cy}
            r={(18 + p1 * 140) * unit}
            stroke="#2563EB"
            strokeWidth={Math.max(1, (1 - p1) * 9) * unit}
          />
          {p2 > 0 && (
            <circle
              cx={cx}
              cy={cy}
              r={(14 + p2 * 110) * unit}
              stroke="#FFFFFF"
              strokeWidth={Math.max(1, (1 - p2) * 7) * unit}
            />
          )}
        </g>
      );
    };

    return (
      <AbsoluteFill style={{ backgroundColor }}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          {renderRipples(click1Frame)}
          {renderRipples(click2Frame)}
          <PointerCursor
            x={posX}
            y={posY}
            scale={cursorScale * 1.45}
            unit={unit}
          />
        </svg>
      </AbsoluteFill>
    );
  }

  // searchBar: blank minimalist rounded search bar + magnifying glass click
  const barScale = getInOutScale(frame, fps, durationInFrames);
  const barW = 740 * unit;
  const barH = 104 * unit;
  const barX = cx - barW / 2;
  const barY = cy - barH / 2;
  const btnCx = barX + barW - 56 * unit;

  const clickFrame = 84;
  const caretVisible = Math.floor(frame / 16) % 2 === 0 && frame < clickFrame + 10;
  const cursorT = easeOutExpo(
    interpolate(frame, [28, 74], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );
  const cursorExitT = easeOutExpo(
    interpolate(frame, [132, 160], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );

  const cursorX =
    cx + 220 * unit + (btnCx - (cx + 220 * unit)) * cursorT + cursorExitT * 280 * unit;
  const cursorY =
    cy + 240 * unit + (cy + 12 * unit - (cy + 240 * unit)) * cursorT + cursorExitT * 240 * unit;
  const isClick = frame >= clickFrame - 3 && frame <= clickFrame + 6;
  const btnScale = isClick ? 0.88 : 1;

  return (
    <AbsoluteFill style={{ backgroundColor }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <g transform={`translate(${cx}, ${cy}) scale(${barScale}) translate(${-cx}, ${-cy})`}>
          <rect
            x={barX}
            y={barY}
            width={barW}
            height={barH}
            rx={barH / 2}
            fill="#FFFFFF"
            stroke="#CBD5E1"
            strokeWidth={4 * unit}
          />
          {caretVisible && (
            <rect
              x={barX + 52 * unit}
              y={cy - 24 * unit}
              width={4 * unit}
              height={48 * unit}
              rx={2 * unit}
              fill="#0F172A"
            />
          )}
          <g transform={`translate(${btnCx}, ${cy}) scale(${btnScale})`}>
            <circle r={38 * unit} fill="#2563EB" />
            <circle
              cx={-4 * unit}
              cy={-4 * unit}
              r={13 * unit}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth={4.5 * unit}
            />
            <line
              x1={6 * unit}
              y1={6 * unit}
              x2={16 * unit}
              y2={16 * unit}
              stroke="#FFFFFF"
              strokeWidth={5 * unit}
              strokeLinecap="round"
            />
          </g>
          {frame >= 28 && frame < 160 && (
            <PointerCursor
              x={cursorX}
              y={cursorY}
              scale={isClick ? 0.84 : 1}
              unit={unit}
            />
          )}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

