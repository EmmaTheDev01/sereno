import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import type { CreditCard } from '@/context/AppContext';
import { useApp } from '@/context/AppContext';
import { useTheme } from '@/hooks/use-theme';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';

// ─── Payment Method Icon ─────────────────────────────────────────────────────

function PaymentIcon({ brand, color }: { brand: CreditCard['brand']; color: string }) {
  const icons: Record<CreditCard['brand'], string> = {
    'Visa': 'creditcard.fill',
    'MasterCard': 'creditcard',
    'Apple Pay': 'apple.logo',
    'Mobile Money': 'phone.fill',
  };
  return <SymbolView tintColor={color} name={icons[brand] as any} size={18} />;
}

// ─── Main Screen ─────────────────────────────────────────────────────────────

export default function CheckoutScreen() {
  const {
    cart,
    cartSubtotal,
    deliveryFee,
    serviceFee,
    discountAmount,
    deliveryAddress,
    paymentMethods,
    setDefaultPaymentMethod,
    appliedVoucher,
    createOrder,
    clearCart,
  } = useApp();
  const theme = useTheme();

  const [placing, setPlacing] = useState(false);
  const [selectedPaymentId, setSelectedPaymentId] = useState(
    paymentMethods.find(p => p.is_default)?.id ?? paymentMethods[0]?.id ?? ''
  );

  const grandTotal = Math.max(0, cartSubtotal + deliveryFee + serviceFee - discountAmount);

  const handlePlaceOrder = async () => {
    if (cart.length === 0) {
      Alert.alert('Empty Cart', 'Add items to your cart before placing an order.');
      return;
    }
    setPlacing(true);
    // Simulate a brief processing moment
    await new Promise(res => setTimeout(res, 900));
    createOrder();
    setPlacing(false);
    router.replace('/(tabs)/orders' as any);
  };

  const statusBarHeight = Platform.OS === 'android' ? StatusBar.currentHeight ?? 24 : 0;

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>

      {/* ── Floating Header ──────────────────────────────────────── */}
      <View style={[
        styles.header,
        {
          backgroundColor: theme.background,
          borderBottomColor: theme.border + '18',
          paddingTop: (Platform.OS === 'ios' ? 54 : statusBarHeight + 16),
        }
      ]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={10}>
          <SymbolView tintColor={theme.text} name={'chevron.left' as any} size={18} />
        </Pressable>
        <ThemedText type="subtitle" style={styles.headerTitle}>Checkout</ThemedText>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: Platform.OS === 'ios' ? 112 : statusBarHeight + 80 }
        ]}
      >

        {/* ── Delivery Address ─────────────────────────────────────── */}
        <SectionCard theme={theme} title="Delivery To" icon="location.fill">
          <ThemedText type="smallBold" numberOfLines={2} style={styles.addressText}>
            {deliveryAddress}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary" style={{ marginTop: 2 }}>
            Standard delivery · Est. 25–40 min
          </ThemedText>
        </SectionCard>

        {/* ── Order Items ──────────────────────────────────────────── */}
        <SectionCard theme={theme} title="Your Order" icon="bag.fill">
          {cart.length === 0 ? (
            <ThemedText type="small" themeColor="textSecondary">No items in cart.</ThemedText>
          ) : (
            cart.map((item, idx) => {
              const extrasTotal = (item.selectedExtras ?? []).reduce((s, e) => s + e.price, 0);
              const customTotal = Object.values(item.selectedCustomizations ?? {}).reduce(
                (s, o) => s + o.price_modifier, 0
              );
              const linePrice = (item.price + extrasTotal + customTotal) * item.quantity;
              return (
                <View
                  key={`${item.id}-${idx}`}
                  style={[
                    styles.orderRow,
                    idx < cart.length - 1 && { borderBottomColor: theme.border + '20', borderBottomWidth: 1 },
                  ]}
                >
                  <Image source={{ uri: item.image_url }} style={styles.itemThumb} />
                  <View style={styles.itemInfo}>
                    <ThemedText type="smallBold" numberOfLines={1}>{item.name}</ThemedText>
                    {item.selectedExtras && item.selectedExtras.length > 0 && (
                      <ThemedText type="small" themeColor="textSecondary" style={{ fontSize: 11 }}>
                        + {item.selectedExtras.map(e => e.name).join(', ')}
                      </ThemedText>
                    )}
                    <View style={styles.qtyRow}>
                      <View style={[styles.qtyBadge, { backgroundColor: theme.backgroundElement }]}>
                        <ThemedText type="smallBold" style={{ fontSize: 11 }}>x{item.quantity}</ThemedText>
                      </View>
                      <ThemedText type="smallBold" style={{ color: theme.accent }}>
                        RWF {linePrice.toLocaleString()}
                      </ThemedText>
                    </View>
                  </View>
                </View>
              );
            })
          )}
        </SectionCard>

        {/* ── Payment Method ───────────────────────────────────────── */}
        <SectionCard theme={theme} title="Payment Method" icon="creditcard.fill">
          {paymentMethods.map(pm => {
            const selected = pm.id === selectedPaymentId;
            return (
              <Pressable
                key={pm.id}
                onPress={() => setSelectedPaymentId(pm.id)}
                style={[
                  styles.payRow,
                  {
                    backgroundColor: selected ? theme.accent + '12' : theme.backgroundElement,
                    borderColor: selected ? theme.accent : theme.border + '20',
                    borderWidth: 1.5,
                  },
                ]}
              >
                <View style={[styles.payIconBox, { backgroundColor: selected ? theme.accent + '20' : theme.border + '15' }]}>
                  <PaymentIcon brand={pm.brand} color={selected ? theme.accent : theme.textSecondary} />
                </View>
                <View style={{ flex: 1, marginLeft: Spacing.two }}>
                  <ThemedText type="smallBold">{pm.brand}</ThemedText>
                  {pm.last_four && (
                    <ThemedText type="small" themeColor="textSecondary">
                      •••• {pm.last_four}
                    </ThemedText>
                  )}
                </View>
                <View style={[
                  styles.radioOuter,
                  { borderColor: selected ? theme.accent : theme.border }
                ]}>
                  {selected && <View style={[styles.radioInner, { backgroundColor: theme.accent }]} />}
                </View>
              </Pressable>
            );
          })}
        </SectionCard>

        {/* ── Price Summary ────────────────────────────────────────── */}
        <SectionCard theme={theme} title="Price Summary" icon="list.bullet.rectangle">
          <PriceLine label="Subtotal" value={cartSubtotal} theme={theme} />
          <PriceLine label="Delivery fee" value={deliveryFee} theme={theme} />
          <PriceLine label="Service fee" value={serviceFee} theme={theme} />
          {discountAmount > 0 && (
            <PriceLine
              label={`Discount (${appliedVoucher?.code ?? 'PROMO'})`}
              value={-discountAmount}
              theme={theme}
              accent
            />
          )}
          <View style={[styles.totalDivider, { backgroundColor: theme.border + '25' }]} />
          <View style={styles.totalRow}>
            <ThemedText type="smallBold" style={styles.totalLabel}>Total</ThemedText>
            <ThemedText type="subtitle" style={[styles.totalValue, { color: theme.accent }]}>
              RWF {grandTotal.toLocaleString()}
            </ThemedText>
          </View>
        </SectionCard>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* ── Sticky Place Order Button ────────────────────────────── */}
      <View style={[
        styles.footer,
        {
          backgroundColor: theme.background,
          borderTopColor: theme.border + '20',
          paddingBottom: Platform.OS === 'ios' ? 36 : 20,
        }
      ]}>
        <View style={styles.footerTotal}>
          <ThemedText type="small" themeColor="textSecondary">Total</ThemedText>
          <ThemedText type="subtitle" style={{ color: theme.accent }}>
            RWF {grandTotal.toLocaleString()}
          </ThemedText>
        </View>
        <Pressable
          onPress={handlePlaceOrder}
          disabled={placing || cart.length === 0}
          style={({ pressed }) => [
            styles.placeBtn,
            { backgroundColor: theme.primary, opacity: pressed || placing ? 0.85 : 1 },
          ]}
        >
          {placing ? (
            <ActivityIndicator color={theme.background} size="small" />
          ) : (
            <>
              <SymbolView tintColor={theme.background} name={'bag.fill' as any} size={16} />
              <ThemedText style={[styles.placeBtnText, { color: theme.background }]}>
                Place Order
              </ThemedText>
            </>
          )}
        </Pressable>
      </View>
    </View>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function SectionCard({
  theme, title, icon, children,
}: {
  theme: any; title: string; icon: string; children: React.ReactNode;
}) {
  return (
    <View style={[styles.card, { backgroundColor: theme.backgroundElement, borderColor: theme.border + '18' }]}>
      <View style={styles.cardHeader}>
        <View style={[styles.cardIconBox, { backgroundColor: theme.accent + '18' }]}>
          <SymbolView tintColor={theme.accent} name={icon as any} size={14} />
        </View>
        <ThemedText type="smallBold" style={styles.cardTitle}>{title}</ThemedText>
      </View>
      {children}
    </View>
  );
}

function PriceLine({
  label, value, theme, accent = false,
}: {
  label: string; value: number; theme: any; accent?: boolean;
}) {
  const displayValue = `${value < 0 ? '-' : ''}RWF ${Math.abs(value).toLocaleString()}`;
  return (
    <View style={styles.priceRow}>
      <ThemedText type="small" themeColor="textSecondary">{label}</ThemedText>
      <ThemedText
        type="smallBold"
        style={{ color: accent ? '#4ade80' : theme.text }}
      >
        {displayValue}
      </ThemedText>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: { flex: 1 },

  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.three,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 17, fontWeight: '700' },

  scroll: {
    paddingHorizontal: Spacing.three,
    paddingBottom: 24,
    gap: Spacing.three,
  },

  // Cards
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    marginBottom: Spacing.one,
  },
  cardIconBox: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: { fontSize: 14, fontWeight: '700' },

  // Address
  addressText: { fontSize: 14, lineHeight: 20 },

  // Order Items
  orderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.two,
    gap: Spacing.two,
  },
  itemThumb: {
    width: 54,
    height: 54,
    borderRadius: 14,
    resizeMode: 'cover',
  },
  itemInfo: { flex: 1, gap: 3 },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    marginTop: 4,
  },
  qtyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },

  // Payment
  payRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    padding: Spacing.two,
  },
  payIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },

  // Price Summary
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  totalDivider: { height: 1, marginVertical: Spacing.one },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { fontSize: 15, fontWeight: '700' },
  totalValue: { fontSize: 20, fontWeight: '800' },

  // Footer
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
    paddingTop: 16,
    borderTopWidth: 1,
    gap: Spacing.three,
  },
  footerTotal: {
    flex: 1,

  },
  placeBtn: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 18,
  },
  placeBtnText: { fontSize: 12, fontWeight: '800' },
});
