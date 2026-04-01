import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import Animated, {
  useSharedValue,
  useFrameCallback,
  useAnimatedReaction,
  runOnJS,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  BIRD_X,
  BIRD_WIDTH,
  BIRD_HEIGHT,
  BIRD_INITIAL_Y,
  GRAVITY,
  FLAP_VELOCITY,
  MAX_FALL_VELOCITY,
  BIRD_BOB_AMPLITUDE,
  BIRD_BOB_SPEED,
  MAX_UP_ROTATION,
  MAX_DOWN_ROTATION,
  ROTATION_THRESHOLD,
  ROTATION_SPEED,
  PIPE_WIDTH,
  PIPE_GAP,
  PIPE_SPEED,
  PIPE_SPAWN_DISTANCE,
  PIPE_POOL_SIZE,
  PIPE_MIN_GAP_TOP,
  PIPE_MAX_GAP_TOP,
  GAME_WIDTH,
  VISIBLE_HEIGHT,
  GROUND_TOP,
  HITBOX_INSET,
  STATE_READY,
  STATE_PLAYING,
  STATE_HIT,
  STATE_GAME_OVER,
  SCALE,
  COLORS,
} from './constants';

import {
  PlayerStats,
  BirdSkin,
  BIRD_SKINS,
  getBirdById,
  getUnlockedBirds,
  DEFAULT_STATS,
} from './birds';

import Bird from './components/Bird';
import Pipe from './components/Pipe';
import Ground from './components/Ground';
import Background from './components/Background';
import Score from './components/Score';
import GetReady from './components/GetReady';
import GameOverPanel from './components/GameOverPanel';
import BirdSelector from './components/BirdSelector';
import SettingsModal, { GameSettings, DEFAULT_SETTINGS } from './components/SettingsModal';

function randomGapTop(): number {
  return PIPE_MIN_GAP_TOP + Math.random() * (PIPE_MAX_GAP_TOP - PIPE_MIN_GAP_TOP);
}

const STATS_KEY = 'flappy_stats';
const BIRD_KEY = 'flappy_selected_bird';
const SETTINGS_KEY = 'flappy_settings';

export default function Game({ onBack }: { onBack?: () => void }) {
  // ──── React state (UI only) ────
  const [displayScore, setDisplayScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [showGameOver, setShowGameOver] = useState(false);
  const [isNight] = useState(() => Math.random() < 0.3);

  // ──── Stats & bird selection ────
  const [stats, setStats] = useState<PlayerStats>(DEFAULT_STATS);
  const [selectedBirdId, setSelectedBirdId] = useState('classic');
  const [newUnlocks, setNewUnlocks] = useState<BirdSkin[]>([]);
  const statsRef = useRef(stats);
  statsRef.current = stats;

  const [showReady, setShowReady] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [settings, setSettings] = useState<GameSettings>(DEFAULT_SETTINGS);
  const currentSkin = getBirdById(selectedBirdId);

  // Shared values for settings (readable in worklets)
  const speedMul = useSharedValue(1.0);
  const pipeDistMul = useSharedValue(1.0);
  const pipeGapMul = useSharedValue(1.0);

  // ──── Load stats, bird & settings ────
  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem(STATS_KEY),
      AsyncStorage.getItem(BIRD_KEY),
      AsyncStorage.getItem(SETTINGS_KEY),
    ]).then(([statsJson, birdId, settingsJson]) => {
      if (statsJson) {
        const loaded: PlayerStats = JSON.parse(statsJson);
        setStats(loaded);
        setBestScore(loaded.bestScore);
      }
      if (birdId) {
        setSelectedBirdId(birdId);
      }
      if (settingsJson) {
        const s: GameSettings = JSON.parse(settingsJson);
        setSettings(s);
        speedMul.value = s.speed;
        pipeDistMul.value = s.pipeDistance;
        pipeGapMul.value = s.pipeGap;
      }
    });
  }, []);

  // ──── Save selected bird ────
  const handleSelectBird = useCallback((id: string) => {
    setSelectedBirdId(id);
    AsyncStorage.setItem(BIRD_KEY, id);
  }, []);

  // ──── Save settings ────
  const handleSettings = useCallback((s: GameSettings) => {
    setSettings(s);
    speedMul.value = s.speed;
    pipeDistMul.value = s.pipeDistance;
    pipeGapMul.value = s.pipeGap;
    AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  }, [speedMul, pipeDistMul, pipeGapMul]);

  // ──── Shared values (UI thread) ────
  const gameState = useSharedValue(STATE_READY);
  const birdY = useSharedValue(BIRD_INITIAL_Y);
  const birdVelocity = useSharedValue(0);
  const birdRotation = useSharedValue(0);
  const birdFrame = useSharedValue(0);
  const birdFrameTimer = useSharedValue(0);
  const bobTimer = useSharedValue(0);
  const score = useSharedValue(0);
  const groundX = useSharedValue(0);
  const flashOpacity = useSharedValue(0);

  const pipeX0 = useSharedValue(GAME_WIDTH + 80);
  const pipeX1 = useSharedValue(GAME_WIDTH + 80 + PIPE_SPAWN_DISTANCE);
  const pipeX2 = useSharedValue(GAME_WIDTH + 80 + PIPE_SPAWN_DISTANCE * 2);
  const pipeX3 = useSharedValue(GAME_WIDTH + 80 + PIPE_SPAWN_DISTANCE * 3);

  const pipeGap0 = useSharedValue(randomGapTop());
  const pipeGap1 = useSharedValue(randomGapTop());
  const pipeGap2 = useSharedValue(randomGapTop());
  const pipeGap3 = useSharedValue(randomGapTop());

  const pipeScored0 = useSharedValue(0);
  const pipeScored1 = useSharedValue(0);
  const pipeScored2 = useSharedValue(0);
  const pipeScored3 = useSharedValue(0);

  const pipeXs = useMemo(
    () => [pipeX0, pipeX1, pipeX2, pipeX3],
    [pipeX0, pipeX1, pipeX2, pipeX3]
  );
  const pipeGaps = useMemo(
    () => [pipeGap0, pipeGap1, pipeGap2, pipeGap3],
    [pipeGap0, pipeGap1, pipeGap2, pipeGap3]
  );
  const pipeScored = useMemo(
    () => [pipeScored0, pipeScored1, pipeScored2, pipeScored3],
    [pipeScored0, pipeScored1, pipeScored2, pipeScored3]
  );

  // ──── Sync ready state to JS for conditional rendering outside gesture ────
  useAnimatedReaction(
    () => gameState.value,
    (state) => {
      runOnJS(setShowReady)(state === STATE_READY);
    }
  );

  // ──── JS thread callbacks (called from worklets via runOnJS) ────
  const onScore = useCallback(() => {
    // Sound would play here if loaded
  }, []);

  const onHit = useCallback(() => {
    // Sound would play here if loaded
  }, []);

  const bestScoreRef = useRef(bestScore);
  bestScoreRef.current = bestScore;

  const onGameOver = useCallback(
    (finalScore: number) => {
      setDisplayScore(finalScore);

      const prev = statsRef.current;
      const prevUnlocked = getUnlockedBirds(prev);

      const newBest = Math.max(finalScore, prev.bestScore);
      const updated: PlayerStats = {
        totalScore: prev.totalScore + finalScore,
        bestScore: newBest,
        gamesPlayed: prev.gamesPlayed + 1,
      };

      setBestScore(newBest);
      setStats(updated);
      AsyncStorage.setItem(STATS_KEY, JSON.stringify(updated));

      // Check for new unlocks
      const nowUnlocked = getUnlockedBirds(updated);
      const freshUnlocks = nowUnlocked.filter(
        (b) => !prevUnlocked.find((p) => p.id === b.id)
      );
      setNewUnlocks(freshUnlocks);

      setShowGameOver(true);
    },
    []
  );

  // ──── Game loop ────
  useFrameCallback((frameInfo) => {
    'worklet';
    const dt = frameInfo.timeSincePreviousFrame;
    if (dt === null || dt === undefined || dt > 100) return;

    const factor = dt / 16.667;
    const state = gameState.value;
    const spd = PIPE_SPEED * speedMul.value;
    const dist = PIPE_SPAWN_DISTANCE * pipeDistMul.value;
    const gap = PIPE_GAP * pipeGapMul.value;

    if (state === STATE_READY) {
      bobTimer.value += BIRD_BOB_SPEED * factor;
      birdY.value = BIRD_INITIAL_Y + Math.sin(bobTimer.value) * BIRD_BOB_AMPLITUDE;

      birdFrameTimer.value += factor;
      if (birdFrameTimer.value > 8) {
        birdFrameTimer.value = 0;
        birdFrame.value = (birdFrame.value + 1) % 3;
      }

      groundX.value -= spd * factor;
      if (groundX.value <= -GAME_WIDTH) {
        groundX.value += GAME_WIDTH;
      }
    } else if (state === STATE_PLAYING) {
      birdVelocity.value = Math.min(
        birdVelocity.value + GRAVITY * factor,
        MAX_FALL_VELOCITY
      );
      birdY.value += birdVelocity.value * factor;

      if (birdVelocity.value < 0) {
        birdRotation.value = MAX_UP_ROTATION;
      } else if (birdVelocity.value > ROTATION_THRESHOLD) {
        birdRotation.value = Math.min(
          birdRotation.value + ROTATION_SPEED * factor,
          MAX_DOWN_ROTATION
        );
      }

      birdFrameTimer.value += factor;
      if (birdFrameTimer.value > 8) {
        birdFrameTimer.value = 0;
        birdFrame.value = (birdFrame.value + 1) % 3;
      }

      for (let i = 0; i < PIPE_POOL_SIZE; i++) {
        const px = pipeXs[i];
        px.value -= spd * factor;

        if (pipeScored[i].value === 0 && px.value + PIPE_WIDTH < BIRD_X) {
          pipeScored[i].value = 1;
          score.value += 1;
          runOnJS(onScore)();
        }

        if (px.value < -PIPE_WIDTH - 10) {
          let maxX = -9999;
          for (let j = 0; j < PIPE_POOL_SIZE; j++) {
            if (pipeXs[j].value > maxX) maxX = pipeXs[j].value;
          }
          px.value = maxX + dist;
          pipeGaps[i].value = PIPE_MIN_GAP_TOP + Math.random() * (PIPE_MAX_GAP_TOP - PIPE_MIN_GAP_TOP);
          pipeScored[i].value = 0;
        }
      }

      groundX.value -= spd * factor;
      if (groundX.value <= -GAME_WIDTH) {
        groundX.value += GAME_WIDTH;
      }

      const bLeft = BIRD_X - BIRD_WIDTH / 2 + HITBOX_INSET;
      const bRight = BIRD_X + BIRD_WIDTH / 2 - HITBOX_INSET;
      const bTop = birdY.value - BIRD_HEIGHT / 2 + HITBOX_INSET;
      const bBottom = birdY.value + BIRD_HEIGHT / 2 - HITBOX_INSET;

      let hit = false;

      if (bTop <= 0) {
        hit = true;
      }

      if (bBottom >= GROUND_TOP) {
        birdY.value = GROUND_TOP - BIRD_HEIGHT / 2 + HITBOX_INSET;
        gameState.value = STATE_GAME_OVER;
        runOnJS(onHit)();
        runOnJS(onGameOver)(score.value);
        return;
      }

      if (!hit) {
        for (let i = 0; i < PIPE_POOL_SIZE; i++) {
          const pLeft = pipeXs[i].value;
          const pRight = pLeft + PIPE_WIDTH;

          if (bRight > pLeft && bLeft < pRight) {
            const gTop = pipeGaps[i].value;
            const gBottom = gTop + gap;

            if (bTop < gTop || bBottom > gBottom) {
              hit = true;
              break;
            }
          }
        }
      }

      if (hit) {
        gameState.value = STATE_HIT;
        flashOpacity.value = 1;
        runOnJS(onHit)();
      }
    } else if (state === STATE_HIT) {
      birdVelocity.value = Math.min(
        birdVelocity.value + GRAVITY * factor,
        MAX_FALL_VELOCITY
      );
      birdY.value += birdVelocity.value * factor;

      birdRotation.value = Math.min(
        birdRotation.value + ROTATION_SPEED * 1.5 * factor,
        MAX_DOWN_ROTATION
      );

      if (flashOpacity.value > 0) {
        flashOpacity.value = Math.max(0, flashOpacity.value - 0.08 * factor);
      }

      if (birdY.value + BIRD_HEIGHT / 2 >= GROUND_TOP) {
        birdY.value = GROUND_TOP - BIRD_HEIGHT / 2;
        gameState.value = STATE_GAME_OVER;
        runOnJS(onGameOver)(score.value);
      }
    }
  });

  // ──── Tap gesture ────
  const tap = Gesture.Tap().onBegin(() => {
    'worklet';
    if (gameState.value === STATE_READY) {
      gameState.value = STATE_PLAYING;
      birdVelocity.value = FLAP_VELOCITY;
      birdRotation.value = MAX_UP_ROTATION;
      runOnJS(onScore)();
    } else if (gameState.value === STATE_PLAYING) {
      birdVelocity.value = FLAP_VELOCITY;
      birdRotation.value = MAX_UP_ROTATION;
      runOnJS(onScore)();
    }
  });

  // ──── Restart ────
  const handleRestart = useCallback(() => {
    setShowGameOver(false);
    setDisplayScore(0);
    setNewUnlocks([]);

    birdY.value = BIRD_INITIAL_Y;
    birdVelocity.value = 0;
    birdRotation.value = 0;
    birdFrame.value = 0;
    birdFrameTimer.value = 0;
    bobTimer.value = 0;
    score.value = 0;
    groundX.value = 0;
    flashOpacity.value = 0;

    pipeX0.value = GAME_WIDTH + 80;
    pipeX1.value = GAME_WIDTH + 80 + PIPE_SPAWN_DISTANCE;
    pipeX2.value = GAME_WIDTH + 80 + PIPE_SPAWN_DISTANCE * 2;
    pipeX3.value = GAME_WIDTH + 80 + PIPE_SPAWN_DISTANCE * 3;

    pipeGap0.value = randomGapTop();
    pipeGap1.value = randomGapTop();
    pipeGap2.value = randomGapTop();
    pipeGap3.value = randomGapTop();

    pipeScored0.value = 0;
    pipeScored1.value = 0;
    pipeScored2.value = 0;
    pipeScored3.value = 0;

    gameState.value = STATE_READY;
  }, [
    birdY, birdVelocity, birdRotation, birdFrame, birdFrameTimer,
    bobTimer, score, groundX, flashOpacity, gameState,
    pipeX0, pipeX1, pipeX2, pipeX3,
    pipeGap0, pipeGap1, pipeGap2, pipeGap3,
    pipeScored0, pipeScored1, pipeScored2, pipeScored3,
  ]);

  // ──── Flash overlay ────
  const flashStyle = useAnimatedStyle(() => ({
    position: 'absolute' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#FFFFFF',
    opacity: flashOpacity.value,
    zIndex: 25,
    pointerEvents: 'none' as const,
  }));

  return (
    <View style={styles.container}>
      <GestureDetector gesture={tap}>
        <Animated.View style={styles.container}>
          <Background isNight={isNight} />

          {pipeXs.map((px, i) => (
            <Pipe key={i} pipeX={px} pipeGapTop={pipeGaps[i]} gapMul={pipeGapMul} />
          ))}

          <Ground groundX={groundX} />

          <Bird
            birdY={birdY}
            birdRotation={birdRotation}
            birdFrame={birdFrame}
            skin={currentSkin}
          />

          <Score score={score} gameState={gameState} />

          <GetReady gameState={gameState} />

          <Animated.View style={flashStyle} />
        </Animated.View>
      </GestureDetector>

      {/* Title screen buttons — outside GestureDetector */}
      {showReady && (
        <View style={styles.pickerContainer}>
          <View style={styles.buttonRow}>
            <BirdSelector
              stats={stats}
              selectedId={selectedBirdId}
              onSelect={handleSelectBird}
            />
            <TouchableOpacity
              style={styles.settingsButton}
              onPress={() => setShowSettings(true)}
              activeOpacity={0.7}
            >
              <Text style={styles.settingsButtonText}>Settings</Text>
            </TouchableOpacity>
          </View>
          {onBack && (
            <TouchableOpacity
              style={styles.backButton}
              onPress={onBack}
              activeOpacity={0.7}
            >
              <Text style={styles.backButtonText}>Back to Menu</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      <SettingsModal
        visible={showSettings}
        onClose={() => setShowSettings(false)}
        settings={settings}
        onChange={handleSettings}
      />

      <GameOverPanel
        score={displayScore}
        bestScore={bestScore}
        onRestart={handleRestart}
        visible={showGameOver}
        newUnlocks={newUnlocks}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
  },
  pickerContainer: {
    position: 'absolute',
    bottom: '15%',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 21,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  settingsButton: {
    backgroundColor: COLORS.buttonGreen,
    borderWidth: 3,
    borderColor: COLORS.buttonBorder,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 6,
  },
  settingsButtonText: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.white,
    textShadowColor: COLORS.buttonGreenDark,
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 0,
  },
  backButton: {
    marginTop: 10,
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 6,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  backButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.white,
    opacity: 0.8,
  },
});
