import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import * as THREE from 'three';
import { z } from 'zod';
import { masterCompositionSchema } from '../../config/masterRegistry';
import { THEMES } from '../../config/themes';
import { getCircularPhase } from '../../utils/loopMath';
import { COMMON_FRAGMENT_HEADER } from '../../shaders/commonGlsl';
import {
  FullScreenShaderQuad,
  oklchToVec3,
} from '../../components/three/FullScreenShaderQuad';

export const frostedBlobsSchema = masterCompositionSchema.extend({
  blobCount: z.number().int().min(2).max(6).default(3),
  frostIntensity: z.number().min(0.1).max(1.0).default(0.7),
  layoutOffset: z
    .enum(['rightFocus', 'centerAmbient', 'diagonalFlow', 'bottomGlow'])
    .default('rightFocus'),
  speed: z.number().int().min(1).max(3).default(1),
});

export type FrostedBlobsProps = z.infer<typeof frostedBlobsSchema>;

const LAYOUT_MODE_MAP: Record<FrostedBlobsProps['layoutOffset'], number> = {
  rightFocus: 0,
  centerAmbient: 1,
  diagonalFlow: 2,
  bottomGlow: 3,
};

const FRAGMENT_SHADER = /* glsl */ `
${COMMON_FRAGMENT_HEADER}

uniform vec2 uResolution;
uniform float uFrame;
uniform float uTheta;
uniform float uBlobCount;
uniform float uFrostIntensity;
uniform float uLayoutMode;
uniform float uSpeed;
uniform float uIsDark;

uniform vec3 uBgOklch;
uniform vec3 uSurfaceOklch;
uniform vec3 uPrimaryOklch;
uniform vec3 uSecondaryOklch;
uniform vec3 uAccentOklch;
uniform vec3 uHighlightOklch;

vec2 getBlobAnchor(int index) {
  float fi = float(index);
  float t = uTheta * uSpeed;
  float orbitX = cos(t + fi * 1.57) * 0.14 + sin(2.0 * t + fi * 2.1) * 0.05;
  float orbitY = sin(t + fi * 1.93) * 0.13 + cos(t - fi * 1.1) * 0.04;

  if (uLayoutMode < 0.5) {
    // rightFocus: leaves calm 60% copy space on left side
    vec2 base = vec2(0.32 + 0.08 * sin(fi * 2.1), (fi - 1.0) * 0.22);
    return base + vec2(orbitX * 0.7, orbitY);
  }
  if (uLayoutMode < 1.5) {
    // centerAmbient: balanced diffused aura around frame
    float angle = fi * 1.570796 + 0.4;
    vec2 base = vec2(cos(angle) * 0.24, sin(angle) * 0.22);
    return base + vec2(orbitX, orbitY);
  }
  if (uLayoutMode < 2.5) {
    // diagonalFlow: sweeping diagonal stream
    float stepNorm = (fi / max(uBlobCount - 1.0, 1.0)) - 0.5;
    vec2 base = vec2(stepNorm * 0.72, -stepNorm * 0.48);
    return base + vec2(orbitX * 0.85, orbitY * 0.85);
  }

  // bottomGlow: serene lower sunset aura leaving top 60% clean for titles
  float spreadX = (fi - 1.0) * 0.26;
  vec2 base = vec2(spreadX, -0.26 + 0.06 * cos(fi * 1.7));
  return base + vec2(orbitX, orbitY * 0.65);
}

vec3 getBlobOklchColor(int index) {
  if (index == 0) return uPrimaryOklch;
  if (index == 1) return uSecondaryOklch;
  if (index == 2) return uAccentOklch;
  if (index == 3) return uPrimaryOklch;
  return uSecondaryOklch;
}

vec3 evaluateMetaballField(vec2 p) {
  float totalWeight = 0.0;
  vec3 weightedColor = vec3(0.0);
  float diffusionScale = mix(0.24, 0.52, uFrostIntensity);

  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    if (fi >= uBlobCount) {
      break;
    }

    vec2 center = getBlobAnchor(i);
    float dist = length(p - center);
    float radius = mix(0.32, 0.24, fi / 5.0) + 0.04 * sin(uTheta * uSpeed + fi * 1.3);

    // Smooth metaball falloff widened by frosted glass diffusion intensity.
    float field = exp(-(dist * dist) / max(0.02, radius * radius + diffusionScale * 0.16));
    vec3 blobRgb = oklchToLinearSrgb(getBlobOklchColor(i));
    weightedColor += blobRgb * field;
    totalWeight += field;
  }

  vec3 baseBg = oklchToLinearSrgb(uBgOklch);
  vec3 surfaceBg = oklchToLinearSrgb(uSurfaceOklch);
  vec3 backdrop = mix(baseBg, surfaceBg, clamp(0.35 + 0.3 * p.y, 0.0, 1.0));

  float energy = clamp(totalWeight * 0.72, 0.0, 1.0);
  vec3 blobMix = totalWeight > 0.0001 ? weightedColor / totalWeight : backdrop;
  float metaballShape = smoothstep(0.14, 0.92, energy);

  return mix(backdrop, blobMix, metaballShape);
}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 p = getAspectUv(vUv, aspect);

  // Subtle frosted glass micro-refraction scatter.
  float microNoiseA = snoise3(vec3(p * 38.0, cos(uTheta) * 0.25));
  float microNoiseB = snoise3(vec3(p * 38.0 + 13.7, sin(uTheta) * 0.25));
  float scatterRadius = uFrostIntensity * 0.028;
  vec2 microJitter = vec2(microNoiseA, microNoiseB) * (scatterRadius * 0.35);

  vec3 colCenter = evaluateMetaballField(p + microJitter);
  vec3 colTap1 = evaluateMetaballField(p + microJitter + vec2(scatterRadius, 0.0));
  vec3 colTap2 = evaluateMetaballField(p + microJitter - vec2(scatterRadius, 0.0));
  vec3 colTap3 = evaluateMetaballField(p + microJitter + vec2(0.0, scatterRadius));
  vec3 colTap4 = evaluateMetaballField(p + microJitter - vec2(0.0, scatterRadius));

  vec3 diffused = colCenter * 0.36 + (colTap1 + colTap2 + colTap3 + colTap4) * 0.16;

  // Matte frosted surface highlight wash.
  vec3 highlightRgb = oklchToLinearSrgb(uHighlightOklch);
  float glassSheen = smoothstep(-0.35, 0.55, p.y - p.x * 0.35)
    * (uIsDark > 0.5 ? 0.05 : 0.14)
    * uFrostIntensity;
  diffused = mix(diffused, highlightRgb, glassSheen);

  vec3 finalSrgb = finalizeColorWithGrain(
    diffused,
    vUv,
    uResolution,
    uFrame,
    0.025
  );

  gl_FragColor = vec4(finalSrgb, 1.0);
}
`;

export const FrostedBlobsMaster: React.FC<FrostedBlobsProps> = ({
  theme,
  blobCount,
  frostIntensity,
  layoutOffset,
  speed,
}) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const activeTheme = THEMES[theme];
  const { theta } = getCircularPhase(frame, durationInFrames);

  const uniforms = {
    uResolution: new THREE.Vector2(width, height),
    uFrame: frame,
    uTheta: theta,
    uBlobCount: blobCount,
    uFrostIntensity: frostIntensity,
    uLayoutMode: LAYOUT_MODE_MAP[layoutOffset],
    uSpeed: speed,
    uIsDark: activeTheme.isDark ? 1.0 : 0.0,
    uBgOklch: oklchToVec3(activeTheme.oklch.background),
    uSurfaceOklch: oklchToVec3(activeTheme.oklch.surface),
    uPrimaryOklch: oklchToVec3(activeTheme.oklch.primary),
    uSecondaryOklch: oklchToVec3(activeTheme.oklch.secondary),
    uAccentOklch: oklchToVec3(activeTheme.oklch.accent),
    uHighlightOklch: oklchToVec3(activeTheme.oklch.highlight),
  };

  return (
    <FullScreenShaderQuad
      width={width}
      height={height}
      fragmentShader={FRAGMENT_SHADER}
      uniforms={uniforms}
    />
  );
};

