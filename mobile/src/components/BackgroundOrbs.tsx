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
    overflow: 'hidden',
  },
  orb: {
    position: 'absolute',
    borderRadius: 999,
    opacity: 0.2,
  },
  topOrb: {
    width: 220,
    height: 220,
    backgroundColor: palette.violet,
    top: -40,
    right: -40,
  },
  midOrb: {
    width: 240,
    height: 240,
    backgroundColor: palette.aqua,
    top: '25%',
    left: -90,
  },
  bottomOrb: {
    width: 280,
    height: 280,
    backgroundColor: palette.coral,
    bottom: -120,
    right: -70,
  },
});
