import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const CLIPS_JSON_PATH = path.join(ROOT_DIR, 'src/data/clips-metadata.json');
const DREAMSTIME_CONFIG_PATH = path.join(ROOT_DIR, 'src/config/dreamstime-categories.json');
const OUTPUT_DIR = path.join(ROOT_DIR, 'dist/metadata');
const ADOBE_CSV_PATH = path.join(OUTPUT_DIR, 'adobe_stock_upload.csv');
const SHUTTERSTOCK_CSV_PATH = path.join(OUTPUT_DIR, 'shutterstock_upload.csv');
const DREAMSTIME_CSV_PATH = path.join(OUTPUT_DIR, 'dreamstime_upload.csv');

const DREAMSTIME_HEADERS = [
  'Filename',
  'Image Name',
  'Description',
  'Category 1',
  'Category 2',
  'Category 3',
  'keywords',
  'Free',
  'W-EL',
  'P-EL',
  'SR-EL',
  'SR-Price',
  'Editorial',
  'MR doc Ids',
  'Pr Docs',
];

const DREAMSTIME_TITLE_MIN = 5;
const DREAMSTIME_TITLE_MAX = 250;
const DREAMSTIME_KEYWORDS_MIN = 7;
const DREAMSTIME_KEYWORDS_MAX = 50;
const DREAMSTIME_MAX_CATEGORIES = 3;
const DREAMSTIME_BINARY_FLAGS = ['free', 'wEl', 'pEl', 'srEl', 'editorial'];

const OFFICIAL_SHUTTERSTOCK_VIDEO_CATEGORIES = new Set([
  'Animals/Wildlife',
  'Arts',
  'Backgrounds/Textures',
  'Buildings/Landmarks',
  'Business/Finance',
  'Education',
  'Food and Drink',
  'Healthcare/Medical',
  'Holidays',
  'Industrial',
  'Nature',
  'Objects',
  'People',
  'Religion',
  'Science',
  'Signs/Symbols',
  'Sports/Recreation',
  'Technology',
  'Transportation',
]);

const FORBIDDEN_SHUTTERSTOCK_PHOTO_CATEGORIES = new Set([
  'Abstract',
  'Beauty/Fashion',
  'Celebrities',
  'Interiors',
  'Miscellaneous',
  'Parks/Outdoor',
  'Vintage',
]);

const FORBIDDEN_ADOBE_TITLE_TERMS = /\b(4k|hd|uhd|1080p|60fps|30fps|prores)\b/i;

const escapeCsvField = (value) => {
  const stringValue = String(value ?? '');
  if (
    stringValue.includes(',') ||
    stringValue.includes('"') ||
    stringValue.includes('\n') ||
    stringValue.includes('\r')
  ) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }
  return stringValue;
};

const toCsvRow = (fields) => fields.map(escapeCsvField).join(',');

const validateClips = (clips) => {
  const errors = [];
  const seenFilenames = new Set();

  if (clips.length !== 136) {
    errors.push(`Expected 136 clips, found ${clips.length}.`);
  }

  for (const clip of clips) {
    const prefix = `Clip ${clip.clipNumber} (${clip.filename})`;

    if (seenFilenames.has(clip.filename)) {
      errors.push(`${prefix}: Duplicate filename.`);
    }
    seenFilenames.add(clip.filename);

    if (clip.filename.length > 30) {
      errors.push(`${prefix}: Filename exceeds 30 chars (${clip.filename.length}).`);
    }
    if (clip.filename !== clip.filename.toLowerCase() || /\s/.test(clip.filename)) {
      errors.push(`${prefix}: Filename must be lowercase with no whitespace.`);
    }

    const { title, categoryId, keywords } = clip.adobeStock;
    if (title.length > 70) {
      errors.push(`${prefix}: Adobe title exceeds 70 chars (${title.length}).`);
    }
    if (title.includes(',')) {
      errors.push(`${prefix}: Adobe title contains forbidden comma: "${title}".`);
    }
    if (FORBIDDEN_ADOBE_TITLE_TERMS.test(title)) {
      errors.push(`${prefix}: Adobe title contains forbidden tech spec: "${title}".`);
    }
    if (!Number.isInteger(categoryId) || categoryId < 1 || categoryId > 21) {
      errors.push(`${prefix}: Invalid Adobe category ID (${categoryId}).`);
    }
    if (keywords.length < 15 || keywords.length > 49) {
      errors.push(`${prefix}: Adobe keyword count ${keywords.length} out of 15-49 range.`);
    }

    const { description, categories, keywords: ssKeywords } = clip.shutterstock;
    if (description.length > 200) {
      errors.push(
        `${prefix}: Shutterstock description exceeds 200 chars (${description.length}).`
      );
    }
    if (categories.length < 1 || categories.length > 2) {
      errors.push(
        `${prefix}: Shutterstock must have 1-2 categories, got ${categories.length}.`
      );
    }
    for (const category of categories) {
      if (FORBIDDEN_SHUTTERSTOCK_PHOTO_CATEGORIES.has(category)) {
        errors.push(
          `${prefix}: Forbidden photo-only Shutterstock category "${category}".`
        );
      } else if (!OFFICIAL_SHUTTERSTOCK_VIDEO_CATEGORIES.has(category)) {
        errors.push(
          `${prefix}: Unrecognized Shutterstock Video category "${category}".`
        );
      }
    }
    if (ssKeywords.length < 7 || ssKeywords.length > 50) {
      errors.push(
        `${prefix}: Shutterstock keyword count ${ssKeywords.length} out of 7-50 range.`
      );
    }
  }

  if (errors.length > 0) {
    throw new Error(`CSV validation failed:\n- ${errors.join('\n- ')}`);
  }
};

const isPositiveInteger = (value) => Number.isInteger(value) && value > 0;

const mergeUniqueKeywords = (primaryKeywords, secondaryKeywords, maxCount) => {
  const seen = new Set();
  const merged = [];

  for (const raw of [...primaryKeywords, ...secondaryKeywords]) {
    const keyword = String(raw ?? '').trim();
    const normalized = keyword.toLowerCase();
    if (!keyword || seen.has(normalized)) {
      continue;
    }
    seen.add(normalized);
    merged.push(keyword);
    if (merged.length >= maxCount) {
      break;
    }
  }

  return merged;
};

const compactCategories = (rawCategories) => {
  const seen = new Set();
  const compacted = [];

  for (const id of rawCategories) {
    if (id === null || id === undefined || id === '') {
      continue;
    }
    if (!seen.has(id)) {
      seen.add(id);
      compacted.push(id);
    }
    if (compacted.length >= DREAMSTIME_MAX_CATEGORIES) {
      break;
    }
  }

  while (compacted.length < DREAMSTIME_MAX_CATEGORIES) {
    compacted.push('');
  }

  return compacted;
};

const resolveDreamstimeCategories = (clip, config) => {
  if (Array.isArray(clip.dreamstime?.categories)) {
    return compactCategories(clip.dreamstime.categories);
  }

  const override = config.masterOverrides?.[clip.masterId];
  if (Array.isArray(override)) {
    return compactCategories(override);
  }

  const mapped = [];
  for (const ssCategory of clip.shutterstock.categories) {
    mapped.push(config.shutterstockCategoryToDreamstimeId?.[ssCategory]);
  }
  mapped.push(config.adobeCategoryToDreamstimeId?.[clip.adobeStock.categoryName]);

  return compactCategories(mapped);
};

const validateDreamstimeConfig = (config) => {
  const errors = [];
  const defaults = config.licenseDefaults ?? {};

  for (const flag of DREAMSTIME_BINARY_FLAGS) {
    const val = defaults[flag];
    if (val !== 0 && val !== 1) {
      errors.push(`Dreamstime licenseDefaults.${flag} must be 0 or 1, got ${val}.`);
    }
  }

  if (defaults.srEl === 0 && defaults.srPrice !== '') {
    errors.push('Dreamstime licenseDefaults.srPrice must be empty when srEl is 0.');
  }

  const validateCategoryMap = (label, mapObj) => {
    for (const [key, id] of Object.entries(mapObj ?? {})) {
      if (id !== null && !isPositiveInteger(id)) {
        errors.push(`Dreamstime ${label}["${key}"] must be null or a positive integer, got ${id}.`);
      }
    }
  };

  validateCategoryMap('shutterstockCategoryToDreamstimeId', config.shutterstockCategoryToDreamstimeId);
  validateCategoryMap('adobeCategoryToDreamstimeId', config.adobeCategoryToDreamstimeId);

  for (const [masterId, ids] of Object.entries(config.masterOverrides ?? {})) {
    if (!Array.isArray(ids) || ids.length > DREAMSTIME_MAX_CATEGORIES) {
      errors.push(`Dreamstime masterOverrides["${masterId}"] must be an array of at most 3 IDs.`);
      continue;
    }
    for (const id of ids) {
      if (id !== null && id !== '' && !isPositiveInteger(id)) {
        errors.push(`Dreamstime masterOverrides["${masterId}"] contains invalid ID: ${id}.`);
      }
    }
  }

  if (errors.length > 0) {
    throw new Error(`Dreamstime config validation failed:\n- ${errors.join('\n- ')}`);
  }
};

const buildDreamstimeEntry = (clip, config) => {
  const defaults = config.licenseDefaults;
  return {
    clipNumber: clip.clipNumber,
    filename: clip.filename,
    imageName: clip.adobeStock.title.trim(),
    description: clip.shutterstock.description.trim(),
    categories: resolveDreamstimeCategories(clip, config),
    keywords: mergeUniqueKeywords(
      clip.shutterstock.keywords,
      clip.adobeStock.keywords,
      DREAMSTIME_KEYWORDS_MAX
    ),
    free: defaults.free,
    wEl: defaults.wEl,
    pEl: defaults.pEl,
    srEl: defaults.srEl,
    srPrice: defaults.srPrice,
    editorial: defaults.editorial,
    mrDocIds: defaults.mrDocIds,
    prDocs: defaults.prDocs,
  };
};

const validateDreamstimeEntries = (entries) => {
  const errors = [];

  for (const entry of entries) {
    const prefix = `Clip ${entry.clipNumber} (${entry.filename})`;

    if (entry.imageName.length < DREAMSTIME_TITLE_MIN || entry.imageName.length > DREAMSTIME_TITLE_MAX) {
      errors.push(
        `${prefix}: Dreamstime Image Name length ${entry.imageName.length} out of ${DREAMSTIME_TITLE_MIN}-${DREAMSTIME_TITLE_MAX} range.`
      );
    }
    if (!entry.description) {
      errors.push(`${prefix}: Dreamstime Description must not be empty.`);
    }
    if (entry.keywords.length < DREAMSTIME_KEYWORDS_MIN || entry.keywords.length > DREAMSTIME_KEYWORDS_MAX) {
      errors.push(
        `${prefix}: Dreamstime keyword count ${entry.keywords.length} out of ${DREAMSTIME_KEYWORDS_MIN}-${DREAMSTIME_KEYWORDS_MAX} range.`
      );
    }
    if (entry.categories.length !== DREAMSTIME_MAX_CATEGORIES) {
      errors.push(
        `${prefix}: Dreamstime categories must have exactly ${DREAMSTIME_MAX_CATEGORIES} slots.`
      );
    }

    const assignedCategories = entry.categories.filter((id) => id !== '');
    const uniqueCategories = new Set(assignedCategories);
    if (uniqueCategories.size !== assignedCategories.length) {
      errors.push(`${prefix}: Dreamstime categories contain duplicate IDs.`);
    }
    for (const id of assignedCategories) {
      if (!isPositiveInteger(id)) {
        errors.push(`${prefix}: Dreamstime category ID must be a positive integer, got ${id}.`);
      }
    }
  }

  if (errors.length > 0) {
    throw new Error(`Dreamstime CSV validation failed:\n- ${errors.join('\n- ')}`);
  }
};

const main = () => {
  const clips = JSON.parse(fs.readFileSync(CLIPS_JSON_PATH, 'utf8'));
  const dreamstimeConfig = JSON.parse(fs.readFileSync(DREAMSTIME_CONFIG_PATH, 'utf8'));

  validateClips(clips);
  validateDreamstimeConfig(dreamstimeConfig);

  const dreamstimeEntries = clips.map((clip) => buildDreamstimeEntry(clip, dreamstimeConfig));
  validateDreamstimeEntries(dreamstimeEntries);

  const adobeRows = [
    toCsvRow(['Filename', 'Title', 'Keywords', 'Category', 'Releases']),
    ...clips.map((clip) =>
      toCsvRow([
        clip.adobeStock.filename,
        clip.adobeStock.title,
        clip.adobeStock.keywords.join(', '),
        clip.adobeStock.categoryId,
        clip.adobeStock.releases,
      ])
    ),
  ];

  const shutterstockRows = [
    toCsvRow([
      'Filename',
      'Description',
      'Keywords',
      'Categories',
      'Mature Content',
      'Editorial',
    ]),
    ...clips.map((clip) =>
      toCsvRow([
        clip.shutterstock.filename,
        clip.shutterstock.description,
        clip.shutterstock.keywords.join(', '),
        clip.shutterstock.categories.join(', '),
        clip.shutterstock.matureContent,
        clip.shutterstock.editorial,
      ])
    ),
  ];

  const dreamstimeRows = [
    toCsvRow(DREAMSTIME_HEADERS),
    ...dreamstimeEntries.map((entry) =>
      toCsvRow([
        entry.filename,
        entry.imageName,
        entry.description,
        entry.categories[0],
        entry.categories[1],
        entry.categories[2],
        entry.keywords.join(', '),
        entry.free,
        entry.wEl,
        entry.pEl,
        entry.srEl,
        entry.srPrice,
        entry.editorial,
        entry.mrDocIds,
        entry.prDocs,
      ])
    ),
  ];

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  fs.writeFileSync(ADOBE_CSV_PATH, `${adobeRows.join('\n')}\n`, 'utf8');
  fs.writeFileSync(SHUTTERSTOCK_CSV_PATH, `${shutterstockRows.join('\n')}\n`, 'utf8');
  // Dreamstime rejects CSVs with a UTF-8 BOM, so write plain UTF-8.
  fs.writeFileSync(DREAMSTIME_CSV_PATH, `${dreamstimeRows.join('\n')}\n`, 'utf8');

  const mappedDreamstimeClips = dreamstimeEntries.filter((e) => e.categories[0] !== '').length;
  const unmappedDreamstimeClips = dreamstimeEntries.length - mappedDreamstimeClips;

  console.log(
    `Validated ${clips.length} clips (${clips.length * 3} platform listings) with 0 errors.`
  );
  console.log(`Exported: ${path.relative(ROOT_DIR, ADOBE_CSV_PATH)} (${adobeRows.length} lines)`);
  console.log(
    `Exported: ${path.relative(ROOT_DIR, SHUTTERSTOCK_CSV_PATH)} (${shutterstockRows.length} lines)`
  );
  console.log(
    `Exported: ${path.relative(ROOT_DIR, DREAMSTIME_CSV_PATH)} (${dreamstimeRows.length} lines; categories mapped: ${mappedDreamstimeClips}, auto-assign blank: ${unmappedDreamstimeClips})`
  );
};

main();

