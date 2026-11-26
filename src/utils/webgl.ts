/**
 * WebGL 지원 여부 및 기기 성능 감지 유틸리티
 */

export function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('experimental-webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

export function detectLowEndDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const cores = navigator.hardwareConcurrency ?? 4;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
  return cores <= 2 || memory <= 2;
}

export function getClampedDpr(quality: 'high' | 'low'): [number, number] {
  if (quality === 'low') return [1, 1.25];
  if (typeof window === 'undefined') return [1, 1.5];
  const maxDpr = Math.min(window.devicePixelRatio || 1, 2);
  return [1, Math.max(1, maxDpr)];
}
