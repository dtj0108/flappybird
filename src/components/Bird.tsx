import React from 'react';
import Animated, { useAnimatedStyle, SharedValue } from 'react-native-reanimated';
import { View } from 'react-native';
import { BIRD_WIDTH, BIRD_HEIGHT, BIRD_X, SCALE } from '../constants';
import { BirdSkin } from '../birds';

interface BirdProps {
  birdY: SharedValue<number>;
  birdRotation: SharedValue<number>;
  birdFrame: SharedValue<number>;
  skin: BirdSkin;
}

// Build the bird from overlapping same-colored circles so they merge
// into one smooth organic teardrop silhouette.
// Canvas: 46w × 28h

export default function Bird({ birdY, birdRotation, birdFrame, skin }: BirdProps) {
  const S = SCALE;

  const container = useAnimatedStyle(() => ({
    position: 'absolute',
    left: (BIRD_X - BIRD_WIDTH / 2) * S,
    top: (birdY.value - BIRD_HEIGHT / 2) * S,
    width: BIRD_WIDTH * S,
    height: BIRD_HEIGHT * S,
    transform: [{ rotate: `${birdRotation.value}deg` }],
  }));

  const wing = useAnimatedStyle(() => {
    const f = birdFrame.value;
    const dy = f === 1 ? -2 : f === 2 ? 2 : 0;
    return {
      position: 'absolute' as const,
      left: 4 * S,
      top: (10 + dy) * S,
      width: 13 * S,
      height: 9 * S,
      zIndex: 10,
    };
  });

  // Helper: circle at position, same body color, all merge visually
  const B = (l: number, t: number, d: number, z: number = 2) => (
    <View style={{
      position: 'absolute',
      left: l * S, top: t * S,
      width: d * S, height: d * S,
      borderRadius: (d / 2) * S,
      backgroundColor: skin.body,
      zIndex: z,
    }} />
  );

  return (
    <Animated.View style={container}>

      {/* === BODY: overlapping circles forming teardrop === */}
      {/* Main body — big circle, front-center */}
      {B(12, 1, 24)}
      {/* Upper back — creates smooth curve into tail */}
      {B(6, 3, 20)}
      {/* Lower back fill */}
      {B(8, 6, 18)}
      {/* Tail taper */}
      {B(2, 6, 14)}
      {/* Tail tip */}
      {B(0, 8, 10)}

      {/* === BEAK: behind body === */}
      <View style={{ position: 'absolute', right: 2 * S, top: 11 * S, width: 11 * S, height: 4 * S, backgroundColor: skin.beakTop, borderRadius: 2 * S, zIndex: 1 }} />
      <View style={{ position: 'absolute', right: 3 * S, top: 15 * S, width: 9 * S, height: 3 * S, backgroundColor: skin.beakBottom, borderRadius: 2 * S, zIndex: 1 }} />

      {/* === BELLY === */}
      <View style={{
        position: 'absolute', left: 14 * S, top: 14 * S,
        width: 16 * S, height: 10 * S,
        borderRadius: 5 * S,
        backgroundColor: skin.belly, zIndex: 3,
      }} />

      {/* === WING === */}
      <Animated.View style={wing}>
        <View style={{
          width: 13 * S, height: 9 * S,
          backgroundColor: skin.wing,
          borderTopLeftRadius: 3 * S,
          borderTopRightRadius: 6 * S,
          borderBottomLeftRadius: 6 * S,
          borderBottomRightRadius: 2 * S,
        }} />
      </Animated.View>

      {/* === EYE === */}
      <View style={{ position: 'absolute', right: 10 * S, top: 3 * S, width: 13 * S, height: 13 * S, borderRadius: 6.5 * S, backgroundColor: skin.eyeWhite, zIndex: 11 }} />
      <View style={{ position: 'absolute', right: 10 * S, top: 7 * S, width: 6 * S, height: 7 * S, borderRadius: 3.5 * S, backgroundColor: skin.eyePupil, zIndex: 12 }} />
      <View style={{ position: 'absolute', right: 15 * S, top: 5 * S, width: 3 * S, height: 3 * S, borderRadius: 1.5 * S, backgroundColor: '#FFF', zIndex: 13 }} />
    </Animated.View>
  );
}
