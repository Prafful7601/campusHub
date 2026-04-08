import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ShellCard } from '../components/ShellCard';
import { palette, radius, spacing } from '../theme';

type LoginScreenProps = {
  onLogin: (email: string, password: string) => Promise<void>;
  isAuthenticating: boolean;
  error: string | null;
};

export function LoginScreen({ onLogin, isAuthenticating, error }: LoginScreenProps) {
  const [email, setEmail] = useState('student@campushub.test');
  const [password, setPassword] = useState('CampusHub@123');

  return (
    <ShellCard style={styles.card}>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>Demo checkout</Text>
      </View>
      <Text style={styles.title}>Sign in to place live orders</Text>
      <Text style={styles.subtitle}>
        Browse freely in demo mode, or use the seeded student account below to pay with the campus wallet.
      </Text>

      <View style={styles.field}>
        <Text style={styles.label}>Email</Text>
        <TextInput
          autoCapitalize="none"
          onChangeText={setEmail}
          placeholder="Email"
          placeholderTextColor={palette.inkMuted}
          style={styles.input}
          value={email}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Password</Text>
        <TextInput
          autoCapitalize="none"
          onChangeText={setPassword}
          placeholder="Password"
          placeholderTextColor={palette.inkMuted}
          secureTextEntry
          style={styles.input}
          value={password}
        />
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <Pressable disabled={isAuthenticating} onPress={() => onLogin(email, password)} style={styles.button}>
        <Text style={styles.buttonText}>{isAuthenticating ? 'Signing in...' : 'Use demo account'}</Text>
      </Pressable>

      <Text style={styles.caption}>student@campushub.test / CampusHub@123</Text>
    </ShellCard>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: '#e3f7ea',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
  },
  badgeText: {
    color: palette.mint,
    fontSize: 12,
    fontWeight: '800',
  },
  title: {
    color: palette.ink,
    fontSize: 22,
    fontWeight: '800',
  },
  subtitle: {
    color: palette.inkMuted,
    fontSize: 14,
    lineHeight: 21,
  },
  field: {
    gap: 8,
  },
  label: {
    color: palette.inkSoft,
    fontSize: 13,
    fontWeight: '700',
  },
  input: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: palette.line,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    color: palette.ink,
    backgroundColor: palette.surfaceMuted,
    fontSize: 15,
  },
  button: {
    backgroundColor: palette.mint,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
    alignItems: 'center',
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: 15,
  },
  caption: {
    color: palette.inkMuted,
    fontSize: 12,
  },
  errorText: {
    color: palette.danger,
    fontSize: 13,
    fontWeight: '700',
  },
});
