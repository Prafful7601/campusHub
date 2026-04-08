import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { Screen } from '../components/Screen';
import { SectionHeader } from '../components/SectionHeader';
import { ShellCard } from '../components/ShellCard';
import { LoginScreen } from './LoginScreen';
import { palette, radius, spacing } from '../theme';
import { CampusHubData } from '../types';

type OrdersScreenProps = {
  data: CampusHubData;
  accessToken: string | null;
  onLogin: (email: string, password: string) => Promise<void>;
  authError: string | null;
  isAuthenticating: boolean;
};

const statusColors: Record<string, string> = {
  pending: '#fff2d0',
  preparing: '#e7f2ff',
  queued: '#e7f2ff',
  delivered: '#e3f7ea',
  assigned: '#e7f2ff',
};

export function OrdersScreen({ data, accessToken, onLogin, authError, isAuthenticating }: OrdersScreenProps) {
  return (
    <Screen>
      <SectionHeader
        eyebrow="Orders"
        title="One timeline for everything in motion."
        subtitle="Meals, print jobs, store runs, and campus deliveries live in the same order feed."
      />

      {!accessToken ? <LoginScreen error={authError} isAuthenticating={isAuthenticating} onLogin={onLogin} /> : null}

      {accessToken && data.activeOrders.length === 0 ? (
        <ShellCard>
          <Text style={styles.emptyTitle}>Nothing is moving yet.</Text>
          <Text style={styles.emptyBody}>
            Place a food, store, print, or pharmacy order from Browse and it will appear here with live status.
          </Text>
        </ShellCard>
      ) : null}

      {data.activeOrders.map((order, index) => {
        const statusKey = order.status.toLowerCase().replace(/ /g, '_');
        return (
          <ShellCard key={order.id}>
            <View style={styles.row}>
              <View style={styles.timeline}>
                <View style={styles.dot}>
                  <Ionicons color="#ffffff" name="checkmark" size={12} />
                </View>
                {index < data.activeOrders.length - 1 ? <View style={styles.line} /> : null}
              </View>

              <View style={styles.content}>
                <View style={styles.headRow}>
                  <View style={styles.textWrap}>
                    <Text style={styles.orderTitle}>{order.title}</Text>
                    <Text style={styles.orderVendor}>{order.vendorName}</Text>
                  </View>
                  <Text style={styles.orderAmount}>{order.amount}</Text>
                </View>

                <View style={styles.footerRow}>
                  <View style={[styles.statusPill, { backgroundColor: statusColors[statusKey] ?? '#f3ecdd' }]}>
                    <Text style={styles.statusText}>{order.status}</Text>
                  </View>
                  <Text style={styles.orderEta}>{order.eta}</Text>
                </View>
              </View>
            </View>
          </ShellCard>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  emptyTitle: {
    color: palette.ink,
    fontSize: 20,
    fontWeight: '800',
  },
  emptyBody: {
    color: palette.inkMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  timeline: {
    width: 28,
    alignItems: 'center',
  },
  dot: {
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    backgroundColor: palette.mint,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  line: {
    width: 2,
    flex: 1,
    backgroundColor: palette.line,
    marginTop: 8,
  },
  content: {
    flex: 1,
    gap: spacing.sm,
  },
  headRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  textWrap: {
    flex: 1,
    gap: 4,
  },
  orderTitle: {
    color: palette.ink,
    fontSize: 17,
    fontWeight: '800',
  },
  orderVendor: {
    color: palette.inkMuted,
    fontSize: 13,
  },
  orderAmount: {
    color: palette.ink,
    fontWeight: '800',
    fontSize: 15,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
  },
  statusPill: {
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
  },
  statusText: {
    color: palette.ink,
    fontSize: 12,
    fontWeight: '800',
  },
  orderEta: {
    color: palette.inkMuted,
    fontSize: 13,
    fontWeight: '700',
  },
});
