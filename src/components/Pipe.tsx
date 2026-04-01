import React from 'react';
import Animated, { useAnimatedStyle, SharedValue } from 'react-native-reanimated';
import { View, StyleSheet } from 'react-native';
import {
  PIPE_WIDTH,
  PIPE_GAP,
  PIPE_LIP_HEIGHT,
  PIPE_LIP_OVERHANG,
  VISIBLE_HEIGHT,
  SCALE,
  COLORS,
} from '../constants';

interface PipeProps {
  pipeX: SharedValue<number>;
  pipeGapTop: SharedValue<number>;
  gapMul: SharedValue<number>;
}

export default function Pipe({ pipeX, pipeGapTop, gapMul }: PipeProps) {
  // Top pipe (from top of screen down to gap)
  const topPipeStyle = useAnimatedStyle(() => ({
    position: 'absolute',
    left: pipeX.value * SCALE,
    top: 0,
    width: PIPE_WIDTH * SCALE,
    height: Math.max(0, pipeGapTop.value) * SCALE,
  }));

  // Top pipe lip (wider cap at bottom of top pipe)
  const topLipStyle = useAnimatedStyle(() => ({
    position: 'absolute',
    left: (pipeX.value - PIPE_LIP_OVERHANG) * SCALE,
    top: Math.max(0, pipeGapTop.value - PIPE_LIP_HEIGHT) * SCALE,
    width: (PIPE_WIDTH + PIPE_LIP_OVERHANG * 2) * SCALE,
    height: PIPE_LIP_HEIGHT * SCALE,
  }));

  // Bottom pipe (from below gap to bottom of playable area)
  const bottomPipeStyle = useAnimatedStyle(() => {
    const gap = PIPE_GAP * gapMul.value;
    const gapBottom = pipeGapTop.value + gap;
    const pipeHeight = VISIBLE_HEIGHT - gapBottom;
    return {
      position: 'absolute',
      left: pipeX.value * SCALE,
      top: gapBottom * SCALE,
      width: PIPE_WIDTH * SCALE,
      height: Math.max(0, pipeHeight) * SCALE,
    };
  });

  // Bottom pipe lip (wider cap at top of bottom pipe)
  const bottomLipStyle = useAnimatedStyle(() => {
    const gap = PIPE_GAP * gapMul.value;
    const gapBottom = pipeGapTop.value + gap;
    return {
      position: 'absolute',
      left: (pipeX.value - PIPE_LIP_OVERHANG) * SCALE,
      top: gapBottom * SCALE,
      width: (PIPE_WIDTH + PIPE_LIP_OVERHANG * 2) * SCALE,
      height: PIPE_LIP_HEIGHT * SCALE,
    };
  });

  return (
    <>
      {/* Top pipe body */}
      <Animated.View style={topPipeStyle}>
        <View style={styles.pipeBody}>
          <View style={styles.pipeHighlight} />
        </View>
      </Animated.View>
      {/* Top pipe lip */}
      <Animated.View style={[topLipStyle, styles.pipeLip]}>
        <View style={styles.pipeLipHighlight} />
      </Animated.View>
      {/* Bottom pipe body */}
      <Animated.View style={bottomPipeStyle}>
        <View style={styles.pipeBody}>
          <View style={styles.pipeHighlight} />
        </View>
      </Animated.View>
      {/* Bottom pipe lip */}
      <Animated.View style={[bottomLipStyle, styles.pipeLip]}>
        <View style={styles.pipeLipHighlight} />
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  pipeBody: {
    flex: 1,
    backgroundColor: COLORS.pipeBody,
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderColor: COLORS.pipeBorder,
    overflow: 'hidden',
  },
  pipeHighlight: {
    position: 'absolute',
    left: 4,
    top: 0,
    bottom: 0,
    width: 8,
    backgroundColor: COLORS.pipeLipTop,
    opacity: 0.4,
  },
  pipeLip: {
    backgroundColor: COLORS.pipeBody,
    borderWidth: 2,
    borderColor: COLORS.pipeBorder,
    borderRadius: 3,
    overflow: 'hidden',
  },
  pipeLipHighlight: {
    position: 'absolute',
    left: 4,
    top: 2,
    bottom: 2,
    width: 10,
    backgroundColor: COLORS.pipeLipTop,
    opacity: 0.4,
  },
});
