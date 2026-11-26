import React, { useEffect, useRef } from 'react';
import { GraphicsQuality } from '../../config/story.config';

interface FallingHeartsProps {
  count: number;
  quality: GraphicsQuality;
  intensity?: 'normal' | 'gentle' | 'finale';
  reducedMotion?: boolean;
  isPageVisible?: boolean;
}

interface HeartParticle {
  x: number;
  y: number;
  size: number;
  speedY: number;
  swayAmp: number;
  swaySpeed: number;
  phase: number;
  rotation: number;
  rotSpeed: number;
  opacity: number;
  color: string;
}

const HEART_COLORS = ['#FF85A2', '#F5B6C8', '#F5D69B', '#FF9EB5'];

function drawHeartPath(ctx: CanvasRenderingContext2D, size: number) {
  ctx.beginPath();
  const topCurveHeight = size * 0.3;
  ctx.moveTo(0, topCurveHeight);
  ctx.bezierCurveTo(0, 0, -size / 2, 0, -size / 2, topCurveHeight);
  ctx.bezierCurveTo(-size / 2, (size + topCurveHeight) / 2, 0, (size + topCurveHeight) / 1.2, 0, size);
  ctx.bezierCurveTo(
    0,
    (size + topCurveHeight) / 1.2,
    size / 2,
    (size + topCurveHeight) / 2,
    size / 2,
    topCurveHeight
  );
  ctx.bezierCurveTo(size / 2, 0, 0, 0, 0, topCurveHeight);
  ctx.closePath();
}

export const FallingHearts: React.FC<FallingHeartsProps> = ({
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

    const multiplier = intensity === 'finale' ? 1.8 : intensity === 'gentle' ? 0.55 : 1;
    const total = Math.max(6, Math.floor(count * multiplier));

    const hearts: HeartParticle[] = Array.from({ length: total }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: 6 + Math.random() * 8,
      speedY: (0.25 + Math.random() * 0.55) * (intensity === 'gentle' ? 0.65 : 1),
      swayAmp: 0.4 + Math.random() * 0.8,
      swaySpeed: 0.01 + Math.random() * 0.015,
      phase: Math.random() * Math.PI * 2,
      rotation: (Math.random() - 0.5) * 0.6,
      rotSpeed: (Math.random() - 0.5) * 0.01,
      opacity: 0.16 + Math.random() * 0.34,
      color: HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)],
    }));

    let rafId = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < hearts.length; i++) {
        const h = hearts[i];
        if (!reducedMotion) {
          h.y += h.speedY;
          h.phase += h.swaySpeed;
          h.x += Math.sin(h.phase) * h.swayAmp;
          h.rotation += h.rotSpeed;
        }

        if (h.y > height + 20) {
          h.y = -20;
          h.x = Math.random() * width;
        }

        ctx.save();
        ctx.translate(h.x, h.y);
        ctx.rotate(h.rotation);
        ctx.globalAlpha = h.opacity;
        ctx.fillStyle = h.color;
        if (quality === 'high') {
          ctx.shadowColor = h.color;
          ctx.shadowBlur = 8;
        }
        drawHeartPath(ctx, h.size);
        ctx.fill();
        ctx.restore();
      }

      if (!reducedMotion && isPageVisible) {
        rafId = requestAnimationFrame(render);
      }
    };

    render();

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
