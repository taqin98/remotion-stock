import React, { useMemo } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import * as THREE from 'three';
import { z } from 'zod';
import { masterCompositionSchema } from '../../config/masterRegistry';
import { THEMES } from '../../config/themes';
import { getCircularPhase } from '../../utils/loopMath';

export const archPortalSchema = masterCompositionSchema.extend({
  archShape: z
    .enum(['roundArch', 'minimalRect', 'organicRing'])
    .default('roundArch'),
  spacing: z.number().min(2.5).max(8.0).default(4.5),
  fogColor: z.string().default('#F7EFE5'),
});

export type ArchPortalProps = z.infer<typeof archPortalSchema>;

const PORTAL_INDICES = Array.from({ length: 16 }, (_, idx) => idx - 1);

export const ArchPortalMaster: React.FC<ArchPortalProps> = ({
  theme,
  archShape,
  spacing,
  fogColor,
}) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const activeTheme = THEMES[theme];
  const { progress } = getCircularPhase(frame, durationInFrames);

  const archGeometry = useMemo(() => {
    if (archShape === 'organicRing') {
      return null;
    }

    // Outer wall is CCW; inner hole MUST be CW for clean ExtrudeGeometry triangulation.
    const outerHalfW = 10;
    const outerHalfH = 10;
    const wallShape = new THREE.Shape();
    wallShape.moveTo(-outerHalfW, -outerHalfH);
    wallShape.lineTo(outerHalfW, -outerHalfH);
    wallShape.lineTo(outerHalfW, outerHalfH);
    wallShape.lineTo(-outerHalfW, outerHalfH);
    wallShape.closePath();

    const hole = new THREE.Path();
    if (archShape === 'roundArch') {
      const holeR = 1.05;
      const wallBottom = -1.65;
      const archSpringY = 0.15;
      hole.moveTo(-holeR, wallBottom);
      hole.lineTo(-holeR, archSpringY);
      hole.absarc(0, archSpringY, holeR, Math.PI, 0, true);
      hole.lineTo(holeR, wallBottom);
      hole.closePath();
    } else {
      const hw = 1.15;
      const hh = 1.45;
      hole.moveTo(-hw, -hh);
      hole.lineTo(-hw, hh);
      hole.lineTo(hw, hh);
      hole.lineTo(hw, -hh);
      hole.closePath();
    }
    wallShape.holes.push(hole);

    const depth = 0.55;
    const geometry = new THREE.ExtrudeGeometry(wallShape, {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 3,
      curveSegments: 48,
    });
    geometry.translate(0, 0, -depth / 2);
    return geometry;
  }, [archShape]);

  const isPortrait = height > width;
  const cameraFov = isPortrait ? 52 : 40;
  const step = spacing * 0.72;

  const surfaceHex = activeTheme.isDark
    ? activeTheme.hex.surface
    : activeTheme.hex.surface;
  const accentHex = activeTheme.hex.accent;
  const primaryHex = activeTheme.hex.primary;

  return (
    <ThreeCanvas
      width={width}
      height={height}
      dpr={1}
      camera={{
        position: [0, 0, 0],
        fov: cameraFov,
        near: 0.1,
        far: 120,
      }}
      gl={{
        antialias: true,
        alpha: false,
        preserveDrawingBuffer: true,
      }}
      style={{ width, height, display: 'block' }}
    >
      <color attach="background" args={[fogColor]} />
      <fog attach="fog" args={[fogColor, step * 1.6, step * 9.5]} />

      <ambientLight intensity={activeTheme.isDark ? 0.5 : 0.78} />
      <directionalLight
        position={[3.5, 5, 4]}
        intensity={activeTheme.isDark ? 1.15 : 1.35}
        color={activeTheme.hex.highlight}
      />
      <directionalLight
        position={[-4, -2.5, 3]}
        intensity={0.6}
        color={primaryHex}
      />
      <pointLight
        position={[0, 0.25, -step * 3.5]}
        intensity={activeTheme.isDark ? 2.6 : 1.5}
        distance={step * 10}
        color={activeTheme.isDark ? accentHex : fogColor}
      />

      {PORTAL_INDICES.map((idx) => {
        const z = -(idx + 1.35) * step + progress * step;

        if (archShape === 'organicRing') {
          return (
            <group key={idx} position={[0, 0, z]}>
              <mesh>
                <torusGeometry args={[1.38, 0.17, 32, 72]} />
                <meshPhysicalMaterial
                  color={primaryHex}
                  roughness={0.22}
                  metalness={0.18}
                  clearcoat={0.85}
                  clearcoatRoughness={0.18}
                  emissive={activeTheme.hex.surface}
                  emissiveIntensity={0.35}
                />
              </mesh>
              <mesh>
                <torusGeometry args={[1.22, 0.028, 16, 72]} />
                <meshStandardMaterial
                  color={accentHex}
                  emissive={accentHex}
                  emissiveIntensity={1.25}
                  roughness={0.2}
                />
              </mesh>
            </group>
          );
        }

        if (archShape === 'minimalRect' && archGeometry) {
          return (
            <group key={idx} position={[0, 0, z]}>
              <mesh geometry={archGeometry}>
                <meshStandardMaterial
                  color={activeTheme.hex.background}
                  roughness={0.72}
                  metalness={0.18}
                />
              </mesh>
              <mesh position={[0, 1.45, 0]}>
                <boxGeometry args={[2.32, 0.036, 0.58]} />
                <meshStandardMaterial
                  color={accentHex}
                  emissive={accentHex}
                  emissiveIntensity={1.8}
                />
              </mesh>
              <mesh position={[0, -1.45, 0]}>
                <boxGeometry args={[2.32, 0.036, 0.58]} />
                <meshStandardMaterial
                  color={accentHex}
                  emissive={accentHex}
                  emissiveIntensity={1.8}
                />
              </mesh>
              <mesh position={[-1.15, 0, 0]}>
                <boxGeometry args={[0.036, 2.9, 0.58]} />
                <meshStandardMaterial
                  color={primaryHex}
                  emissive={primaryHex}
                  emissiveIntensity={1.5}
                />
              </mesh>
              <mesh position={[1.15, 0, 0]}>
                <boxGeometry args={[0.036, 2.9, 0.58]} />
                <meshStandardMaterial
                  color={primaryHex}
                  emissive={primaryHex}
                  emissiveIntensity={1.5}
                />
              </mesh>
            </group>
          );
        }

        if (!archGeometry) return null;

        return (
          <mesh key={idx} position={[0, 0, z]} geometry={archGeometry}>
            <meshStandardMaterial
              color={surfaceHex}
              roughness={0.82}
              metalness={0.04}
            />
          </mesh>
        );
      })}
    </ThreeCanvas>
  );
};
