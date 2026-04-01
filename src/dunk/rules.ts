import {
  DUNK_BALL_RADIUS,
  DUNK_BALL_X,
  DUNK_HOOP_OPENING,
  DUNK_HOOP_RIM,
  DUNK_HOOP_WIDTH,
  DUNK_MAX_MULTIPLIER,
  DUNK_SWISH_HALF,
} from './constants';
import { getRankForScore } from './meta';
import { ChallengeDefinition, DunkProfile, ShotEvalInput, ShotEvalResult, ShotOutcome } from './types';

export function evaluateShot(input: ShotEvalInput): ShotEvalResult {
  const crossedCenter = input.prevY < input.hoopY && input.nextY >= input.hoopY;
  if (!crossedCenter) {
    return { outcome: 'miss', crossedCenter: false };
  }

  const openLeft = input.hoopX + (input.hoopWidth - input.openingWidth) / 2;
  const openRight = openLeft + input.openingWidth;
  const clearLeft = input.ballX - input.ballRadius * 0.52;
  const clearRight = input.ballX + input.ballRadius * 0.52;
  const centered = Math.abs(input.ballX - (input.hoopX + input.hoopWidth / 2)) <= DUNK_SWISH_HALF;
  const inside = clearLeft >= openLeft && clearRight <= openRight;

  if (!inside) {
    return { outcome: 'miss', crossedCenter: true };
  }

  if (!input.touchedRim && !input.touchedBoard && centered) {
    return { outcome: 'swish', crossedCenter: true };
  }

  return { outcome: 'rim', crossedCenter: true };
}

export function nextMultiplier(current: number, outcome: ShotOutcome): number {
  if (outcome === 'swish') {
    return Math.min(DUNK_MAX_MULTIPLIER, current + 1);
  }

  if (outcome === 'rim') {
    return 1;
  }

  return current;
}

export function scoreDelta(currentMultiplier: number, outcome: ShotOutcome): number {
  if (outcome === 'swish') {
    return nextMultiplier(currentMultiplier, outcome);
  }

  if (outcome === 'rim') {
    return 1;
  }

  return 0;
}

export function isChallengeComplete(score: number, challenge: ChallengeDefinition): boolean {
  return score >= challenge.target;
}

export function buildArcadeHoopY(index: number, score: number, previousY: number, minY: number, maxY: number): number {
  const range = maxY - minY;
  const base = minY + ((index * 83 + score * 29) % Math.max(1, Math.floor(range)));
  const pull = previousY + (((score + index) % 3) - 1) * Math.min(70, 24 + score * 0.8);
  return clamp((base * 0.45) + (pull * 0.55), minY, maxY);
}

export function currentArcadeVariant(score: number): 'static' | 'moving' | 'tilted' | 'oscillating' | 'gravityShift' {
  if (score >= 60) return 'gravityShift';
  if (score >= 40) return 'oscillating';
  if (score >= 24) return 'tilted';
  if (score >= 12) return 'moving';
  return 'static';
}

export function mergeProfile(profile: DunkProfile, update: Partial<DunkProfile>): DunkProfile {
  const merged = {
    ...profile,
    ...update,
  };

  const highestRank = getRankForScore(merged.bestArcadeScore);
  return {
    ...merged,
    highestRank: getRankForScore(Math.max(rankFloor(merged.highestRank), rankFloor(highestRank))),
  };
}

function rankFloor(rank: ReturnType<typeof getRankForScore>): number {
  return ({
    Beginner: 0,
    Novice: 100,
    Intermediate: 200,
    Advanced: 300,
    Expert: 400,
    Master: 500,
    Legend: 1000,
  })[rank];
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export const DUNK_RULE_PRESET = {
  ballRadius: DUNK_BALL_RADIUS,
  ballX: DUNK_BALL_X,
  hoopWidth: DUNK_HOOP_WIDTH,
  hoopOpening: DUNK_HOOP_OPENING,
  hoopRim: DUNK_HOOP_RIM,
};
