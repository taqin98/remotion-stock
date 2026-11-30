import React from 'react';
import { Composition, Folder } from 'remotion';
import {
  MASTER_REGISTRY,
  MasterCompositionProps,
  NICHE_FOLDERS,
  NicheId,
  getMasterDefaultProps,
  masterCompositionSchema,
} from './config/masterRegistry';
import { MasterScaffold } from './compositions/MasterScaffold';

const NICHES: NicheId[] = [1, 2, 3, 4];

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {NICHES.map((niche) => {
        const masters = MASTER_REGISTRY.filter((item) => item.niche === niche);
        return (
          <Folder key={niche} name={NICHE_FOLDERS[niche]}>
            {masters.map((master) => (
              <Composition
                key={master.compositionId}
                id={master.compositionId}
                component={MasterScaffold}
                schema={masterCompositionSchema}
                width={master.defaultWidth}
                height={master.defaultHeight}
                fps={master.defaultFps}
                durationInFrames={master.defaultDurationInFrames}
                defaultProps={getMasterDefaultProps(master)}
                calculateMetadata={({ props }: { props: MasterCompositionProps }) => ({
                  width: props.width,
                  height: props.height,
                  fps: props.fps,
                  durationInFrames: props.durationInFrames,
                })}
              />
            ))}
          </Folder>
        );
      })}
    </>
  );
};

