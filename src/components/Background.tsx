import React from 'react';
import { View, StyleSheet } from 'react-native';
import { COLORS, SCREEN, GROUND_TOP, SCALE } from '../constants';

interface BackgroundProps {
  isNight: boolean;
}

export default function Background({ isNight }: BackgroundProps) {
  const skyColor = isNight ? COLORS.skyNight : COLORS.skyDay;
  const skyUpperColor = isNight ? COLORS.skyNightUpper : COLORS.skyDay;

  return (
    <View style={[styles.container, { backgroundColor: skyColor }]}>
      {/* Gradient effect - upper sky slightly different */}
      <View
        style={[
          styles.upperSky,
          {
            backgroundColor: skyUpperColor,
            height: SCREEN.height * 0.3,
          },
        ]}
      />
      {/* Cityscape silhouette */}
      <View style={[styles.cityContainer, { bottom: GROUND_TOP * SCALE }]}>
        {/* Buildings */}
        {[
          { left: 10, width: 30, height: 40 },
          { left: 35, width: 20, height: 55 },
          { left: 50, width: 25, height: 35 },
          { left: 80, width: 15, height: 60 },
          { left: 100, width: 35, height: 45 },
          { left: 140, width: 20, height: 30 },
          { left: 165, width: 25, height: 50 },
          { left: 195, width: 30, height: 38 },
          { left: 230, width: 20, height: 55 },
          { left: 255, width: 25, height: 42 },
          { left: 285, width: 30, height: 35 },
          { left: 320, width: 20, height: 48 },
          { left: 345, width: 25, height: 52 },
          { left: 375, width: 30, height: 30 },
        ].map((b, i) => (
          <View
            key={i}
            style={[
              styles.building,
              {
                left: b.left * (SCREEN.width / 400),
                width: b.width * (SCREEN.width / 400),
                height: b.height * (SCREEN.width / 400),
                backgroundColor: isNight ? '#0A2A3A' : '#5CB85C',
                opacity: isNight ? 0.5 : 0.3,
              },
            ]}
          />
        ))}
        {/* Bushes / tree line */}
        <View
          style={[
            styles.treeLine,
            {
              backgroundColor: isNight ? '#0A3A2A' : '#4AA84A',
              opacity: isNight ? 0.4 : 0.25,
              height: 20 * (SCREEN.width / 400),
            },
          ]}
        />
      </View>
      {/* Clouds (day only) */}
      {!isNight && (
        <>
          <View style={[styles.cloud, { left: '10%', top: '15%' }]} />
          <View style={[styles.cloud, { left: '55%', top: '22%' }]} />
          <View style={[styles.cloud, { left: '80%', top: '12%' }]} />
        </>
      )}
      {/* Stars (night only) */}
      {isNight &&
        [
          { left: '8%', top: '8%' },
          { left: '22%', top: '15%' },
          { left: '45%', top: '5%' },
          { left: '65%', top: '18%' },
          { left: '85%', top: '10%' },
          { left: '35%', top: '25%' },
          { left: '75%', top: '8%' },
        ].map((pos, i) => (
          <View
            key={i}
            style={[
              styles.star,
              { left: pos.left as any, top: pos.top as any },
            ]}
          />
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  upperSky: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  cityContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 80,
  },
  building: {
    position: 'absolute',
    bottom: 20,
    borderTopLeftRadius: 2,
    borderTopRightRadius: 2,
  },
  treeLine: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  cloud: {
    position: 'absolute',
    width: 50,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    opacity: 0.6,
  },
  star: {
    position: 'absolute',
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#FFFFFF',
    opacity: 0.7,
  },
});
