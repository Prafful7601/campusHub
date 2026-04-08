import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Screen } from '../components/Screen';
import { SectionHeader } from '../components/SectionHeader';
import { ShellCard } from '../components/ShellCard';
import { mockProductsByVendorName } from '../data/mockData';
import { createOrder, fetchVendorProducts } from '../lib/api';
import { LoginScreen } from './LoginScreen';
import { palette, radius, spacing } from '../theme';
import { CampusHubData, Product, SessionUser, TabKey, UserProfile, VendorType } from '../types';

type ServicesScreenProps = {
  data: CampusHubData;
  onSelectTab: (tab: TabKey) => void;
  accessToken: string | null;
  sessionUser: SessionUser | null;
  profile: UserProfile | null;
  onLogin: (email: string, password: string) => Promise<void>;
  authError: string | null;
  isAuthenticating: boolean;
  onOrderPlaced: () => void;
};

const typeCopy: Record<
  VendorType,
  { label: string; icon: keyof typeof Ionicons.glyphMap; accent: string; description: string }
> = {
  canteen: {
    label: 'Food',
    icon: 'restaurant-outline',
    accent: '#fff2d0',
    description: 'Meals, drinks, and fast campus combos',
  },
  hostel_store: {
    label: 'Hostel store',
    icon: 'bag-handle-outline',
    accent: '#e3f7ea',
    description: 'Groceries, stationery, and daily essentials',
  },
  print_shop: {
    label: 'Print',
    icon: 'print-outline',
    accent: '#e7f2ff',
    description: 'Documents, binding, and poster jobs',
  },
  pharmacy: {
    label: 'Pharmacy',
    icon: 'medkit-outline',
    accent: '#ffe7df',
    description: 'Medicines and first-aid basics',
  },
};

function getFallbackProducts(vendorName: string): Product[] {
  return mockProductsByVendorName[vendorName] ?? [];
}

export function ServicesScreen({
  data,
  onSelectTab,
  accessToken,
  sessionUser,
  profile,
  onLogin,
  authError,
  isAuthenticating,
  onOrderPlaced,
}: ServicesScreenProps) {
  const [activeType, setActiveType] = useState<VendorType>('canteen');
  const [selectedVendorId, setSelectedVendorId] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedItems, setSelectedItems] = useState<Record<string, number>>({});
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [catalogSource, setCatalogSource] = useState<'live' | 'demo'>('live');

  const filteredVendors = useMemo(
    () => data.vendors.filter((vendor) => vendor.type === activeType),
    [activeType, data.vendors],
  );

  const selectedVendor = useMemo(
    () => data.vendors.find((vendor) => vendor.id === selectedVendorId) ?? null,
    [data.vendors, selectedVendorId],
  );

  const orderTotal = products.reduce((sum, product) => {
    const quantity = selectedItems[product.id] ?? 0;
    return sum + Number(product.price) * quantity;
  }, 0);

  async function handleSelectVendor(vendorId: string) {
    const vendor = data.vendors.find((item) => item.id === vendorId) ?? null;
    setSelectedVendorId(vendorId);
    setActionMessage(null);
    setIsLoadingProducts(true);

    try {
      const nextProducts = await fetchVendorProducts(vendorId);
      if (nextProducts.length > 0) {
        setProducts(nextProducts);
        setCatalogSource('live');
      } else {
        setProducts(getFallbackProducts(vendor?.name ?? ''));
        setCatalogSource('demo');
      }
      setSelectedItems({});
    } catch {
      setProducts(getFallbackProducts(vendor?.name ?? ''));
      setCatalogSource('demo');
      setActionMessage('Showing demo items while live products sync.');
    } finally {
      setIsLoadingProducts(false);
    }
  }

  function updateQuantity(productId: string, delta: number) {
    setSelectedItems((current) => {
      const nextValue = Math.max(0, (current[productId] ?? 0) + delta);
      return {
        ...current,
        [productId]: nextValue,
      };
    });
  }

  async function handlePlaceOrder() {
    if (catalogSource === 'demo') {
      setActionMessage('This is a demo menu preview. Live ordering is enabled when backend products are available.');
      return;
    }

    if (!accessToken || !profile?.zone?.id || !selectedVendor) {
      setActionMessage('Please sign in before placing a live order.');
      return;
    }

    const items = Object.entries(selectedItems)
      .filter(([, quantity]) => quantity > 0)
      .map(([productId, quantity]) => ({ productId, quantity }));

    if (items.length === 0) {
      setActionMessage('Add at least one item to your cart.');
      return;
    }

    try {
      setActionMessage('Placing your order...');
      await createOrder({
        token: accessToken,
        vendorId: selectedVendor.id,
        zoneId: profile.zone.id,
        vendorType: selectedVendor.type,
        items,
      });
      setActionMessage('Order placed successfully. Opening your Orders tab.');
      setSelectedItems({});
      onOrderPlaced();
    } catch {
      setActionMessage('Order failed. Check backend seed data and wallet balance, then try again.');
    }
  }

  return (
    <Screen refreshing={data.isLoading} onRefresh={data.refresh}>
      <SectionHeader
        eyebrow="Browse"
        title="Campus services, organized the way students actually shop."
        subtitle="Pick a service lane, choose a vendor, and build your order in one clear flow."
      />

      <ShellCard style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Delivering to {profile?.zone?.name ?? 'your campus zone'}</Text>
        <Text style={styles.summaryText}>
          Browse by service first, then open a single vendor menu just like a food or quick-commerce app.
        </Text>
      </ShellCard>

      <View style={styles.typeRow}>
        {(Object.keys(typeCopy) as VendorType[]).map((type) => {
          const active = type === activeType;
          return (
            <Pressable
              key={type}
              onPress={() => {
                setActiveType(type);
                setSelectedVendorId(null);
                setProducts([]);
                setSelectedItems({});
                setActionMessage(null);
              }}
              style={[styles.typeChip, active ? styles.typeChipActive : null]}
            >
              <Ionicons color={active ? '#ffffff' : palette.ink} name={typeCopy[type].icon} size={16} />
              <Text style={[styles.typeChipText, active ? styles.typeChipTextActive : null]}>{typeCopy[type].label}</Text>
            </Pressable>
          );
        })}
      </View>

      <ShellCard>
        <View style={styles.typeIntro}>
          <View style={[styles.typeIntroIcon, { backgroundColor: typeCopy[activeType].accent }]}>
            <Ionicons color={palette.ink} name={typeCopy[activeType].icon} size={18} />
          </View>
          <View style={styles.typeIntroText}>
            <Text style={styles.typeIntroTitle}>{typeCopy[activeType].label}</Text>
            <Text style={styles.typeIntroDescription}>{typeCopy[activeType].description}</Text>
          </View>
        </View>

        {filteredVendors.length === 0 ? (
          <Text style={styles.emptyText}>No vendors are loaded in this category yet.</Text>
        ) : null}

        {filteredVendors.map((vendor) => {
          const selected = vendor.id === selectedVendorId;
          return (
            <Pressable key={vendor.id} onPress={() => void handleSelectVendor(vendor.id)} style={[styles.vendorCard, selected ? styles.vendorCardSelected : null]}>
              <View style={styles.vendorTop}>
                <View style={styles.vendorText}>
                  <Text style={styles.vendorName}>{vendor.name}</Text>
                  <Text style={styles.vendorMeta}>
                    {(vendor.zone?.name ?? 'Campus') + ' - ' + vendor.averagePrepMinutes + ' min - Delivery fee Rs ' + vendor.deliveryFee}
                  </Text>
                </View>
                <View style={[styles.livePill, vendor.isOpen ? styles.livePillOpen : styles.livePillClosed]}>
                  <Text style={[styles.livePillText, vendor.isOpen ? styles.livePillTextOpen : styles.livePillTextClosed]}>
                    {vendor.isOpen ? 'Open' : 'Closed'}
                  </Text>
                </View>
              </View>
              <Text style={styles.vendorDescription}>{vendor.heroTag ?? typeCopy[vendor.type].description}</Text>
            </Pressable>
          );
        })}
      </ShellCard>

      {!sessionUser ? <LoginScreen error={authError} isAuthenticating={isAuthenticating} onLogin={onLogin} /> : null}

      {selectedVendor ? (
        <ShellCard>
          <View style={styles.menuHeader}>
            <View>
              <Text style={styles.menuTitle}>{selectedVendor.name}</Text>
              <Text style={styles.menuSubtitle}>
                {catalogSource === 'live' ? 'Live menu and wallet checkout' : 'Demo catalog preview'}
              </Text>
            </View>
            <Pressable onPress={() => onSelectTab('orders')} style={styles.ordersLink}>
              <Text style={styles.ordersLinkText}>View orders</Text>
            </Pressable>
          </View>

          {catalogSource === 'demo' ? (
            <View style={styles.demoBanner}>
              <Ionicons color={palette.warning} name="information-circle-outline" size={18} />
              <Text style={styles.demoBannerText}>You can browse this catalog now. Live checkout activates when backend items are available.</Text>
            </View>
          ) : null}

          {isLoadingProducts ? <Text style={styles.emptyText}>Loading menu...</Text> : null}
          {!isLoadingProducts && products.length === 0 ? <Text style={styles.emptyText}>No products were returned for this vendor.</Text> : null}

          {products.map((product) => (
            <View key={product.id} style={styles.productRow}>
              <View style={styles.productMeta}>
                <Text style={styles.productTitle}>{product.name}</Text>
                <Text style={styles.productSubtitle}>{product.category}</Text>
                {product.description ? <Text style={styles.productDescription}>{product.description}</Text> : null}
              </View>
              <View style={styles.productActions}>
                <Text style={styles.productPrice}>Rs {product.price}</Text>
                <View style={styles.quantityControls}>
                  <Pressable onPress={() => updateQuantity(product.id, -1)} style={styles.quantityButton}>
                    <Text style={styles.quantityButtonText}>-</Text>
                  </Pressable>
                  <Text style={styles.quantityValue}>{selectedItems[product.id] ?? 0}</Text>
                  <Pressable onPress={() => updateQuantity(product.id, 1)} style={[styles.quantityButton, styles.quantityButtonAdd]}>
                    <Text style={styles.quantityButtonAddText}>+</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          ))}

          <View style={styles.checkoutBar}>
            <View>
              <Text style={styles.checkoutLabel}>Cart total</Text>
              <Text style={styles.checkoutAmount}>Rs {orderTotal.toFixed(2)}</Text>
            </View>
            <Pressable
              disabled={catalogSource === 'demo'}
              onPress={() => void handlePlaceOrder()}
              style={[styles.checkoutButton, catalogSource === 'demo' ? styles.checkoutButtonDisabled : null]}
            >
              <Text style={styles.checkoutButtonText}>{catalogSource === 'demo' ? 'Preview only' : 'Place order'}</Text>
            </Pressable>
          </View>

          {actionMessage ? <Text style={styles.actionMessage}>{actionMessage}</Text> : null}
        </ShellCard>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  summaryCard: {
    backgroundColor: '#fff8e6',
  },
  summaryTitle: {
    color: palette.ink,
    fontSize: 18,
    fontWeight: '800',
  },
  summaryText: {
    color: palette.inkMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  typeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  typeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.line,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  typeChipActive: {
    backgroundColor: palette.ink,
    borderColor: palette.ink,
  },
  typeChipText: {
    color: palette.ink,
    fontSize: 13,
    fontWeight: '800',
  },
  typeChipTextActive: {
    color: '#ffffff',
  },
  typeIntro: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  typeIntroIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  typeIntroText: {
    flex: 1,
    gap: 2,
  },
  typeIntroTitle: {
    color: palette.ink,
    fontSize: 18,
    fontWeight: '800',
  },
  typeIntroDescription: {
    color: palette.inkMuted,
    fontSize: 13,
    lineHeight: 18,
  },
  vendorCard: {
    borderTopWidth: 1,
    borderTopColor: palette.line,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    gap: 6,
  },
  vendorCardSelected: {
    borderRadius: radius.md,
    backgroundColor: palette.surfaceMuted,
    marginHorizontal: -spacing.sm,
    paddingHorizontal: spacing.sm,
  },
  vendorTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  vendorText: {
    flex: 1,
    gap: 4,
  },
  vendorName: {
    color: palette.ink,
    fontSize: 16,
    fontWeight: '800',
  },
  vendorMeta: {
    color: palette.inkSoft,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },
  vendorDescription: {
    color: palette.inkMuted,
    fontSize: 13,
    lineHeight: 18,
  },
  livePill: {
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    alignSelf: 'flex-start',
  },
  livePillOpen: {
    backgroundColor: '#e3f7ea',
  },
  livePillClosed: {
    backgroundColor: '#fde8e1',
  },
  livePillText: {
    fontSize: 12,
    fontWeight: '800',
  },
  livePillTextOpen: {
    color: palette.mint,
  },
  livePillTextClosed: {
    color: palette.coral,
  },
  emptyText: {
    color: palette.inkMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  menuHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
  },
  menuTitle: {
    color: palette.ink,
    fontSize: 20,
    fontWeight: '800',
  },
  menuSubtitle: {
    color: palette.inkMuted,
    fontSize: 13,
    marginTop: 3,
  },
  ordersLink: {
    backgroundColor: palette.surfaceMuted,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  ordersLinkText: {
    color: palette.ink,
    fontWeight: '800',
    fontSize: 13,
  },
  demoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: '#fff8e6',
  },
  demoBannerText: {
    flex: 1,
    color: palette.inkSoft,
    fontSize: 13,
    lineHeight: 18,
  },
  productRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: palette.line,
  },
  productMeta: {
    flex: 1,
    gap: 4,
  },
  productTitle: {
    color: palette.ink,
    fontSize: 15,
    fontWeight: '800',
  },
  productSubtitle: {
    color: palette.inkSoft,
    fontSize: 13,
    fontWeight: '600',
  },
  productDescription: {
    color: palette.inkMuted,
    fontSize: 12,
    lineHeight: 18,
  },
  productActions: {
    alignItems: 'flex-end',
    gap: spacing.sm,
  },
  productPrice: {
    color: palette.ink,
    fontSize: 15,
    fontWeight: '800',
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  quantityButton: {
    width: 30,
    height: 30,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: palette.line,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.surfaceMuted,
  },
  quantityButtonAdd: {
    backgroundColor: palette.mint,
    borderColor: palette.mint,
  },
  quantityButtonText: {
    color: palette.ink,
    fontWeight: '800',
    fontSize: 18,
  },
  quantityButtonAddText: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: 18,
  },
  quantityValue: {
    minWidth: 18,
    textAlign: 'center',
    color: palette.ink,
    fontWeight: '800',
  },
  checkoutBar: {
    marginTop: spacing.sm,
    backgroundColor: palette.ink,
    borderRadius: radius.lg,
    padding: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
  },
  checkoutLabel: {
    color: '#d7eadf',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  checkoutAmount: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '800',
    marginTop: 2,
  },
  checkoutButton: {
    backgroundColor: palette.mint,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  checkoutButtonDisabled: {
    opacity: 0.55,
  },
  checkoutButtonText: {
    color: '#ffffff',
    fontWeight: '800',
  },
  actionMessage: {
    color: palette.inkMuted,
    fontSize: 13,
    lineHeight: 18,
  },
});
