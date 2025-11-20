import { ORB_TYPES, RARITY, SKILL_CARDS } from './constants';
import { gameState } from './state';
import { updateSkillsFromState } from './skillUiState';

function spawnLootFloat(text: string, color: string, x: number, y: number) {
  const container = document.getElementById('game-container');
  if (!container) return;
  const el = document.createElement('div');
  el.textContent = text;
  el.style.position = 'absolute';
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  el.style.pointerEvents = 'none';
  el.style.color = color;
  el.style.fontSize = '12px';
  el.style.fontWeight = 'bold';
  el.style.textShadow = '0 0 8px rgba(15,23,42,0.9)';
  el.style.transition = 'transform 0.8s ease-out, opacity 0.8s ease-out';
  container.appendChild(el);
  requestAnimationFrame(() => {
    el.style.transform = 'translateY(-30px)';
    el.style.opacity = '0';
  });
  setTimeout(() => {
    el.remove();
  }, 900);
}

export function maybeDropLoot(x: number, y: number) {
  if (Math.random() > 0.08) return;
  let txt = '';
  let col = '#fff';

  if (Math.random() < 0.25) {
    const keys = Object.keys(SKILL_CARDS);
    const id = keys[Math.floor(Math.random() * keys.length)];
    const card = (SKILL_CARDS as any)[id];
    if (!card) return;
    gameState.inventory.skills[id] = (gameState.inventory.skills[id] || 0) + 1;
    txt = `+ ${card.name}`;
    col = '#60a5fa';
    updateSkillsFromState(gameState);
  } else {
    const types = Object.keys(ORB_TYPES);
    const t = types[Math.floor(Math.random() * types.length)];
    const r = Math.random() > 0.97 ? 2 : Math.random() > 0.75 ? 1 : 0;
    gameState.inventory.orbs.push({ type: t, rarity: r, id: Math.random() });
    gameState.inventory.orbs.sort((a, b) => b.rarity - a.rarity);
    const rr = (RARITY as any)[r];
    const ot = (ORB_TYPES as any)[t];
    txt = `+ ${rr.name}${ot.name}`;
    col = rr.color;
  }

  spawnLootFloat(txt, col, x, y);
}
