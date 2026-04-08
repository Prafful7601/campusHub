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

const quickEntries: {
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  tab: TabKey;
  tone: string;
}[] = [
  {
    title: 'Food delivery',
    subtitle: 'Late-night canteen and combos',
    icon: 'fast-food-outline',
    tab: 'services',
    tone: '#fff2d0',
  },
  {
    title: 'Hostel store',
    subtitle: 'Snacks, notes, and daily needs',
    icon: 'bag-handle-outline',
    tab: 'services',
    tone: '#e4f6e8',
  },
  {
    title: 'Print service',
    subtitle: 'Assignments and poster runs',
    icon: 'print-outline',
    tab: 'services',
    tone: '#e7f2ff',
  },
  {
    title: 'Campus doctor',
    subtitle: 'Check slots and queue length',
    icon: 'medkit-outline',
    tab: 'assistant',
    tone: '#ffe7df',
  },
];

const featuredSections = [
  { vendorName: 'Night Owl Canteen', itemName: 'Peri Peri Wrap Combo' },
  { vendorName: 'Hostel Essentials', itemName: 'Notebook Pack' },
  { vendorName: 'PrintSprint Studio', itemName: 'Spiral Binding' },
];

const vendorTypeLabel: Record<string, string> = {
  canteen: 'Food',
  hostel_store: 'Store',
  print_shop: 'Print',
  pharmacy: 'Pharmacy',
};

export function HomeScreen({ data, onSelectTab }: HomeScreenProps) {
  const availableDoctor = data.doctorSlots.find((slot) => slot.status === 'available') ?? data.doctorSlots[0];

  return (
    <Screen refreshing={data.isLoading} onRefresh={data.refresh}>
      <View style={styles.topBar}>
        <View>
          <Text style={styles.deliveryLabel}>Delivering across campus</Text>
          <Text style={styles.deliveryValue}>{data.selectedCampus.name}</Text>
        </View>
        <Pressable onPress={() => onSelectTab('profile')} style={styles.profileChip}>
          <Ionicons color={palette.ink} name="person-outline" size={18} />
        </Pressable>
      </View>

      <SectionHeader
        eyebrow="CampusHub"
        title="Everything students need, sorted and fast."
        subtitle="A cleaner campus commerce app for food, essentials, prints, health, and delivery."
      />

      <ShellCard style={styles.heroCard}>
        <View style={styles.heroTop}>
          <View style={styles.heroBadge}>
            <Text style={styles.heroBadgeText}>Live now</Text>
          </View>
          <Text style={styles.heroEta}>{data.vendors.filter((vendor) => vendor.isOpen).length} services open</Text>
        </View>
        <Text style={styles.heroTitle}>Delivery in minutes, not campus chaos.</Text>
        <Text style={styles.heroBody}>
          {data.error ??
            `Food, store, print, and pharmacy orders are flowing across ${data.selectedCampus.city}. Track them in one place.`}
        </Text>
        <View style={styles.metricRow}>
          <View style={styles.metric}>
            <Text style={styles.metricValue}>{data.activeOrders.length}</Text>
            <Text style={styles.metricLabel}>active orders</Text>
          </View>
          <View style={styles.metric}>
            <Text style={styles.metricValue}>{data.vendors.length}</Text>
            <Text style={styles.metricLabel}>vendors</Text>
          </View>
          <View style={styles.metric}>
            <Text style={styles.metricValue}>{data.doctorSlots.length}</Text>
            <Text style={styles.metricLabel}>doctor slots</Text>
          </View>
        </View>
      </ShellCard>

      <View style={styles.quickGrid}>
        {quickEntries.map((entry) => (
          <Pressable key={entry.title} onPress={() => onSelectTab(entry.tab)} style={styles.quickCard}>
            <View style={[styles.quickIcon, { backgroundColor: entry.tone }]}>
              <Ionicons color={palette.ink} name={entry.icon} size={20} />
            </View>
            <Text style={styles.quickTitle}>{entry.title}</Text>
            <Text style={styles.quickSubtitle}>{entry.subtitle}</Text>
          </Pressable>
        ))}
      </View>

      <SectionHeader title="Popular on campus" subtitle="The app opens on high-intent categories and fast repeat orders." />
      {featuredSections.map((section) => {
        const item = mockProductsByVendorName[section.vendorName]?.find((product) => product.name === section.itemName);
        if (!item) {
          return null;
        }

        return (
          <Pressable key={`${section.vendorName}-${section.itemName}`} onPress={() => onSelectTab('services')}>
            <ShellCard>
              <View style={styles.listRow}>
                <View style={styles.listIconWrap}>
                  <Ionicons color={palette.ink} name="flash-outline" size={18} />
                </View>
                <View style={styles.listMeta}>
                  <Text style={styles.listTitle}>{item.name}</Text>
                  <Text style={styles.listSubtitle}>{section.vendorName}</Text>
                  <Text style={styles.listDescription}>{item.description}</Text>
                </View>
                <View style={styles.priceWrap}>
                  <Text style={styles.priceText}>Rs {item.price}</Text>
                  <Text style={styles.addText}>Browse</Text>
                </View>
              </View>
            </ShellCard>
          </Pressable>
        );
      })}

      {availableDoctor ? (
        <>
          <SectionHeader title="Doctor on duty" subtitle="Quick medical visibility belongs on the front page." />
          <ShellCard style={styles.doctorCard}>
            <View style={styles.doctorMeta}>
              <View style={styles.doctorIcon}>
                <Ionicons color="#ffffff" name="medkit-outline" size={18} />
              </View>
              <View style={styles.listMeta}>
                <Text style={styles.listTitle}>{availableDoctor.doctorName}</Text>
                <Text style={styles.listSubtitle}>{availableDoctor.specialization}</Text>
                <Text style={styles.listDescription}>
                  {availableDoctor.zone?.name ?? 'Campus clinic'} - Queue {availableDoctor.queueLength}
                </Text>
              </View>
            </View>
            <Pressable onPress={() => onSelectTab('assistant')} style={styles.secondaryButton}>
              <Text style={styles.secondaryButtonText}>Ask Copilot</Text>
            </Pressable>
          </ShellCard>
        </>
      ) : null}

      <SectionHeader title="Open now" subtitle="A cleaner list of active vendors, similar to how commerce apps lead with available sellers." />
      {data.vendors.map((vendor) => (
        <Pressable key={vendor.id} onPress={() => onSelectTab('services')}>
          <ShellCard>
            <View style={styles.vendorRow}>
              <View style={styles.listMeta}>
                <View style={styles.vendorLine}>
                  <Text style={styles.listTitle}>{vendor.name}</Text>
                  <View style={[styles.statusPill, vendor.isOpen ? styles.statusOpen : styles.statusClosed]}>
                    <Text style={[styles.statusText, vendor.isOpen ? styles.statusTextOpen : styles.statusTextClosed]}>
                      {vendor.isOpen ? 'Open' : 'Closed'}
                    </Text>
                  </View>
                </View>
                <Text style={styles.listSubtitle}>
                  {(vendorTypeLabel[vendor.type] ?? 'Service') +
                    ' - ' +
                    (vendor.zone?.name ?? 'Campus') +
                    ' - ' +
                    vendor.averagePrepMinutes +
                    ' min'}
                </Text>
                <Text style={styles.listDescription}>{vendor.heroTag ?? 'Campus service'}</Text>
              </View>
              <Text style={styles.feeText}>Rs {vendor.deliveryFee}</Text>
            </View>
          </ShellCard>
        </Pressable>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  deliveryLabel: {
    color: palette.inkMuted,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  deliveryValue: {
    color: palette.ink,
    fontSize: 18,
    fontWeight: '800',
    marginTop: 2,
  },
  profileChip: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCard: {
    backgroundColor: '#1b8f53',
    borderColor: '#1b8f53',
    gap: spacing.md,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroBadge: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
  },
  heroBadgeText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '800',
  },
  heroEta: {
    color: '#e6fff1',
    fontSize: 13,
    fontWeight: '700',
  },
  heroTitle: {
    color: '#ffffff',
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '800',
  },
  heroBody: {
    color: '#eafff2',
    fontSize: 15,
    lineHeight: 22,
  },
  metricRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  metric: {
    flex: 1,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,255,255,0.14)',
    padding: spacing.md,
  },
  metricValue: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '800',
  },
  metricLabel: {
    color: '#def7e8',
    fontSize: 12,
    marginTop: 2,
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  quickCard: {
    width: '48%',
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: palette.line,
    padding: spacing.md,
    gap: spacing.sm,
  },
  quickIcon: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickTitle: {
    color: palette.ink,
    fontSize: 15,
    fontWeight: '800',
  },
  quickSubtitle: {
    color: palette.inkMuted,
    fontSize: 12,
    lineHeight: 18,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  listIconWrap: {
    width: 46,
    height: 46,
    borderRadius: radius.md,
    backgroundColor: '#fff2d0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  listMeta: {
    flex: 1,
    gap: 4,
  },
  listTitle: {
    color: palette.ink,
    fontSize: 16,
    fontWeight: '800',
  },
  listSubtitle: {
    color: palette.inkSoft,
    fontSize: 13,
    fontWeight: '600',
  },
  listDescription: {
    color: palette.inkMuted,
    fontSize: 13,
    lineHeight: 18,
  },
  priceWrap: {
    alignItems: 'flex-end',
    gap: 6,
  },
  priceText: {
    color: palette.ink,
    fontSize: 15,
    fontWeight: '800',
  },
  addText: {
    color: palette.mint,
    fontSize: 13,
    fontWeight: '800',
  },
  doctorCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
  },
  doctorMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  doctorIcon: {
    width: 46,
    height: 46,
    borderRadius: radius.md,
    backgroundColor: palette.coral,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButton: {
    borderRadius: radius.pill,
    backgroundColor: palette.surfaceMuted,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  secondaryButtonText: {
    color: palette.ink,
    fontWeight: '800',
  },
  vendorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  vendorLine: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  statusPill: {
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
  },
  statusOpen: {
    backgroundColor: '#e3f7ea',
  },
  statusClosed: {
    backgroundColor: '#fde8e1',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '800',
  },
  statusTextOpen: {
    color: palette.mint,
  },
  statusTextClosed: {
    color: palette.coral,
  },
  feeText: {
    color: palette.ink,
    fontSize: 14,
    fontWeight: '800',
  },
});
