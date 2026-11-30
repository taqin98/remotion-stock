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

export const curvedPrismSchema = masterCompositionSchema.extend({
  curveCount: z.number().int().min(1).max(8).default(2),
  curvature: z.number().min(0.1).max(1.2).default(0.35),
  dispersion: z.number().min(0).max(0.02).default(0.002),
  axis: z.enum(['horizontal', 'vertical', 'diagonal', 'radial']).default('horizontal'),
});

export type CurvedPrismProps = z.infer<typeof curvedPrismSchema>;

const AXIS_MODE_MAP: Record<CurvedPrismProps['axis'], number> = {
  horizontal: 0,
  vertical: 1,
  diagonal: 2,
  radial: 3,
};

const FRAGMENT_SHADER = /* glsl */ `
${COMMON_FRAGMENT_HEADER}

uniform vec2 uResolution;
uniform float uFrame;
uniform float uTheta;
uniform float uCurveCount;
uniform float uCurvature;
uniform float uDispersion;
uniform float uAxisMode;
uniform float uIsDark;

uniform vec3 uBgOklch;
uniform vec3 uSurfaceOklch;
uniform vec3 uPrimaryOklch;
uniform vec3 uSecondaryOklch;
uniform vec3 uAccentOklch;
uniform vec3 uHighlightOklch;

vec2 computePrismCoords(vec2 p) {
  if (uAxisMode < 0.5) {
    // Horizontal curved arc
    float bend = sin(p.x * 2.2 + cos(uTheta) * 0.45) * uCurvature * 0.24;
    return vec2(p.x, p.y + bend);
  }
  if (uAxisMode < 1.5) {
    // Vertical curved arc
    float bend = sin(p.y * 2.2 + sin(uTheta) * 0.45) * uCurvature * 0.24;
    return vec2(p.y, p.x + bend);
  }
  if (uAxisMode < 2.5) {
    // Diagonal 35-deg curved prism
    vec2 rot = rotate2d(0.610865) * p;
    float bend = sin(rot.x * 2.4 + cos(uTheta) * 0.5) * uCurvature * 0.26;
    return vec2(rot.x, rot.y + bend);
  }

  // Radial macro lens centered with gentle orbital sway
  vec2 offsetCenter = vec2(cos(uTheta) * 0.08, sin(uTheta) * 0.06);
  vec2 delta = p - offsetCenter;
  float dist = length(delta);
  float angle = atan(delta.y, delta.x + 0.00001);
  float lensProfile = dist * (1.0 + uCurvature * 0.45 * cos(angle * 2.0 - uTheta));
  return vec2(angle, lensProfile - 0.35);
}

vec3 samplePrismBackdrop(vec2 samplePos, float phaseTheta) {
  float flow = snoise3(vec3(samplePos * 1.1, cos(phaseTheta) * 0.4)) * 0.5 + 0.5;
  float bandWave = 0.5 + 0.5 * sin(samplePos.x * 2.6 + samplePos.y * 1.9 + sin(phaseTheta) * 1.4);
  float mixVal = clamp(flow * 0.6 + bandWave * 0.4, 0.0, 1.0);

  vec3 gradientRgb = mixOklchPalette4(
    uSurfaceOklch,
    uPrimaryOklch,
    uSecondaryOklch,
    uAccentOklch,
    mixVal
  );

  vec3 bgRgb = oklchToLinearSrgb(uBgOklch);
  float centerCalm = 1.0 - smoothstep(0.08, 0.78, length(samplePos * vec2(0.8, 1.0)));
  return mix(bgRgb, gradientRgb, mix(0.9, 0.52, centerCalm * 0.65));
}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 p = getAspectUv(vUv, aspect);
  vec2 prismCoord = computePrismCoords(p);

  float refractedShift = 0.0;
  float crestAccumulator = 0.0;
  float spectrumPhase = 0.0;

  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    if (fi >= uCurveCount) {
      break;
    }

    float normIdx = (fi + 0.5) / max(uCurveCount, 1.0);
    float radialRadius = max(prismCoord.y + 0.35, 0.0);
    float angularWave = uAxisMode >= 2.5
      ? cos(uTheta * 2.0 + prismCoord.x * 2.0) * smoothstep(0.0, 0.12, radialRadius)
      : cos(uTheta * 2.0 + prismCoord.x * 1.8);

    float centerY = (normIdx - 0.5) * 0.85
      + 0.085 * sin(uTheta + fi * 1.45)
      + 0.04 * angularWave;

    float bandWidth = mix(0.26, 0.11, clamp((uCurveCount - 1.0) / 5.0, 0.0, 1.0));
    float distToCrest = (prismCoord.y - centerY) / bandWidth;
    float gaussianLens = exp(-distToCrest * distToCrest * 2.4);

    // Cylindrical lens slope shifts background UV cleanly at each prism ridge.
    float lensSlope = -distToCrest * gaussianLens;
    refractedShift += lensSlope * (0.08 + uCurvature * 0.09);

    float ridgeSharpness = exp(-distToCrest * distToCrest * 14.0);
    crestAccumulator += ridgeSharpness;
    spectrumPhase += gaussianLens * (fi + 1.0);
  }

  vec2 refractedOffset = vec2(refractedShift * 0.45, refractedShift);
  vec2 dispOffset = vec2(uDispersion * 1.6, uDispersion * 2.4) * (0.5 + crestAccumulator);

  vec3 colR = samplePrismBackdrop(p + refractedOffset + dispOffset, uTheta);
  vec3 colG = samplePrismBackdrop(p + refractedOffset, uTheta);
  vec3 colB = samplePrismBackdrop(p + refractedOffset - dispOffset, uTheta);

  vec3 combined = vec3(colR.r, colG.g, colB.b);

  // Thin prismatic spectrum separation along curved lens crests.
  float spectrumT = fract(spectrumPhase * 0.35 + 0.15);
  vec3 spectralTint = mixOklchPalette4(
    uPrimaryOklch,
    uAccentOklch,
    uSecondaryOklch,
    uHighlightOklch,
    spectrumT
  );
  float crestMask = clamp(crestAccumulator * 0.55, 0.0, 1.0);
  combined = mix(combined, spectralTint, crestMask * clamp(uDispersion * 38.0, 0.06, 0.32));

  // Crisp optical specular edge along curved prism peaks.
  vec3 highlightRgb = oklchToLinearSrgb(uHighlightOklch);
  float specularBoost = pow(crestMask, 2.2) * (uIsDark > 0.5 ? 0.32 : 0.42);
  combined = mix(combined, highlightRgb, specularBoost);

  vec3 finalSrgb = finalizeColorWithGrain(
    combined,
    vUv,
    uResolution,
    uFrame,
    0.02
  );

  gl_FragColor = vec4(finalSrgb, 1.0);
}
`;

export const CurvedPrismMaster: React.FC<CurvedPrismProps> = ({
  theme,
  curveCount,
  curvature,
  dispersion,
  axis,
}) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const activeTheme = THEMES[theme];
  const { theta } = getCircularPhase(frame, durationInFrames);

  const uniforms = {
    uResolution: new THREE.Vector2(width, height),
    uFrame: frame,
    uTheta: theta,
    uCurveCount: curveCount,
    uCurvature: curvature,
    uDispersion: dispersion,
    uAxisMode: AXIS_MODE_MAP[axis],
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

