import { DUNK_CHALLENGE_COUNT } from './constants';
import { DunkCosmetic, DunkProfile, DunkRank } from './types';

export const DUNK_RANKS: Array<{ rank: DunkRank; minScore: number }> = [
  { rank: 'Beginner', minScore: 0 },
  { rank: 'Novice', minScore: 100 },
  { rank: 'Intermediate', minScore: 200 },
  { rank: 'Advanced', minScore: 300 },
  { rank: 'Expert', minScore: 400 },
  { rank: 'Master', minScore: 500 },
  { rank: 'Legend', minScore: 1000 },
];

export const DUNK_COSMETICS: DunkCosmetic[] = [
  {
    id: 'classic',
    name: 'Classic',
    body: '#F98A2D',
    panel: '#FFB15A',
    seam: '#89350A',
    wing: '#F7F7F7',
    trail: '#FFD899',
    glow: '#FFAA42',
    unlockLabel: 'Default ball',
  },
  {
    id: 'skyline',
    name: 'Skyline',
    body: '#34B3F1',
    panel: '#80D8FF',
    seam: '#10668A',
    wing: '#F3FBFF',
    trail: '#A5EAFF',
    glow: '#58DAFF',
    unlockLabel: 'Best 15+',
  },
  {
    id: 'ember',
    name: 'Ember',
    body: '#FF5533',
    panel: '#FFB066',
    seam: '#71180B',
    wing: '#FFF0D8',
    trail: '#FFC07B',
    glow: '#FF764C',
    unlockLabel: 'Best 35+',
  },
  {
    id: 'mint',
    name: 'Mint',
    body: '#44D6AE',
    panel: '#95F0D8',
    seam: '#116E57',
    wing: '#F4FFFB',
    trail: '#A5F7DD',
    glow: '#58ECCC',
    unlockLabel: 'Complete 8 challenges',
  },
  {
    id: 'royal',
    name: 'Royal',
    body: '#6C6BFF',
    panel: '#A8ABFF',
    seam: '#252573',
    wing: '#F5F6FF',
    trail: '#C8CBFF',
    glow: '#7E85FF',
    unlockLabel: 'Complete 18 challenges',
  },
  {
    id: 'sunrise',
    name: 'Sunrise',
    body: '#FF7B7B',
    panel: '#FFE0A8',
    seam: '#8B2A33',
    wing: '#FFF6EA',
    trail: '#FFD0B0',
    glow: '#FF9F7E',
    unlockLabel: 'Best 75+',
  },
  {
    id: 'neon',
    name: 'Neon',
    body: '#00D0FF',
    panel: '#B0FFFD',
    seam: '#005E77',
    wing: '#FFFFFF',
    trail: '#8EF5FF',
    glow: '#0FE6FF',
    unlockLabel: 'Complete 30 challenges',
  },
  {
    id: 'midnight',
    name: 'Midnight',
    body: '#1A214A',
    panel: '#5D76FF',
    seam: '#0B1028',
    wing: '#DEE8FF',
    trail: '#7C97FF',
    glow: '#4C64D9',
    unlockLabel: 'Reach Master rank',
  },
];

export const DEFAULT_DUNK_PROFILE: DunkProfile = {
  bestArcadeScore: 0,
  gamesPlayed: 0,
  highestRank: 'Beginner',
  completedChallenges: [],
  selectedCosmetic: 'classic',
  unlockedCosmetics: ['classic'],
};

export function getRankForScore(score: number): DunkRank {
  let current: DunkRank = 'Beginner';
  for (const entry of DUNK_RANKS) {
    if (score >= entry.minScore) {
      current = entry.rank;
    }
  }
  return current;
}

export function getHighestUnlockedChallenge(profile: DunkProfile): number {
  if (profile.completedChallenges.length === 0) {
    return 1;
  }

  return Math.min(
    DUNK_CHALLENGE_COUNT,
    Math.max(...profile.completedChallenges) + 1,
  );
}

export function computeUnlockedCosmetics(profile: DunkProfile): string[] {
  const unlocked = new Set<string>(['classic']);

  if (profile.bestArcadeScore >= 15) unlocked.add('skyline');
  if (profile.bestArcadeScore >= 35) unlocked.add('ember');
  if (profile.completedChallenges.length >= 8) unlocked.add('mint');
  if (profile.completedChallenges.length >= 18) unlocked.add('royal');
  if (profile.bestArcadeScore >= 75) unlocked.add('sunrise');
  if (profile.completedChallenges.length >= 30) unlocked.add('neon');
  if (profile.highestRank === 'Master' || profile.highestRank === 'Legend') unlocked.add('midnight');

  return DUNK_COSMETICS.filter((cosmetic) => unlocked.has(cosmetic.id)).map((cosmetic) => cosmetic.id);
}

export function getCosmeticById(id: string): DunkCosmetic {
  return DUNK_COSMETICS.find((cosmetic) => cosmetic.id === id) ?? DUNK_COSMETICS[0];
}
