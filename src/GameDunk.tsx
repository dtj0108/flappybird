import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { SCALE, VISIBLE_HEIGHT } from './constants';
import Ball from './components/Ball';
import Hoop from './components/Hoop';
import {
  DUNK_BALL_INITIAL_Y,
  DUNK_BALL_RADIUS,
  DUNK_BALL_X,
  DUNK_BOARD_HEIGHT,
  DUNK_BOARD_WIDTH,
  DUNK_FLAP_VELOCITY,
  DUNK_GRAVITY,
  DUNK_HOOP_MAX_Y,
  DUNK_HOOP_MIN_Y,
  DUNK_HOOP_OPENING,
  DUNK_HOOP_RIM,
  DUNK_HOOP_SPEED,
  DUNK_HOOP_SPACING,
  DUNK_HOOP_WIDTH,
  DUNK_MAX_FALL,
  DUNK_PROFILE_KEY,
  DUNK_READY_BOB,
  DUNK_READY_BOB_SPEED,
} from './dunk/constants';
import { DUNK_CHALLENGES, getChallengeById } from './dunk/challenges';
import {
  computeUnlockedCosmetics,
  DEFAULT_DUNK_PROFILE,
  getCosmeticById,
  getHighestUnlockedChallenge,
  getRankForScore,
  DUNK_COSMETICS,
} from './dunk/meta';
import {
  buildArcadeHoopY,
  currentArcadeVariant,
  evaluateShot,
  isChallengeComplete,
  nextMultiplier,
  scoreDelta,
} from './dunk/rules';
import {
  ChallengeDefinition,
  DunkCosmetic,
  DunkMode,
  DunkProfile,
  HoopVariant,
} from './dunk/types';

type DunkScreen = 'menu' | 'challenges' | 'cosmetics' | 'play' | 'result';

type RunPhase = 'ready' | 'playing' | 'finished';

interface ActiveHoop {
  id: number;
  x: number;
  y: number;
  baseY: number;
  variant: HoopVariant;
  amplitude: number;
  phase: number;
  tilt: number;
  speed: number;
  disabled: boolean;
  scored: boolean;
  touchedRim: boolean;
  touchedBoard: boolean;
}

interface RunSnapshot {
  phase: RunPhase;
  score: number;
  multiplier: number;
  feedback: string;
  fireLevel: number;
  gravityShifted: boolean;
  ballY: number;
  ballRotation: number;
  hoops: ActiveHoop[];
}

interface RunResult {
  mode: DunkMode;
  score: number;
  success: boolean;
  challengeId?: number;
}

interface ResultSummary extends RunResult {
  bestArcadeScore: number;
  highestRank: string;
  completedChallenge?: boolean;
  nextChallengeId?: number;
  newCosmetics: DunkCosmetic[];
}

interface RunProps {
  mode: DunkMode;
  challenge?: ChallengeDefinition;
  cosmetic: DunkCosmetic;
  onFinish: (result: RunResult) => void;
  onQuit: () => void;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function randomArcadeY(index: number, score: number, previousY: number): number {
  return buildArcadeHoopY(index, score, previousY, DUNK_HOOP_MIN_Y, DUNK_HOOP_MAX_Y);
}

function amplitudeForVariant(variant: HoopVariant, score: number): number {
  switch (variant) {
    case 'moving':
      return 18 + Math.min(20, score * 0.6);
    case 'tilted':
      return 10 + Math.min(12, score * 0.3);
    case 'oscillating':
      return 28 + Math.min(24, score * 0.75);
    case 'gravityShift':
      return 16 + Math.min(16, score * 0.35);
    case 'row':
      return 8;
    default:
      return 0;
  }
}

function tiltForVariant(variant: HoopVariant, seed: number): number {
  if (variant === 'tilted') {
    return seed % 2 === 0 ? 12 : -12;
  }
  if (variant === 'gravityShift') {
    return seed % 2 === 0 ? 6 : -6;
  }
  return 0;
}

function makeArcadeHoop(index: number, score: number, previousY: number): ActiveHoop {
  const variant = score > 6 && index % 4 === 0 ? 'row' : currentArcadeVariant(score);
  const y = randomArcadeY(index, score, previousY);
  return {
    id: index,
    x: 320 + index * DUNK_HOOP_SPACING,
    y,
    baseY: y,
    variant,
    amplitude: amplitudeForVariant(variant, score),
    phase: index * 0.8,
    tilt: tiltForVariant(variant, index),
    speed: DUNK_HOOP_SPEED + Math.min(42, score * 1.1),
    disabled: false,
    scored: false,
    touchedRim: false,
    touchedBoard: false,
  };
}

function createArcadeHoops(): ActiveHoop[] {
  const hoops: ActiveHoop[] = [];
  let previousY = 172;
  for (let index = 0; index < 6; index += 1) {
    const hoop = makeArcadeHoop(index, 0, previousY);
    previousY = hoop.baseY;
    hoops.push(hoop);
  }
  return hoops;
}

function challengeYOffset(challenge: ChallengeDefinition, hoopIndex: number): number {
  if (challenge.variant === 'row') {
    return (hoopIndex % 2 === 0 ? -1 : 1) * 6;
  }
  if (challenge.variant === 'moving' || challenge.variant === 'oscillating') {
    return ((hoopIndex % 3) - 1) * 12;
  }
  if (challenge.variant === 'tilted') {
    return ((hoopIndex % 4) - 1.5) * 10;
  }
  if (challenge.variant === 'gravityShift') {
    return ((hoopIndex % 5) - 2) * 8;
  }
  return ((hoopIndex % 3) - 1) * 9;
}

function createChallengeHoops(challenge: ChallengeDefinition): ActiveHoop[] {
  const hoops: ActiveHoop[] = [];
  for (let index = 0; index < challenge.hoops; index += 1) {
    const baseY = clamp(
      challenge.baseY + challengeYOffset(challenge, index),
      DUNK_HOOP_MIN_Y,
      DUNK_HOOP_MAX_Y,
    );

    hoops.push({
      id: index,
      x: 318 + index * challenge.spacing,
      y: baseY,
      baseY,
      variant: challenge.variant,
      amplitude: challenge.amplitude,
      phase: index * 0.95,
      tilt:
        challenge.variant === 'tilted'
          ? index % 2 === 0
            ? challenge.tilt
            : -challenge.tilt
          : challenge.variant === 'gravityShift'
            ? index % 2 === 0
              ? 6
              : -6
            : 0,
      speed: challenge.speed,
      disabled: false,
      scored: false,
      touchedRim: false,
      touchedBoard: false,
    });
  }

  return hoops;
}

function buildInitialSnapshot(mode: DunkMode, challenge?: ChallengeDefinition): RunSnapshot {
  return {
    phase: 'ready',
    score: 0,
    multiplier: 1,
    feedback: mode === 'challenge' && challenge ? `Challenge ${challenge.id}` : 'Tap to jump',
    fireLevel: 1,
    gravityShifted: false,
    ballY: DUNK_BALL_INITIAL_Y,
    ballRotation: -12,
    hoops: mode === 'challenge' && challenge ? createChallengeHoops(challenge) : createArcadeHoops(),
  };
}

function SkylineBackground() {
  const S = SCALE;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View style={styles.skyTop} />
      <View style={styles.skyBottom} />
      {[0, 1, 2, 3].map((index) => (
        <View
          key={`cloud-${index}`}
          style={{
            position: 'absolute',
            top: (50 + index * 28) * S,
            left: (30 + index * 62) * S,
            width: 54 * S,
            height: 18 * S,
            borderRadius: 10 * S,
            backgroundColor: 'rgba(255,255,255,0.9)',
          }}
        >
          <View
            style={{
              position: 'absolute',
              left: 8 * S,
              top: -8 * S,
              width: 22 * S,
              height: 22 * S,
              borderRadius: 11 * S,
              backgroundColor: 'rgba(255,255,255,0.95)',
            }}
          />
          <View
            style={{
              position: 'absolute',
              right: 8 * S,
              top: -6 * S,
              width: 20 * S,
              height: 20 * S,
              borderRadius: 10 * S,
              backgroundColor: 'rgba(255,255,255,0.95)',
            }}
          />
        </View>
      ))}
      <View style={styles.cityline}>
        {Array.from({ length: 10 }).map((_, index) => (
          <View
            key={`building-${index}`}
            style={{
              width: (12 + (index % 3) * 6) * S,
              height: (18 + (index % 5) * 8) * S,
              marginHorizontal: 3 * S,
              backgroundColor: index % 2 === 0 ? '#CDE6E9' : '#B6D8DC',
              borderTopLeftRadius: 3 * S,
              borderTopRightRadius: 3 * S,
            }}
          />
        ))}
      </View>
      <View style={styles.hills}>
        <View style={styles.hillLeft} />
        <View style={styles.hillRight} />
      </View>
    </View>
  );
}

function MenuButton({ title, subtitle, onPress }: { title: string; subtitle: string; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.menuButton} onPress={onPress} activeOpacity={0.86}>
      <Text style={styles.menuButtonTitle}>{title}</Text>
      <Text style={styles.menuButtonSubtitle}>{subtitle}</Text>
    </TouchableOpacity>
  );
}

function DunkRun({ mode, challenge, cosmetic, onFinish, onQuit }: RunProps) {
  const [snapshot, setSnapshot] = useState<RunSnapshot>(() => buildInitialSnapshot(mode, challenge));
  const phaseRef = useRef<RunPhase>('ready');
  const ballRef = useRef({
    y: DUNK_BALL_INITIAL_Y,
    prevY: DUNK_BALL_INITIAL_Y,
    velocity: 0,
    rotation: -12,
    bob: 0,
  });
  const runtimeRef = useRef({
    score: 0,
    multiplier: 1,
    feedback: mode === 'challenge' && challenge ? `Challenge ${challenge.id}` : 'Tap to jump',
    fireLevel: 1,
    gravityStrength: 1,
    elapsed: 0,
    lastFeedbackAt: 0,
    seed: 7,
  });
  const hoopsRef = useRef<ActiveHoop[]>(buildInitialSnapshot(mode, challenge).hoops);
  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef(0);
  const finishedRef = useRef(false);

  const finish = useCallback((success: boolean) => {
    if (finishedRef.current) {
      return;
    }
    finishedRef.current = true;
    phaseRef.current = 'finished';
    setSnapshot((current) => ({ ...current, phase: 'finished' }));
    onFinish({
      mode,
      score: runtimeRef.current.score,
      success,
      challengeId: challenge?.id,
    });
  }, [challenge?.id, mode, onFinish]);

  const applyFeedback = useCallback((text: string) => {
    runtimeRef.current.feedback = text;
    runtimeRef.current.lastFeedbackAt = runtimeRef.current.elapsed;
  }, []);

  const handleTap = useCallback(() => {
    if (phaseRef.current === 'finished') {
      return;
    }

    if (phaseRef.current === 'ready') {
      phaseRef.current = 'playing';
    }

    ballRef.current.velocity = DUNK_FLAP_VELOCITY;
  }, []);

  useEffect(() => {
    const loop = (timestamp: number) => {
      if (!lastTsRef.current) {
        lastTsRef.current = timestamp;
      }
      const dt = Math.min(34, timestamp - lastTsRef.current);
      lastTsRef.current = timestamp;
      const factor = dt / 16.667;

      const ball = ballRef.current;
      const runtime = runtimeRef.current;
      const hoops = hoopsRef.current;
      runtime.elapsed += dt;

      if (phaseRef.current === 'ready') {
        ball.bob += (DUNK_READY_BOB_SPEED * dt) / 1000;
        ball.y = DUNK_BALL_INITIAL_Y + Math.sin(ball.bob) * DUNK_READY_BOB;
        ball.prevY = ball.y;
        ball.rotation = -12 + Math.sin(ball.bob) * 5;
      }

      if (phaseRef.current === 'playing') {
        ball.prevY = ball.y;
        ball.velocity = Math.min(
          ball.velocity + DUNK_GRAVITY * runtime.gravityStrength * factor,
          DUNK_MAX_FALL,
        );
        ball.y += ball.velocity * factor;
        ball.rotation = clamp(ball.rotation * 0.4 + ball.velocity * 5.5, -35, 105);

        for (let index = 0; index < hoops.length; index += 1) {
          const hoop = hoops[index];
          hoop.x -= (hoop.speed * dt) / 1000;

          if (hoop.variant === 'moving') {
            hoop.y = hoop.baseY + Math.sin(runtime.elapsed / 430 + hoop.phase) * hoop.amplitude;
          } else if (hoop.variant === 'oscillating') {
            hoop.y = hoop.baseY + Math.sin(runtime.elapsed / 260 + hoop.phase) * hoop.amplitude;
          } else if (hoop.variant === 'tilted') {
            hoop.y = hoop.baseY + Math.sin(runtime.elapsed / 600 + hoop.phase) * hoop.amplitude * 0.35;
          } else if (hoop.variant === 'gravityShift') {
            hoop.y = hoop.baseY + Math.sin(runtime.elapsed / 360 + hoop.phase) * hoop.amplitude * 0.45;
          } else if (hoop.variant === 'row') {
            hoop.y = hoop.baseY + Math.sin(runtime.elapsed / 900 + hoop.phase) * hoop.amplitude * 0.2;
          } else {
            hoop.y = hoop.baseY;
          }

          if (!hoop.disabled) {
            const openLeft = hoop.x + DUNK_HOOP_RIM;
            const openRight = hoop.x + DUNK_HOOP_WIDTH - DUNK_HOOP_RIM;
            const nearVertical = Math.abs(ball.y - hoop.y) <= DUNK_BALL_RADIUS + 6;
            const nearLeftRim =
              DUNK_BALL_X + DUNK_BALL_RADIUS > hoop.x &&
              DUNK_BALL_X - DUNK_BALL_RADIUS < openLeft + 3;
            const nearRightRim =
              DUNK_BALL_X + DUNK_BALL_RADIUS > openRight - 3 &&
              DUNK_BALL_X - DUNK_BALL_RADIUS < hoop.x + DUNK_HOOP_WIDTH;
            const nearBoard =
              DUNK_BALL_X - DUNK_BALL_RADIUS < hoop.x &&
              DUNK_BALL_X > hoop.x - DUNK_BOARD_WIDTH &&
              Math.abs(ball.y - (hoop.y - DUNK_BOARD_HEIGHT * 0.18)) < DUNK_BOARD_HEIGHT * 0.55;

            if (nearVertical && (nearLeftRim || nearRightRim)) {
              hoop.touchedRim = true;
              if (ball.velocity > 0.6) {
                ball.velocity *= 0.68;
              }
            }

            if (nearBoard) {
              hoop.touchedBoard = true;
              if (ball.velocity > 0.5) {
                ball.velocity *= 0.58;
              }
            }

            const shot = evaluateShot({
              prevY: ball.prevY,
              nextY: ball.y,
              ballX: DUNK_BALL_X,
              ballRadius: DUNK_BALL_RADIUS,
              hoopX: hoop.x,
              hoopY: hoop.y,
              hoopWidth: DUNK_HOOP_WIDTH,
              openingWidth: DUNK_HOOP_OPENING,
              touchedRim: hoop.touchedRim,
              touchedBoard: hoop.touchedBoard,
            });

            if (shot.crossedCenter && shot.outcome !== 'miss') {
              hoop.scored = true;
              hoop.disabled = true;
              const delta = scoreDelta(runtime.multiplier, shot.outcome);
              runtime.score += delta;
              runtime.multiplier = nextMultiplier(runtime.multiplier, shot.outcome);
              runtime.fireLevel = runtime.multiplier;
              applyFeedback(shot.outcome === 'swish' ? 'SWISH!' : 'RIM SHOT');

              if (challenge?.gravityMode === 'flipEachScore') {
                runtime.gravityStrength = runtime.gravityStrength > 1 ? 0.72 : 1.32;
              }

              if (mode === 'challenge' && challenge && isChallengeComplete(runtime.score, challenge)) {
                setSnapshot({
                  phase: 'finished',
                  score: runtime.score,
                  multiplier: runtime.multiplier,
                  feedback: 'Challenge Clear',
                  fireLevel: runtime.fireLevel,
                  gravityShifted: runtime.gravityStrength > 1,
                  ballY: ball.y,
                  ballRotation: ball.rotation,
                  hoops: hoops.map((item) => ({ ...item })),
                });
                finish(true);
                return;
              }
            }

            const hoopMissed = hoop.x + DUNK_HOOP_WIDTH < DUNK_BALL_X - DUNK_BALL_RADIUS;
            if (!hoop.scored && hoopMissed) {
              applyFeedback('Missed Hoop');
              finish(false);
              return;
            }
          }

          if (mode === 'arcade' && hoop.x < -DUNK_HOOP_WIDTH - 28) {
            const rightmost = hoops.reduce((max, item) => Math.max(max, item.x), 0);
            const previousY = hoops.reduce((candidate, item) => (item.x > candidate.x ? item : candidate)).baseY;
            runtime.seed += 1;
            const nextVariant = runtime.score > 6 && runtime.seed % 5 === 0 ? 'row' : currentArcadeVariant(runtime.score);
            const nextY = randomArcadeY(runtime.seed, runtime.score, previousY);
            hoop.x = rightmost + (nextVariant === 'row' ? DUNK_HOOP_SPACING - 24 : DUNK_HOOP_SPACING);
            hoop.baseY = nextVariant === 'row' ? previousY : nextY;
            hoop.y = hoop.baseY;
            hoop.variant = nextVariant;
            hoop.amplitude = amplitudeForVariant(nextVariant, runtime.score);
            hoop.phase = runtime.seed * 0.8;
            hoop.tilt = tiltForVariant(nextVariant, runtime.seed);
            hoop.speed = DUNK_HOOP_SPEED + Math.min(42, runtime.score * 1.1);
            hoop.disabled = false;
            hoop.scored = false;
            hoop.touchedRim = false;
            hoop.touchedBoard = false;
          }
        }

        if (ball.y + DUNK_BALL_RADIUS >= VISIBLE_HEIGHT || ball.y - DUNK_BALL_RADIUS <= 0) {
          applyFeedback(ball.y - DUNK_BALL_RADIUS <= 0 ? 'Too High' : 'Too Low');
          finish(false);
          return;
        }
      }

      const feedbackAge = runtime.elapsed - runtime.lastFeedbackAt;
      const displayFeedback = feedbackAge > 1100 && phaseRef.current === 'playing' ? '' : runtime.feedback;

      setSnapshot({
        phase: phaseRef.current,
        score: runtime.score,
        multiplier: runtime.multiplier,
        feedback: displayFeedback,
        fireLevel: runtime.fireLevel,
        gravityShifted: runtime.gravityStrength > 1,
        ballY: ball.y,
        ballRotation: ball.rotation,
        hoops: hoops.map((item) => ({ ...item })),
      });

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [applyFeedback, challenge, finish, mode]);

  const readyTitle = mode === 'challenge' && challenge ? `Challenge ${challenge.id}` : 'Arcade';

  return (
    <View style={styles.playRoot}>
      <Pressable style={styles.playRoot} onPressIn={handleTap}>
        <SkylineBackground />

        {snapshot.hoops.map((hoop) => (
          <Hoop
            key={`back-${hoop.id}`}
            x={hoop.x}
            y={hoop.y}
            tilt={hoop.tilt}
            disabled={hoop.disabled}
            variant={hoop.variant}
            layer="back"
          />
        ))}

        <Ball
          x={DUNK_BALL_X}
          y={snapshot.ballY}
          rotation={snapshot.ballRotation}
          cosmetic={cosmetic}
          fireLevel={snapshot.fireLevel}
        />

        {snapshot.hoops.map((hoop) => (
          <Hoop
            key={`front-${hoop.id}`}
            x={hoop.x}
            y={hoop.y}
            tilt={hoop.tilt}
            disabled={hoop.disabled}
            variant={hoop.variant}
            layer="front"
          />
        ))}

        <View style={styles.scoreWrap}>
          <Text style={styles.scoreValue}>{snapshot.score}</Text>
          {snapshot.multiplier > 1 && (
            <Text style={styles.fireText}>{snapshot.multiplier}x ON FIRE</Text>
          )}
          {snapshot.gravityShifted && (
            <Text style={styles.gravityTag}>GRAVITY SHIFT</Text>
          )}
        </View>

        {snapshot.feedback ? (
          <View style={styles.feedbackPill}>
            <Text style={styles.feedbackText}>{snapshot.feedback}</Text>
          </View>
        ) : null}

        {snapshot.phase === 'ready' && (
          <View style={styles.readyOverlay}>
            <View style={styles.readyTitleBox}>
              <Text style={styles.readyTitle}>{readyTitle}</Text>
            </View>
            <Text style={styles.readyHeadline}>Get Ready!</Text>
            <Text style={styles.readyInstruction}>Tap to jump through every hoop</Text>
            <Text style={styles.readyHint}>
              Clean center shots build your fire multiplier up to 4x.
            </Text>
          </View>
        )}
      </Pressable>

      <View style={styles.playTopBar}>
        <TouchableOpacity style={styles.playBackButton} onPress={onQuit} activeOpacity={0.8}>
          <Text style={styles.playBackText}>Menu</Text>
        </TouchableOpacity>
        {mode === 'challenge' && challenge ? (
          <View style={styles.challengeBadge}>
            <Text style={styles.challengeBadgeText}>Challenge {challenge.id}</Text>
          </View>
        ) : (
          <View style={styles.challengeBadge}>
            <Text style={styles.challengeBadgeText}>Arcade</Text>
          </View>
        )}
      </View>
    </View>
  );
}

export default function GameDunk({ onBack }: { onBack?: () => void }) {
  const [screen, setScreen] = useState<DunkScreen>('menu');
  const [profile, setProfile] = useState<DunkProfile>(DEFAULT_DUNK_PROFILE);
  const [selectedMode, setSelectedMode] = useState<DunkMode>('arcade');
  const [selectedChallengeId, setSelectedChallengeId] = useState(1);
  const [result, setResult] = useState<ResultSummary | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(DUNK_PROFILE_KEY)
      .then((value) => {
        if (!value) {
          return DEFAULT_DUNK_PROFILE;
        }

        const parsed = JSON.parse(value) as Partial<DunkProfile>;
        return {
          ...DEFAULT_DUNK_PROFILE,
          ...parsed,
        };
      })
      .then((loaded) => {
        const normalized = {
          ...loaded,
          highestRank: getRankForScore(loaded.bestArcadeScore ?? 0),
        } as DunkProfile;
        normalized.unlockedCosmetics = computeUnlockedCosmetics(normalized);
        if (!normalized.unlockedCosmetics.includes(normalized.selectedCosmetic)) {
          normalized.selectedCosmetic = normalized.unlockedCosmetics[0] ?? 'classic';
        }
        setProfile(normalized);
      })
      .finally(() => setIsLoaded(true));
  }, []);

  const highestUnlockedChallenge = getHighestUnlockedChallenge(profile);
  const currentCosmetic = getCosmeticById(profile.selectedCosmetic);
  const selectedChallenge = getChallengeById(selectedChallengeId);

  const saveProfile = useCallback(async (next: DunkProfile) => {
    setProfile(next);
    await AsyncStorage.setItem(DUNK_PROFILE_KEY, JSON.stringify(next));
  }, []);

  const handleRunFinish = useCallback(async (run: RunResult) => {
    const completedSet = new Set(profile.completedChallenges);
    const gamesPlayed = profile.gamesPlayed + 1;
    let bestArcadeScore = profile.bestArcadeScore;
    let completedChallenge = false;
    let nextChallengeId: number | undefined;

    if (run.mode === 'arcade') {
      bestArcadeScore = Math.max(profile.bestArcadeScore, run.score);
    }

    if (run.mode === 'challenge' && run.success && run.challengeId) {
      completedSet.add(run.challengeId);
      completedChallenge = true;
      nextChallengeId = Math.min(51, run.challengeId + 1);
      setSelectedChallengeId(nextChallengeId);
    }

    const highestRank = getRankForScore(bestArcadeScore);
    const nextProfile: DunkProfile = {
      ...profile,
      gamesPlayed,
      bestArcadeScore,
      highestRank,
      completedChallenges: Array.from(completedSet).sort((a, b) => a - b),
      unlockedCosmetics: profile.unlockedCosmetics,
      selectedCosmetic: profile.selectedCosmetic,
    };
    const unlockedIds = computeUnlockedCosmetics(nextProfile);
    const previousUnlocked = new Set(profile.unlockedCosmetics);
    nextProfile.unlockedCosmetics = unlockedIds;
    if (!unlockedIds.includes(nextProfile.selectedCosmetic)) {
      nextProfile.selectedCosmetic = unlockedIds[0] ?? 'classic';
    }

    await saveProfile(nextProfile);

    const newCosmetics = unlockedIds
      .filter((id) => !previousUnlocked.has(id))
      .map((id) => getCosmeticById(id));

    setResult({
      ...run,
      bestArcadeScore,
      highestRank,
      completedChallenge,
      nextChallengeId,
      newCosmetics,
    });
    setScreen('result');
  }, [profile, saveProfile]);

  const openArcade = useCallback(() => {
    setSelectedMode('arcade');
    setResult(null);
    setScreen('play');
  }, []);

  const openChallenge = useCallback((challengeId: number) => {
    setSelectedMode('challenge');
    setSelectedChallengeId(challengeId);
    setResult(null);
    setScreen('play');
  }, []);

  const replay = useCallback(() => {
    setResult(null);
    setScreen('play');
  }, []);

  const unlockedSet = useMemo(() => new Set(profile.unlockedCosmetics), [profile.unlockedCosmetics]);

  if (!isLoaded) {
    return <View style={[styles.root, styles.loading]}><Text style={styles.loadingText}>Loading Dunk...</Text></View>;
  }

  if (screen === 'play') {
    return (
      <DunkRun
        mode={selectedMode}
        challenge={selectedMode === 'challenge' ? selectedChallenge : undefined}
        cosmetic={currentCosmetic}
        onFinish={handleRunFinish}
        onQuit={() => setScreen(selectedMode === 'challenge' ? 'challenges' : 'menu')}
      />
    );
  }

  return (
    <View style={styles.root}>
      <SkylineBackground />

      {screen === 'menu' && (
        <ScrollView contentContainerStyle={styles.menuScroll}>
          <View style={styles.heroCard}>
            <View style={styles.heroTopRow}>
              <View>
                <Text style={styles.kicker}>Offline remake</Text>
                <Text style={styles.heroTitle}>Flappy Dunk</Text>
                <Text style={styles.heroSubtitle}>Arcade runs, challenge ladders, and unlockable balls.</Text>
              </View>
              <View style={styles.rankPill}>
                <Text style={styles.rankPillText}>{profile.highestRank}</Text>
              </View>
            </View>

            <View style={styles.previewStage}>
              <Ball x={88} y={92} rotation={-12} cosmetic={currentCosmetic} fireLevel={2} />
              <Hoop x={176} y={108} layer="back" />
              <Hoop x={176} y={108} layer="front" />
            </View>

            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <Text style={styles.statLabel}>Best</Text>
                <Text style={styles.statValue}>{profile.bestArcadeScore}</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statLabel}>Games</Text>
                <Text style={styles.statValue}>{profile.gamesPlayed}</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statLabel}>Challenges</Text>
                <Text style={styles.statValue}>{profile.completedChallenges.length}/51</Text>
              </View>
            </View>
          </View>

          <MenuButton
            title="Arcade"
            subtitle="Endless hoops, late-game specials, and 4x fire runs"
            onPress={openArcade}
          />
          <MenuButton
            title="Challenges"
            subtitle={`Level ${highestUnlockedChallenge} unlocked, 51 total`}
            onPress={() => setScreen('challenges')}
          />
          <MenuButton
            title="Balls"
            subtitle={`${profile.unlockedCosmetics.length}/${DUNK_COSMETICS.length} unlocked`}
            onPress={() => setScreen('cosmetics')}
          />

          {onBack ? (
            <TouchableOpacity style={styles.secondaryAction} onPress={onBack} activeOpacity={0.8}>
              <Text style={styles.secondaryActionText}>Back to home</Text>
            </TouchableOpacity>
          ) : null}
        </ScrollView>
      )}

      {screen === 'challenges' && (
        <>
          <View style={styles.sectionHeader}>
            <TouchableOpacity style={styles.sectionBack} onPress={() => setScreen('menu')} activeOpacity={0.8}>
              <Text style={styles.sectionBackText}>Back</Text>
            </TouchableOpacity>
            <Text style={styles.sectionTitle}>Challenges</Text>
            <View style={styles.sectionSpacer} />
          </View>

          <ScrollView contentContainerStyle={styles.listContent}>
            {DUNK_CHALLENGES.map((challenge) => {
              const completed = profile.completedChallenges.includes(challenge.id);
              const locked = challenge.id > highestUnlockedChallenge;
              return (
                <TouchableOpacity
                  key={challenge.id}
                  disabled={locked}
                  style={[
                    styles.challengeCard,
                    completed && styles.challengeCardDone,
                    locked && styles.challengeCardLocked,
                  ]}
                  activeOpacity={0.88}
                  onPress={() => openChallenge(challenge.id)}
                >
                  <View>
                    <Text style={styles.challengeTitle}>Challenge {challenge.id}</Text>
                    <Text style={styles.challengeName}>{challenge.name}</Text>
                    <Text style={styles.challengeMeta}>
                      {challenge.variant} · score {challenge.target} · {challenge.hoops} hoops
                    </Text>
                  </View>
                  <Text style={styles.challengeStateText}>
                    {completed ? 'DONE' : locked ? 'LOCKED' : 'PLAY'}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </>
      )}

      {screen === 'cosmetics' && (
        <>
          <View style={styles.sectionHeader}>
            <TouchableOpacity style={styles.sectionBack} onPress={() => setScreen('menu')} activeOpacity={0.8}>
              <Text style={styles.sectionBackText}>Back</Text>
            </TouchableOpacity>
            <Text style={styles.sectionTitle}>Balls</Text>
            <View style={styles.sectionSpacer} />
          </View>

          <ScrollView contentContainerStyle={styles.cosmeticGrid}>
            {DUNK_COSMETICS.map((cosmetic) => {
              const unlocked = unlockedSet.has(cosmetic.id);
              const selected = cosmetic.id === profile.selectedCosmetic;
              return (
                <TouchableOpacity
                  key={cosmetic.id}
                  disabled={!unlocked}
                  activeOpacity={0.86}
                  style={[
                    styles.cosmeticCard,
                    selected && styles.cosmeticCardSelected,
                    !unlocked && styles.cosmeticCardLocked,
                  ]}
                  onPress={() => {
                    if (!unlocked) return;
                    const next = { ...profile, selectedCosmetic: cosmetic.id };
                    saveProfile(next);
                  }}
                >
                  <View style={styles.cosmeticPreview}>
                    <Ball x={36} y={38} rotation={-8} cosmetic={cosmetic} fireLevel={selected ? 2 : 1} />
                  </View>
                  <Text style={styles.cosmeticName}>{cosmetic.name}</Text>
                  <Text style={styles.cosmeticUnlock}>{unlocked ? (selected ? 'Selected' : 'Tap to equip') : cosmetic.unlockLabel}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </>
      )}

      {screen === 'result' && result && (
        <View style={styles.resultWrap}>
          <View style={styles.resultCard}>
            <Text style={styles.resultEyebrow}>
              {result.mode === 'challenge' ? 'Challenge Run' : 'Arcade Run'}
            </Text>
            <Text style={styles.resultTitle}>
              {result.mode === 'challenge'
                ? result.success
                  ? 'Challenge Complete'
                  : 'Challenge Failed'
                : result.success
                  ? 'Run Complete'
                  : 'Game Over'}
            </Text>

            <View style={styles.resultStatsRow}>
              <View style={styles.resultStat}>
                <Text style={styles.resultStatLabel}>Score</Text>
                <Text style={styles.resultStatValue}>{result.score}</Text>
              </View>
              <View style={styles.resultStat}>
                <Text style={styles.resultStatLabel}>Best</Text>
                <Text style={styles.resultStatValue}>{result.bestArcadeScore}</Text>
              </View>
              <View style={styles.resultStat}>
                <Text style={styles.resultStatLabel}>Rank</Text>
                <Text style={styles.resultStatValue}>{result.highestRank}</Text>
              </View>
            </View>

            {result.newCosmetics.length > 0 && (
              <View style={styles.unlockBanner}>
                <Text style={styles.unlockBannerTitle}>New Ball Unlocked</Text>
                <Text style={styles.unlockBannerText}>
                  {result.newCosmetics.map((cosmetic) => cosmetic.name).join(', ')}
                </Text>
              </View>
            )}

            <TouchableOpacity style={styles.primaryAction} onPress={replay} activeOpacity={0.85}>
              <Text style={styles.primaryActionText}>
                {selectedMode === 'challenge' ? 'Replay Challenge' : 'Play Again'}
              </Text>
            </TouchableOpacity>

            {result.mode === 'challenge' && result.success && result.nextChallengeId && result.nextChallengeId <= 51 && (
              <TouchableOpacity
                style={styles.secondaryPanelAction}
                onPress={() => openChallenge(result.nextChallengeId!)}
                activeOpacity={0.85}
              >
                <Text style={styles.secondaryPanelActionText}>Next Challenge</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={styles.secondaryPanelAction}
              onPress={() => setScreen(result.mode === 'challenge' ? 'challenges' : 'menu')}
              activeOpacity={0.85}
            >
              <Text style={styles.secondaryPanelActionText}>
                {result.mode === 'challenge' ? 'Back to Challenges' : 'Back to Menu'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#89D3FF',
  },
  loading: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: 22,
    fontWeight: '900',
    color: '#0D5D94',
  },
  skyTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '68%',
    backgroundColor: '#3EC3FF',
  },
  skyBottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '42%',
    backgroundColor: '#CFF6FF',
  },
  cityline: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 108 * SCALE,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    opacity: 0.75,
  },
  hills: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 146 * SCALE,
    justifyContent: 'flex-end',
  },
  hillLeft: {
    position: 'absolute',
    left: -40 * SCALE,
    bottom: 34 * SCALE,
    width: 220 * SCALE,
    height: 94 * SCALE,
    borderTopRightRadius: 120 * SCALE,
    borderTopLeftRadius: 80 * SCALE,
    backgroundColor: '#FFFFFF',
  },
  hillRight: {
    position: 'absolute',
    right: -60 * SCALE,
    bottom: 8 * SCALE,
    width: 250 * SCALE,
    height: 110 * SCALE,
    borderTopLeftRadius: 140 * SCALE,
    borderTopRightRadius: 100 * SCALE,
    backgroundColor: '#FFFFFF',
  },
  menuScroll: {
    paddingHorizontal: 18,
    paddingTop: 62,
    paddingBottom: 32,
    gap: 16,
  },
  heroCard: {
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 24,
    padding: 18,
    borderWidth: 3,
    borderColor: '#1C6F93',
    shadowColor: '#0C405B',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 18,
    elevation: 10,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  kicker: {
    fontSize: 12,
    fontWeight: '800',
    color: '#1481AF',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  heroTitle: {
    marginTop: 4,
    fontSize: 38,
    lineHeight: 40,
    fontWeight: '900',
    color: '#F95C24',
    textShadowColor: '#9A2F12',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 0,
  },
  heroSubtitle: {
    marginTop: 8,
    maxWidth: '80%',
    fontSize: 15,
    lineHeight: 20,
    color: '#2B5872',
    fontWeight: '700',
  },
  rankPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#183B78',
  },
  rankPillText: {
    fontSize: 13,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  previewStage: {
    marginTop: 16,
    height: 128 * SCALE,
    backgroundColor: '#B7EBFF',
    borderRadius: 18,
    overflow: 'hidden',
  },
  statsRow: {
    marginTop: 16,
    flexDirection: 'row',
    gap: 10,
  },
  statBox: {
    flex: 1,
    borderRadius: 16,
    backgroundColor: '#E9F9FF',
    paddingVertical: 12,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: '#3C7995',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  statValue: {
    marginTop: 4,
    fontSize: 24,
    fontWeight: '900',
    color: '#113851',
  },
  menuButton: {
    backgroundColor: 'rgba(255,255,255,0.94)',
    borderWidth: 3,
    borderColor: '#205E8D',
    borderRadius: 22,
    paddingVertical: 18,
    paddingHorizontal: 18,
  },
  menuButtonTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#123A54',
  },
  menuButtonSubtitle: {
    marginTop: 6,
    fontSize: 14,
    lineHeight: 18,
    color: '#2F6785',
    fontWeight: '700',
  },
  secondaryAction: {
    alignSelf: 'center',
    marginTop: 4,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 999,
    backgroundColor: 'rgba(14,77,110,0.86)',
  },
  secondaryActionText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  sectionHeader: {
    paddingTop: 60,
    paddingHorizontal: 18,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionBack: {
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  sectionBackText: {
    fontSize: 13,
    fontWeight: '900',
    color: '#123A54',
  },
  sectionTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: '#0F3B58',
  },
  sectionSpacer: {
    width: 60,
  },
  listContent: {
    padding: 18,
    gap: 12,
  },
  challengeCard: {
    backgroundColor: 'rgba(255,255,255,0.94)',
    borderRadius: 20,
    padding: 18,
    borderWidth: 3,
    borderColor: '#1E6A91',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  challengeCardDone: {
    borderColor: '#27A156',
    backgroundColor: '#F0FFF6',
  },
  challengeCardLocked: {
    opacity: 0.6,
  },
  challengeTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#1A6A90',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  challengeName: {
    marginTop: 4,
    fontSize: 24,
    fontWeight: '900',
    color: '#16384C',
  },
  challengeMeta: {
    marginTop: 4,
    fontSize: 13,
    fontWeight: '700',
    color: '#48718A',
    textTransform: 'capitalize',
  },
  challengeStateText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#F95C24',
  },
  cosmeticGrid: {
    padding: 18,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  cosmeticCard: {
    width: '47%',
    backgroundColor: 'rgba(255,255,255,0.94)',
    borderRadius: 20,
    padding: 14,
    borderWidth: 3,
    borderColor: '#1E6A91',
  },
  cosmeticCardSelected: {
    borderColor: '#FF6B2B',
  },
  cosmeticCardLocked: {
    opacity: 0.5,
  },
  cosmeticPreview: {
    height: 86 * SCALE,
    borderRadius: 14,
    backgroundColor: '#D9F7FF',
    overflow: 'hidden',
  },
  cosmeticName: {
    marginTop: 12,
    fontSize: 18,
    fontWeight: '900',
    color: '#16384C',
  },
  cosmeticUnlock: {
    marginTop: 4,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
    color: '#537D94',
  },
  playRoot: {
    flex: 1,
    backgroundColor: '#49C4FF',
  },
  playTopBar: {
    position: 'absolute',
    top: 52,
    left: 14,
    right: 14,
    zIndex: 50,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  playBackButton: {
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
  },
  playBackText: {
    fontSize: 13,
    fontWeight: '900',
    color: '#17364A',
  },
  challengeBadge: {
    backgroundColor: 'rgba(17,59,88,0.92)',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
  },
  challengeBadgeText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#FFFFFF',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  scoreWrap: {
    position: 'absolute',
    top: 82,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 20,
  },
  scoreValue: {
    fontSize: 54,
    fontWeight: '900',
    color: '#FFFFFF',
    textShadowColor: '#0A446A',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 0,
  },
  fireText: {
    marginTop: 2,
    fontSize: 16,
    fontWeight: '900',
    color: '#FFF1A9',
    textShadowColor: '#C65700',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 0,
  },
  gravityTag: {
    marginTop: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    overflow: 'hidden',
    backgroundColor: '#183B78',
    fontSize: 11,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  feedbackPill: {
    position: 'absolute',
    top: 158,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 22,
  },
  feedbackText: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
    backgroundColor: 'rgba(14,61,93,0.8)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    overflow: 'hidden',
  },
  readyOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 18,
  },
  readyTitleBox: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderWidth: 3,
    borderColor: '#20668E',
  },
  readyTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: '#F95C24',
  },
  readyHeadline: {
    marginTop: 18,
    fontSize: 36,
    fontWeight: '900',
    color: '#FFFFFF',
    textShadowColor: '#104564',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 0,
  },
  readyInstruction: {
    marginTop: 12,
    fontSize: 18,
    fontWeight: '800',
    color: '#133F59',
  },
  readyHint: {
    marginTop: 8,
    maxWidth: 260,
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '700',
    color: '#275F7D',
    textAlign: 'center',
  },
  resultWrap: {
    flex: 1,
    paddingHorizontal: 18,
    justifyContent: 'center',
  },
  resultCard: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 28,
    padding: 22,
    borderWidth: 3,
    borderColor: '#1E6A91',
  },
  resultEyebrow: {
    fontSize: 12,
    fontWeight: '900',
    color: '#1C6F93',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  resultTitle: {
    marginTop: 8,
    fontSize: 34,
    lineHeight: 36,
    fontWeight: '900',
    color: '#123A54',
  },
  resultStatsRow: {
    marginTop: 18,
    flexDirection: 'row',
    gap: 10,
  },
  resultStat: {
    flex: 1,
    backgroundColor: '#E8F9FF',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
  },
  resultStatLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: '#43728B',
    textTransform: 'uppercase',
  },
  resultStatValue: {
    marginTop: 4,
    fontSize: 21,
    fontWeight: '900',
    color: '#17364A',
  },
  unlockBanner: {
    marginTop: 16,
    borderRadius: 16,
    padding: 14,
    backgroundColor: '#FFF5DB',
    borderWidth: 2,
    borderColor: '#F4C86B',
  },
  unlockBannerTitle: {
    fontSize: 13,
    fontWeight: '900',
    color: '#A86B00',
    textTransform: 'uppercase',
  },
  unlockBannerText: {
    marginTop: 4,
    fontSize: 16,
    fontWeight: '800',
    color: '#704700',
  },
  primaryAction: {
    marginTop: 18,
    borderRadius: 18,
    paddingVertical: 16,
    backgroundColor: '#F95C24',
    alignItems: 'center',
  },
  primaryActionText: {
    fontSize: 16,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  secondaryPanelAction: {
    marginTop: 12,
    borderRadius: 18,
    paddingVertical: 15,
    borderWidth: 2,
    borderColor: '#1E6A91',
    backgroundColor: 'rgba(233,249,255,0.92)',
    alignItems: 'center',
  },
  secondaryPanelActionText: {
    fontSize: 15,
    fontWeight: '900',
    color: '#17364A',
  },
});
