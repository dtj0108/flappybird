import { Dimensions } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Original Flappy Bird logical resolution
export const GAME_WIDTH = 288;
export const GAME_HEIGHT = 512;

// Scaling
export const SCALE = SCREEN_WIDTH / GAME_WIDTH;
export const VISIBLE_HEIGHT = SCREEN_HEIGHT / SCALE;

// Bird dimensions matching original Flappy Bird sprite
export const BIRD_WIDTH = 46;
export const BIRD_HEIGHT = 28;
export const BIRD_X = 68;
export const BIRD_INITIAL_Y = VISIBLE_HEIGHT * 0.45;
export const GRAVITY = 0.5;
export const FLAP_VELOCITY = -8;
export const MAX_FALL_VELOCITY = 12;

// Bird bob (title screen)
export const BIRD_BOB_AMPLITUDE = 8;
export const BIRD_BOB_SPEED = 0.08;

// Bird rotation
export const MAX_UP_ROTATION = -25;
export const MAX_DOWN_ROTATION = 90;
export const ROTATION_THRESHOLD = 2;
export const ROTATION_SPEED = 5;

// Pipes
export const PIPE_WIDTH = 52;
export const PIPE_GAP = 140;
export const PIPE_SPEED = 2.2;
export const PIPE_SPAWN_DISTANCE = 185;
export const PIPE_POOL_SIZE = 4;
export const PIPE_LIP_HEIGHT = 26;
export const PIPE_LIP_OVERHANG = 3;

// Pipe gap vertical bounds (top of gap, in game coordinates)
export const PIPE_MIN_GAP_TOP = 80;
export const PIPE_MAX_GAP_TOP = VISIBLE_HEIGHT - 112 - PIPE_GAP - 40;

// Ground
export const GROUND_HEIGHT = 112;
export const GROUND_TOP = VISIBLE_HEIGHT - GROUND_HEIGHT;

// Collision hitbox forgiveness (pixels inset from visual bounds)
export const HITBOX_INSET = 3;

// Scoring medals
export const MEDAL_BRONZE = 10;
export const MEDAL_SILVER = 20;
export const MEDAL_GOLD = 30;
export const MEDAL_PLATINUM = 40;

// Game states
export const STATE_READY = 0;
export const STATE_PLAYING = 1;
export const STATE_HIT = 2;
export const STATE_GAME_OVER = 3;

// Colors - matching original Flappy Bird palette
export const COLORS = {
  skyDay: '#4EC0CA',
  skyNight: '#1A1A2E',
  skyNightUpper: '#0F3460',

  groundTop: '#DED895',
  groundStripe: '#D4B04C',
  groundBody: '#DFCE8E',

  pipeBody: '#74BF2E',
  pipeDark: '#558B1B',
  pipeBorder: '#543E24',
  pipeLipTop: '#8DD443',
  pipeLipBody: '#5EA31B',

  birdBody: '#F8C83C',
  birdWing: '#E8A828',
  birdBelly: '#EEDC6C',
  birdEyeWhite: '#FFFFFF',
  birdEyePupil: '#383838',
  birdBeak: '#EC5134',
  birdBeakDark: '#D44020',

  white: '#FFFFFF',
  black: '#000000',
  scoreOutline: '#543E24',
  panelBg: '#DED895',
  panelBorder: '#843E18',
  panelInner: '#8A7530',

  medalBronze: '#CD7F32',
  medalSilver: '#C0C0C0',
  medalGold: '#FFD700',
  medalPlatinum: '#E5E4E2',

  gameOverText: '#FFFFFF',
  buttonGreen: '#6EC849',
  buttonGreenDark: '#4E9830',
  buttonBorder: '#543E24',
};

// Screen dimensions for rendering
export const SCREEN = {
  width: SCREEN_WIDTH,
  height: SCREEN_HEIGHT,
};

export function toScreen(gameUnits: number): number {
  return gameUnits * SCALE;
}
