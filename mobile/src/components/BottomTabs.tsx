import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { palette, radius, shadow, spacing } from '../theme';
import { TabKey } from '../types';

type BottomTabsProps = {
  activeTab: TabKey;
  onChange: (tab: TabKey) => void;
};

const tabs: { key: TabKey; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'home', label: 'Home', icon: 'home-outline' },
  { key: 'services', label: 'Browse', icon: 'grid-outline' },
  { key: 'assistant', label: 'Copilot', icon: 'sparkles-outline' },
  { key: 'orders', label: 'Orders', icon: 'receipt-outline' },
  { key: 'profile', label: 'Account', icon: 'person-outline' },
];

export function BottomTabs({ activeTab, onChange }: BottomTabsProps) {
  return (
    <View style={styles.frame}>
      <View style={styles.shell}>
        {tabs.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <Pressable key={tab.key} onPress={() => onChange(tab.key)} style={styles.tab}>
              <View style={[styles.iconWrap, active ? styles.iconWrapActive : null]}>
                <Ionicons color={active ? '#ffffff' : palette.inkMuted} name={tab.icon} size={20} />
              </View>
              <Text style={[styles.label, active ? styles.labelActive : null]}>{tab.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    backgroundColor: 'rgba(247,243,234,0.96)',
  },
  shell: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: palette.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: palette.line,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    ...shadow.soft,
  },
  tab: {
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.surfaceMuted,
  },
  iconWrapActive: {
    backgroundColor: palette.mint,
  },
  label: {
    color: palette.inkMuted,
    fontSize: 11,
    fontWeight: '700',
  },
  labelActive: {
    color: palette.ink,
  },
});
