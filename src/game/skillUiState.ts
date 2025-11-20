import { ref } from 'vue';
import type { SkillCardConfig } from './constants';
import { SKILL_CARDS } from './constants';
import type { GameState } from './state';

export interface UISkill {
  id: string;
  name: string;
  icon: string;
  color: string;
  count: number;
}

export const skills = ref<UISkill[]>([]);

export function updateSkillsFromState(state: GameState) {
  const list: UISkill[] = [];
  const inv = state.inventory.skills;
  Object.keys(inv).forEach((id) => {
    const def: SkillCardConfig | undefined = (SKILL_CARDS as any)[id];
    if (!def) return;
    if (inv[id] <= 0) return;
    list.push({ id, name: def.name, icon: def.icon, color: def.color, count: inv[id] });
  });
  skills.value = list;
}
