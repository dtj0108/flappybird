import { DUNK_CHALLENGE_COUNT, DUNK_HOOP_MAX_Y, DUNK_HOOP_MIN_Y, DUNK_HOOP_SPACING } from './constants';
import { ChallengeDefinition, HoopVariant } from './types';

const variantNames: Record<HoopVariant, string[]> = {
  static: ['Warm Up', 'Center Lane', 'Hold The Line', 'Smooth Arc'],
  row: ['Rapid Row', 'Clean Chain', 'Fast Hands', 'Machine Rhythm'],
  moving: ['Side Step', 'Blue Swing', 'Track The Rim', 'Slide Control'],
  tilted: ['Angle Study', 'Sharp Corner', 'Slant Work', 'Diagonal Read'],
  oscillating: ['Wave Watch', 'Sway Zone', 'Pendulum', 'Swing Room'],
  gravityShift: ['Flip Script', 'Gravity Check', 'Upside Risk', 'Mirror Flow'],
};

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function variantForLevel(level: number): HoopVariant {
  if (level <= 8) return level % 3 === 0 ? 'row' : 'static';
  if (level <= 16) return level % 2 === 0 ? 'moving' : 'row';
  if (level <= 24) return level % 2 === 0 ? 'tilted' : 'moving';
  if (level <= 34) return level % 2 === 0 ? 'oscillating' : 'tilted';
  if (level <= 44) return level % 3 === 0 ? 'gravityShift' : 'oscillating';
  return (['moving', 'tilted', 'oscillating', 'gravityShift'] as HoopVariant[])[level % 4];
}

function titleForLevel(level: number, variant: HoopVariant): string {
  const names = variantNames[variant];
  return names[(level - 1) % names.length];
}

function makeChallenge(id: number): ChallengeDefinition {
  const variant = variantForLevel(id);
  const phase = Math.floor((id - 1) / 8);
  const target = Math.min(14, 5 + phase + (id % 3));
  const hoops = Math.max(target, target + (variant === 'row' ? 2 : 1));
  const baseY = clamp(162 + ((id * 19) % 120) - 60, DUNK_HOOP_MIN_Y + 20, DUNK_HOOP_MAX_Y - 20);
  const amplitude =
    variant === 'static' ? 0 :
    variant === 'row' ? 8 :
    variant === 'moving' ? 22 + phase * 3 :
    variant === 'tilted' ? 16 + phase * 2 :
    variant === 'oscillating' ? 30 + phase * 4 :
    18 + phase * 2;
  const tilt =
    variant === 'tilted' ? 10 + (id % 3) * 4 :
    variant === 'gravityShift' ? 6 :
    0;
  const spacing =
    variant === 'row' ? DUNK_HOOP_SPACING - 34 :
    variant === 'moving' ? DUNK_HOOP_SPACING - 10 :
    variant === 'oscillating' ? DUNK_HOOP_SPACING + 6 :
    DUNK_HOOP_SPACING;
  const speed = 126 + phase * 8 + (variant === 'row' ? 10 : 0) + (variant === 'gravityShift' ? 6 : 0);

  return {
    id,
    name: titleForLevel(id, variant),
    variant,
    target,
    hoops,
    spacing,
    baseY,
    amplitude,
    tilt,
    gravityMode: variant === 'gravityShift' ? 'flipEachScore' : 'normal',
    speed,
    reward: id % 6 === 0 ? 'Cosmetic progress' : undefined,
  };
}

export const DUNK_CHALLENGES: ChallengeDefinition[] = Array.from(
  { length: DUNK_CHALLENGE_COUNT },
  (_, index) => makeChallenge(index + 1),
);

export function getChallengeById(id: number): ChallengeDefinition {
  return DUNK_CHALLENGES.find((challenge) => challenge.id === id) ?? DUNK_CHALLENGES[0];
}
