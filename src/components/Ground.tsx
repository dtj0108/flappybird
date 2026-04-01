import React from 'react';
import Animated, { useAnimatedStyle, SharedValue } from 'react-native-reanimated';
import { View, StyleSheet } from 'react-native';
import { GROUND_HEIGHT, GAME_WIDTH, GROUND_TOP, SCALE, COLORS, SCREEN } from '../constants';

interface GroundProps {
  groundX: SharedValue<number>;
}

export default function Ground({ groundX }: GroundProps) {
  const animatedStyle = useAnimatedStyle(() => ({
    position: 'absolute',
    top: GROUND_TOP * SCALE,
    left: groundX.value * SCALE,
    width: GAME_WIDTH * 3 * SCALE,
    height: GROUND_HEIGHT * SCALE,
    flexDirection: 'row',
  }));

  return (
    <Animated.View style={animatedStyle}>
      <View style={styles.container}>
        {/* Top stripe - green/tan edge */}
        <View style={styles.topEdge} />
        {/* Ground body */}
        <View style={styles.body}>
          {/* Repeating sand pattern */}
          {Array.from({ length: 30 }).map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                {
                  left: i * 28 + (i % 2 === 0 ? 0 : 14),
                  top: 16 + (i % 3) * 20,
                },
              ]}
            />
          ))}
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topEdge: {
    height: 4,
    backgroundColor: COLORS.groundStripe,
  },
  body: {
    flex: 1,
    backgroundColor: COLORS.groundBody,
    overflow: 'hidden',
  },
  dot: {
    position: 'absolute',
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.groundStripe,
    opacity: 0.5,
  },
});
