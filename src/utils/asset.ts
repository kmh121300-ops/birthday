/**
 * GitHub Pages 하위 경로(base) 배포 시에도 정적 리소스(사진, 음악 등)가
 * 안전하게 로드되도록 import.meta.env.BASE_URL을 조합합니다.
 */
export function resolveAssetPath(
  relativePath: string,
  baseUrl: string = import.meta.env.BASE_URL ?? './'
): string {
  if (!relativePath) return '';
  if (/^(https?:)?\/\//i.test(relativePath) || relativePath.startsWith('data:')) {
    return relativePath;
  }

  const cleanPath = relativePath.replace(/^\/+/, '');
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  return `${normalizedBase}${cleanPath}`;
}
