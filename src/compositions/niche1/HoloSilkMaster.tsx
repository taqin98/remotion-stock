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

export const holoSilkSchema = masterCompositionSchema.extend({
  warpScale: z.number().min(0.5).max(4.0).default(1.4),
  iridescenceStrength: z.number().min(0.0).max(1.0).default(0.35),
  foldFrequency: z.number().min(1.0).max(6.0).default(2.5),
  contrastMode: z
    .enum(['highKey', 'deepDark', 'vibrant', 'softWarm'])
    .default('highKey'),
});

export type HoloSilkProps = z.infer<typeof holoSilkSchema>;

const CONTRAST_MODE_MAP: Record<HoloSilkProps['contrastMode'], number> = {
  highKey: 0,
  deepDark: 1,
  vibrant: 2,
  softWarm: 3,
};

const FRAGMENT_SHADER = /* glsl */ `
${COMMON_FRAGMENT_HEADER}

uniform vec2 uResolution;
uniform float uFrame;
uniform float uTheta;
uniform float uWarpScale;
uniform float uIridescenceStrength;
uniform float uFoldFrequency;
uniform float uContrastMode;

uniform vec3 uBgOklch;
uniform vec3 uSurfaceOklch;
uniform vec3 uPrimaryOklch;
uniform vec3 uSecondaryOklch;
uniform vec3 uAccentOklch;
uniform vec3 uHighlightOklch;

float evalSilkHeight(vec2 p) {
  // Closed 3D circular path guarantees 100% seamless loop across 450 frames.
  vec3 loopOffsetA = vec3(cos(uTheta) * 0.55, sin(uTheta) * 0.55, cos(uTheta - 1.04719) * 0.45);
  vec3 loopOffsetB = vec3(sin(uTheta) * 0.42, -cos(uTheta) * 0.42, sin(uTheta + 0.78539) * 0.45);

  vec2 scaled = p * uWarpScale;
  float warpX = snoise3(vec3(scaled * 0.85, 0.0) + loopOffsetA);
  float warpY = snoise3(vec3(scaled * 0.85 + vec2(4.2, -3.1), 1.3) + loopOffsetB);
  vec2 warped = scaled + vec2(warpX, warpY) * 0.55;

  float folds = sin(warped.x * uFoldFrequency + warped.y * (uFoldFrequency * 0.65) + cos(uTheta) * 0.5);
  float detail = snoise3(vec3(warped * 1.15, 2.7) + loopOffsetA * 0.7);

  return folds * 0.52 + detail * 0.48;
}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 p = getAspectUv(vUv, aspect);

  float eps = 0.008;
  float hCenter = evalSilkHeight(p);
  float hDx = evalSilkHeight(p + vec2(eps, 0.0));
  float hDy = evalSilkHeight(p + vec2(0.0, eps));

  vec3 normal = normalize(vec3(hCenter - hDx, hCenter - hDy, eps * 3.2));
  float ndotv = clamp(normal.z, 0.0, 1.0);
  float fresnel = pow(1.0 - ndotv, 2.4);

  // Base satin tone progression along the warped silk surface.
  float toneFactor = clamp(hCenter * 0.48 + 0.5, 0.0, 1.0);
  vec3 baseSilkRgb = mixOklchPalette4(
    uBgOklch,
    uSurfaceOklch,
    uPrimaryOklch,
    uSecondaryOklch,
    toneFactor
  );

  // Thin-film iridescent interference shifts OKLCH hue with viewing angle & fold height.
  float opticalPhase = ndotv * 4.5 + hCenter * 1.8 + 0.25 * sin(uTheta);
  float iridHue = mod(uAccentOklch.z + 115.0 * cos(opticalPhase), 360.0);
  float iridLightness = clamp(
    mix(uAccentOklch.x, uHighlightOklch.x, 0.35 + 0.45 * fresnel),
    0.15,
    0.97
  );
  float iridChroma = clamp(
    uAccentOklch.y * (0.75 + 0.75 * fresnel),
    0.02,
    0.19
  );
  vec3 iridescentRgb = oklchToLinearSrgb(vec3(iridLightness, iridChroma, iridHue));

  float iridMask = clamp((0.35 + 0.65 * fresnel) * uIridescenceStrength, 0.0, 0.85);
  vec3 silkRgb = mix(baseSilkRgb, iridescentRgb, iridMask);

  // Contrast shaping per editorial/tech mode.
  vec3 highlightRgb = oklchToLinearSrgb(uHighlightOklch);
  vec3 bgRgb = oklchToLinearSrgb(uBgOklch);

  if (uContrastMode < 0.5) {
    // highKey pearl silk
    silkRgb = mix(silkRgb, highlightRgb, 0.34 + 0.22 * fresnel);
  } else if (uContrastMode < 1.5) {
    // deepDark obsidian AI silk
    float darkShadow = smoothstep(-0.35, 0.65, hCenter);
    silkRgb = mix(bgRgb, silkRgb, 0.22 + 0.72 * darkShadow);
    silkRgb = mix(silkRgb, iridescentRgb, fresnel * 0.42);
  } else if (uContrastMode < 2.5) {
    // vibrant liquid violet-blue silk
    silkRgb = mix(silkRgb, highlightRgb, fresnel * 0.25);
  } else {
    // softWarm rose gold satin
    silkRgb = mix(silkRgb, oklchToLinearSrgb(uPrimaryOklch), 0.16);
    silkRgb = mix(silkRgb, highlightRgb, fresnel * 0.22);
  }

  // Soft center copy-space calm attenuation.
  float copyCalm = 1.0 - smoothstep(0.1, 0.8, length(p * vec2(0.85, 1.0)));
  silkRgb = mix(silkRgb, mix(bgRgb, silkRgb, 0.76), copyCalm * 0.42);

  vec3 finalSrgb = finalizeColorWithGrain(
    silkRgb,
    vUv,
    uResolution,
    uFrame,
    0.02
  );

  gl_FragColor = vec4(finalSrgb, 1.0);
}
`;

export const HoloSilkMaster: React.FC<HoloSilkProps> = ({
  theme,
  warpScale,
  iridescenceStrength,
  foldFrequency,
  contrastMode,
}) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const activeTheme = THEMES[theme];
  const { theta } = getCircularPhase(frame, durationInFrames);

  const uniforms = {
    uResolution: new THREE.Vector2(width, height),
    uFrame: frame,
    uTheta: theta,
    uWarpScale: warpScale,
    uIridescenceStrength: iridescenceStrength,
    uFoldFrequency: foldFrequency,
    uContrastMode: CONTRAST_MODE_MAP[contrastMode],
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

