import { useEffect, useState } from 'react';
import { GraphicsQuality } from '../config/story.config';
import { detectLowEndDevice, detectWebGLSupport } from '../utils/webgl';

export interface PerformanceState {
  quality: GraphicsQuality;
  setQuality: (q: GraphicsQuality) => void;
  toggleQuality: () => void;
  reducedMotion: boolean;
  webglSupported: boolean;
  isPageVisible: boolean;
}

export function usePerformance(defaultQuality: GraphicsQuality = 'high'): PerformanceState {
  const [webglSupported] = useState<boolean>(() => detectWebGLSupport());
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [quality, setQuality] = useState<GraphicsQuality>(() => {
    if (detectLowEndDevice()) return 'low';
    return defaultQuality;
  });

  const [isPageVisible, setIsPageVisible] = useState<boolean>(() => {
    if (typeof document === 'undefined') return true;
    return document.visibilityState !== 'hidden';
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onVisChange = () => setIsPageVisible(document.visibilityState !== 'hidden');
    document.addEventListener('visibilitychange', onVisChange);
    return () => document.removeEventListener('visibilitychange', onVisChange);
  }, []);

  const toggleQuality = () => {
    setQuality((prev) => (prev === 'high' ? 'low' : 'high'));
  };

  return {
    quality,
    setQuality,
    toggleQuality,
    reducedMotion,
    webglSupported,
    isPageVisible,
  };
}
