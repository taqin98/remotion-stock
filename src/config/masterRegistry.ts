import { z } from 'zod';
import { themeKeySchema, ThemeKey } from './themes';
import { bgModeSchema } from '../utils/loopMath';
import { getVariantPreset, VariantKey } from './variantPresets';

export type NicheId = 1 | 2 | 3 | 4;

export interface MasterDefinition {
  masterId: string;
  compositionId: string;
  displayName: string;
  niche: NicheId;
  folderName: string;
  defaultVariantKey: VariantKey;
  defaultWidth: number;
  defaultHeight: number;
  defaultFps: number;
  defaultDurationInFrames: number;
  isOverlayNiche: boolean;
}

export const masterCompositionSchema = z
  .object({
    masterId: z.string(),
    variantKey: z.string(),
    theme: themeKeySchema,
    width: z.number().int().positive(),
    height: z.number().int().positive(),
    fps: z.number().int().positive(),
    durationInFrames: z.number().int().positive(),
    bgMode: bgModeSchema.optional(),
  })
  .passthrough();

export type MasterCompositionProps = z.infer<typeof masterCompositionSchema>;

export const NICHE_FOLDERS: Record<NicheId, string> = {
  1: 'Niche-1-Optical-Glass',
  2: 'Niche-2-Kinetic-Bento',
  3: 'Niche-3-Functional-HUD',
  4: 'Niche-4-Luxury-Atmospheric',
};

export const MASTER_REGISTRY: MasterDefinition[] = [
  {
    masterId: 'M01',
    compositionId: 'M01-RibbedGlass',
    displayName: 'Ribbed / Fluted Glass Gradient',
    niche: 1,
    folderName: NICHE_FOLDERS[1],
    defaultVariantKey: 'm01a',
    defaultWidth: 3840,
    defaultHeight: 2160,
    defaultFps: 30,
    defaultDurationInFrames: 450,
    isOverlayNiche: false,
  },
  {
    masterId: 'M02',
    compositionId: 'M02-CurvedPrism',
    displayName: 'Curved Prism Lens Wave',
    niche: 1,
    folderName: NICHE_FOLDERS[1],
    defaultVariantKey: 'm02a',
    defaultWidth: 3840,
    defaultHeight: 2160,
    defaultFps: 30,
    defaultDurationInFrames: 450,
    isOverlayNiche: false,
  },
  {
    masterId: 'M03',
    compositionId: 'M03-FrostedBlobs',
    displayName: 'Frosted Glass Morphing Blobs',
    niche: 1,
    folderName: NICHE_FOLDERS[1],
    defaultVariantKey: 'm03a',
    defaultWidth: 3840,
    defaultHeight: 2160,
    defaultFps: 30,
    defaultDurationInFrames: 450,
    isOverlayNiche: false,
  },
  {
    masterId: 'M04',
    compositionId: 'M04-HoloSilk',
    displayName: 'Holographic Dispersion Silk',
    niche: 1,
    folderName: NICHE_FOLDERS[1],
    defaultVariantKey: 'm04a',
    defaultWidth: 3840,
    defaultHeight: 2160,
    defaultFps: 30,
    defaultDurationInFrames: 450,
    isOverlayNiche: false,
  },
  {
    masterId: 'M05',
    compositionId: 'M05-BentoGrid',
    displayName: 'Swiss Bento Modular Grid',
    niche: 2,
    folderName: NICHE_FOLDERS[2],
    defaultVariantKey: 'm05a',
    defaultWidth: 3840,
    defaultHeight: 2160,
    defaultFps: 30,
    defaultDurationInFrames: 450,
    isOverlayNiche: false,
  },
  {
    masterId: 'M06',
    compositionId: 'M06-Blueprint',
    displayName: 'Blueprint Coordinate Schematic',
    niche: 2,
    folderName: NICHE_FOLDERS[2],
    defaultVariantKey: 'm06a',
    defaultWidth: 3840,
    defaultHeight: 2160,
    defaultFps: 30,
    defaultDurationInFrames: 450,
    isOverlayNiche: false,
  },
  {
    masterId: 'M07',
    compositionId: 'M07-DotMatrix',
    displayName: 'Matrix Dot & Data Wave',
    niche: 2,
    folderName: NICHE_FOLDERS[2],
    defaultVariantKey: 'm07a',
    defaultWidth: 3840,
    defaultHeight: 2160,
    defaultFps: 30,
    defaultDurationInFrames: 450,
    isOverlayNiche: false,
  },
  {
    masterId: 'M08',
    compositionId: 'M08-IsoLines',
    displayName: 'Minimalist Isometric Tech Lines',
    niche: 2,
    folderName: NICHE_FOLDERS[2],
    defaultVariantKey: 'm08a',
    defaultWidth: 3840,
    defaultHeight: 2160,
    defaultFps: 30,
    defaultDurationInFrames: 450,
    isOverlayNiche: false,
  },
  {
    masterId: 'M09',
    compositionId: 'M09-WipeTransition',
    displayName: 'Geometric Wipe Transitions',
    niche: 3,
    folderName: NICHE_FOLDERS[3],
    defaultVariantKey: 'm09a',
    defaultWidth: 3840,
    defaultHeight: 2160,
    defaultFps: 60,
    defaultDurationInFrames: 90,
    isOverlayNiche: true,
  },
  {
    masterId: 'M10',
    compositionId: 'M10-LowerThird',
    displayName: 'Minimalist Lower-Third Bars',
    niche: 3,
    folderName: NICHE_FOLDERS[3],
    defaultVariantKey: 'm10a',
    defaultWidth: 3840,
    defaultHeight: 2160,
    defaultFps: 30,
    defaultDurationInFrames: 240,
    isOverlayNiche: true,
  },
  {
    masterId: 'M11',
    compositionId: 'M11-ViewfinderHud',
    displayName: 'Camera Viewfinder & REC HUD',
    niche: 3,
    folderName: NICHE_FOLDERS[3],
    defaultVariantKey: 'm11a',
    defaultWidth: 3840,
    defaultHeight: 2160,
    defaultFps: 30,
    defaultDurationInFrames: 450,
    isOverlayNiche: true,
  },
  {
    masterId: 'M12',
    compositionId: 'M12-UiUtility',
    displayName: 'Progress Bars & Call-out Pointers',
    niche: 3,
    folderName: NICHE_FOLDERS[3],
    defaultVariantKey: 'm12a',
    defaultWidth: 3840,
    defaultHeight: 2160,
    defaultFps: 30,
    defaultDurationInFrames: 300,
    isOverlayNiche: true,
  },
  {
    masterId: 'M13',
    compositionId: 'M13-SocialIcons',
    displayName: 'Kinetic Social Action Icons',
    niche: 3,
    folderName: NICHE_FOLDERS[3],
    defaultVariantKey: 'm13a',
    defaultWidth: 3840,
    defaultHeight: 2160,
    defaultFps: 30,
    defaultDurationInFrames: 180,
    isOverlayNiche: true,
  },
  {
    masterId: 'M14',
    compositionId: 'M14-Caustics',
    displayName: 'Caustic Light Shadows',
    niche: 4,
    folderName: NICHE_FOLDERS[4],
    defaultVariantKey: 'm14a',
    defaultWidth: 2160,
    defaultHeight: 3840,
    defaultFps: 30,
    defaultDurationInFrames: 450,
    isOverlayNiche: false,
  },
  {
    masterId: 'M15',
    compositionId: 'M15-SilkWaves',
    displayName: 'Fluid Silk Monochrome Waves',
    niche: 4,
    folderName: NICHE_FOLDERS[4],
    defaultVariantKey: 'm15a',
    defaultWidth: 2160,
    defaultHeight: 3840,
    defaultFps: 30,
    defaultDurationInFrames: 450,
    isOverlayNiche: false,
  },
  {
    masterId: 'M16',
    compositionId: 'M16-ArchPortal',
    displayName: 'Minimalist 3D Arch & Portal',
    niche: 4,
    folderName: NICHE_FOLDERS[4],
    defaultVariantKey: 'm16a',
    defaultWidth: 2160,
    defaultHeight: 3840,
    defaultFps: 30,
    defaultDurationInFrames: 450,
    isOverlayNiche: false,
  },
  {
    masterId: 'M17',
    compositionId: 'M17-GlassOrbs',
    displayName: 'Soft Glass Orbs & Bokeh',
    niche: 4,
    folderName: NICHE_FOLDERS[4],
    defaultVariantKey: 'm17a',
    defaultWidth: 2160,
    defaultHeight: 3840,
    defaultFps: 30,
    defaultDurationInFrames: 450,
    isOverlayNiche: false,
  },
];

export const getMasterDefaultProps = (
  master: MasterDefinition
): MasterCompositionProps => {
  const preset = getVariantPreset(master.defaultVariantKey);
  const { masterId: _ignored, theme, ...variantProps } = preset;

  return {
    masterId: master.masterId,
    variantKey: master.defaultVariantKey,
    theme: theme as ThemeKey,
    width: master.defaultWidth,
    height: master.defaultHeight,
    fps: master.defaultFps,
    durationInFrames: master.defaultDurationInFrames,
    ...(master.isOverlayNiche ? { bgMode: 'alpha' as const } : {}),
    ...variantProps,
  };
};

