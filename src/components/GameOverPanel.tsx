import React from 'react';
import { View, StyleSheet, Text, TouchableOpacity } from 'react-native';
import {
  COLORS,
  MEDAL_BRONZE,
  MEDAL_SILVER,
  MEDAL_GOLD,
  MEDAL_PLATINUM,
  SCREEN,
} from '../constants';
import { BirdSkin } from '../birds';

interface GameOverPanelProps {
  score: number;
  bestScore: number;
  onRestart: () => void;
  visible: boolean;
  newUnlocks: BirdSkin[];
}

function getMedalColor(score: number): string | null {
  if (score >= MEDAL_PLATINUM) return COLORS.medalPlatinum;
  if (score >= MEDAL_GOLD) return COLORS.medalGold;
  if (score >= MEDAL_SILVER) return COLORS.medalSilver;
  if (score >= MEDAL_BRONZE) return COLORS.medalBronze;
  return null;
}

function getMedalLabel(score: number): string {
  if (score >= MEDAL_PLATINUM) return 'P';
  if (score >= MEDAL_GOLD) return 'G';
  if (score >= MEDAL_SILVER) return 'S';
  if (score >= MEDAL_BRONZE) return 'B';
  return '';
}

export default function GameOverPanel({
  score,
  bestScore,
  onRestart,
  visible,
  newUnlocks,
}: GameOverPanelProps) {
  if (!visible) return null;

  const medalColor = getMedalColor(score);
  const isNewBest = score >= bestScore && score > 0;

  return (
    <View style={styles.overlay}>
      {/* Game Over text */}
      <View style={styles.gameOverContainer}>
        <Text style={styles.gameOverText}>Game Over</Text>
      </View>

      {/* Score panel */}
      <View style={styles.panel}>
        <View style={styles.panelInner}>
          {/* Score row */}
          <View style={styles.scoreRow}>
            <Text style={styles.scoreLabel}>SCORE</Text>
            <Text style={styles.scoreValue}>{score}</Text>
          </View>

          <View style={styles.divider} />

          {/* Best score row */}
          <View style={styles.scoreRow}>
            <Text style={styles.scoreLabel}>BEST</Text>
            <View style={styles.bestRow}>
              {isNewBest && <Text style={styles.newBadge}>NEW!</Text>}
              <Text style={styles.scoreValue}>{bestScore}</Text>
            </View>
          </View>

          {/* Medal */}
          {medalColor && (
            <View style={styles.medalContainer}>
              <View style={[styles.medal, { backgroundColor: medalColor }]}>
                <View style={styles.medalShine} />
                <Text style={styles.medalText}>{getMedalLabel(score)}</Text>
              </View>
            </View>
          )}
        </View>
      </View>

      {/* New unlocks */}
      {newUnlocks.length > 0 && (
        <View style={styles.unlockContainer}>
          <Text style={styles.unlockTitle}>New Bird Unlocked!</Text>
          {newUnlocks.map((bird) => (
            <View key={bird.id} style={styles.unlockRow}>
              <View
                style={[styles.unlockDot, { backgroundColor: bird.body }]}
              />
              <Text style={styles.unlockName}>{bird.name}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Play button */}
      <TouchableOpacity
        style={styles.playButton}
        onPress={onRestart}
        activeOpacity={0.7}
      >
        <View style={styles.playButtonInner}>
          <View style={styles.playTriangle} />
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 30,
  },
  gameOverContainer: {
    marginBottom: 20,
  },
  gameOverText: {
    fontSize: 40,
    fontWeight: '900',
    color: COLORS.white,
    textShadowColor: COLORS.scoreOutline,
    textShadowOffset: { width: 3, height: 3 },
    textShadowRadius: 0,
    letterSpacing: 1,
  },
  panel: {
    width: SCREEN.width * 0.7,
    backgroundColor: COLORS.panelBg,
    borderRadius: 8,
    borderWidth: 3,
    borderColor: COLORS.panelBorder,
    padding: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 10,
  },
  panelInner: {
    backgroundColor: COLORS.panelBg,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: COLORS.panelInner,
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  scoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  scoreLabel: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.scoreOutline,
    letterSpacing: 1,
  },
  scoreValue: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.white,
    textShadowColor: COLORS.scoreOutline,
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 0,
  },
  bestRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  newBadge: {
    fontSize: 10,
    fontWeight: '900',
    color: '#FF6B6B',
    backgroundColor: COLORS.white,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 3,
    overflow: 'hidden',
  },
  divider: {
    height: 2,
    backgroundColor: COLORS.panelInner,
    marginVertical: 4,
  },
  medalContainer: {
    position: 'absolute',
    left: 16,
    top: '50%',
    marginTop: -22,
  },
  medal: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: COLORS.scoreOutline,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  medalShine: {
    position: 'absolute',
    top: 2,
    left: 4,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.white,
    opacity: 0.4,
  },
  medalText: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.scoreOutline,
  },
  unlockContainer: {
    marginTop: 14,
    backgroundColor: 'rgba(0,0,0,0.35)',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 8,
    alignItems: 'center',
  },
  unlockTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFD600',
    marginBottom: 6,
    textShadowColor: '#000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 0,
  },
  unlockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginVertical: 2,
  },
  unlockDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  unlockName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
    textShadowColor: '#000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 0,
  },
  playButton: {
    marginTop: 24,
    width: 100,
    height: 48,
    borderRadius: 6,
    backgroundColor: COLORS.buttonGreen,
    borderWidth: 3,
    borderColor: COLORS.buttonBorder,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 6,
  },
  playButtonInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 3,
    borderTopWidth: 2,
    borderTopColor: COLORS.buttonGreenDark,
  },
  playTriangle: {
    width: 0,
    height: 0,
    borderTopWidth: 12,
    borderBottomWidth: 12,
    borderLeftWidth: 20,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderLeftColor: COLORS.white,
    marginLeft: 4,
  },
});
