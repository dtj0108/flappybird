import React from 'react';
import Animated, { useAnimatedStyle, SharedValue } from 'react-native-reanimated';
import { View, StyleSheet, Text } from 'react-native';
import { COLORS, STATE_READY } from '../constants';

interface GetReadyProps {
  gameState: SharedValue<number>;
}

export default function GetReady({ gameState }: GetReadyProps) {
  const containerStyle = useAnimatedStyle(() => ({
    opacity: gameState.value === STATE_READY ? 1 : 0,
    pointerEvents: gameState.value === STATE_READY ? 'auto' as const : 'none' as const,
  }));

  return (
    <Animated.View style={[styles.container, containerStyle]}>
      {/* Title */}
      <View style={styles.titleContainer}>
        <Text style={styles.titleText}>Flappy Bird</Text>
      </View>

      {/* Get Ready text */}
      <View style={styles.readyContainer}>
        <Text style={styles.readyText}>Get Ready!</Text>
      </View>

      {/* Tap instruction */}
      <View style={styles.instructionContainer}>
        <View style={styles.tapIcon}>
          <View style={styles.tapFinger} />
          <View style={styles.tapRing1} />
          <View style={styles.tapRing2} />
        </View>
        <Text style={styles.instructionText}>Tap to fly!</Text>
      </View>

    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    zIndex: 20,
  },
  titleContainer: {
    marginTop: '22%',
    backgroundColor: COLORS.white,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 3,
    borderColor: COLORS.scoreOutline,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 8,
  },
  titleText: {
    fontSize: 38,
    fontWeight: '900',
    color: COLORS.birdBody,
    textShadowColor: COLORS.scoreOutline,
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 0,
    letterSpacing: 1,
  },
  readyContainer: {
    marginTop: '15%',
  },
  readyText: {
    fontSize: 30,
    fontWeight: '800',
    color: COLORS.white,
    textShadowColor: COLORS.scoreOutline,
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 0,
  },
  instructionContainer: {
    marginTop: '10%',
    alignItems: 'center',
  },
  tapIcon: {
    width: 50,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  tapFinger: {
    width: 20,
    height: 28,
    backgroundColor: COLORS.white,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: COLORS.scoreOutline,
  },
  tapRing1: {
    position: 'absolute',
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: COLORS.white,
    opacity: 0.5,
  },
  tapRing2: {
    position: 'absolute',
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: COLORS.white,
    opacity: 0.3,
  },
  instructionText: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.white,
    textShadowColor: COLORS.scoreOutline,
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 0,
  },
});
