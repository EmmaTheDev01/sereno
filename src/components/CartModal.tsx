import React, { useState } from 'react';
import {
  View, StyleSheet, Modal, Pressable, ScrollView,
  Image, TextInput, Platform, Dimensions, ActivityIndicator,
} from 'react-native';
import { SymbolView } from 'expo-symbols';
import { useApp } from '@/context/AppContext';
import { useTheme } from '@/hooks/use-theme';
import { ThemedText } from './themed-text';
import { Spacing } from '@/constants/theme';
import { RealMap } from './RealMap';

const { width } = Dimensions.get('window');

interface CartModalProps {
  visible: boolean;
  onClose: () => void;
  onNavigateToOrders: () => void;
}

export function CartModal({ visible, onClose, onNavigateToOrders }: CartModalProps) {
  const {
    cart,
    updateCartQuantity,
    removeFromCart,
    cartSubtotal,
    deliveryDistance,
    deliveryFee,
    createOrder,
    deliveryAddress,
    userCoords,
    restaurantCoords,
    appliedVoucher,
    applyVoucherCode,
    removeAppliedVoucher,
    discountAmount,
    serviceFee,
  } = useApp();

  const theme = useTheme();
  const [promoCode, setPromoCode] = useState('');
  const [promoError, setPromoError] = useState('');
  const [promoSuccess, setPromoSuccess] = useState('');
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);

  const deliveryCost = cart.length > 0 ? deliveryFee : 0;
  const grandTotal = Math.max(0, cartSubtotal + deliveryCost + serviceFee - discountAmount);

  const handleApplyPromo = () => {
    setPromoError('');
    setPromoSuccess('');
    if (!promoCode.trim()) return;

    const res = applyVoucherCode(promoCode.trim());
    if (res.success) {
      setPromoSuccess(res.message);
      setPromoCode('');
    } else {
      setPromoError(res.message);
    }
  };

  const handleRemovePromo = () => {
    removeAppliedVoucher();
    setPromoSuccess('');
    setPromoError('');
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;
    setCheckoutLoading(true);
    setTimeout(() => {
      setCheckoutLoading(false);
      setCheckoutSuccess(true);
      createOrder();
      setTimeout(() => {
        setCheckoutSuccess(false);
        onClose();
        onNavigateToOrders();
      }, 2000);
    }, 1500);
  };

  const isOOZ = deliveryDistance > 5.0;

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <Pressable style={styles.backdropPressable} onPress={onClose} />

        <View style={[styles.sheetContainer, { backgroundColor: theme.background }]}>
          {/* Success Overlay */}
          {checkoutSuccess && (
            <View style={[styles.successOverlay, { backgroundColor: theme.background }]}>
              <SymbolView tintColor={theme.accent} name="checkmark.circle.fill" size={80} />
              <ThemedText type="subtitle" style={{ marginTop: Spacing.three, textAlign: 'center' }}>
                Order Placed Successfully!
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary" style={{ marginTop: Spacing.one, textAlign: 'center' }}>
                Preparing your delicious food...
              </ThemedText>
            </View>
          )}

          <View style={[styles.dragHandle, { backgroundColor: theme.border + '80' }]} />

          <View style={styles.header}>
            <ThemedText type="subtitle" style={styles.headerTitle}>My Cart</ThemedText>
            <Pressable onPress={onClose} style={[styles.closeButton, { backgroundColor: theme.backgroundSelected + '50' }]}>
              <SymbolView tintColor={theme.text} name="xmark" size={14} />
            </Pressable>
          </View>

          {cart.length === 0 ? (
            <View style={styles.emptyContainer}>
              <SymbolView tintColor={theme.border} name="bag" size={70} />
              <ThemedText type="default" style={{ marginTop: Spacing.three }}>Your cart is empty</ThemedText>
              <ThemedText type="small" themeColor="textSecondary" style={{ marginTop: Spacing.one, textAlign: 'center' }}>
                Browse our rich bakery & gourmet coffee menu!
              </ThemedText>
              <Pressable onPress={onClose} style={[styles.primaryButton, { backgroundColor: theme.primary, marginTop: Spacing.four }]}>
                <ThemedText style={{ color: theme.background, fontWeight: '700' }}>Browse Menu</ThemedText>
              </Pressable>
            </View>
          ) : (
            <>
              <ScrollView style={styles.cartList} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: Spacing.five }}>
                
                {/* ── Real delivery route map ─────────────────────────────── */}
                <View style={[styles.mapCard, { backgroundColor: theme.background === '#21140e' ? '#160d08' : '#f0e8de', borderColor: theme.border + '40' }]}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.two }}>
                    <SymbolView tintColor={theme.accent} name="map.fill" size={13} />
                    <ThemedText type="smallBold" style={{ marginLeft: 6, fontSize: 13 }}>Delivery Location</ThemedText>
                    <View style={{ flex: 1 }} />
                    <View style={[styles.zoneBadge, { backgroundColor: isOOZ ? '#ef444420' : '#2e7d3220' }]}>
                      <ThemedText style={{ color: isOOZ ? '#ef4444' : '#2e7d32', fontSize: 10, fontWeight: '700' }}>
                        {isOOZ ? '⚠ Out of zone' : `✓ ${deliveryDistance} km`}
                      </ThemedText>
                    </View>
                  </View>

                  {/* Render our safe cross-device RealMap */}
                  <View style={styles.mapContainer}>
                    <RealMap 
                      userCoords={userCoords} 
                      restaurantCoords={restaurantCoords} 
                      height={135} 
                      interactive={false} 
                    />
                  </View>

                  {/* Fee strip */}
                  <View style={[styles.feeStrip, { borderTopColor: theme.border + '20' }]}>
                    <View style={styles.feeCol}>
                      <ThemedText type="small" themeColor="textSecondary" style={{ fontSize: 10 }}>DISTANCE</ThemedText>
                      <ThemedText type="smallBold" style={{ fontSize: 13 }}>{deliveryDistance} km</ThemedText>
                    </View>
                    <View style={[styles.feeDivider, { backgroundColor: theme.border + '30' }]} />
                    <View style={styles.feeCol}>
                      <ThemedText type="small" themeColor="textSecondary" style={{ fontSize: 10 }}>DELIVERY</ThemedText>
                      <ThemedText type="smallBold" style={{ color: theme.accent, fontSize: 13 }}>
                        RWF {deliveryCost.toLocaleString()}
                      </ThemedText>
                    </View>
                    <View style={[styles.feeDivider, { backgroundColor: theme.border + '30' }]} />
                    <View style={styles.feeCol}>
                      <ThemedText type="small" themeColor="textSecondary" style={{ fontSize: 10 }}>SERVICE</ThemedText>
                      <ThemedText type="smallBold" style={{ fontSize: 13 }}>
                        RWF {serviceFee.toLocaleString()}
                      </ThemedText>
                    </View>
                  </View>
                </View>

                {/* ── Address strip ─────────────────────────────────────── */}
                <View style={[styles.locationBanner, { backgroundColor: theme.backgroundSelected + '25', borderColor: theme.border + '40' }]}>
                  <SymbolView tintColor={theme.accent} name="mappin.and.ellipse" size={16} />
                  <View style={{ flex: 1, marginLeft: Spacing.two }}>
                    <ThemedText type="smallBold">Delivery Address</ThemedText>
                    <ThemedText type="small" themeColor="textSecondary" numberOfLines={1}>{deliveryAddress}</ThemedText>
                  </View>
                </View>

                {/* ── Cart items ───────────────────────────────────────── */}
                {cart.map(item => (
                  <View key={item.id} style={[styles.cartItemRow, { borderBottomColor: theme.border + '30' }]}>
                    <Image source={{ uri: item.image_url }} style={styles.itemImage} />
                    <View style={styles.itemMeta}>
                      <ThemedText type="smallBold" numberOfLines={1} style={{ fontSize: 14 }}>{item.name}</ThemedText>
                      <ThemedText type="small" themeColor="textSecondary" style={{ marginVertical: 1, fontSize: 11 }}>{item.category}</ThemedText>
                      
                      {/* Selection options / Customizations display */}
                      {item.selectedCustomizations && Object.keys(item.selectedCustomizations).length > 0 && (
                        <ThemedText type="small" themeColor="textSecondary" style={{ fontSize: 10, fontStyle: 'italic', marginBottom: 2 }}>
                          {Object.values(item.selectedCustomizations).map(opt => opt.name).join(', ')}
                        </ThemedText>
                      )}
                      {item.selectedExtras && item.selectedExtras.length > 0 && (
                        <ThemedText type="small" themeColor="textSecondary" style={{ fontSize: 10, marginBottom: 2 }}>
                          + {item.selectedExtras.map(e => e.name).join(', ')}
                        </ThemedText>
                      )}
                      
                      <ThemedText type="smallBold" style={{ color: theme.accent, fontSize: 13 }}>
                        RWF {item.price.toLocaleString()}
                      </ThemedText>
                    </View>
                    <View style={[styles.qtyContainer, { backgroundColor: theme.backgroundSelected + '30' }]}>
                      <Pressable onPress={() => updateCartQuantity(item.id, item.quantity - 1)} style={styles.qtyButton}>
                        <SymbolView tintColor={theme.text} name="minus" size={12} />
                      </Pressable>
                      <ThemedText type="smallBold" style={styles.qtyText}>{item.quantity}</ThemedText>
                      <Pressable onPress={() => updateCartQuantity(item.id, item.quantity + 1)} style={styles.qtyButton}>
                        <SymbolView tintColor={theme.text} name="plus" size={12} />
                      </Pressable>
                    </View>
                    <Pressable onPress={() => removeFromCart(item.id)} style={styles.trashButton}>
                      <SymbolView tintColor="#ff4d4d" name="trash.fill" size={16} />
                    </Pressable>
                  </View>
                ))}

                {/* ── Promo Voucher claiming ──────────────────────────────── */}
                <View style={styles.promoContainer}>
                  <TextInput
                    placeholder="Enter Coupon (e.g. WELCOME50, SERENO20)"
                    placeholderTextColor={theme.textSecondary + 'bb'}
                    value={promoCode}
                    onChangeText={setPromoCode}
                    autoCapitalize="characters"
                    style={[styles.promoInput, { borderColor: theme.border, color: theme.text, backgroundColor: theme.backgroundSelected + '15' }]}
                  />
                  <Pressable onPress={handleApplyPromo} style={[styles.promoBtn, { backgroundColor: theme.primary }]}>
                    <ThemedText style={{ color: theme.background, fontWeight: '700', fontSize: 13 }}>Apply</ThemedText>
                  </Pressable>
                </View>
                
                {promoError.length > 0 && (
                  <View style={styles.promoResultRow}>
                    <SymbolView tintColor="#ef4444" name="exclamationmark.triangle.fill" size={12} />
                    <ThemedText type="small" style={{ color: '#ef4444', marginLeft: Spacing.one }}>
                      {promoError}
                    </ThemedText>
                  </View>
                )}

                {appliedVoucher && (
                  <View style={[styles.promoSuccessRow, { backgroundColor: '#2e7d3215', borderColor: '#2e7d3235', borderWidth: 1 }]}>
                    <SymbolView tintColor="#2e7d32" name="checkmark.circle.fill" size={15} />
                    <View style={{ flex: 1, marginLeft: Spacing.two }}>
                      <ThemedText type="smallBold" style={{ color: '#2e7d32', fontSize: 12 }}>
                        Coupon '{appliedVoucher.code}' Applied!
                      </ThemedText>
                      <ThemedText type="small" style={{ color: '#2e7d32', fontSize: 11, marginTop: 1 }}>
                        {appliedVoucher.description} (-RWF {discountAmount.toLocaleString()})
                      </ThemedText>
                    </View>
                    <Pressable onPress={handleRemovePromo} style={styles.promoRemoveBtn}>
                      <SymbolView tintColor="#ff4d4d" name="xmark.circle.fill" size={16} />
                    </Pressable>
                  </View>
                )}

                {/* ── Price breakdown ────────────────────────────────────── */}
                <View style={[styles.breakdownCard, { backgroundColor: theme.backgroundSelected + '15', borderColor: theme.border + '30' }]}>
                  <ThemedText type="smallBold" style={styles.breakdownTitle}>Price Details</ThemedText>

                  <BillRow label="Subtotal" value={`RWF ${Math.round(cartSubtotal).toLocaleString()}`} />
                  <BillRow label={`Delivery Fee (${deliveryDistance} km)`} value={`RWF ${Math.round(deliveryCost).toLocaleString()}`} />
                  <BillRow label="Service Fee" value={`RWF ${serviceFee.toLocaleString()}`} />
                  {appliedVoucher && <BillRow label="Voucher Discount" value={`-RWF ${discountAmount.toLocaleString()}`} green />}

                  <View style={[styles.divider, { backgroundColor: theme.border + '40' }]} />

                  <View style={styles.breakdownRow}>
                    <ThemedText type="default" style={{ fontWeight: '850' }}>Total Amount</ThemedText>
                    <ThemedText type="default" style={{ fontWeight: '850', color: theme.accent }}>
                      RWF {Math.round(grandTotal).toLocaleString()}
                    </ThemedText>
                  </View>
                </View>
              </ScrollView>

              {/* ── Sticky checkout button ────────────────────────────────── */}
              <View style={[styles.footer, { borderTopColor: theme.border + '20', backgroundColor: theme.background }]}>
                <Pressable
                  disabled={checkoutLoading}
                  onPress={handleCheckout}
                  style={[styles.checkoutBtn, { backgroundColor: theme.primary }]}
                >
                  {checkoutLoading ? (
                    <ActivityIndicator color={theme.background} />
                  ) : (
                    <>
                      <ThemedText numberOfLines={1} style={[styles.checkoutLabel, { color: theme.background }]}>
                        Confirm Order
                      </ThemedText>
                      <View style={[styles.pricePill, { backgroundColor: theme.background + '30' }]}>
                        <ThemedText numberOfLines={1} style={[styles.checkoutPrice, { color: theme.background }]}>
                          RWF {Math.round(grandTotal).toLocaleString()}
                        </ThemedText>
                      </View>
                    </>
                  )}
                </Pressable>
              </View>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

function BillRow({ label, value, green }: { label: string; value: string; green?: boolean }) {
  const theme = useTheme();
  return (
    <View style={styles.breakdownRow}>
      <ThemedText type="small" themeColor="textSecondary" style={{ flex: 1, fontSize: 12 }}>{label}</ThemedText>
      <ThemedText type="smallBold" style={{ color: green ? '#2e7d32' : theme.text, fontSize: 12 }}>{value}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  backdropPressable: { ...StyleSheet.absoluteFillObject },
  sheetContainer: { borderTopLeftRadius: 36, borderTopRightRadius: 36, height: '90%', width: '100%', paddingHorizontal: Spacing.three, position: 'relative' },
  dragHandle: { width: 44, height: 5, borderRadius: 2.5, alignSelf: 'center', marginTop: Spacing.two, marginBottom: Spacing.two },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: Spacing.one },
  headerTitle: { fontWeight: '800' },
  closeButton: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: Spacing.five },
  primaryButton: { paddingVertical: Spacing.two, paddingHorizontal: Spacing.five, borderRadius: 24 },
  cartList: { flex: 1 },

  // Mini map
  mapCard: { borderRadius: 20, borderWidth: 1.5, padding: Spacing.two, marginBottom: Spacing.two, overflow: 'hidden' },
  mapContainer: { width: '100%', borderRadius: 16, overflow: 'hidden', marginBottom: Spacing.two },
  zoneBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  feeStrip: { flexDirection: 'row', borderTopWidth: 1, marginTop: Spacing.two, paddingTop: Spacing.two },
  feeCol: { flex: 1, alignItems: 'center' },
  feeDivider: { width: 1, height: 30 },

  locationBanner: { flexDirection: 'row', alignItems: 'center', padding: Spacing.two, borderRadius: 16, borderWidth: 1, marginBottom: Spacing.two },
  cartItemRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.two, borderBottomWidth: 1 },
  itemImage: { width: 58, height: 58, borderRadius: 14 },
  itemMeta: { flex: 1, marginLeft: Spacing.two, marginRight: Spacing.one },
  qtyContainer: { flexDirection: 'row', alignItems: 'center', borderRadius: 14, height: 36, paddingHorizontal: 4 },
  qtyButton: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
  qtyText: { marginHorizontal: Spacing.one, fontSize: 14 },
  trashButton: { padding: Spacing.two, marginLeft: Spacing.one },

  promoContainer: { flexDirection: 'row', marginTop: Spacing.two, gap: Spacing.two },
  promoInput: { flex: 1, height: 44, borderRadius: 14, borderWidth: 1.5, paddingHorizontal: Spacing.three, fontSize: 13 },
  promoBtn: { width: 72, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  promoResultRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4, paddingHorizontal: 4 },
  promoSuccessRow: { flexDirection: 'row', alignItems: 'center', marginTop: Spacing.two, padding: Spacing.two, borderRadius: 14 },
  promoRemoveBtn: { padding: 4 },

  breakdownCard: { borderRadius: 24, borderWidth: 1, padding: Spacing.three, marginTop: Spacing.two },
  breakdownTitle: { fontSize: 15, marginBottom: Spacing.two },
  breakdownRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 3 },
  divider: { height: 1, marginVertical: Spacing.two },

  footer: { paddingVertical: Spacing.two, paddingBottom: Platform.OS === 'ios' ? 34 : Spacing.three, borderTopWidth: 1 },
  checkoutBtn: {
    flexDirection: 'row', height: 54, borderRadius: 27,
    alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.three,
  },
  checkoutLabel: { fontWeight: '800', fontSize: 16 },
  pricePill: { paddingHorizontal: Spacing.two, paddingVertical: 6, borderRadius: 14, maxWidth: 160 },
  checkoutPrice: { fontWeight: '800', fontSize: 12 },

  successOverlay: { ...StyleSheet.absoluteFillObject, zIndex: 1000, alignItems: 'center', justifyContent: 'center', padding: Spacing.five, borderTopLeftRadius: 36, borderTopRightRadius: 36 },
});
