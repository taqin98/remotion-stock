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

export const causticsSchema = masterCompositionSchema.extend({
  causticScale: z.number().min(1.0).max(8.0).default(3.5),
  lightAngle: z.number().min(-90).max(90).default(35),
  softness: z.number().min(0.1).max(1.0).default(0.6),
  wallTextureStrength: z.number().min(0.0).max(1.0).default(0.35),
});

export type CausticsProps = z.infer<typeof causticsSchema>;

const FRAGMENT_SHADER = /* glsl */ `
${COMMON_FRAGMENT_HEADER}

uniform vec2 uResolution;
uniform float uFrame;
uniform float uTheta;
uniform float uCausticScale;
uniform float uLightAngle;
uniform float uSoftness;
uniform float uWallTextureStrength;
uniform float uIsDark;

uniform vec3 uBgOklch;
uniform vec3 uSurfaceOklch;
uniform vec3 uPrimaryOklch;
uniform vec3 uSecondaryOklch;
uniform vec3 uAccentOklch;
uniform vec3 uHighlightOklch;

vec2 hash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

// Periodic Voronoi ridge distance producing organic water-light caustics.
float voronoiCaustic(vec2 uv, float phaseTheta) {
  vec2 cell = floor(uv);
  vec2 f = fract(uv);

  float minDist = 8.0;
  float secondDist = 8.0;

  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 neighbor = vec2(float(x), float(y));
      vec2 seed = hash22(cell + neighbor);
      float angle = seed.x * 6.2831853 + phaseTheta;
      float angle2 = seed.y * 6.2831853 - phaseTheta;

      vec2 point = 0.5 + 0.38 * vec2(cos(angle), sin(angle2));
      vec2 diff = neighbor + point - f;
      float d = length(diff);

      if (d < minDist) {
        secondDist = minDist;
        minDist = d;
      } else if (d < secondDist) {
        secondDist = d;
      }
    }
  }

  float edge = secondDist - minDist;
  float sharp = mix(0.36, 0.92, clamp(uSoftness, 0.0, 1.0));
  return pow(1.0 - smoothstep(0.0, sharp, edge), mix(3.4, 1.5, uSoftness));
}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 p = getAspectUv(vUv, aspect);
  vec2 lightUv = rotate2d(radians(uLightAngle)) * p;

  // Fine matte plaster / stone micro-texture across wall surface.
  float plasterFine = snoise3(vec3(p * 18.0, 0.4));
  float plasterCoarse = snoise3(vec3(p * 4.5 + 3.1, 1.2));
  float wallGrain = (plasterFine * 0.6 + plasterCoarse * 0.4) * uWallTextureStrength;

  // Two slightly offset cyclic caustic layers for realistic water refraction depth.
  vec2 flowDrift = vec2(cos(uTheta) * 0.08, sin(uTheta) * 0.08);
  float c1 = voronoiCaustic((lightUv + flowDrift) * uCausticScale, uTheta);
  float c2 = voronoiCaustic((lightUv * 1.18 - flowDrift * 0.7 + 2.4) * uCausticScale, uTheta);
  float causticIntensity = clamp(c1 * 0.65 + c2 * 0.45, 0.0, 1.0);

  // Diagonal architectural window shadow envelope leaving serene copy space.
  float shadowBand = smoothstep(-0.62, 0.58, lightUv.x * 0.75 + lightUv.y * 0.55);
  float windowBeam = 0.42 + 0.58 * shadowBand;

  vec3 wallShadowRgb = oklchToLinearSrgb(uSurfaceOklch);
  vec3 wallBaseRgb = oklchToLinearSrgb(uBgOklch);
  vec3 wallLitRgb = mix(wallShadowRgb, wallBaseRgb, clamp(windowBeam + wallGrain * 0.14, 0.0, 1.0));

  vec3 lightTintRgb = mixOklchLinear(
    uPrimaryOklch,
    uHighlightOklch,
    uIsDark > 0.5 ? 0.45 : 0.72
  );
  vec3 accentGlowRgb = oklchToLinearSrgb(uAccentOklch);

  float causticMask = causticIntensity * (0.35 + 0.65 * shadowBand);
  vec3 resultRgb = mix(
    wallLitRgb,
    lightTintRgb,
    clamp(causticMask * (uIsDark > 0.5 ? 0.58 : 0.78), 0.0, 0.92)
  );
  resultRgb = mix(
    resultRgb,
    accentGlowRgb,
    pow(causticMask, 2.2) * (uIsDark > 0.5 ? 0.24 : 0.14)
  );

  // Subtle architectural plaster texture shading.
  resultRgb *= 1.0 + wallGrain * (uIsDark > 0.5 ? 0.05 : 0.035);

  vec3 finalSrgb = finalizeColorWithGrain(
    resultRgb,
    vUv,
    uResolution,
    uFrame,
    0.025
  );

  gl_FragColor = vec4(finalSrgb, 1.0);
}
`;

export const CausticsMaster: React.FC<CausticsProps> = ({
  theme,
  causticScale,
  lightAngle,
  softness,
  wallTextureStrength,
}) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const activeTheme = THEMES[theme];
  const { theta } = getCircularPhase(frame, durationInFrames);

  const uniforms = {
    uResolution: new THREE.Vector2(width, height),
    uFrame: frame,
    uTheta: theta,
    uCausticScale: causticScale,
    uLightAngle: lightAngle,
    uSoftness: softness,
    uWallTextureStrength: wallTextureStrength,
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

