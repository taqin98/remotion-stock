import React, { useMemo } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { masterCompositionSchema } from '../../config/masterRegistry';
import { THEMES, oklchToRgba } from '../../config/themes';
import { getCircularPhase } from '../../utils/loopMath';
import { createSeededRandom } from '../../utils/noiseAndRandom';

export const glassOrbsSchema = masterCompositionSchema.extend({
  orbCount: z.number().int().min(6).max(24).default(14),
  materialMode: z
    .enum(['frostedGlass', 'pearlMatte', 'darkChrome'])
    .default('pearlMatte'),
  orbitRadius: z.number().min(1.5).max(6.0).default(3.2),
});

export type GlassOrbsProps = z.infer<typeof glassOrbsSchema>;

interface OrbSpec {
  id: number;
  baseX: number;
  baseY: number;
  baseZ: number;
  ampX: number;
  ampY: number;
  ampZ: number;
  phaseX: number;
  phaseY: number;
  phaseZ: number;
  radius: number;
  colorSlot: 'surface' | 'primary' | 'secondary' | 'accent' | 'highlight';
}

export const GlassOrbsMaster: React.FC<GlassOrbsProps> = ({
  theme,
  orbCount,
  materialMode,
  orbitRadius,
}) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const activeTheme = THEMES[theme];
  const { theta, cosTheta, sinTheta } = getCircularPhase(
    frame,
    durationInFrames
  );
  const isPortrait = height > width;

  const orbs = useMemo<OrbSpec[]>(() => {
    const rng = createSeededRandom(
      orbCount * 131 + Math.round(orbitRadius * 41) + (isPortrait ? 7 : 0)
    );
    const slots: OrbSpec['colorSlot'][] =
      materialMode === 'pearlMatte'
        ? ['highlight', 'primary', 'surface', 'secondary']
        : ['primary', 'secondary', 'accent', 'highlight'];

    return Array.from({ length: orbCount }, (_, idx) => {
      const angle = (idx / orbCount) * Math.PI * 2 + rng() * 0.45;
      // Leave calm center zone for copy space by placing orbs in an elliptical ring.
      const ringDist = orbitRadius * (0.58 + rng() * 0.72);
      const spreadX = isPortrait ? 0.76 : 1.38;
      const spreadY = isPortrait ? 1.32 : 0.78;

      return {
        id: idx,
        baseX: Math.cos(angle) * ringDist * spreadX,
        baseY: Math.sin(angle) * ringDist * spreadY,
        baseZ: -1.8 + rng() * 2.8,
        ampX: 0.25 + rng() * 0.35,
        ampY: 0.22 + rng() * 0.32,
        ampZ: 0.2 + rng() * 0.35,
        phaseX: rng() * Math.PI * 2,
        phaseY: rng() * Math.PI * 2,
        phaseZ: rng() * Math.PI * 2,
        radius: 0.28 + rng() * 0.56,
        colorSlot: slots[idx % slots.length],
      };
    });
  }, [isPortrait, orbCount, orbitRadius]);

  const bgTop = oklchToRgba(activeTheme.oklch.background);
  const bgBottom = oklchToRgba(activeTheme.oklch.surface);
  const bokehPrimary = oklchToRgba(
    activeTheme.oklch.primary,
    activeTheme.isDark ? 0.26 : 0.28
  );
  const bokehAccent = oklchToRgba(
    activeTheme.oklch.accent,
    activeTheme.isDark ? 0.22 : 0.24
  );

  const unit = Math.min(width, height) / 1080;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(155deg, ${bgTop} 0%, ${bgBottom} 100%)`,
      }}
    >
      {/* Soft bokeh atmospheric depth layer behind 3D orbs */}
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ position: 'absolute', inset: 0 }}
      >
        <defs>
          <radialGradient id="orb-bokeh-a">
            <stop offset="0%" stopColor={bokehPrimary} />
            <stop offset="100%" stopColor={bokehPrimary} stopOpacity={0} />
          </radialGradient>
          <radialGradient id="orb-bokeh-b">
            <stop offset="0%" stopColor={bokehAccent} />
            <stop offset="100%" stopColor={bokehAccent} stopOpacity={0} />
          </radialGradient>
        </defs>
        <circle
          cx={width * (0.24 + 0.05 * cosTheta)}
          cy={height * (0.28 + 0.05 * sinTheta)}
          r={420 * unit}
          fill="url(#orb-bokeh-a)"
        />
        <circle
          cx={width * (0.76 - 0.05 * sinTheta)}
          cy={height * (0.72 + 0.05 * cosTheta)}
          r={480 * unit}
          fill="url(#orb-bokeh-b)"
        />
      </svg>

      <ThreeCanvas
        width={width}
        height={height}
        dpr={1}
        camera={{
          position: [0, 0, isPortrait ? 9.8 : 7.8],
          fov: isPortrait ? 52 : 42,
        }}
        gl={{
          antialias: true,
          alpha: true,
          preserveDrawingBuffer: true,
        }}
        style={{
          width,
          height,
          display: 'block',
          position: 'relative',
        }}
      >
        <ambientLight intensity={materialMode === 'darkChrome' ? 0.35 : 0.78} />
        <directionalLight
          position={[5, 6, 5]}
          intensity={materialMode === 'darkChrome' ? 2.1 : 1.45}
          color={activeTheme.hex.highlight}
        />
        <directionalLight
          position={[-6, -4, -3]}
          intensity={materialMode === 'darkChrome' ? 2.6 : 1.15}
          color={activeTheme.hex.accent}
        />
        <pointLight
          position={[3 * cosTheta, 3 * sinTheta, 4]}
          intensity={materialMode === 'darkChrome' ? 2.4 : 1.25}
          color={activeTheme.hex.primary}
        />

        {orbs.map((orb) => {
          const x = orb.baseX + orb.ampX * Math.cos(theta + orb.phaseX);
          const y = orb.baseY + orb.ampY * Math.sin(theta + orb.phaseY);
          const z = orb.baseZ + orb.ampZ * Math.sin(theta * 2 + orb.phaseZ);

          if (materialMode === 'darkChrome') {
            return (
              <mesh key={orb.id} position={[x, y, z]}>
                <sphereGeometry args={[orb.radius, 48, 36]} />
                <meshPhysicalMaterial
                  color="#12161F"
                  roughness={0.14}
                  metalness={0.92}
                  clearcoat={1.0}
                  clearcoatRoughness={0.1}
                />
              </mesh>
            );
          }

          if (materialMode === 'pearlMatte') {
            return (
              <mesh key={orb.id} position={[x, y, z]}>
                <sphereGeometry args={[orb.radius, 48, 36]} />
                <meshPhysicalMaterial
                  color={activeTheme.hex[orb.colorSlot]}
                  roughness={0.3}
                  metalness={0.1}
                  clearcoat={0.45}
                  clearcoatRoughness={0.25}
                />
              </mesh>
            );
          }

          // frostedGlass
          return (
            <mesh key={orb.id} position={[x, y, z]}>
              <sphereGeometry args={[orb.radius, 48, 36]} />
              <meshPhysicalMaterial
                color={activeTheme.hex[orb.colorSlot]}
                roughness={0.22}
                metalness={0.05}
                clearcoat={0.9}
                clearcoatRoughness={0.2}
                transparent
                opacity={0.86}
              />
            </mesh>
          );
        })}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

