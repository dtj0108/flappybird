export type DunkMode = 'arcade' | 'challenge';

export type ShotOutcome = 'swish' | 'rim' | 'miss';

export type HoopVariant = 'static' | 'row' | 'moving' | 'tilted' | 'oscillating' | 'gravityShift';

export type DunkRank =
  | 'Beginner'
  | 'Novice'
  | 'Intermediate'
  | 'Advanced'
  | 'Expert'
  | 'Master'
  | 'Legend';

export interface DunkCosmetic {
  id: string;
  name: string;
  body: string;
  panel: string;
  seam: string;
  wing: string;
  trail: string;
  glow: string;
  unlockLabel: string;
}

export interface ChallengeDefinition {
  id: number;
  name: string;
  variant: HoopVariant;
  target: number;
  hoops: number;
  spacing: number;
  baseY: number;
  amplitude: number;
  tilt: number;
  gravityMode: 'normal' | 'flipEachScore';
  speed: number;
  reward?: string;
}

export interface DunkProfile {
  bestArcadeScore: number;
  gamesPlayed: number;
  highestRank: DunkRank;
  completedChallenges: number[];
  selectedCosmetic: string;
  unlockedCosmetics: string[];
}

export interface ShotEvalInput {
  prevY: number;
  nextY: number;
  ballX: number;
  ballRadius: number;
  hoopX: number;
  hoopY: number;
  hoopWidth: number;
  openingWidth: number;
  touchedRim: boolean;
  touchedBoard: boolean;
}

export interface ShotEvalResult {
  outcome: ShotOutcome;
  crossedCenter: boolean;
}
