import React, { useEffect, useRef } from 'react';
import { GraphicsQuality } from '../../config/story.config';

interface SnowfallProps {
  count: number;
  quality: GraphicsQuality;
  intensity?: 'normal' | 'gentle' | 'finale';
  reducedMotion?: boolean;
  isPageVisible?: boolean;
}

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  swayAmp: number;
  swaySpeed: number;
  phase: number;
  opacity: number;
  depth: number; // 0 (far) ~ 1 (near)
}

export const Snowfall: React.FC<SnowfallProps> = ({
  count,
  quality,
  intensity = 'normal',
  reducedMotion = false,
  isPageVisible = true,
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

    const multiplier = intensity === 'finale' ? 1.45 : intensity === 'gentle' ? 0.65 : 1;
    const total = Math.max(12, Math.floor(count * multiplier));

    const flakes: Snowflake[] = Array.from({ length: total }, () => {
      const depth = Math.random();
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 0.9 + depth * 2.6,
        speedY: (0.28 + depth * 0.95) * (intensity === 'gentle' ? 0.6 : 1),
        swayAmp: 0.35 + depth * 0.9,
        swaySpeed: 0.008 + Math.random() * 0.014,
        phase: Math.random() * Math.PI * 2,
        opacity: 0.22 + depth * 0.52,
        depth,
      };
    });

    let rafId = 0;
    let frame = 0;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        if (!reducedMotion) {
          f.y += f.speedY;
          f.phase += f.swaySpeed;
          f.x += Math.sin(f.phase) * f.swayAmp;
        }

        if (f.y > height + 10) {
          f.y = -10;
          f.x = Math.random() * width;
        }
        if (f.x > width + 10) f.x = -10;
        if (f.x < -10) f.x = width + 10;

        ctx.beginPath();
        if (quality === 'high' && f.depth > 0.65) {
          const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius * 2.2);
          grad.addColorStop(0, `rgba(255, 245, 239, ${f.opacity})`);
          grad.addColorStop(1, 'rgba(255, 245, 239, 0)');
          ctx.fillStyle = grad;
          ctx.arc(f.x, f.y, f.radius * 2.2, 0, Math.PI * 2);
        } else {
          ctx.fillStyle = `rgba(255, 245, 239, ${f.opacity})`;
          ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        }
        ctx.fill();
      }

      frame++;
      if (!reducedMotion && isPageVisible) {
        rafId = requestAnimationFrame(draw);
      } else if (frame === 1) {
        // reducedMotion일 때 정적 프레임 1회만 렌더
        return;
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [count, quality, intensity, reducedMotion, isPageVisible]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10"
    />
  );
};
