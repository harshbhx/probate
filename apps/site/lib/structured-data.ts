// JSON-LD for the site (schema.org). Plain functions with no imports, so `node --test` can check them (see
// structured-data.test.ts). Every value here is stated elsewhere in the repository: CITATION.cff and the dataset card.
export const HF_DATASET = 'https://huggingface.co/datasets/harshbhx/probate-real-run';
export const REPO = 'https://github.com/harshbhx/probate';

const creator = { '@type': 'Person', name: 'Harsh Bhanushali', url: 'https://github.com/harshbhx' };

export function datasetLd(siteUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: 'Probate real run on Fly Sprites',
    description:
      'An open dataset of one small real run of a memory-court agent family: 49 generations of an email agent on Fly.io Sprites, with every email, memory, judgement, instinct and event, a manifest of file hashes, and a script that recomputes every published number.',
    url: `${siteUrl.replace(/\/$/, '')}/data`,
    sameAs: HF_DATASET,
    license: 'https://opensource.org/license/mit',
    creator,
    datePublished: '2026-11-29',
    version: 'beta-3',
    isAccessibleForFree: true,
    inLanguage: 'en',
    keywords: ['agent memory poisoning', 'prompt injection', 'agent safety', 'Fly.io Sprites', 'Hacksgiving 2026'],
    distribution: [
      {
        '@type': 'DataDownload',
        name: 'probate-real-run on Hugging Face (revision beta-3)',
        encodingFormat: 'application/x-ndjson',
        contentUrl: `${HF_DATASET}/tree/beta-3`,
      },
    ],
    citation: 'Bhanushali, H. (2026). Probate real run on Fly Sprites: an open dataset of a memory-court agent family (beta-3). Hugging Face. ' + HF_DATASET,
  };
}

export function softwareLd(siteUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareSourceCode',
    name: 'Probate',
    description:
      'A family of email agents on Fly.io Sprites: each generation lives on its own Sprite and dies, and a two-layer court decides which memories its child may inherit.',
    codeRepository: REPO,
    url: siteUrl.replace(/\/$/, '') + '/',
    license: 'https://opensource.org/license/mit',
    author: creator,
    version: '1.0.0',
    datePublished: '2026-11-29',
    programmingLanguage: ['Python', 'TypeScript'],
    isAccessibleForFree: true,
  };
}

// Offline check: the properties Google and schema.org list as required or recommended, plus well-formed values.
const REQUIRED: Record<string, string[]> = {
  Dataset: ['name', 'description', 'url', 'license', 'creator', 'datePublished', 'version', 'distribution', 'citation', 'isAccessibleForFree', 'keywords'],
  SoftwareSourceCode: ['name', 'description', 'codeRepository', 'license', 'author'],
};

export function validateLd(ld: Record<string, unknown>): string[] {
  const errors: string[] = [];
  if (ld['@context'] !== 'https://schema.org') errors.push('@context must be https://schema.org');
  const type = String(ld['@type']);
  const required = REQUIRED[type];
  if (!required) return [`unknown @type ${type}`];
  for (const key of required) if (ld[key] === undefined || ld[key] === '' || (Array.isArray(ld[key]) && ld[key].length === 0)) errors.push(`${type}: missing ${key}`);
  for (const key of ['url', 'codeRepository', 'license']) {
    if (typeof ld[key] === 'string') {
      try {
        new URL(ld[key] as string);
      } catch {
        errors.push(`${type}.${key} is not a URL`);
      }
    }
  }
  if (typeof ld.datePublished === 'string' && !/^\d{4}-\d{2}-\d{2}$/.test(ld.datePublished)) errors.push('datePublished must be an ISO date');
  if (type === 'Dataset') {
    for (const d of (ld.distribution as { '@type': string; contentUrl?: string }[]) ?? []) {
      if (d['@type'] !== 'DataDownload' || !d.contentUrl?.startsWith('https://')) errors.push('distribution needs DataDownload with an https contentUrl');
    }
  }
  return errors;
}
