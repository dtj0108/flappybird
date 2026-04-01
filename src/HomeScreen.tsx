import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, SCREEN } from './constants';

interface HomeScreenProps {
  onSelect: (game: string) => void;
}

export default function HomeScreen({ onSelect }: HomeScreenProps) {
  return (
    <View style={styles.container}>
      {/* Background gradient effect */}
      <View style={styles.bgTop} />
      <View style={styles.bgBottom} />

      {/* Title */}
      <View style={styles.titleArea}>
        <Text style={styles.titleSmall}>Welcome to</Text>
        <Text style={styles.title}>Flappy Games</Text>
      </View>

      {/* Game buttons */}
      <View style={styles.buttons}>
        <TouchableOpacity
          style={styles.gameButton}
          onPress={() => onSelect('flappybird')}
          activeOpacity={0.8}
        >
          <View style={[styles.gameIcon, { backgroundColor: '#4EC0CA' }]}>
            {/* Mini bird */}
            <View style={{ position: 'absolute', left: 14, top: 12, width: 20, height: 20, borderRadius: 10, backgroundColor: '#F8C83C' }} />
            <View style={{ position: 'absolute', left: 10, top: 14, width: 14, height: 14, borderRadius: 7, backgroundColor: '#F8C83C' }} />
            <View style={{ position: 'absolute', left: 7, top: 16, width: 10, height: 10, borderRadius: 5, backgroundColor: '#F8C83C' }} />
            <View style={{ position: 'absolute', left: 24, top: 14, width: 10, height: 10, borderRadius: 5, backgroundColor: '#FFF' }} />
            <View style={{ position: 'absolute', left: 27, top: 16, width: 5, height: 6, borderRadius: 3, backgroundColor: '#383838' }} />
            <View style={{ position: 'absolute', left: 31, top: 18, width: 8, height: 3, borderRadius: 1.5, backgroundColor: '#EC5134' }} />
            {/* Pipe */}
            <View style={{ position: 'absolute', right: 6, top: 0, width: 8, height: 16, backgroundColor: '#74BF2E', borderRadius: 1 }} />
            <View style={{ position: 'absolute', right: 6, bottom: 0, width: 8, height: 14, backgroundColor: '#74BF2E', borderRadius: 1 }} />
          </View>
          <Text style={styles.gameName}>Flappy Bird</Text>
          <Text style={styles.gameDesc}>The classic</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.gameButton}
          onPress={() => onSelect('flappydunk')}
          activeOpacity={0.8}
        >
          <View style={[styles.gameIcon, { backgroundColor: '#FF8C42' }]}>
            {/* Basketball */}
            <View style={{ position: 'absolute', left: 14, top: 10, width: 22, height: 22, borderRadius: 11, backgroundColor: '#FF6B2B' }} />
            <View style={{ position: 'absolute', left: 16, top: 12, width: 18, height: 18, borderRadius: 9, backgroundColor: '#FF8C42', borderWidth: 1.5, borderColor: '#CC4400' }} />
            <View style={{ position: 'absolute', left: 24, top: 12, width: 1.5, height: 18, backgroundColor: '#CC4400' }} />
            <View style={{ position: 'absolute', left: 16, top: 20, width: 18, height: 1.5, backgroundColor: '#CC4400' }} />
            {/* Hoop */}
            <View style={{ position: 'absolute', right: 4, bottom: 8, width: 14, height: 3, backgroundColor: '#D44020', borderRadius: 1.5 }} />
            <View style={{ position: 'absolute', right: 4, bottom: 4, width: 1.5, height: 6, backgroundColor: '#FFF' }} />
            <View style={{ position: 'absolute', right: 16, bottom: 4, width: 1.5, height: 6, backgroundColor: '#FFF' }} />
          </View>
          <Text style={styles.gameName}>Flappy Dunk</Text>
          <Text style={styles.gameDesc}>Swish it!</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1A2E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bgTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '40%',
    backgroundColor: '#0F3460',
  },
  bgBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '20%',
    backgroundColor: '#DFCE8E',
  },
  titleArea: {
    alignItems: 'center',
    marginBottom: 50,
  },
  titleSmall: {
    fontSize: 16,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.6)',
    marginBottom: 4,
  },
  title: {
    fontSize: 42,
    fontWeight: '900',
    color: '#FFFFFF',
    textShadowColor: '#000',
    textShadowOffset: { width: 2, height: 3 },
    textShadowRadius: 0,
    letterSpacing: 1,
  },
  buttons: {
    flexDirection: 'row',
    gap: 16,
    paddingHorizontal: 20,
  },
  gameButton: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    borderWidth: 3,
    borderColor: COLORS.panelBorder,
  },
  gameButtonLocked: {
    opacity: 0.7,
  },
  gameIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
  },
  gameName: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.scoreOutline,
    marginBottom: 2,
  },
  gameDesc: {
    fontSize: 12,
    fontWeight: '600',
    color: '#999',
  },
});
