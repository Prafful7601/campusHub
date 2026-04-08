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
        eyebrow="Profile"
        title="Built for campus rhythm."
        subtitle="Wallet, campus context, and shortcuts to the things students repeat most."
      />

      {!accessToken ? (
        <LoginScreen
          error={authError}
          isAuthenticating={isAuthenticating}
          onLogin={onLogin}
        />
      ) : (
        <ShellCard>
          <Text style={styles.studentName}>{sessionUser?.fullName ?? 'Campus user'}</Text>
          <Text style={styles.studentMeta}>
            {data.selectedCampus.name} · {profile?.zone?.name ?? 'Campus'} · {sessionUser?.email}
          </Text>
          <View style={styles.walletStrip}>
            <Text style={styles.walletLabel}>Campus wallet</Text>
            <Text style={styles.walletAmount}>
              ₹{data.wallet?.balance ?? '0.00'}
            </Text>
          </View>
          <Pressable onPress={onLogout} style={styles.logoutButton}>
            <Text style={styles.logoutButtonText}>Sign out</Text>
          </Pressable>
        </ShellCard>
      )}

      <ShellCard>
        <Text style={styles.blockTitle}>Shortcuts</Text>
        <View style={styles.shortcutList}>
          <Pressable style={styles.shortcutButton}>
            <Text style={styles.shortcutTitle}>Reorder essentials</Text>
            <Text style={styles.shortcutMeta}>Hostel store in one tap</Text>
          </Pressable>
          <Pressable style={styles.shortcutButton}>
            <Text style={styles.shortcutTitle}>Open doctor schedule</Text>
            <Text style={styles.shortcutMeta}>See live queue lengths</Text>
          </Pressable>
          <Pressable style={styles.shortcutButton}>
            <Text style={styles.shortcutTitle}>Print previous document</Text>
            <Text style={styles.shortcutMeta}>Fast repeat print run</Text>
          </Pressable>
        </View>
      </ShellCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  studentName: {
    color: palette.cloud,
    fontSize: 24,
    fontWeight: '800',
  },
  studentMeta: {
    color: palette.cloudMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  walletStrip: {
    marginTop: spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: radius.md,
    padding: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  walletLabel: {
    color: palette.cloudMuted,
    fontSize: 13,
  },
  walletAmount: {
    color: palette.mint,
    fontSize: 20,
    fontWeight: '800',
  },
  logoutButton: {
    alignSelf: 'flex-start',
    marginTop: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: palette.line,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  logoutButtonText: {
    color: palette.cloud,
    fontWeight: '700',
  },
  blockTitle: {
    color: palette.cloud,
    fontSize: 18,
    fontWeight: '800',
  },
  shortcutList: {
    gap: spacing.md,
  },
  shortcutButton: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: palette.line,
    padding: spacing.md,
    backgroundColor: 'rgba(255,255,255,0.03)',
    gap: 4,
  },
  shortcutTitle: {
    color: palette.cloud,
    fontSize: 15,
    fontWeight: '700',
  },
  shortcutMeta: {
    color: palette.cloudMuted,
    fontSize: 13,
  },
});
