import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { palette, radius, spacing } from '../theme';
import { TabKey } from '../types';

type BottomTabsProps = {
  activeTab: TabKey;
  onChange: (tab: TabKey) => void;
};

const tabs: { key: TabKey; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'home', label: 'Home', icon: 'home-outline' },
  { key: 'services', label: 'Services', icon: 'grid-outline' },
  { key: 'assistant', label: 'Copilot', icon: 'sparkles-outline' },
  { key: 'orders', label: 'Orders', icon: 'receipt-outline' },
  { key: 'profile', label: 'Profile', icon: 'person-outline' },
];

export function BottomTabs({ activeTab, onChange }: BottomTabsProps) {
  return (
    <View style={styles.shell}>
      {tabs.map((tab) => {
        const active = activeTab === tab.key;
        return (
          <Pressable key={tab.key} onPress={() => onChange(tab.key)} style={styles.tab}>
            <View style={[styles.iconWrap, active ? styles.iconWrapActive : null]}>
              <Ionicons color={active ? palette.ink : palette.cloud} name={tab.icon} size={20} />
            </View>
            <Text style={[styles.label, active ? styles.labelActive : null]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: 'rgba(12, 27, 36, 0.96)',
    borderTopWidth: 1,
    borderTopColor: palette.line,
  },
  tab: {
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: {
    backgroundColor: palette.mint,
  },
  label: {
    color: palette.cloudMuted,
    fontSize: 11,
    fontWeight: '600',
  },
  labelActive: {
    color: palette.cloud,
  },
});
