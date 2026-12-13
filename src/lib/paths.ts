export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "/ThaLiPU";

/** Prefixes root-relative public asset paths with `basePath` for static GitHub Pages export. */
export function withBasePath(assetPath: string): string {
  if (!assetPath) return assetPath;
  if (/^https?:\/\//i.test(assetPath)) return assetPath;
  if (BASE_PATH && assetPath.startsWith(`${BASE_PATH}/`)) return assetPath;
  const normalized = assetPath.startsWith("/") ? assetPath : `/${assetPath}`;
  return `${BASE_PATH}${normalized}`;
}
