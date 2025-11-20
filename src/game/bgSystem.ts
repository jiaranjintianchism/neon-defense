import { gameState } from './state';
import { canvas, ctx } from './renderContext';

interface BgParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
}

export function initBgParticles() {
  if (!canvas) return;
  const c = canvas!;
  const arr: BgParticle[] = [];
  for (let i = 0; i < 80; i += 1) {
    arr.push({
      x: Math.random() * c.width,
      y: Math.random() * c.height,
      vx: (Math.random() - 0.5) * 0.2,
      vy: (Math.random() - 0.5) * 0.2,
      size: 1 + Math.random() * 2,
      alpha: 0.2 + Math.random() * 0.5,
    });
  }
  gameState.bgParticles = arr as any;
}

export function updateBgParticles() {
  if (!canvas) return;
  const c = canvas!;
  const arr = gameState.bgParticles as BgParticle[];
  arr.forEach((p) => {
    p.x += p.vx;
    p.y += p.vy;
    if (p.x < 0) p.x += c.width;
    if (p.x > c.width) p.x -= c.width;
    if (p.y < 0) p.y += c.height;
    if (p.y > c.height) p.y -= c.height;
  });
}

export function drawBgParticles() {
  if (!ctx) return;
  const arr = gameState.bgParticles as BgParticle[];
  const context = ctx;
  context.save();
  arr.forEach((p) => {
    context.globalAlpha = p.alpha;
    context.fillStyle = '#0f172a';
    context.beginPath();
    context.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    context.fill();
  });
  context.globalAlpha = 1;
  context.restore();
}
