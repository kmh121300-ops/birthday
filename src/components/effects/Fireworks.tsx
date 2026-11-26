import React, { useEffect, useRef } from 'react';
import { GraphicsQuality } from '../../config/story.config';

interface FireworksProps {
  active: boolean;
  quality: GraphicsQuality;
  reducedMotion?: boolean;
  isPageVisible?: boolean;
}

interface Rocket {
  x: number;
  y: number;
  targetY: number;
  vy: number;
  color: string;
  isHeart: boolean;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  size: number;
  color: string;
  gravity: number;
}

const PALETTE = ['#FF85A2', '#F5B6C8', '#F5D69B', '#FFF5EF', '#FF6B94'];

export const Fireworks: React.FC<FireworksProps> = ({
  active,
  quality,
  reducedMotion = false,
  isPageVisible = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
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

    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];

    const spawnBurst = (cx: number, cy: number, isHeart: boolean, color: string) => {
      const count = isHeart
        ? quality === 'high'
          ? 120
          : 60
        : quality === 'high'
          ? 90
          : 44;

      if (isHeart) {
        const scale = Math.min(width, height) * 0.0085;
        for (let i = 0; i < count; i++) {
          const t = (i / count) * Math.PI * 2;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(
            13 * Math.cos(t) -
            5 * Math.cos(2 * t) -
            2 * Math.cos(3 * t) -
            Math.cos(4 * t)
          );
          sparks.push({
            x: cx,
            y: cy,
            vx: hx * scale * 0.17 + (Math.random() - 0.5) * 0.35,
            vy: hy * scale * 0.17 + (Math.random() - 0.5) * 0.35,
            alpha: 1,
            decay: 0.009 + Math.random() * 0.006,
            size: 1.8 + Math.random() * 1.6,
            color: i % 4 === 0 ? '#F5D69B' : '#FF85A2',
            gravity: 0.015,
          });
        }
      } else {
        for (let i = 0; i < count; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 1.2 + Math.random() * 4.4;
          sparks.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            alpha: 1,
            decay: 0.011 + Math.random() * 0.01,
            size: 1.4 + Math.random() * 1.8,
            color: Math.random() > 0.3 ? color : PALETTE[Math.floor(Math.random() * PALETTE.length)],
            gravity: 0.038,
          });
        }
      }
    };

    const launchRocket = (isHeart = false, customX?: number, customTargetY?: number) => {
      rockets.push({
        x: customX ?? width * (0.16 + Math.random() * 0.68),
        y: height + 10,
        targetY: customTargetY ?? height * (0.18 + Math.random() * 0.34),
        vy: -(7.5 + Math.random() * 3.5),
        color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
        isHeart,
      });
    };

    // 오프닝 시퀀스: 중앙 하트 폭죽 + 양옆 핑크/골드 폭죽
    const timeouts: number[] = [];
    timeouts.push(window.setTimeout(() => launchRocket(false, width * 0.3, height * 0.28), 150));
    timeouts.push(window.setTimeout(() => launchRocket(false, width * 0.7, height * 0.26), 450));
    timeouts.push(window.setTimeout(() => launchRocket(true, width * 0.5, height * 0.34), 900));
    timeouts.push(window.setTimeout(() => launchRocket(false, width * 0.24, height * 0.24), 1600));
    timeouts.push(window.setTimeout(() => launchRocket(false, width * 0.78, height * 0.3), 1950));

    const intervalId = window.setInterval(() => {
      if (!isPageVisible || reducedMotion) return;
      const isHeart = Math.random() < 0.28;
      launchRocket(isHeart);
    }, quality === 'high' ? 1400 : 2200);

    let rafId = 0;

    const tick = () => {
      // 잔상 효과를 위한 반투명 클리어
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';

      // 로켓 상승
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.y += r.vy;
        r.vy *= 0.985;

        ctx.beginPath();
        ctx.fillStyle = '#F5D69B';
        ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
        ctx.fill();

        if (r.y <= r.targetY || r.vy >= -1.2) {
          spawnBurst(r.x, r.y, r.isHeart, r.color);
          rockets.splice(i, 1);
        }
      }

      // 불꽃 파티클
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.985;
        s.vy = s.vy * 0.985 + s.gravity;
        s.alpha -= s.decay;

        if (s.alpha <= 0.02) {
          sparks.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (!reducedMotion && isPageVisible) {
        rafId = requestAnimationFrame(tick);
      }
    };

    if (!reducedMotion) {
      tick();
    } else {
      // reducedMotion일 때 정적인 하트 폭죽 1회만 우아하게 표현
      spawnBurst(width * 0.5, height * 0.32, true, '#FF85A2');
      for (let step = 0; step < 18; step++) {
        sparks.forEach((s) => {
          s.x += s.vx;
          s.y += s.vy;
        });
      }
      sparks.forEach((s) => {
        ctx.globalAlpha = 0.75;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    return () => {
      cancelAnimationFrame(rafId);
      clearInterval(intervalId);
      timeouts.forEach((t) => clearTimeout(t));
      window.removeEventListener('resize', resize);
    };
  }, [active, quality, reducedMotion, isPageVisible]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20"
    />
  );
};
