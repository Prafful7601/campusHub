import { StyleSheet, View } from 'react-native';
import { palette } from '../theme';

export function BackgroundOrbs() {
  return (
    <View pointerEvents="none" style={styles.wrapper}>
      <View style={[styles.orb, styles.topOrb]} />
      <View style={[styles.orb, styles.midOrb]} />
      <View style={[styles.orb, styles.bottomOrb]} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: palette.canvas,
    overflow: 'hidden',
  },
  orb: {
    position: 'absolute',
    borderRadius: 999,
    opacity: 0.55,
  },
  topOrb: {
    width: 260,
    height: 260,
    backgroundColor: '#fff1bf',
    top: -70,
    right: -60,
  },
  midOrb: {
    width: 240,
    height: 240,
    backgroundColor: '#dff6e8',
    top: '24%',
    left: -110,
  },
  bottomOrb: {
    width: 280,
    height: 280,
    backgroundColor: '#ffe3d5',
    bottom: -130,
    right: -80,
  },
});
