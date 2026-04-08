import { StyleSheet, Text, View } from 'react-native';
import { Screen } from '../components/Screen';
import { SectionHeader } from '../components/SectionHeader';
import { ShellCard } from '../components/ShellCard';
import { LoginScreen } from './LoginScreen';
import { palette, spacing } from '../theme';
import { CampusHubData } from '../types';

type OrdersScreenProps = {
  data: CampusHubData;
  accessToken: string | null;
  onLogin: (email: string, password: string) => Promise<void>;
  authError: string | null;
  isAuthenticating: boolean;
};

export function OrdersScreen({ data, accessToken, onLogin, authError, isAuthenticating }: OrdersScreenProps) {
  return (
    <Screen>
      <SectionHeader
        eyebrow="Orders"
        title="Everything you have in motion."
        subtitle="A single queue for meals, essentials, prints, and delivery updates."
      />

      {!accessToken ? (
        <LoginScreen
          error={authError}
          isAuthenticating={isAuthenticating}
          onLogin={onLogin}
        />
      ) : null}

      {accessToken && data.activeOrders.length === 0 ? (
        <ShellCard>
          <Text style={styles.orderTitle}>Nothing is in motion yet.</Text>
          <Text style={styles.orderVendor}>
            Place a meal, store, print, or pharmacy order from the Services tab and it will appear here.
          </Text>
        </ShellCard>
      ) : null}

      {data.activeOrders.map((order, index) => (
        <ShellCard key={order.id}>
          <View style={styles.row}>
            <View style={styles.timeline}>
              <View style={styles.dot} />
              {index < data.activeOrders.length - 1 ? <View style={styles.line} /> : null}
            </View>
            <View style={styles.orderContent}>
              <View style={styles.headRow}>
                <Text style={styles.orderTitle}>{order.title}</Text>
                <Text style={styles.orderAmount}>{order.amount}</Text>
              </View>
              <Text style={styles.orderVendor}>{order.vendorName}</Text>
              <View style={styles.footerRow}>
                <Text style={styles.orderStatus}>{order.status}</Text>
                <Text style={styles.orderEta}>{order.eta}</Text>
              </View>
            </View>
          </View>
        </ShellCard>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  timeline: {
    width: 16,
    alignItems: 'center',
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 999,
    backgroundColor: palette.mint,
    marginTop: 6,
  },
  line: {
    width: 2,
    flex: 1,
    backgroundColor: palette.line,
    marginTop: 8,
  },
  orderContent: {
    flex: 1,
    gap: 8,
  },
  headRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  orderTitle: {
    flex: 1,
    color: palette.cloud,
    fontSize: 17,
    fontWeight: '700',
  },
  orderAmount: {
    color: palette.amber,
    fontWeight: '700',
  },
  orderVendor: {
    color: palette.cloudMuted,
    fontSize: 13,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  orderStatus: {
    color: palette.cloud,
    fontWeight: '700',
  },
  orderEta: {
    color: palette.cloudMuted,
  },
});
