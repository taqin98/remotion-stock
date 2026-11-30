import React from 'react';
import { Composition, Folder } from 'remotion';
import { AnyZodObject } from 'zod';
import {
  MASTER_REGISTRY,
  NICHE_FOLDERS,
  NicheId,
  getMasterDefaultProps,
} from './config/masterRegistry';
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

interface CompositionBinding {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  component: React.ComponentType<any>;
  schema: AnyZodObject;
}

const MASTER_BINDINGS: Record<string, CompositionBinding> = {
  M01: { component: RibbedGlassMaster, schema: ribbedGlassSchema },
  M02: { component: CurvedPrismMaster, schema: curvedPrismSchema },
  M03: { component: FrostedBlobsMaster, schema: frostedBlobsSchema },
  M04: { component: HoloSilkMaster, schema: holoSilkSchema },
  M05: { component: BentoGridMaster, schema: bentoGridSchema },
  M06: { component: BlueprintMaster, schema: blueprintSchema },
  M07: { component: DotMatrixMaster, schema: dotMatrixSchema },
  M08: { component: IsoLinesMaster, schema: isoLinesSchema },
  M09: { component: WipeTransitionMaster, schema: wipeTransitionSchema },
  M10: { component: LowerThirdMaster, schema: lowerThirdSchema },
  M11: { component: ViewfinderMaster, schema: viewfinderSchema },
  M12: { component: UiUtilityMaster, schema: uiUtilitySchema },
  M13: { component: SocialIconsMaster, schema: socialIconsSchema },
  M14: { component: CausticsMaster, schema: causticsSchema },
  M15: { component: SilkWavesMaster, schema: silkWavesSchema },
  M16: { component: ArchPortalMaster, schema: archPortalSchema },
  M17: { component: GlassOrbsMaster, schema: glassOrbsSchema },
};

const NICHES: NicheId[] = [1, 2, 3, 4];

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {NICHES.map((niche) => {
        const masters = MASTER_REGISTRY.filter((item) => item.niche === niche);
        return (
          <Folder key={niche} name={NICHE_FOLDERS[niche]}>
            {masters.map((master) => {
              const binding = MASTER_BINDINGS[master.masterId];
              if (!binding) {
                throw new Error(
                  `Missing composition binding for masterId "${master.masterId}"`
                );
              }

              return (
                <Composition
                  key={master.compositionId}
                  id={master.compositionId}
                  component={binding.component}
                  schema={binding.schema}
                  width={master.defaultWidth}
                  height={master.defaultHeight}
                  fps={master.defaultFps}
                  durationInFrames={master.defaultDurationInFrames}
                  defaultProps={getMasterDefaultProps(master)}
                  calculateMetadata={({
                    props,
                  }: {
                    props: Record<string, unknown>;
                  }) => ({
                    width: Number(props.width),
                    height: Number(props.height),
                    fps: Number(props.fps),
                    durationInFrames: Number(props.durationInFrames),
                  })}
                />
              );
            })}
          </Folder>
        );
      })}
    </>
  );
};
