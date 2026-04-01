import React, { useState } from 'react';
import { StatusBar } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import HomeScreen from './src/HomeScreen';
import Game from './src/Game';
import GameDunk from './src/GameDunk';

export default function App() {
  const [screen, setScreen] = useState<'home' | 'flappybird' | 'flappydunk'>('home');

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar hidden />
      {screen === 'home' && (
        <HomeScreen onSelect={(game) => setScreen(game as any)} />
      )}
      {screen === 'flappybird' && (
        <Game onBack={() => setScreen('home')} />
      )}
      {screen === 'flappydunk' && (
        <GameDunk onBack={() => setScreen('home')} />
      )}
    </GestureHandlerRootView>
  );
}
