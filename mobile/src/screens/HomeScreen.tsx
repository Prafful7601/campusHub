import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Screen } from '../components/Screen';
import { SectionHeader } from '../components/SectionHeader';
import { ShellCard } from '../components/ShellCard';
import { mockProductsByVendorName } from '../data/mockData';
import { palette, radius, spacing } from '../theme';
import { CampusHubData, TabKey } from '../types';

type HomeScreenProps = {
  data: CampusHubData;
  onSelectTab: (tab: TabKey) => void;
};

const vendorTypeLabel: Record<string, string> = {
  canteen: 'Food',
  hostel_store: 'Essentials',
  print_shop: 'Print',
  pharmacy: 'Pharmacy',
};

const featuredHighlights = [
  { vendorName: 'Night Owl Canteen', itemName: 'Peri Peri Wrap Combo' },
  { vendorName: 'Hostel Essentials', itemName: 'Notebook Pack' },
  { vendorName: 'PrintSprint Studio', itemName: 'Spiral Binding' },
  { vendorName: 'Campus Medico', itemName: 'Cold and Flu Relief Kit' },
];

export function HomeScreen({ data, onSelectTab }: HomeScreenProps) {
  return (
    <Screen refreshing={data.isLoading} onRefresh={data.refresh}>
      <SectionHeader
        eyebrow="CampusHub"
        title={`Good evening, ${data.selectedCampus.name.split(' ')[0]}`}
        subtitle="Everything students need inside campus, now surfaced in one place."
      />

      <ShellCard style={styles.heroCard}>
        <Text style={styles.heroLabel}>Live campus pulse</Text>
        <Text style={styles.heroTitle}>Food, print, meds, and deliveries without the chaos.</Text>
        <Text style={styles.heroBody}>
          {data.error ??
            `${data.vendors.filter((vendor) => vendor.isOpen).length} services are open now across ${data.selectedCampus.city}.`}
        </Text>
        <View style={styles.metricsRow}>
          <View style={styles.metric}>
            <Text style={styles.metricValue}>{data.activeOrders.length}</Text>
            <Text style={styles.metricLabel}>active tasks</Text>
          </View>
          <View style={styles.metric}>
            <Text style={styles.metricValue}>{data.vendors.length}</Text>
            <Text style={styles.metricLabel}>service points</Text>
          </View>
          <View style={styles.metric}>
            <Text style={styles.metricValue}>{data.doctorSlots.length}</Text>
            <Text style={styles.metricLabel}>doctor windows</Text>
          </View>
        </View>
      </ShellCard>

      <View style={styles.quickGrid}>
        {data.quickActions.map((item) => (
          <Pressable
            key={item.id}
            onPress={() => onSelectTab(item.targetTab)}
            style={[styles.quickAction, { borderColor: `${item.color}55` }]}
          >
            <View style={[styles.quickIcon, { backgroundColor: item.color }]}>
              <Ionicons color={palette.ink} name={item.icon as keyof typeof Ionicons.glyphMap} size={18} />
            </View>
            <Text style={styles.quickTitle}>{item.title}</Text>
            <Text style={styles.quickSubtitle}>{item.subtitle}</Text>
          </Pressable>
        ))}
      </View>

      <SectionHeader title="Featured today" subtitle="A made-up but usable lineup across the core campus services." />
      {featuredHighlights.map((highlight) => {
        const product = mockProductsByVendorName[highlight.vendorName]?.find((item) => item.name === highlight.itemName);
        if (!product) {
          return null;
        }

        return (
          <ShellCard key={`${highlight.vendorName}-${highlight.itemName}`}>
            <View style={styles.orderRow}>
              <View>
                <Text style={styles.orderTitle}>{product.name}</Text>
                <Text style={styles.orderMeta}>{highlight.vendorName}</Text>
              </View>
              <Text style={styles.orderAmount}>Rs {product.price}</Text>
            </View>
            <Text style={styles.vendorTag}>{product.description ?? 'Campus service favorite'}</Text>
          </ShellCard>
        );
      })}

      <SectionHeader title="Open now" subtitle="Fastest moving services students can use immediately." />
      {data.vendors.slice(0, 4).map((vendor) => (
        <ShellCard key={vendor.id}>
          <View style={styles.vendorRow}>
            <View style={styles.vendorMeta}>
              <Text style={styles.vendorName}>{vendor.name}</Text>
              <Text style={styles.vendorDetails}>
                {(vendorTypeLabel[vendor.type] ?? 'Service') +
                  ' - ' +
                  (vendor.zone?.name ?? 'Campus') +
                  ' - ' +
                  vendor.averagePrepMinutes +
                  ' min prep'}
              </Text>
            </View>
            <View style={[styles.statusPill, vendor.isOpen ? styles.openPill : styles.closedPill]}>
              <Text style={styles.statusText}>{vendor.isOpen ? 'OPEN' : 'CLOSED'}</Text>
            </View>
          </View>
          <Text style={styles.vendorTag}>{vendor.heroTag ?? 'Campus service'}</Text>
        </ShellCard>
      ))}

      <SectionHeader title="In motion" subtitle="Your current service timeline." />
      {data.activeOrders.length === 0 ? (
        <ShellCard>
          <Text style={styles.orderTitle}>No live orders yet</Text>
          <Text style={styles.orderMeta}>Jump into Services to place your first canteen, store, print, or pharmacy request.</Text>
        </ShellCard>
      ) : null}
      {data.activeOrders.map((order) => (
        <ShellCard key={order.id}>
          <View style={styles.orderRow}>
            <View>
              <Text style={styles.orderTitle}>{order.title}</Text>
              <Text style={styles.orderMeta}>{order.vendorName}</Text>
            </View>
            <Text style={styles.orderAmount}>{order.amount}</Text>
          </View>
          <View style={styles.orderFooter}>
            <Text style={styles.orderStatus}>{order.status}</Text>
            <Text style={styles.orderEta}>{order.eta}</Text>
          </View>
        </ShellCard>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    backgroundColor: 'rgba(19, 44, 56, 0.96)',
  },
  heroLabel: {
    color: palette.amber,
    fontWeight: '700',
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1.3,
  },
  heroTitle: {
    color: palette.cloud,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '800',
  },
  heroBody: {
    color: palette.cloudMuted,
    fontSize: 15,
    lineHeight: 22,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  metric: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: radius.md,
    padding: spacing.md,
  },
  metricValue: {
    color: palette.cloud,
    fontSize: 22,
    fontWeight: '800',
  },
  metricLabel: {
    color: palette.cloudMuted,
    fontSize: 12,
    marginTop: 2,
  },
  quickGrid: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  quickAction: {
    flex: 1,
    backgroundColor: 'rgba(16, 33, 43, 0.92)',
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    minHeight: 126,
    gap: spacing.sm,
  },
  quickIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickTitle: {
    color: palette.cloud,
    fontSize: 15,
    fontWeight: '700',
  },
  quickSubtitle: {
    color: palette.cloudMuted,
    fontSize: 12,
    lineHeight: 18,
  },
  vendorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  vendorMeta: {
    flex: 1,
    gap: 4,
  },
  vendorName: {
    color: palette.cloud,
    fontWeight: '700',
    fontSize: 18,
  },
  vendorDetails: {
    color: palette.cloudMuted,
    fontSize: 13,
    lineHeight: 18,
  },
  statusPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  openPill: {
    backgroundColor: 'rgba(61,220,151,0.18)',
  },
  closedPill: {
    backgroundColor: 'rgba(255,127,106,0.18)',
  },
  statusText: {
    color: palette.cloud,
    fontSize: 11,
    fontWeight: '800',
  },
  vendorTag: {
    color: palette.mint,
    fontSize: 13,
    fontWeight: '600',
  },
  orderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  orderTitle: {
    color: palette.cloud,
    fontWeight: '700',
    fontSize: 16,
  },
  orderMeta: {
    color: palette.cloudMuted,
    fontSize: 13,
    marginTop: 4,
  },
  orderAmount: {
    color: palette.amber,
    fontSize: 16,
    fontWeight: '700',
  },
  orderFooter: {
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
