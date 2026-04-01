import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
} from 'react-native';
import { BIRD_SKINS, BirdSkin, PlayerStats } from '../birds';
import { COLORS, SCREEN } from '../constants';

interface BirdSelectorProps {
  stats: PlayerStats;
  selectedId: string;
  onSelect: (id: string) => void;
}

function MiniBird({ skin, locked }: { skin: BirdSkin; locked: boolean }) {
  const c = locked ? '#555' : skin.body;
  // Same overlapping-circles teardrop as the game bird, scaled to ~46x28 → fit in 48x30
  const dot = (l: number, t: number, d: number) => (
    <View style={{ position: 'absolute', left: l, top: t, width: d, height: d, borderRadius: d / 2, backgroundColor: c }} />
  );
  return (
    <View style={{ width: 48, height: 30, marginBottom: 4 }}>
      {locked ? (
        <View style={{ width: 48, height: 30, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: '#555', alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontSize: 16, fontWeight: '900', color: '#999' }}>?</Text>
          </View>
        </View>
      ) : (
        <>
          {/* Body teardrop */}
          {dot(14, 1, 26)}
          {dot(8, 4, 22)}
          {dot(10, 7, 19)}
          {dot(4, 7, 15)}
          {dot(1, 9, 11)}
          {/* Beak */}
          <View style={{ position: 'absolute', right: 1, top: 12, width: 10, height: 4, borderRadius: 2, backgroundColor: skin.beakTop, zIndex: 0 }} />
          <View style={{ position: 'absolute', right: 2, top: 16, width: 8, height: 3, borderRadius: 2, backgroundColor: skin.beakBottom, zIndex: 0 }} />
          {/* Belly */}
          <View style={{ position: 'absolute', left: 16, top: 15, width: 16, height: 10, borderRadius: 5, backgroundColor: skin.belly, zIndex: 3 }} />
          {/* Wing */}
          <View style={{ position: 'absolute', left: 6, top: 11, width: 12, height: 8, backgroundColor: skin.wing, borderTopLeftRadius: 3, borderTopRightRadius: 5, borderBottomLeftRadius: 5, borderBottomRightRadius: 2, zIndex: 4 }} />
          {/* Eye */}
          <View style={{ position: 'absolute', right: 10, top: 3, width: 13, height: 13, borderRadius: 6.5, backgroundColor: skin.eyeWhite, zIndex: 5 }} />
          <View style={{ position: 'absolute', right: 10, top: 7, width: 6, height: 7, borderRadius: 3.5, backgroundColor: skin.eyePupil, zIndex: 6 }} />
          <View style={{ position: 'absolute', right: 15, top: 5, width: 3, height: 3, borderRadius: 1.5, backgroundColor: '#FFF', zIndex: 7 }} />
        </>
      )}
    </View>
  );
}

function BirdCard({
  skin,
  locked,
  selected,
  onPress,
}: {
  skin: BirdSkin;
  locked: boolean;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      style={[
        styles.card,
        selected && styles.cardSelected,
        locked && styles.cardLocked,
      ]}
      onPress={onPress}
      activeOpacity={locked ? 1 : 0.7}
      disabled={locked}
    >
      <MiniBird skin={skin} locked={locked} />

      <Text style={[styles.cardName, locked && styles.cardNameLocked]}>
        {skin.name}
      </Text>

      {locked && (
        <Text style={styles.cardUnlock}>{skin.unlockDesc}</Text>
      )}

      {selected && !locked && (
        <View style={styles.equippedBadge}>
          <Text style={styles.equippedText}>ON</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

export default function BirdSelector({
  stats,
  selectedId,
  onSelect,
}: BirdSelectorProps) {
  const [visible, setVisible] = useState(false);
  const unlockedCount = BIRD_SKINS.filter((b) => b.check(stats)).length;

  return (
    <>
      {/* Button on title screen */}
      <TouchableOpacity
        style={styles.pickerButton}
        onPress={() => setVisible(true)}
        activeOpacity={0.7}
      >
        <Text style={styles.pickerButtonText}>Bird Picker</Text>
        <Text style={styles.pickerCount}>
          {unlockedCount}/{BIRD_SKINS.length}
        </Text>
      </TouchableOpacity>

      {/* Modal */}
      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={() => setVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Bird Picker</Text>
              <TouchableOpacity
                onPress={() => setVisible(false)}
                style={styles.closeButton}
              >
                <Text style={styles.closeText}>X</Text>
              </TouchableOpacity>
            </View>

            {/* Stats bar */}
            <View style={styles.statsBar}>
              <Text style={styles.statItem}>
                Total: {stats.totalScore}
              </Text>
              <Text style={styles.statItem}>
                Best: {stats.bestScore}
              </Text>
              <Text style={styles.statItem}>
                Games: {stats.gamesPlayed}
              </Text>
            </View>

            {/* Bird grid */}
            <ScrollView
              style={styles.gridScroll}
              contentContainerStyle={styles.grid}
              showsVerticalScrollIndicator={false}
            >
              {BIRD_SKINS.map((skin) => {
                const locked = !skin.check(stats);
                const selected = skin.id === selectedId;
                return (
                  <BirdCard
                    key={skin.id}
                    skin={skin}
                    locked={locked}
                    selected={selected}
                    onPress={() => {
                      if (!locked) {
                        onSelect(skin.id);
                      }
                    }}
                  />
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  // ── Picker button (on title screen) ──
  pickerButton: {
    backgroundColor: COLORS.buttonGreen,
    borderWidth: 3,
    borderColor: COLORS.buttonBorder,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 6,
  },
  pickerButtonText: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.white,
    textShadowColor: COLORS.buttonGreenDark,
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 0,
  },
  pickerCount: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.white,
    opacity: 0.8,
  },

  // ── Modal ──
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: SCREEN.width * 0.88,
    maxHeight: SCREEN.height * 0.72,
    backgroundColor: COLORS.panelBg,
    borderRadius: 12,
    borderWidth: 3,
    borderColor: COLORS.panelBorder,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.panelInner,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.scoreOutline,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#D44020',
    borderWidth: 2,
    borderColor: COLORS.buttonBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.white,
  },

  // ── Stats bar ──
  statsBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(0,0,0,0.08)',
  },
  statItem: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.scoreOutline,
  },

  // ── Grid ──
  gridScroll: {
    maxHeight: SCREEN.height * 0.52,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 10,
    gap: 10,
    justifyContent: 'center',
  },

  // ── Card ──
  card: {
    width: (SCREEN.width * 0.88 - 50) / 3,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 2,
    borderColor: COLORS.panelInner,
    paddingVertical: 12,
    alignItems: 'center',
  },
  cardSelected: {
    borderColor: COLORS.buttonGreen,
    borderWidth: 3,
    backgroundColor: '#F0FFF0',
  },
  cardLocked: {
    backgroundColor: '#E8E0D0',
    opacity: 0.75,
  },


  // ── Text ──
  cardName: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.scoreOutline,
    textAlign: 'center',
  },
  cardNameLocked: {
    color: '#888',
  },
  cardUnlock: {
    fontSize: 9,
    fontWeight: '600',
    color: '#999',
    textAlign: 'center',
    marginTop: 2,
    paddingHorizontal: 4,
  },
  equippedBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: COLORS.buttonGreen,
    borderRadius: 6,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  equippedText: {
    fontSize: 8,
    fontWeight: '900',
    color: COLORS.white,
  },
});
