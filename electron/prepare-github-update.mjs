import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { dump, load } from './yaml.mjs';

const tag = process.env.TAG;
const version = process.env.VERSION;
if (!tag || !version) throw new Error('TAG and VERSION are required');

const repository = process.env.GITHUB_REPOSITORY ?? 'henn3s/sable-next';
const releaseUrl = `https://github.com/${repository}/releases/download/${encodeURIComponent(tag)}`;
const directory = process.argv[2]
  ? resolve(process.argv[2])
  : join(import.meta.dirname, 'release');

function versionedUrl(value) {
  if (typeof value !== 'string' || value.length === 0) {
    throw new Error('Update manifest contains an empty artifact URL');
  }
  const pathname = new URL(value, 'https://release.invalid/').pathname;
  const name = decodeURIComponent(pathname.split('/').at(-1) ?? '');
  if (!name) throw new Error(`Cannot determine artifact name from ${value}`);
  return `${releaseUrl}/${encodeURIComponent(name)}`;
}

let found = 0;
for (const name of ['latest.yml', 'latest-linux.yml']) {
  const path = join(directory, name);
  if (!existsSync(path)) continue;
  found += 1;
  const manifest = load(readFileSync(path, 'utf8'));
  if (manifest.version !== version) {
    throw new Error(`Unexpected version in ${name}: ${manifest.version}`);
  }
  for (const file of manifest.files ?? []) file.url = versionedUrl(file.url);
  if (manifest.path) manifest.path = versionedUrl(manifest.path);
  writeFileSync(path, dump(manifest, { lineWidth: -1, noRefs: true }));
}

if (found === 0) throw new Error('No Windows or Linux update manifest found');
