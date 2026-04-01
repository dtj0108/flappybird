export interface BirdSkin {
  id: string;
  name: string;
  body: string;
  belly: string;
  wing: string;
  wingAlt?: string;
  eyeWhite: string;
  eyePupil: string;
  beakTop: string;
  beakBottom: string;
  outline?: string;
  cheek?: string;
  unlockDesc: string;
  check: (stats: PlayerStats) => boolean;
}

export interface PlayerStats {
  totalScore: number;
  bestScore: number;
  gamesPlayed: number;
}

export const BIRD_SKINS: BirdSkin[] = [
  {
    id: 'classic',
    name: 'Flappy',
    body: '#F8C83C',
    belly: '#EEDC6C',
    wing: '#E8A828',
    eyeWhite: '#FFFFFF',
    eyePupil: '#383838',
    beakTop: '#EC5134',
    beakBottom: '#D44020',
    unlockDesc: 'Default bird',
    check: () => true,
  },
  {
    id: 'bluebird',
    name: 'Bluebird',
    body: '#4FC3F7',
    belly: '#B3E5FC',
    wing: '#0288D1',
    eyeWhite: '#FFFFFF',
    eyePupil: '#1A237E',
    beakTop: '#FF8F00',
    beakBottom: '#E65100',
    unlockDesc: '50 total score',
    check: (s) => s.totalScore >= 50,
  },
  {
    id: 'cardinal',
    name: 'Cardinal',
    body: '#E53935',
    belly: '#EF9A9A',
    wing: '#B71C1C',
    eyeWhite: '#FFFFFF',
    eyePupil: '#212121',
    beakTop: '#FF8F00',
    beakBottom: '#E65100',
    cheek: '#FF8A80',
    unlockDesc: 'Best score 10+',
    check: (s) => s.bestScore >= 10,
  },
  {
    id: 'parrot',
    name: 'Parrot',
    body: '#66BB6A',
    belly: '#A5D6A7',
    wing: '#2E7D32',
    eyeWhite: '#FFFFFF',
    eyePupil: '#1B5E20',
    beakTop: '#FDD835',
    beakBottom: '#F9A825',
    unlockDesc: '150 total score',
    check: (s) => s.totalScore >= 150,
  },
  {
    id: 'flamingo',
    name: 'Flamingo',
    body: '#F48FB1',
    belly: '#FCE4EC',
    wing: '#EC407A',
    eyeWhite: '#FFFFFF',
    eyePupil: '#880E4F',
    beakTop: '#FF6F00',
    beakBottom: '#E65100',
    unlockDesc: '25 games played',
    check: (s) => s.gamesPlayed >= 25,
  },
  {
    id: 'crow',
    name: 'Crow',
    body: '#37474F',
    belly: '#546E7A',
    wing: '#263238',
    eyeWhite: '#ECEFF1',
    eyePupil: '#F44336',
    beakTop: '#455A64',
    beakBottom: '#37474F',
    unlockDesc: 'Best score 25+',
    check: (s) => s.bestScore >= 25,
  },
  {
    id: 'goldfinch',
    name: 'Goldfinch',
    body: '#FFD600',
    belly: '#FFF9C4',
    wing: '#FF6F00',
    eyeWhite: '#FFFFFF',
    eyePupil: '#212121',
    beakTop: '#E65100',
    beakBottom: '#BF360C',
    cheek: '#FFAB00',
    unlockDesc: '500 total score',
    check: (s) => s.totalScore >= 500,
  },
  {
    id: 'arctic',
    name: 'Arctic',
    body: '#E0F7FA',
    belly: '#FFFFFF',
    wing: '#80DEEA',
    eyeWhite: '#FFFFFF',
    eyePupil: '#006064',
    beakTop: '#00ACC1',
    beakBottom: '#00838F',
    outline: '#B2EBF2',
    unlockDesc: 'Best score 40+',
    check: (s) => s.bestScore >= 40,
  },
  {
    id: 'phoenix',
    name: 'Phoenix',
    body: '#FF6D00',
    belly: '#FFAB40',
    wing: '#DD2C00',
    wingAlt: '#FFD600',
    eyeWhite: '#FFF9C4',
    eyePupil: '#BF360C',
    beakTop: '#FFD600',
    beakBottom: '#FFAB00',
    unlockDesc: '1000 total score',
    check: (s) => s.totalScore >= 1000,
  },
  {
    id: 'cosmic',
    name: 'Cosmic',
    body: '#7C4DFF',
    belly: '#B388FF',
    wing: '#311B92',
    eyeWhite: '#E8EAF6',
    eyePupil: '#AA00FF',
    beakTop: '#FF4081',
    beakBottom: '#C51162',
    outline: '#B388FF',
    unlockDesc: 'Best 50+ & 2000 total',
    check: (s) => s.bestScore >= 50 && s.totalScore >= 2000,
  },
];

export function getUnlockedBirds(stats: PlayerStats): BirdSkin[] {
  return BIRD_SKINS.filter((b) => b.check(stats));
}

export function getBirdById(id: string): BirdSkin {
  return BIRD_SKINS.find((b) => b.id === id) ?? BIRD_SKINS[0];
}

export const DEFAULT_STATS: PlayerStats = {
  totalScore: 0,
  bestScore: 0,
  gamesPlayed: 0,
};
