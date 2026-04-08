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
        eyebrow="Campus Copilot"
        title="Ask in plain English."
        subtitle="The assistant is optimized for campus intent: fast food choices, print recommendations, and doctor availability."
      />

      {messages.map((message) => (
        <ShellCard key={message.id} style={message.role === 'user' ? styles.userCard : styles.assistantCard}>
          <Text style={styles.messageRole}>{message.role === 'user' ? 'You' : 'Copilot'}</Text>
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
        <Text style={styles.inputLabel}>Try something like “I need cheap food and a quick print run.”</Text>
        <TextInput
          multiline
          onChangeText={setDraft}
          placeholder="Ask Campus Copilot..."
          placeholderTextColor={palette.cloudMuted}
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
    backgroundColor: 'rgba(21, 44, 57, 0.92)',
  },
  userCard: {
    backgroundColor: 'rgba(32, 29, 71, 0.92)',
  },
  messageRole: {
    color: palette.mint,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1.1,
  },
  messageText: {
    color: palette.cloud,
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
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
  },
  chipText: {
    color: palette.cloud,
    fontSize: 12,
    fontWeight: '600',
  },
  inputLabel: {
    color: palette.cloudMuted,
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
    color: palette.cloud,
    textAlignVertical: 'top',
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  sendButton: {
    alignSelf: 'flex-start',
    backgroundColor: palette.mint,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
  },
  sendButtonText: {
    color: palette.ink,
    fontWeight: '800',
  },
});
