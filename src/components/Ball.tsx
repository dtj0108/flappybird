import React from 'react';
import { View } from 'react-native';
import { SCALE } from '../constants';
import { DunkCosmetic } from '../dunk/types';

const BALL_RADIUS = 16;

interface BallProps {
  x: number;
  y: number;
  rotation: number;
  cosmetic: DunkCosmetic;
  fireLevel?: number;
}

function Wing({ side, color }: { side: 'left' | 'right'; color: string }) {
  const S = SCALE;
  const flip = side === 'left' ? -1 : 1;

  return (
    <View
      style={{
        position: 'absolute',
        top: 6 * S,
        [side]: -12 * S,
        width: 18 * S,
        height: 16 * S,
        transform: [{ scaleX: flip }],
      }}
    >
      <View
        style={{
          position: 'absolute',
          left: 0,
          top: 5 * S,
          width: 16 * S,
          height: 7 * S,
          borderTopLeftRadius: 8 * S,
          borderBottomLeftRadius: 8 * S,
          borderTopRightRadius: 5 * S,
          borderBottomRightRadius: 5 * S,
          backgroundColor: color,
          borderWidth: 1,
          borderColor: 'rgba(0,0,0,0.12)',
        }}
      />
      {[0, 1, 2].map((index) => (
        <View
          key={index}
          style={{
            position: 'absolute',
            left: (4 + index * 3) * S,
            top: (index * 3) * S,
            width: (9 - index) * S,
            height: (4 + index) * S,
            borderRadius: 3 * S,
            backgroundColor: color,
            borderWidth: 1,
            borderColor: 'rgba(0,0,0,0.08)',
          }}
        />
      ))}
    </View>
  );
}

export default function Ball({ x, y, rotation, cosmetic, fireLevel = 1 }: BallProps) {
  const S = SCALE;
  const D = BALL_RADIUS * 2;
  const glow = fireLevel > 1;

  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: (x - BALL_RADIUS) * S,
        top: (y - BALL_RADIUS) * S,
        width: D * S,
        height: D * S,
        transform: [{ rotate: `${rotation}deg` }],
      }}
    >
      <Wing side="left" color={cosmetic.wing} />
      <Wing side="right" color={cosmetic.wing} />

      {glow && (
        <>
          <View
            style={{
              position: 'absolute',
              left: -7 * S,
              top: -8 * S,
              width: 46 * S,
              height: 46 * S,
              borderRadius: 23 * S,
              backgroundColor: cosmetic.glow,
              opacity: 0.22,
            }}
          />
          <View
            style={{
              position: 'absolute',
              left: -2 * S,
              top: 22 * S,
              width: 8 * S,
              height: 10 * S,
              borderRadius: 4 * S,
              backgroundColor: cosmetic.trail,
              transform: [{ rotate: '-18deg' }],
              opacity: 0.85,
            }}
          />
          <View
            style={{
              position: 'absolute',
              right: -1 * S,
              top: 24 * S,
              width: 9 * S,
              height: 12 * S,
              borderRadius: 4 * S,
              backgroundColor: cosmetic.glow,
              transform: [{ rotate: '24deg' }],
              opacity: 0.9,
            }}
          />
        </>
      )}

      <View
        style={{
          width: D * S,
          height: D * S,
          borderRadius: BALL_RADIUS * S,
          backgroundColor: cosmetic.body,
          borderWidth: 2,
          borderColor: cosmetic.seam,
        }}
      />
      <View
        style={{
          position: 'absolute',
          left: 4 * S,
          top: 5 * S,
          width: 12 * S,
          height: 9 * S,
          borderRadius: 5 * S,
          backgroundColor: cosmetic.panel,
          opacity: 0.85,
        }}
      />
      <View
        style={{
          position: 'absolute',
          left: (BALL_RADIUS - 0.8) * S,
          top: 2 * S,
          width: 1.6 * S,
          height: (D - 4) * S,
          backgroundColor: cosmetic.seam,
          opacity: 0.75,
        }}
      />
      <View
        style={{
          position: 'absolute',
          left: 3 * S,
          top: (BALL_RADIUS - 0.8) * S,
          width: (D - 6) * S,
          height: 1.6 * S,
          backgroundColor: cosmetic.seam,
          opacity: 0.75,
        }}
      />
      <View
        style={{
          position: 'absolute',
          left: 6 * S,
          top: 3 * S,
          width: 7 * S,
          height: 5 * S,
          borderRadius: 3 * S,
          backgroundColor: '#FFFFFF',
          opacity: 0.35,
        }}
      />
    </View>
  );
}
