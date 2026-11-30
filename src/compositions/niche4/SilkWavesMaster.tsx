import React, { useMemo } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import * as THREE from 'three';
import { z } from 'zod';
import { masterCompositionSchema } from '../../config/masterRegistry';
import { getCircularPhase } from '../../utils/loopMath';

export const silkWavesSchema = masterCompositionSchema.extend({
  fabricColor: z.string().default('#E8DFD5'),
  waveDensity: z.number().min(0.8).max(5.0).default(2.0),
  cameraAngle: z
    .enum(['angledSoft', 'topSoft', 'diagonalSoft'])
    .default('angledSoft'),
  sheenIntensity: z.number().min(0.1).max(1.0).default(0.45),
});

export type SilkWavesProps = z.infer<typeof silkWavesSchema>;

const SILK_VERTEX_SHADER = /* glsl */ `
uniform float uTheta;
uniform float uWaveDensity;

varying vec3 vWorldNormal;
varying vec3 vWorldPosition;
varying float vElevation;

float evalWaveHeight(vec2 pos) {
  float d = uWaveDensity * 0.36;
  float w1 = sin(pos.x * d * 1.45 + pos.y * d * 0.85 + uTheta) * 0.36;
  float w2 = cos(pos.x * d * 0.9 - pos.y * d * 1.55 - uTheta * 2.0) * 0.21;
  float w3 = sin((pos.x - pos.y) * d * 1.9 + uTheta) * 0.14;
  float w4 = cos((pos.x * 0.6 + pos.y * 1.2) * d * 2.4 - uTheta) * 0.09;
  return w1 + w2 + w3 + w4;
}

void main() {
  vec3 pos = position;
  float h = evalWaveHeight(pos.xy);
  pos.z += h;

  float eps = 0.05;
  float hx = evalWaveHeight(pos.xy + vec2(eps, 0.0));
  float hy = evalWaveHeight(pos.xy + vec2(0.0, eps));
  vec3 localNormal = normalize(vec3(h - hx, h - hy, eps));

  vec4 worldPos = modelMatrix * vec4(pos, 1.0);
  vWorldPosition = worldPos.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * localNormal);
  vElevation = h;

  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`;

const SILK_FRAGMENT_SHADER = /* glsl */ `
precision highp float;

uniform vec3 uFabricLinear;
uniform float uSheenIntensity;
uniform float uFrame;
uniform vec2 uResolution;

varying vec3 vWorldNormal;
varying vec3 vWorldPosition;
varying float vElevation;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  vec3 N = normalize(vWorldNormal);
  vec3 V = normalize(cameraPosition - vWorldPosition);

  // Three-point soft studio lighting rig
  vec3 keyDir = normalize(vec3(0.55, 0.72, 0.82));
  vec3 fillDir = normalize(vec3(-0.75, -0.35, 0.62));
  vec3 rimDir = normalize(vec3(0.1, -0.85, 0.45));

  float keyDiff = max(dot(N, keyDir), 0.0);
  float fillDiff = max(dot(N, fillDir), 0.0);
  float rimDiff = max(dot(N, rimDir), 0.0);

  // Half-Lambert wrap diffuse for silky soft fabric fold shading
  float softKey = pow(keyDiff * 0.5 + 0.5, 1.65);
  float softFill = pow(fillDiff * 0.5 + 0.5, 1.8);

  vec3 H = normalize(keyDir + V);
  float spec = pow(max(dot(N, H), 0.0), 22.0) * (0.28 + 0.72 * uSheenIntensity);
  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.2) * (0.35 + 0.65 * uSheenIntensity);

  float ambientLift = 0.22 + 0.14 * clamp(vElevation * 0.5 + 0.5, 0.0, 1.0);
  vec3 baseLit = uFabricLinear * (ambientLift + softKey * 0.78 + softFill * 0.26);

  vec3 sheenColor = mix(uFabricLinear, vec3(1.0), 0.68);
  vec3 finalLinear = baseLit
    + sheenColor * (spec * 0.45 + fresnel * 0.34 + rimDiff * 0.12 * uSheenIntensity);

  // Convert linear sRGB to gamma sRGB + 2.2% anti-banding film grain
  vec3 clamped = clamp(finalLinear, 0.0, 1.0);
  vec3 srgbLow = 12.92 * clamped;
  vec3 srgbHigh = 1.055 * pow(max(clamped, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055;
  vec3 srgb = mix(srgbLow, srgbHigh, step(vec3(0.0031308), clamped));

  vec2 pixelCoord = floor(gl_FragCoord.xy);
  float seedOffset = mod(uFrame, 450.0) * 1.6180339;
  float nA = hash12(pixelCoord + vec2(seedOffset, seedOffset * 0.73));
  float nB = hash12(pixelCoord + vec2(seedOffset * 1.37 + 19.1, seedOffset + 7.7));
  float grain = (nA - nB) * 0.022;

  gl_FragColor = vec4(clamp(srgb + vec3(grain), 0.0, 1.0), 1.0);
}
`;

export const SilkWavesMaster: React.FC<SilkWavesProps> = ({
  fabricColor,
  waveDensity,
  cameraAngle,
  sheenIntensity,
}) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const { theta } = getCircularPhase(frame, durationInFrames);

  const fabricLinearVec = useMemo(() => {
    const color = new THREE.Color(fabricColor);
    return new THREE.Vector3(color.r, color.g, color.b);
  }, [fabricColor]);

  const stableUniforms = useMemo(
    () => ({
      uTheta: { value: theta },
      uWaveDensity: { value: waveDensity },
      uFabricLinear: { value: fabricLinearVec.clone() },
      uSheenIntensity: { value: sheenIntensity },
      uFrame: { value: frame },
      uResolution: { value: new THREE.Vector2(width, height) },
    }),
    // Keep stable uniform object identity across frames.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  stableUniforms.uTheta.value = theta;
  stableUniforms.uWaveDensity.value = waveDensity;
  stableUniforms.uFabricLinear.value.copy(fabricLinearVec);
  stableUniforms.uSheenIntensity.value = sheenIntensity;
  stableUniforms.uFrame.value = frame;
  stableUniforms.uResolution.value.set(width, height);

  const isPortrait = height > width;
  const planeRotation: [number, number, number] =
    cameraAngle === 'topSoft'
      ? [-0.15, 0.08, 0.1]
      : cameraAngle === 'diagonalSoft'
        ? [-0.42, 0.22, 0.48]
        : [-0.48, -0.14, 0.16];

  const cameraZ = isPortrait ? 9.5 : 8.2;

  return (
    <ThreeCanvas
      width={width}
      height={height}
      flat
      linear
      dpr={1}
      camera={{ position: [0, 0, cameraZ], fov: 44 }}
      gl={{
        antialias: true,
        alpha: false,
        preserveDrawingBuffer: true,
      }}
      style={{ width, height, display: 'block' }}
    >
      <mesh rotation={planeRotation} frustumCulled={false}>
        <planeGeometry args={[28, 28, 128, 128]} />
        <shaderMaterial
          vertexShader={SILK_VERTEX_SHADER}
          fragmentShader={SILK_FRAGMENT_SHADER}
          uniforms={stableUniforms}
          toneMapped={false}
        />
      </mesh>
    </ThreeCanvas>
  );
};

