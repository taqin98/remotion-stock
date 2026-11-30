import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const MASTER_DOC_PATH = path.join(
  ROOT_DIR,
  'master_list_prompt_metadata_microstock_remotion_136_klip_272_listing.md'
);
const PRESETS_PATH = path.join(ROOT_DIR, 'src/config/variant-presets.json');
const OUTPUT_JSON_PATH = path.join(ROOT_DIR, 'src/data/clips-metadata.json');

const MASTER_SPECS = {
  M01: { compositionId: 'M01-RibbedGlass', niche: 1, fps: 30, durationInFrames: 450 },
  M02: { compositionId: 'M02-CurvedPrism', niche: 1, fps: 30, durationInFrames: 450 },
  M03: { compositionId: 'M03-FrostedBlobs', niche: 1, fps: 30, durationInFrames: 450 },
  M04: { compositionId: 'M04-HoloSilk', niche: 1, fps: 30, durationInFrames: 450 },
  M05: { compositionId: 'M05-BentoGrid', niche: 2, fps: 30, durationInFrames: 450 },
  M06: { compositionId: 'M06-Blueprint', niche: 2, fps: 30, durationInFrames: 450 },
  M07: { compositionId: 'M07-DotMatrix', niche: 2, fps: 30, durationInFrames: 450 },
  M08: { compositionId: 'M08-IsoLines', niche: 2, fps: 30, durationInFrames: 450 },
  M09: { compositionId: 'M09-WipeTransition', niche: 3, fps: 60, durationInFrames: 90 },
  M10: { compositionId: 'M10-LowerThird', niche: 3, fps: 30, durationInFrames: 240 },
  M11: { compositionId: 'M11-ViewfinderHud', niche: 3, fps: 30, durationInFrames: 450 },
  M12: { compositionId: 'M12-UiUtility', niche: 3, fps: 30, durationInFrames: 300 },
  M13: { compositionId: 'M13-SocialIcons', niche: 3, fps: 30, durationInFrames: 180 },
  M14: { compositionId: 'M14-Caustics', niche: 4, fps: 30, durationInFrames: 450 },
  M15: { compositionId: 'M15-SilkWaves', niche: 4, fps: 30, durationInFrames: 450 },
  M16: { compositionId: 'M16-ArchPortal', niche: 4, fps: 30, durationInFrames: 450 },
  M17: { compositionId: 'M17-GlassOrbs', niche: 4, fps: 30, durationInFrames: 450 },
};

const CLIP_PATTERN =
  /\*\s+\*\*Clip\s+(\d+)\s+\(`([^`]+)`\)\s+—\s+`([^`]+)`\*\*\s*\n\s*\*\s+\*\*Adobe Stock:\*\*\s+Title:\s+`([^`]+)`\s+\|\s+Category:\s+`([^`]+)\(ID:\s*(\d+)\)`\s+\|\s+Keywords:\s+`([^`]+)`\s*\n\s*\*\s+\*\*Shutterstock:\*\*\s+Description:\s+`([^`]+)`\s+\|\s+Categories:\s+`([^`]+)`\s+\|\s+Keywords:\s+`([^`]+)`/g;

const main = () => {
  const markdown = fs.readFileSync(MASTER_DOC_PATH, 'utf8');
  const presets = JSON.parse(fs.readFileSync(PRESETS_PATH, 'utf8'));

  const matches = [...markdown.matchAll(CLIP_PATTERN)];
  if (matches.length !== 136) {
    throw new Error(
      `Expected 136 clips in master document, but parsed ${matches.length}.`
    );
  }

  const clips = matches.map((match) => {
    const [
      ,
      clipNumberRaw,
      formatLabel,
      filename,
      adobeTitle,
      adobeCategoryName,
      adobeCategoryIdRaw,
      adobeKeywordsRaw,
      shutterstockDescription,
      shutterstockCategoriesRaw,
      shutterstockKeywordsRaw,
    ] = match;

    const clipNumber = Number(clipNumberRaw);
    const variantKey = filename.split('_')[0];
    const preset = presets[variantKey];
    if (!preset) {
      throw new Error(
        `Missing variant preset "${variantKey}" for clip ${clipNumber} (${filename}).`
      );
    }

    const masterSpec = MASTER_SPECS[preset.masterId];
    if (!masterSpec) {
      throw new Error(
        `Missing master spec "${preset.masterId}" for variant "${variantKey}".`
      );
    }

    const isVertical = filename.includes('_916.');
    const width = isVertical ? 2160 : 3840;
    const height = isVertical ? 3840 : 2160;

    const isAlpha = filename.endsWith('_alp.mov');
    const isGreenScreen = filename.endsWith('_gs.mp4');

    const codec = isAlpha ? 'prores' : 'h264';
    const proresProfile = isAlpha ? '4444' : null;
    const pixelFormat = isAlpha ? 'yuva444p10le' : 'yuv420p';
    const crf = isAlpha ? null : 14;
    const imageFormat = isAlpha ? 'png' : 'jpeg';

    const { masterId: _ignoredMasterId, ...variantProps } = preset;
    const inputProps = {
      masterId: preset.masterId,
      variantKey,
      width,
      height,
      fps: masterSpec.fps,
      durationInFrames: masterSpec.durationInFrames,
      ...(masterSpec.niche === 3
        ? { bgMode: isAlpha ? 'alpha' : isGreenScreen ? 'greenScreen' : 'alpha' }
        : {}),
      ...variantProps,
    };

    const splitKeywords = (raw) =>
      raw
        .split(',')
        .map((kw) => kw.trim())
        .filter(Boolean);

    return {
      clipNumber,
      filename,
      formatLabel,
      niche: masterSpec.niche,
      masterId: preset.masterId,
      variantKey,
      compositionId: masterSpec.compositionId,
      width,
      height,
      fps: masterSpec.fps,
      durationInFrames: masterSpec.durationInFrames,
      codec,
      proresProfile,
      pixelFormat,
      crf,
      imageFormat,
      inputProps,
      adobeStock: {
        filename,
        title: adobeTitle.trim(),
        categoryName: adobeCategoryName.trim(),
        categoryId: Number(adobeCategoryIdRaw),
        keywords: splitKeywords(adobeKeywordsRaw),
        releases: '',
      },
      shutterstock: {
        filename,
        description: shutterstockDescription.trim(),
        categories: shutterstockCategoriesRaw
          .split(',')
          .map((cat) => cat.trim())
          .filter(Boolean),
        keywords: splitKeywords(shutterstockKeywordsRaw),
        matureContent: 'No',
        editorial: 'No',
      },
    };
  });

  const nicheCounts = clips.reduce((acc, clip) => {
    acc[clip.niche] = (acc[clip.niche] || 0) + 1;
    return acc;
  }, {});

  fs.mkdirSync(path.dirname(OUTPUT_JSON_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_JSON_PATH, `${JSON.stringify(clips, null, 2)}\n`, 'utf8');

  console.log(
    `Synced ${clips.length} clips -> ${path.relative(ROOT_DIR, OUTPUT_JSON_PATH)}`
  );
  console.log(
    `Breakdown by Niche: N1=${nicheCounts[1] || 0}, N2=${nicheCounts[2] || 0}, N3=${nicheCounts[3] || 0}, N4=${nicheCounts[4] || 0}`
  );
};

main();

