import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Screen } from '../components/Screen';
import { SectionHeader } from '../components/SectionHeader';
import { ShellCard } from '../components/ShellCard';
import { LoginScreen } from './LoginScreen';
import { createOrder, fetchVendorProducts } from '../lib/api';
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

const serviceCopy: Record<VendorType, { icon: keyof typeof Ionicons.glyphMap; description: string }> = {
  canteen: {
    icon: 'restaurant-outline',
    description: 'Live menu, prep estimates, and late-night campus food.',
  },
  hostel_store: {
    icon: 'basket-outline',
    description: 'Stationery, groceries, hygiene, and room essentials.',
  },
  print_shop: {
    icon: 'print-outline',
    description: 'Assignments, notes, posters, and quick pick-up print runs.',
  },
  pharmacy: {
    icon: 'medkit-outline',
    description: 'Everyday medicines and utility health products.',
  },
};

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
  const [selectedVendorId, setSelectedVendorId] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedItems, setSelectedItems] = useState<Record<string, number>>({});
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const grouped = ['canteen', 'hostel_store', 'print_shop', 'pharmacy'].map((type) => ({
    type: type as VendorType,
    items: data.vendors.filter((vendor) => vendor.type === type),
  }));

  const selectedVendor = useMemo(
    () => data.vendors.find((vendor) => vendor.id === selectedVendorId) ?? null,
    [data.vendors, selectedVendorId],
  );

  const orderTotal = products.reduce((sum, product) => {
    const quantity = selectedItems[product.id] ?? 0;
    return sum + Number(product.price) * quantity;
  }, 0);

  async function handleSelectVendor(vendorId: string) {
    setSelectedVendorId(vendorId);
    setActionMessage(null);
    setIsLoadingProducts(true);
    try {
      const nextProducts = await fetchVendorProducts(vendorId);
      setProducts(nextProducts);
      setSelectedItems({});
    } catch {
      setProducts([]);
      setActionMessage('Could not load products for this vendor right now.');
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
    if (!accessToken || !profile?.zone?.id || !selectedVendor) {
      setActionMessage('Please sign in with the demo account before placing an order.');
      return;
    }

    const items = Object.entries(selectedItems)
      .filter(([, quantity]) => quantity > 0)
      .map(([productId, quantity]) => ({ productId, quantity }));

    if (items.length === 0) {
      setActionMessage('Add at least one item to your order.');
      return;
    }

    try {
      setActionMessage('Placing order...');
      await createOrder({
        token: accessToken,
        vendorId: selectedVendor.id,
        zoneId: profile.zone.id,
        vendorType: selectedVendor.type,
        items,
      });
      setActionMessage('Order placed successfully. Check the Orders tab.');
      setSelectedItems({});
      onOrderPlaced();
    } catch {
      setActionMessage('Order failed. Make sure the backend seed is loaded and your wallet has balance.');
    }
  }

  return (
    <Screen refreshing={data.isLoading} onRefresh={data.refresh}>
      <SectionHeader
        eyebrow="Services"
        title="Everything students queue for, minus the queue."
        subtitle="A clearer service layer for meals, essentials, prints, and health support."
      />

      {grouped.map((group) => (
        <ShellCard key={group.type}>
          <View style={styles.categoryHead}>
            <View style={styles.categoryTitleWrap}>
              <View style={styles.categoryIcon}>
                <Ionicons color={palette.ink} name={serviceCopy[group.type].icon} size={18} />
              </View>
              <View style={styles.categoryTextWrap}>
                <Text style={styles.categoryTitle}>{group.type.replace('_', ' ')}</Text>
                <Text style={styles.categoryDescription}>{serviceCopy[group.type].description}</Text>
              </View>
            </View>
          </View>

          {group.items.length === 0 ? (
            <Text style={styles.emptyText}>
              No live backend data for this category yet. Demo cards will appear as vendors are onboarded.
            </Text>
          ) : null}

          {group.items.map((vendor) => (
            <Pressable key={vendor.id} onPress={() => void handleSelectVendor(vendor.id)} style={styles.serviceRow}>
              <View style={styles.serviceMeta}>
                <Text style={styles.serviceName}>{vendor.name}</Text>
                <Text style={styles.serviceInfo}>
                  {vendor.zone?.name ?? 'Campus'} · Delivery fee ₹{vendor.deliveryFee} · Prep {vendor.averagePrepMinutes} min
                </Text>
              </View>
              <View style={[styles.serviceBadge, vendor.isOpen ? styles.badgeOpen : styles.badgeClosed]}>
                <Text style={styles.serviceBadgeText}>{vendor.isOpen ? 'Ready' : 'Closed'}</Text>
              </View>
            </Pressable>
          ))}
        </ShellCard>
      ))}

      {!sessionUser ? (
        <LoginScreen
          error={authError}
          isAuthenticating={isAuthenticating}
          onLogin={onLogin}
        />
      ) : null}

      {selectedVendor ? (
        <ShellCard>
          <Text style={styles.copilotTitle}>{selectedVendor.name}</Text>
          <Text style={styles.copilotText}>
            {selectedVendor.zone?.name ?? 'Campus'} · Wallet checkout · Delivering to {profile?.zone?.name ?? 'your zone'}
          </Text>
          {isLoadingProducts ? <Text style={styles.emptyText}>Loading products...</Text> : null}
          {!isLoadingProducts && products.length === 0 ? (
            <Text style={styles.emptyText}>No products were returned for this vendor.</Text>
          ) : null}
          {products.map((product) => (
            <View key={product.id} style={styles.productRow}>
              <View style={styles.productMeta}>
                <Text style={styles.serviceName}>{product.name}</Text>
                <Text style={styles.serviceInfo}>
                  {product.category} · ₹{product.price}
                </Text>
              </View>
              <View style={styles.quantityControls}>
                <Pressable onPress={() => updateQuantity(product.id, -1)} style={styles.quantityButton}>
                  <Text style={styles.quantityButtonText}>-</Text>
                </Pressable>
                <Text style={styles.quantityValue}>{selectedItems[product.id] ?? 0}</Text>
                <Pressable onPress={() => updateQuantity(product.id, 1)} style={styles.quantityButton}>
                  <Text style={styles.quantityButtonText}>+</Text>
                </Pressable>
              </View>
            </View>
          ))}
          <View style={styles.checkoutRow}>
            <Text style={styles.checkoutAmount}>Total: ₹{orderTotal.toFixed(2)}</Text>
            <Pressable onPress={() => void handlePlaceOrder()} style={styles.copilotButton}>
              <Text style={styles.copilotButtonText}>Place wallet order</Text>
            </Pressable>
          </View>
          {actionMessage ? <Text style={styles.actionMessage}>{actionMessage}</Text> : null}
        </ShellCard>
      ) : null}

      <ShellCard>
        <Text style={styles.copilotTitle}>Need the app to decide for you?</Text>
        <Text style={styles.copilotText}>
          Campus Copilot can turn vague requests like “get me dinner near the library” into the fastest action path.
        </Text>
        <Pressable onPress={() => onSelectTab('assistant')} style={styles.copilotButton}>
          <Text style={styles.copilotButtonText}>Open Campus Copilot</Text>
        </Pressable>
      </ShellCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  categoryHead: {
    marginBottom: spacing.sm,
  },
  categoryTitleWrap: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: palette.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryTextWrap: {
    flex: 1,
    gap: 4,
  },
  categoryTitle: {
    color: palette.cloud,
    fontSize: 18,
    fontWeight: '800',
    textTransform: 'capitalize',
  },
  categoryDescription: {
    color: palette.cloudMuted,
    fontSize: 13,
    lineHeight: 19,
  },
  serviceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: palette.line,
    gap: spacing.md,
  },
  serviceMeta: {
    flex: 1,
    gap: 4,
  },
  serviceName: {
    color: palette.cloud,
    fontSize: 15,
    fontWeight: '700',
  },
  serviceInfo: {
    color: palette.cloudMuted,
    fontSize: 12,
    lineHeight: 18,
  },
  serviceBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  badgeOpen: {
    backgroundColor: 'rgba(111,240,197,0.18)',
  },
  badgeClosed: {
    backgroundColor: 'rgba(255,127,106,0.18)',
  },
  serviceBadgeText: {
    color: palette.cloud,
    fontSize: 12,
    fontWeight: '700',
  },
  emptyText: {
    color: palette.cloudMuted,
    fontSize: 13,
    lineHeight: 20,
  },
  productRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: palette.line,
  },
  productMeta: {
    flex: 1,
    gap: 4,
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
  },
  quantityButtonText: {
    color: palette.cloud,
    fontWeight: '700',
    fontSize: 18,
  },
  quantityValue: {
    minWidth: 18,
    textAlign: 'center',
    color: palette.cloud,
    fontWeight: '700',
  },
  copilotTitle: {
    color: palette.cloud,
    fontSize: 18,
    fontWeight: '800',
  },
  copilotText: {
    color: palette.cloudMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  copilotButton: {
    alignSelf: 'flex-start',
    backgroundColor: palette.violet,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  copilotButtonText: {
    color: palette.cloud,
    fontWeight: '700',
  },
  checkoutRow: {
    marginTop: spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
  },
  checkoutAmount: {
    color: palette.amber,
    fontSize: 18,
    fontWeight: '800',
  },
  actionMessage: {
    color: palette.cloudMuted,
    fontSize: 13,
    lineHeight: 19,
  },
});
