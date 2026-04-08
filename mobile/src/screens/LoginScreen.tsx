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
    <ShellCard>
      <Text style={styles.title}>Sign in to order for real</Text>
      <Text style={styles.subtitle}>
        Use the seeded demo student account or replace these credentials with a registered user.
      </Text>
      <TextInput
        autoCapitalize="none"
        onChangeText={setEmail}
        placeholder="Email"
        placeholderTextColor={palette.cloudMuted}
        style={styles.input}
        value={email}
      />
      <TextInput
        autoCapitalize="none"
        onChangeText={setPassword}
        placeholder="Password"
        placeholderTextColor={palette.cloudMuted}
        secureTextEntry
        style={styles.input}
        value={password}
      />
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
      <Pressable disabled={isAuthenticating} onPress={() => onLogin(email, password)} style={styles.button}>
        <Text style={styles.buttonText}>
          {isAuthenticating ? 'Signing in...' : 'Sign in with demo account'}
        </Text>
      </Pressable>
      <Text style={styles.caption}>Demo user: student@campushub.test / CampusHub@123</Text>
    </ShellCard>
  );
}

const styles = StyleSheet.create({
  title: {
    color: palette.cloud,
    fontSize: 20,
    fontWeight: '800',
  },
  subtitle: {
    color: palette.cloudMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  input: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: palette.line,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    color: palette.cloud,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  button: {
    backgroundColor: palette.mint,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    alignSelf: 'flex-start',
  },
  buttonText: {
    color: palette.ink,
    fontWeight: '800',
  },
  caption: {
    color: palette.cloudMuted,
    fontSize: 12,
  },
  errorText: {
    color: palette.coral,
    fontSize: 13,
    fontWeight: '600',
  },
});
