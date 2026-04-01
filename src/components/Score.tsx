import React, { useState } from 'react';
import Animated, {
  useAnimatedStyle,
  useAnimatedReaction,
  SharedValue,
  runOnJS,
} from 'react-native-reanimated';
import { StyleSheet, Text } from 'react-native';
import { SCALE, COLORS, STATE_GAME_OVER } from '../constants';

interface ScoreProps {
  score: SharedValue<number>;
  gameState: SharedValue<number>;
}

export default function Score({ score, gameState }: ScoreProps) {
  const [displayScore, setDisplayScore] = useState(0);

  // Sync score from UI thread to React state (only fires when score changes)
  useAnimatedReaction(
    () => score.value,
    (val) => {
      runOnJS(setDisplayScore)(val);
    }
  );

  // Hide score during game over
  const containerStyle = useAnimatedStyle(() => ({
    opacity: gameState.value === STATE_GAME_OVER ? 0 : 1,
  }));

  return (
    <Animated.View style={[styles.container, containerStyle]}>
      <Text style={styles.scoreText}>{displayScore}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 10,
    paddingTop: 40 * SCALE,
  },
  scoreText: {
    fontSize: 26 * SCALE,
    fontWeight: '900',
    color: COLORS.white,
    textShadowColor: COLORS.scoreOutline,
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 1,
  },
});
