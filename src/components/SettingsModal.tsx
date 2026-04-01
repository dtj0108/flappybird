import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
} from 'react-native';
import { COLORS, SCREEN } from '../constants';

export interface GameSettings {
  speed: number;       // multiplier: 0.5 – 2.0
  pipeDistance: number; // multiplier: 0.5 – 1.5 (lower = closer)
  pipeGap: number;     // multiplier: 0.6 – 1.4 (lower = tighter gap)
}

export const DEFAULT_SETTINGS: GameSettings = {
  speed: 1.0,
  pipeDistance: 1.0,
  pipeGap: 1.0,
};

interface SettingsModalProps {
  visible: boolean;
  onClose: () => void;
  settings: GameSettings;
  onChange: (s: GameSettings) => void;
}

const PRESETS: { name: string; settings: GameSettings }[] = [
  { name: 'Easy',   settings: { speed: 0.7, pipeDistance: 1.3, pipeGap: 1.3 } },
  { name: 'Normal', settings: { speed: 1.0, pipeDistance: 1.0, pipeGap: 1.0 } },
  { name: 'Hard',   settings: { speed: 1.3, pipeDistance: 0.75, pipeGap: 0.8 } },
  { name: 'Insane', settings: { speed: 1.7, pipeDistance: 0.6, pipeGap: 0.65 } },
];

function Slider({
  label,
  value,
  min,
  max,
  step,
  format,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  format: (v: number) => string;
  onChange: (v: number) => void;
}) {
  const decrease = () => onChange(Math.max(min, +(value - step).toFixed(2)));
  const increase = () => onChange(Math.min(max, +(value + step).toFixed(2)));
  const pct = ((value - min) / (max - min)) * 100;

  return (
    <View style={sliderStyles.row}>
      <Text style={sliderStyles.label}>{label}</Text>
      <View style={sliderStyles.controls}>
        <TouchableOpacity onPress={decrease} style={sliderStyles.btn}>
          <Text style={sliderStyles.btnText}>-</Text>
        </TouchableOpacity>
        <View style={sliderStyles.track}>
          <View style={[sliderStyles.fill, { width: `${pct}%` }]} />
        </View>
        <TouchableOpacity onPress={increase} style={sliderStyles.btn}>
          <Text style={sliderStyles.btnText}>+</Text>
        </TouchableOpacity>
        <Text style={sliderStyles.value}>{format(value)}</Text>
      </View>
    </View>
  );
}

export default function SettingsModal({ visible, onClose, settings, onChange }: SettingsModalProps) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Settings</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeText}>X</Text>
            </TouchableOpacity>
          </View>

          {/* Presets */}
          <View style={styles.presets}>
            {PRESETS.map((p) => {
              const active =
                settings.speed === p.settings.speed &&
                settings.pipeDistance === p.settings.pipeDistance &&
                settings.pipeGap === p.settings.pipeGap;
              return (
                <TouchableOpacity
                  key={p.name}
                  style={[styles.presetBtn, active && styles.presetActive]}
                  onPress={() => onChange(p.settings)}
                >
                  <Text style={[styles.presetText, active && styles.presetTextActive]}>
                    {p.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Sliders */}
          <View style={styles.sliders}>
            <Slider
              label="Speed"
              value={settings.speed}
              min={0.5}
              max={2.0}
              step={0.1}
              format={(v) => `${Math.round(v * 100)}%`}
              onChange={(v) => onChange({ ...settings, speed: v })}
            />
            <Slider
              label="Pipe Spacing"
              value={settings.pipeDistance}
              min={0.5}
              max={1.5}
              step={0.1}
              format={(v) => v < 0.8 ? 'Close' : v > 1.2 ? 'Far' : 'Normal'}
              onChange={(v) => onChange({ ...settings, pipeDistance: v })}
            />
            <Slider
              label="Gap Size"
              value={settings.pipeGap}
              min={0.5}
              max={1.4}
              step={0.1}
              format={(v) => v < 0.8 ? 'Tight' : v > 1.2 ? 'Wide' : 'Normal'}
              onChange={(v) => onChange({ ...settings, pipeGap: v })}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    width: SCREEN.width * 0.88,
    backgroundColor: COLORS.panelBg,
    borderRadius: 12,
    borderWidth: 3,
    borderColor: COLORS.panelBorder,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.panelInner,
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.scoreOutline,
  },
  closeBtn: {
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
  presets: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  presetBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: COLORS.panelInner,
    backgroundColor: '#FFFFFF',
  },
  presetActive: {
    borderColor: COLORS.buttonGreen,
    backgroundColor: '#E8F8E0',
  },
  presetText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.scoreOutline,
  },
  presetTextActive: {
    color: COLORS.buttonGreenDark,
  },
  sliders: {
    paddingHorizontal: 16,
    paddingBottom: 20,
    gap: 14,
  },
});

const sliderStyles = StyleSheet.create({
  row: {
    gap: 4,
  },
  label: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.scoreOutline,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  btn: {
    width: 30,
    height: 30,
    borderRadius: 6,
    backgroundColor: COLORS.buttonGreen,
    borderWidth: 2,
    borderColor: COLORS.buttonBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.white,
    marginTop: -2,
  },
  track: {
    flex: 1,
    height: 10,
    borderRadius: 5,
    backgroundColor: 'rgba(0,0,0,0.12)',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: COLORS.buttonGreen,
    borderRadius: 5,
  },
  value: {
    width: 50,
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.scoreOutline,
    textAlign: 'right',
  },
});
