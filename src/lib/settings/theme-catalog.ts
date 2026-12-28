import {
  themeRadius,
  themeFileMetadata,
  themeSwatches,
  type ThemeFileMetadata,
} from '#lib/settings/theme-file.js';

// The personal build does not download themes from a remote catalog.
export const CATALOG_URL: string | null = null;
const DESCRIBE_CONCURRENCY = 6;

interface CatalogRow {
  basename: string;
  previewUrl: string | null;
  fullUrl: string;
}

export interface CatalogEntry {
  kind: 'theme' | 'tweak';
  basename: string;
  fullUrl: string;
  meta: ThemeFileMetadata;
  swatches: string[];
  radius?: string;
  innerRadius?: string;
}

export interface CatalogFilter {
  query: string;
  kind: 'all' | 'light' | 'dark';
  highContrast: boolean;
}

export function catalogFileUrl(_value: unknown): string | null {
  return null;
}

export function fetchCatalogFile(_url: string, _fresh = false): Promise<string> {
  return Promise.reject(new Error('remote theme catalog is disabled'));
}

export function fetchCatalog(): Promise<{ themes: CatalogRow[]; tweaks: CatalogRow[] }> {
  return Promise.resolve({ themes: [], tweaks: [] });
}

async function describe(kind: CatalogEntry['kind'], row: CatalogRow): Promise<CatalogEntry> {
  const css = await fetchCatalogFile(row.previewUrl ?? row.fullUrl).catch((error: unknown) => {
    console.debug('[sable themes] catalog preview unavailable', row.basename, error);
    return '';
  });
  return {
    kind,
    basename: row.basename,
    fullUrl: row.fullUrl,
    meta: themeFileMetadata(css),
    swatches: themeSwatches(css),
    radius: themeRadius(css),
    innerRadius: themeRadius(css, 'radius-inner'),
  };
}

export async function describeCatalog(
  kind: CatalogEntry['kind'],
  catalogRows: readonly CatalogRow[],
  onEntry: (entry: CatalogEntry) => void
): Promise<void> {
  let next = 0;
  const worker = async (): Promise<void> => {
    while (next < catalogRows.length) {
      const row = catalogRows[next];
      next += 1;
      try {
        onEntry(await describe(kind, row));
      } catch (error) {
        console.debug('[sable themes] catalog entry unavailable', row.basename, error);
      }
    }
  };
  await Promise.all(Array.from({ length: DESCRIBE_CONCURRENCY }, worker));
}

let loaded: CatalogEntry[] | null = null;

export function resetCatalog(): void {
  loaded = null;
}

export async function loadCatalog(onEntry: (entry: CatalogEntry) => void): Promise<void> {
  if (loaded) {
    for (const entry of loaded) onEntry(entry);
    return;
  }
  const catalog = await fetchCatalog();
  const found: CatalogEntry[] = [];
  const collect = (entry: CatalogEntry): void => {
    found.push(entry);
    onEntry(entry);
  };
  await Promise.all([
    describeCatalog('theme', catalog.themes, collect),
    describeCatalog('tweak', catalog.tweaks, collect),
  ]);
  loaded = found;
}

export function entryName(entry: CatalogEntry): string {
  return entry.meta.name ?? entry.basename;
}

export function filterCatalog(
  entries: readonly CatalogEntry[],
  filter: CatalogFilter
): CatalogEntry[] {
  const query = filter.query.trim().toLocaleLowerCase();
  return entries
    .filter((entry) => {
      if (entry.kind === 'theme') {
        if (filter.kind !== 'all' && entry.meta.kind !== filter.kind) return false;
        if (filter.highContrast && entry.meta.contrast !== 'high') return false;
      }
      if (query === '') return true;
      return [entryName(entry), entry.meta.author, entry.meta.description, ...entry.meta.tags]
        .filter((text): text is string => text !== null)
        .some((text) => text.toLocaleLowerCase().includes(query));
    })
    .sort((left, right) => entryName(left).localeCompare(entryName(right)));
}
