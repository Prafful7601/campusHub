import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Screen } from '../components/Screen';
import { SectionHeader } from '../components/SectionHeader';
import { ShellCard } from '../components/ShellCard';
import { LoginScreen } from './LoginScreen';
import { palette, radius, spacing } from '../theme';
import { CampusHubData, SessionUser, UserProfile } from '../types';

type ProfileScreenProps = {
  data: CampusHubData;
  accessToken: string | null;
  sessionUser: SessionUser | null;
  profile: UserProfile | null;
  onLogin: (email: string, password: string) => Promise<void>;
  onLogout: () => void;
  authError: string | null;
  isAuthenticating: boolean;
};

const shortcuts = [
  {
    title: 'Reorder essentials',
    subtitle: 'Quick repeat hostel store basket',
    icon: 'refresh-outline' as const,
  },
  {
    title: 'Check doctor queue',
    subtitle: 'See who is available right now',
    icon: 'medkit-outline' as const,
  },
  {
    title: 'Repeat last print job',
    subtitle: 'Fast turnaround for assignments',
    icon: 'print-outline' as const,
  },
];

export function ProfileScreen({
  data,
  accessToken,
  sessionUser,
  profile,
  onLogin,
  onLogout,
  authError,
  isAuthenticating,
}: ProfileScreenProps) {
  return (
    <Screen>
      <SectionHeader
        eyebrow="Account"
        title="Wallet, shortcuts, and campus identity."
        subtitle="This area is now cleaner and more utility-focused, closer to the account pages used in high-frequency commerce apps."
      />

      {!accessToken ? (
        <LoginScreen error={authError} isAuthenticating={isAuthenticating} onLogin={onLogin} />
      ) : (
        <ShellCard style={styles.heroCard}>
          <View style={styles.heroTop}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{(sessionUser?.fullName ?? 'C').slice(0, 1)}</Text>
            </View>
            <View style={styles.heroMeta}>
              <Text style={styles.studentName}>{sessionUser?.fullName ?? 'Campus user'}</Text>
              <Text style={styles.studentMeta}>{sessionUser?.email}</Text>
              <Text style={styles.studentMeta}>
                {data.selectedCampus.name + ' - ' + (profile?.zone?.name ?? 'Campus zone')}
              </Text>
            </View>
          </View>

          <View style={styles.walletCard}>
            <View>
              <Text style={styles.walletLabel}>Campus wallet balance</Text>
              <Text style={styles.walletAmount}>Rs {data.wallet?.balance ?? '0.00'}</Text>
            </View>
            <Ionicons color={palette.amber} name="wallet-outline" size={24} />
          </View>

          <Pressable onPress={onLogout} style={styles.logoutButton}>
            <Text style={styles.logoutButtonText}>Sign out</Text>
          </Pressable>
        </ShellCard>
      )}

      <SectionHeader title="Shortcuts" subtitle="The account screen should help you get somewhere fast, not just show profile text." />
      {shortcuts.map((shortcut) => (
        <ShellCard key={shortcut.title}>
          <View style={styles.shortcutRow}>
            <View style={styles.shortcutIcon}>
              <Ionicons color={palette.ink} name={shortcut.icon} size={18} />
            </View>
            <View style={styles.shortcutText}>
              <Text style={styles.shortcutTitle}>{shortcut.title}</Text>
              <Text style={styles.shortcutMeta}>{shortcut.subtitle}</Text>
            </View>
            <Ionicons color={palette.inkMuted} name="chevron-forward" size={18} />
          </View>
        </ShellCard>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    gap: spacing.md,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: radius.pill,
    backgroundColor: palette.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '800',
  },
  heroMeta: {
    flex: 1,
    gap: 3,
  },
  studentName: {
    color: palette.ink,
    fontSize: 24,
    fontWeight: '800',
  },
  studentMeta: {
    color: palette.inkMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  walletCard: {
    backgroundColor: '#1b8f53',
    borderRadius: radius.lg,
    padding: spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  walletLabel: {
    color: '#daf4e4',
    fontSize: 13,
    fontWeight: '700',
  },
  walletAmount: {
    color: '#ffffff',
    fontSize: 28,
    fontWeight: '800',
    marginTop: 4,
  },
  logoutButton: {
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    backgroundColor: palette.surfaceMuted,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  logoutButtonText: {
    color: palette.ink,
    fontWeight: '800',
  },
  shortcutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  shortcutIcon: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    backgroundColor: palette.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shortcutText: {
    flex: 1,
    gap: 4,
  },
  shortcutTitle: {
    color: palette.ink,
    fontSize: 15,
    fontWeight: '800',
  },
  shortcutMeta: {
    color: palette.inkMuted,
    fontSize: 13,
  },
});
