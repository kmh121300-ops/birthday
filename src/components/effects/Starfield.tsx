import React, { useEffect, useRef } from 'react';
import { GraphicsQuality } from '../../config/story.config';

interface StarfieldProps {
  quality: GraphicsQuality;
  reducedMotion?: boolean;
  isPageVisible?: boolean;
  bokehCount?: number;
}

interface Star {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  twinkleSpeed: number;
  phase: number;
  color: string;
}

interface Bokeh {
  x: number;
  y: number;
  radius: number;
  vx: number;
  vy: number;
  alpha: number;
  color: string;
}

export const Starfield: React.FC<StarfieldProps> = ({
  quality,
  reducedMotion = false,
  isPageVisible = true,
  bokehCount = 12,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, quality === 'high' ? 1.5 : 1);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const starCount = quality === 'high' ? 85 : 38;
    const starColors = ['#FFF5EF', '#F5D69B', '#F5B6C8'];
    const stars: Star[] = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 0.6 + Math.random() * 1.6,
      alpha: 0.25 + Math.random() * 0.65,
      twinkleSpeed: 0.012 + Math.random() * 0.028,
      phase: Math.random() * Math.PI * 2,
      color: starColors[Math.floor(Math.random() * starColors.length)],
    }));

    const actualBokehCount = quality === 'high' ? bokehCount : Math.floor(bokehCount / 2);
    const bokehColors = [
      'rgba(255, 133, 162, 0.09)',
      'rgba(245, 214, 155, 0.08)',
      'rgba(118, 55, 80, 0.14)',
      'rgba(245, 182, 200, 0.08)',
    ];
    const bokehs: Bokeh[] = Array.from({ length: actualBokehCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 35 + Math.random() * 90,
      vx: (Math.random() - 0.5) * 0.16,
      vy: (Math.random() - 0.5) * 0.14,
      alpha: 0.5 + Math.random() * 0.5,
      color: bokehColors[Math.floor(Math.random() * bokehColors.length)],
    }));

    let rafId = 0;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // 부드러운 보케
      for (let i = 0; i < bokehs.length; i++) {
        const b = bokehs[i];
        if (!reducedMotion) {
          b.x += b.vx;
          b.y += b.vy;
          if (b.x < -b.radius) b.x = width + b.radius;
          if (b.x > width + b.radius) b.x = -b.radius;
          if (b.y < -b.radius) b.y = height + b.radius;
          if (b.y > height + b.radius) b.y = -b.radius;
        }
        const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.radius);
        grad.addColorStop(0, b.color);
        grad.addColorStop(1, 'rgba(16, 11, 24, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // 은은한 별빛
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        if (!reducedMotion) {
          s.phase += s.twinkleSpeed;
        }
        const twinkle = 0.45 + 0.55 * Math.sin(s.phase);
        ctx.globalAlpha = s.alpha * twinkle;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (!reducedMotion && isPageVisible) {
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [quality, reducedMotion, isPageVisible, bokehCount]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
};
