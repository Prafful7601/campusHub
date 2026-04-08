import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Screen } from '../components/Screen';
import { SectionHeader } from '../components/SectionHeader';
import { ShellCard } from '../components/ShellCard';
import { assistantStarters } from '../data/mockData';
import { generateAssistantReply } from '../lib/assistant';
import { palette, radius, spacing } from '../theme';
import { AssistantMessage, CampusHubData } from '../types';

type AssistantScreenProps = {
  data: CampusHubData;
};

export function AssistantScreen({ data }: AssistantScreenProps) {
  const [messages, setMessages] = useState<AssistantMessage[]>(assistantStarters);
  const [draft, setDraft] = useState('');

  function submitPrompt(prompt: string) {
    const trimmed = prompt.trim();
    if (!trimmed) {
      return;
    }

    setMessages((current) => [
      ...current,
      {
        id: `user-${Date.now()}`,
        role: 'user',
        text: trimmed,
      },
      generateAssistantReply(trimmed, data),
    ]);
    setDraft('');
  }

  return (
    <Screen>
      <SectionHeader
        eyebrow="Copilot"
        title="Ask naturally, get campus actions back."
        subtitle="This is now styled more like a useful assistant panel inside a commerce app, not a detached concept demo."
      />

      {messages.map((message) => (
        <ShellCard key={message.id} style={message.role === 'user' ? styles.userCard : styles.assistantCard}>
          <Text style={styles.messageRole}>{message.role === 'user' ? 'You' : 'Campus Copilot'}</Text>
          <Text style={styles.messageText}>{message.text}</Text>
          {message.chips ? (
            <View style={styles.chipsRow}>
              {message.chips.map((chip) => (
                <Pressable key={chip} onPress={() => submitPrompt(chip)} style={styles.chip}>
                  <Text style={styles.chipText}>{chip}</Text>
                </Pressable>
              ))}
            </View>
          ) : null}
        </ShellCard>
      ))}

      <ShellCard>
        <Text style={styles.inputLabel}>Try: "cheap dinner near hostel B" or "who is the doctor on duty?"</Text>
        <TextInput
          multiline
          onChangeText={setDraft}
          placeholder="Ask Campus Copilot"
          placeholderTextColor={palette.inkMuted}
          style={styles.input}
          value={draft}
        />
        <Pressable onPress={() => submitPrompt(draft)} style={styles.sendButton}>
          <Text style={styles.sendButtonText}>Send prompt</Text>
        </Pressable>
      </ShellCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  assistantCard: {
    backgroundColor: palette.surface,
  },
  userCard: {
    backgroundColor: '#eef7ff',
  },
  messageRole: {
    color: palette.mint,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  messageText: {
    color: palette.ink,
    fontSize: 15,
    lineHeight: 22,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: palette.line,
    backgroundColor: palette.surfaceMuted,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
  },
  chipText: {
    color: palette.ink,
    fontSize: 12,
    fontWeight: '700',
  },
  inputLabel: {
    color: palette.inkMuted,
    fontSize: 13,
    lineHeight: 19,
  },
  input: {
    minHeight: 110,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: palette.line,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    color: palette.ink,
    textAlignVertical: 'top',
    backgroundColor: palette.surfaceMuted,
    fontSize: 15,
  },
  sendButton: {
    alignSelf: 'flex-start',
    backgroundColor: palette.ink,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
  },
  sendButtonText: {
    color: '#ffffff',
    fontWeight: '800',
  },
});
