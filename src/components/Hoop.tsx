import React from 'react';
import { View } from 'react-native';
import { SCALE } from '../constants';
import { HoopVariant } from '../dunk/types';

const RING_W = 74;
const RING_H = 20;
const RIM_THICK = 6;
const INNER_W = RING_W - RIM_THICK * 2 - 2;
const INNER_H = RING_H - RIM_THICK * 2 + 1;
const NET_H = 24;
const BOARD_W = 8;
const BOARD_H = 40;
const SUPPORT_W = 16;

interface HoopProps {
  x: number;
  y: number;
  tilt?: number;
  layer: 'back' | 'front';
  disabled?: boolean;
  variant?: HoopVariant;
}

function RimRing() {
  const S = SCALE;

  return (
    <View
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: RING_W * S,
        height: RING_H * S,
      }}
    >
      <View
        style={{
          position: 'absolute',
          left: -1.5 * S,
          top: -1.5 * S,
          width: (RING_W + 3) * S,
          height: (RING_H + 3) * S,
          borderRadius: (RING_H / 2 + 2) * S,
          backgroundColor: '#0E0504',
        }}
      />

      <View
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: RING_W * S,
          height: RING_H * S,
          borderRadius: (RING_H / 2) * S,
          backgroundColor: '#E2231A',
        }}
      />

      <View
        style={{
          position: 'absolute',
          left: 4 * S,
          top: 3 * S,
          width: (RING_W - 8) * S,
          height: 5 * S,
          borderRadius: 3 * S,
          backgroundColor: '#FF5E50',
          opacity: 0.88,
        }}
      />

      <View
        style={{
          position: 'absolute',
          left: 3 * S,
          bottom: 2 * S,
          width: (RING_W - 6) * S,
          height: 6 * S,
          borderRadius: 3 * S,
          backgroundColor: '#A1110D',
          opacity: 0.45,
        }}
      />

      <View
        style={{
          position: 'absolute',
          left: (RING_W - INNER_W) / 2 * S,
          top: (RING_H - INNER_H) / 2 * S,
          width: INNER_W * S,
          height: INNER_H * S,
          borderRadius: (INNER_H / 2) * S,
          backgroundColor: '#D9C8A1',
        }}
      />

      <View
        style={{
          position: 'absolute',
          left: ((RING_W - INNER_W) / 2 + 1) * S,
          top: ((RING_H - INNER_H) / 2 + 1) * S,
          width: (INNER_W - 2) * S,
          height: (INNER_H - 3) * S,
          borderRadius: ((INNER_H - 3) / 2) * S,
          backgroundColor: 'rgba(0,0,0,0.18)',
        }}
      />

      <View
        style={{
          position: 'absolute',
          left: ((RING_W - INNER_W) / 2 + 3) * S,
          top: ((RING_H - INNER_H) / 2 + 2) * S,
          width: (INNER_W - 6) * S,
          height: 2 * S,
          borderRadius: 1 * S,
          backgroundColor: 'rgba(255,255,255,0.18)',
        }}
      />
    </View>
  );
}

function BackHalf() {
  const S = SCALE;
  return (
    <View
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: RING_W * S,
        height: (RING_H / 2 + 3) * S,
        overflow: 'hidden',
      }}
    >
      <RimRing />
    </View>
  );
}

function FrontHalf() {
  const S = SCALE;
  return (
    <View
      style={{
        position: 'absolute',
        left: 0,
        top: (RING_H / 2 - 3) * S,
        width: RING_W * S,
        height: (RING_H / 2 + 6) * S,
        overflow: 'hidden',
      }}
    >
      <View style={{ position: 'absolute', top: -(RING_H / 2 - 3) * S, left: 0 }}>
        <RimRing />
      </View>
    </View>
  );
}

export default function Hoop({ x, y, tilt = 0, layer, disabled = false }: HoopProps) {
  const S = SCALE;
  const opacity = disabled ? 0.14 : 1;

  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: x * S,
        top: (y - RING_H / 2) * S,
        width: (RING_W + BOARD_W + 8) * S,
        height: (BOARD_H + NET_H + RING_H) * S,
        opacity,
        transform: [{ rotate: `${tilt}deg` }],
      }}
    >
      {layer === 'back' ? (
        <>
          <View
            style={{
              position: 'absolute',
              left: -BOARD_W * S,
              top: -56 * S,
              width: 54 * S,
              height: 24 * S,
              borderRadius: 6 * S,
              borderWidth: 1.2 * S,
              borderColor: '#B7AB8D',
              backgroundColor: 'rgba(255,248,229,0.78)',
            }}
          />
          <View
            style={{
              position: 'absolute',
              left: -BOARD_W * S,
              top: -18 * S,
              width: BOARD_W * S,
              height: BOARD_H * S,
              backgroundColor: '#FFF4DA',
              borderColor: '#C4B895',
              borderWidth: 1.4 * S,
              borderRadius: 2 * S,
            }}
          />
          <View
            style={{
              position: 'absolute',
              left: (-BOARD_W + 5) * S,
              top: 5 * S,
              width: SUPPORT_W * S,
              height: 3 * S,
              borderRadius: 1.5 * S,
              backgroundColor: '#69140E',
            }}
          />
          {[0, 1, 2, 3, 4].map((index) => (
            <View
              key={index}
              style={{
                position: 'absolute',
                left: (20 + index * 7) * S,
                top: 11 * S,
                width: 1.3 * S,
                height: NET_H * S,
                borderRadius: 1 * S,
                backgroundColor: '#FFFFFF',
                opacity: 0.72,
                transform: [{ rotate: `${index % 2 === 0 ? -14 : 14}deg` }],
              }}
            />
          ))}
          <BackHalf />
        </>
      ) : (
        <FrontHalf />
      )}
    </View>
  );
}
