import React from 'react';
import { Composition, Folder } from 'remotion';
import {
  CurvedPrismMaster,
  FrostedBlobsMaster,
  HoloSilkMaster,
  RibbedGlassMaster,
  curvedPrismSchema,
  frostedBlobsSchema,
  holoSilkSchema,
  ribbedGlassSchema,
} from './compositions/niche1';
import {
  BentoGridMaster,
  BlueprintMaster,
  DotMatrixMaster,
  IsoLinesMaster,
  bentoGridSchema,
  blueprintSchema,
  dotMatrixSchema,
  isoLinesSchema,
} from './compositions/niche2';
import {
  LowerThirdMaster,
  SocialIconsMaster,
  UiUtilityMaster,
  ViewfinderMaster,
  WipeTransitionMaster,
  lowerThirdSchema,
  socialIconsSchema,
  uiUtilitySchema,
  viewfinderSchema,
  wipeTransitionSchema,
} from './compositions/niche3';
import {
  ArchPortalMaster,
  CausticsMaster,
  GlassOrbsMaster,
  SilkWavesMaster,
  archPortalSchema,
  causticsSchema,
  glassOrbsSchema,
  silkWavesSchema,
} from './compositions/niche4';

const calculateMasterMetadata = ({
  props,
}: {
  props: {
    width: number;
    height: number;
    fps: number;
    durationInFrames: number;
  };
}) => ({
  width: Number(props.width),
  height: Number(props.height),
  fps: Number(props.fps),
  durationInFrames: Number(props.durationInFrames),
});

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Niche-1-Optical-Glass">
        <Composition
          id="M01-RibbedGlass"
          component={RibbedGlassMaster}
          schema={ribbedGlassSchema}
          width={3840}
          height={2160}
          fps={30}
          durationInFrames={450}
          calculateMetadata={calculateMasterMetadata}
          defaultProps={{
            masterId: 'M01',
            variantKey: 'm01a',
            theme: 'corporateLight',
            width: 3840,
            height: 2160,
            fps: 30,
            durationInFrames: 450,
            ribDensity: 18,
            ribAngle: 0,
            speed: 1,
            zoom: 1,
            chromaticAberration: 0.003,
          }}
        />
        <Composition
          id="M02-CurvedPrism"
          component={CurvedPrismMaster}
          schema={curvedPrismSchema}
          width={3840}
          height={2160}
          fps={30}
          durationInFrames={450}
          calculateMetadata={calculateMasterMetadata}
          defaultProps={{
            masterId: 'M02',
            variantKey: 'm02a',
            theme: 'liquidGlassTech' as const,
            width: 3840,
            height: 2160,
            fps: 30,
            durationInFrames: 450,
            curveCount: 2,
            curvature: 0.35,
            dispersion: 0.002,
            axis: 'radial' as const,
          }}
        />
        <Composition
          id="M03-FrostedBlobs"
          component={FrostedBlobsMaster}
          schema={frostedBlobsSchema}
          width={3840}
          height={2160}
          fps={30}
          durationInFrames={450}
          calculateMetadata={calculateMasterMetadata}
          defaultProps={{
            masterId: 'M03',
            variantKey: 'm03a',
            theme: 'corporateLight' as const,
            width: 3840,
            height: 2160,
            fps: 30,
            durationInFrames: 450,
            blobCount: 3,
            frostIntensity: 0.7,
            layoutOffset: 'rightFocus' as const,
            speed: 1,
          }}
        />
        <Composition
          id="M04-HoloSilk"
          component={HoloSilkMaster}
          schema={holoSilkSchema}
          width={3840}
          height={2160}
          fps={30}
          durationInFrames={450}
          calculateMetadata={calculateMasterMetadata}
          defaultProps={{
            masterId: 'M04',
            variantKey: 'm04a',
            theme: 'warmEditorial' as const,
            width: 3840,
            height: 2160,
            fps: 30,
            durationInFrames: 450,
            warpScale: 1.4,
            iridescenceStrength: 0.35,
            foldFrequency: 2.5,
            contrastMode: 'highKey' as const,
          }}
        />
      </Folder>

      <Folder name="Niche-2-Kinetic-Bento">
        <Composition
          id="M05-BentoGrid"
          component={BentoGridMaster}
          schema={bentoGridSchema}
          width={3840}
          height={2160}
          fps={30}
          durationInFrames={450}
          calculateMetadata={calculateMasterMetadata}
          defaultProps={{
            masterId: 'M05',
            variantKey: 'm05a',
            theme: 'corporateLight' as const,
            width: 3840,
            height: 2160,
            fps: 30,
            durationInFrames: 450,
            columns: 6,
            rows: 4,
            borderRadius: 16,
            staggerDelay: 3,
            copySpaceCenter: true,
          }}
        />
        <Composition
          id="M06-Blueprint"
          component={BlueprintMaster}
          schema={blueprintSchema}
          width={3840}
          height={2160}
          fps={30}
          durationInFrames={450}
          calculateMetadata={calculateMasterMetadata}
          defaultProps={{
            masterId: 'M06',
            variantKey: 'm06a',
            theme: 'corporateLight' as const,
            width: 3840,
            height: 2160,
            fps: 30,
            durationInFrames: 450,
            gridSpacing: 80,
            crosshairStyle: 'dot' as const,
            scanLineEnabled: true,
            density: 'medium' as const,
          }}
        />
        <Composition
          id="M07-DotMatrix"
          component={DotMatrixMaster}
          schema={dotMatrixSchema}
          width={3840}
          height={2160}
          fps={30}
          durationInFrames={450}
          calculateMetadata={calculateMasterMetadata}
          defaultProps={{
            masterId: 'M07',
            variantKey: 'm07a',
            theme: 'bioDigitalDark' as const,
            width: 3840,
            height: 2160,
            fps: 30,
            durationInFrames: 450,
            dotGridSize: 50,
            waveAmplitude: 0.6,
            cameraTilt: 35,
            dotShape: 'circle' as const,
          }}
        />
        <Composition
          id="M08-IsoLines"
          component={IsoLinesMaster}
          schema={isoLinesSchema}
          width={3840}
          height={2160}
          fps={30}
          durationInFrames={450}
          calculateMetadata={calculateMasterMetadata}
          defaultProps={{
            masterId: 'M08',
            variantKey: 'm08a',
            theme: 'bioDigitalDark' as const,
            width: 3840,
            height: 2160,
            fps: 30,
            durationInFrames: 450,
            pathDensity: 'high' as const,
            pulseSpeed: 1,
            lineThickness: 1.5,
            perspectiveAngle: 30,
          }}
        />
      </Folder>

      <Folder name="Niche-3-Functional-HUD">
        <Composition
          id="M09-WipeTransition"
          component={WipeTransitionMaster}
          schema={wipeTransitionSchema}
          width={3840}
          height={2160}
          fps={60}
          durationInFrames={90}
          calculateMetadata={calculateMasterMetadata}
          defaultProps={{
            masterId: 'M09',
            variantKey: 'm09a',
            theme: 'corporateLight' as const,
            width: 3840,
            height: 2160,
            fps: 60,
            durationInFrames: 90,
            bgMode: 'alpha' as const,
            shapeType: 'radialIris' as const,
            palette: ['#0F172A', '#2563EB', '#FFFFFF'],
          }}
        />
        <Composition
          id="M10-LowerThird"
          component={LowerThirdMaster}
          schema={lowerThirdSchema}
          width={3840}
          height={2160}
          fps={30}
          durationInFrames={240}
          calculateMetadata={calculateMasterMetadata}
          defaultProps={{
            masterId: 'M10',
            variantKey: 'm10a',
            theme: 'liquidGlassTech' as const,
            width: 3840,
            height: 2160,
            fps: 30,
            durationInFrames: 240,
            bgMode: 'alpha' as const,
            style: 'pillBar' as const,
            palette: ['#FFFFFF', '#1E3A8A', '#3B82F6'],
          }}
        />
        <Composition
          id="M11-ViewfinderHud"
          component={ViewfinderMaster}
          schema={viewfinderSchema}
          width={3840}
          height={2160}
          fps={30}
          durationInFrames={450}
          calculateMetadata={calculateMasterMetadata}
          defaultProps={{
            masterId: 'M11',
            variantKey: 'm11a',
            theme: 'bioDigitalDark' as const,
            width: 3840,
            height: 2160,
            fps: 30,
            durationInFrames: 450,
            bgMode: 'alpha' as const,
            hudStyle: 'cinemaPro' as const,
          }}
        />
        <Composition
          id="M12-UiUtility"
          component={UiUtilityMaster}
          schema={uiUtilitySchema}
          width={3840}
          height={2160}
          fps={30}
          durationInFrames={300}
          calculateMetadata={calculateMasterMetadata}
          defaultProps={{
            masterId: 'M12',
            variantKey: 'm12a',
            theme: 'liquidGlassTech' as const,
            width: 3840,
            height: 2160,
            fps: 30,
            durationInFrames: 300,
            bgMode: 'alpha' as const,
            utilType: 'linearProgress' as const,
          }}
        />
        <Composition
          id="M13-SocialIcons"
          component={SocialIconsMaster}
          schema={socialIconsSchema}
          width={3840}
          height={2160}
          fps={30}
          durationInFrames={180}
          calculateMetadata={calculateMasterMetadata}
          defaultProps={{
            masterId: 'M13',
            variantKey: 'm13a',
            theme: 'corporateLight' as const,
            width: 3840,
            height: 2160,
            fps: 30,
            durationInFrames: 180,
            bgMode: 'alpha' as const,
            actionType: 'searchBar' as const,
          }}
        />
      </Folder>

      <Folder name="Niche-4-Luxury-Atmospheric">
        <Composition
          id="M14-Caustics"
          component={CausticsMaster}
          schema={causticsSchema}
          width={2160}
          height={3840}
          fps={30}
          durationInFrames={450}
          calculateMetadata={calculateMasterMetadata}
          defaultProps={{
            masterId: 'M14',
            variantKey: 'm14a',
            theme: 'warmEditorial' as const,
            width: 2160,
            height: 3840,
            fps: 30,
            durationInFrames: 450,
            causticScale: 3.5,
            lightAngle: 35,
            softness: 0.6,
            wallTextureStrength: 0.35,
          }}
        />
        <Composition
          id="M15-SilkWaves"
          component={SilkWavesMaster}
          schema={silkWavesSchema}
          width={2160}
          height={3840}
          fps={30}
          durationInFrames={450}
          calculateMetadata={calculateMasterMetadata}
          defaultProps={{
            masterId: 'M15',
            variantKey: 'm15a',
            theme: 'corporateLight' as const,
            width: 2160,
            height: 3840,
            fps: 30,
            durationInFrames: 450,
            fabricColor: '#E8DFD5',
            waveDensity: 2,
            cameraAngle: 'angledSoft' as const,
            sheenIntensity: 0.45,
          }}
        />
        <Composition
          id="M16-ArchPortal"
          component={ArchPortalMaster}
          schema={archPortalSchema}
          width={2160}
          height={3840}
          fps={30}
          durationInFrames={450}
          calculateMetadata={calculateMasterMetadata}
          defaultProps={{
            masterId: 'M16',
            variantKey: 'm16a',
            theme: 'liquidGlassTech' as const,
            width: 2160,
            height: 3840,
            fps: 30,
            durationInFrames: 450,
            archShape: 'roundArch' as const,
            spacing: 4.5,
            fogColor: '#F7EFE5',
          }}
        />
        <Composition
          id="M17-GlassOrbs"
          component={GlassOrbsMaster}
          schema={glassOrbsSchema}
          width={2160}
          height={3840}
          fps={30}
          durationInFrames={450}
          calculateMetadata={calculateMasterMetadata}
          defaultProps={{
            masterId: 'M17',
            variantKey: 'm17a',
            theme: 'warmEditorial' as const,
            width: 2160,
            height: 3840,
            fps: 30,
            durationInFrames: 450,
            orbCount: 14,
            materialMode: 'pearlMatte' as const,
            orbitRadius: 3.2,
          }}
        />
      </Folder>
    </>
  );
};
