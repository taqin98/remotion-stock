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

export const ribbedGlassSchema = masterCompositionSchema.extend({
  ribDensity: z.number().min(4).max(80).default(18),
  ribAngle: z.number().min(-180).max(180).default(0),
  speed: z.number().int().min(-4).max(4).default(1),
  zoom: z.number().min(0.5).max(3.0).default(1.0),
  chromaticAberration: z.number().min(0).max(0.02).default(0.003),
});

export type RibbedGlassProps = z.infer<typeof ribbedGlassSchema>;

const FRAGMENT_SHADER = /* glsl */ `
${COMMON_FRAGMENT_HEADER}

uniform vec2 uResolution;
uniform float uFrame;
uniform float uTheta;
uniform float uRibDensity;
uniform float uRibAngle;
uniform float uSpeed;
uniform float uZoom;
uniform float uChromaticAberration;
uniform float uIsDark;

uniform vec3 uBgOklch;
uniform vec3 uSurfaceOklch;
uniform vec3 uPrimaryOklch;
uniform vec3 uSecondaryOklch;
uniform vec3 uAccentOklch;
uniform vec3 uHighlightOklch;

float sampleLiquidWave(vec2 p, float phaseTheta) {
  float t = phaseTheta * uSpeed;
  vec2 flow = p * 1.45;
  float h1 = sin(flow.x * 2.1 + t) + 0.5 * sin(flow.y * 3.1 - 2.0 * t);
  float h2 = sin((flow.x * 1.3 - flow.y * 1.7) * 1.8 + t)
    + 0.5 * sin((flow.x + flow.y) * 2.4 + 2.0 * t);

  vec3 noiseCoord = vec3(
    flow * 1.15 + vec2(cos(t) * 0.35, sin(t) * 0.35),
    sin(t + 1.04719) * 0.45
  );
  float n = snoise3(noiseCoord) * 0.65;

  float rawWave = (h1 * 0.42 + h2 * 0.33 + n * 0.45) * 0.35 + 0.5;
  return clamp(rawWave, 0.0, 1.0);
}

vec3 evalBackgroundColor(vec2 samplePos, float phaseTheta) {
  float waveVal = sampleLiquidWave(samplePos, phaseTheta);
  float secondaryMix = 0.5 + 0.5 * sin(samplePos.y * 2.2 - phaseTheta * uSpeed + waveVal * 2.4);

  vec3 richColor = mixOklchPalette4(
    uSurfaceOklch,
    uPrimaryOklch,
    uSecondaryOklch,
    uAccentOklch,
    clamp(waveVal * 0.78 + secondaryMix * 0.22, 0.0, 1.0)
  );

  // Preserve calm center copy space so text overlays stay legible.
  float radialDist = length(samplePos * vec2(0.85, 1.0));
  float copySpaceCalm = 1.0 - smoothstep(0.05, 0.72, radialDist);
  vec3 baseBg = oklchToLinearSrgb(uBgOklch);

  float blendWeight = mix(0.88, 0.48, copySpaceCalm * (uIsDark > 0.5 ? 0.55 : 0.75));
  return mix(baseBg, richColor, blendWeight);
}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 p = getAspectUv(vUv, aspect) / max(uZoom, 0.1);

  float angleRad = radians(uRibAngle);
  vec2 rotUv = rotate2d(angleRad) * p;

  float ribCoord = (rotUv.x + 0.5) * uRibDensity;
  float ribCell = fract(ribCoord) - 0.5;
  float ribId = floor(ribCoord);

  // Cylindrical fluted glass surface normal across each rib cell.
  float nx = clamp(ribCell * 1.85, -0.96, 0.96);
  float nz = sqrt(max(0.04, 1.0 - nx * nx));

  float ribPhaseOffset = sin(ribId * 0.37 + uTheta * uSpeed) * 0.015;
  float refractShift = (nx * 0.065 + sin(ribCell * 6.28318) * 0.014) / max(uZoom, 0.5);
  vec2 refractDir = rotate2d(-angleRad) * vec2(refractShift, ribPhaseOffset);

  float dispersionOffset = uChromaticAberration * (0.45 + 0.95 * abs(nx));
  vec2 dispVec = rotate2d(-angleRad) * vec2(dispersionOffset, dispersionOffset * 0.25);

  vec3 colR = evalBackgroundColor(p + refractDir + dispVec, uTheta);
  vec3 colG = evalBackgroundColor(p + refractDir, uTheta);
  vec3 colB = evalBackgroundColor(p + refractDir - dispVec, uTheta);
  vec3 refracted = vec3(colR.r, colG.g, colB.b);

  // Soft Fresnel reflection and subtle seam attenuation between adjacent flutes.
  float fresnel = pow(1.0 - nz, 2.8);
  float ribHighlight = smoothstep(0.18, 0.48, abs(ribCell)) * 0.5 + fresnel * 0.8;
  float grooveMask = smoothstep(0.495, 0.43, abs(ribCell));

  vec3 highlightRgb = oklchToLinearSrgb(uHighlightOklch);
  vec3 shadowTint = oklchToLinearSrgb(uBgOklch);

  float highlightWeight = uIsDark > 0.5 ? 0.16 : 0.24;
  vec3 glassColor = mix(refracted, highlightRgb, clamp(ribHighlight * highlightWeight, 0.0, 0.38));
  glassColor = mix(mix(shadowTint, glassColor, 0.86), glassColor, grooveMask);

  vec3 finalSrgb = finalizeColorWithGrain(
    glassColor,
    vUv,
    uResolution,
    uFrame,
    0.02
  );

  gl_FragColor = vec4(finalSrgb, 1.0);
}
`;

export const RibbedGlassMaster: React.FC<RibbedGlassProps> = ({
  theme,
  ribDensity,
  ribAngle,
  speed,
  zoom,
  chromaticAberration,
}) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const activeTheme = THEMES[theme];
  const { theta } = getCircularPhase(frame, durationInFrames);

  const uniforms = {
    uResolution: new THREE.Vector2(width, height),
    uFrame: frame,
    uTheta: theta,
    uRibDensity: ribDensity,
    uRibAngle: ribAngle,
    uSpeed: speed,
    uZoom: zoom,
    uChromaticAberration: chromaticAberration,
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

