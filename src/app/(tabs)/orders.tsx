import React, { useState } from 'react';
import {
  View, StyleSheet, ScrollView, Pressable, Image,
  Platform, TextInput, Modal, Dimensions,
} from 'react-native';
import { SymbolView } from 'expo-symbols';
import { useApp, Order } from '@/context/AppContext';
import { useTheme } from '@/hooks/use-theme';
import { ThemedText } from '@/components/themed-text';
import { Header } from '@/components/Header';
import { CartModal } from '@/components/CartModal';
import { Spacing, BottomTabInset } from '@/constants/theme';
import { RealMap } from '@/components/RealMap';
import { router } from 'expo-router';

export default function OrdersScreen() {
  const { 
    orders, 
    activeDriver, 
    submitDriverRating, 
    submitMenuItemRating,
    userCoords,
    restaurantCoords
  } = useApp();

  const theme = useTheme();
  const [cartVisible, setCartVisible] = useState(false);
  
  // Rating states
  const [ratingOrder, setRatingOrder] = useState<Order | null>(null);
  const [driverStars, setDriverStars] = useState(5);
  const [driverComment, setDriverComment] = useState('');
  const [itemId, setItemId] = useState<string | null>(null);
  const [itemStars, setItemStars] = useState(5);
  const [itemReview, setItemReview] = useState('');

  // Expandable completed orders state
  const [expandedOrders, setExpandedOrders] = useState<Record<string, boolean>>({});

  const toggleExpand = (orderId: string) => {
    setExpandedOrders(prev => ({
      ...prev,
      [orderId]: !prev[orderId]
    }));
  };

  const statusLabel = (s: Order['status']) =>
    ({ pending: 'Order Placed', preparing: 'Preparing', on_the_way: 'Out for Delivery', delivered: 'Delivered', cancelled: 'Cancelled' }[s]);

  const statusColor = (s: Order['status']) =>
    ({ pending: theme.textSecondary, preparing: theme.accent, on_the_way: theme.accent, delivered: '#2e7d32', cancelled: '#ef4444' }[s]);

  const statusIcon = (s: Order['status']) =>
    ({ pending: 'clock', preparing: 'flame.fill', on_the_way: 'bicycle', delivered: 'checkmark.circle.fill', cancelled: 'xmark.circle.fill' }[s] as any);

  const STEPS: Array<{ key: Order['status']; label: string; icon: any }> = [
    { key: 'preparing', label: 'Preparing', icon: 'flame.fill' },
    { key: 'on_the_way', label: 'On the way', icon: 'bicycle' },
    { key: 'delivered', label: 'Delivered', icon: 'checkmark.circle.fill' },
  ];

  const stepIndex = (s: Order['status']) =>
    STEPS.findIndex(t => t.key === s);

  const openRating = (order: Order) => {
    setRatingOrder(order);
    setDriverStars(order.driver_rating?.rating ?? 5);
    setDriverComment(order.driver_rating?.comment ?? '');
    setItemId(order.items[0]?.id ?? null);
    setItemStars(5);
    setItemReview('');
  };

  const submitRating = () => {
    if (!ratingOrder) return;
    submitDriverRating(ratingOrder.id, driverStars, driverComment);
    if (itemId) submitMenuItemRating(ratingOrder.id, itemId, itemStars, itemReview);
    setRatingOrder(null);
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <Header onCartPress={() => setCartVisible(true)} />
      <CartModal visible={cartVisible} onClose={() => setCartVisible(false)} onNavigateToOrders={() => {}} />

      {/* ── Rating Modal ──────────────────────────────────────────────────── */}
      <Modal visible={!!ratingOrder} animationType="slide" transparent onRequestClose={() => setRatingOrder(null)}>
        <View style={styles.modalOverlay}>
          <Pressable style={StyleSheet.absoluteFillObject} onPress={() => setRatingOrder(null)} />
          <View style={[styles.ratingSheet, { backgroundColor: theme.background }]}>
            <View style={[styles.dragHandle, { backgroundColor: theme.border + '80' }]} />
            <View style={styles.ratingHeader}>
              <ThemedText type="subtitle" style={{ fontWeight: '800' }}>Rate your order</ThemedText>
              <Pressable onPress={() => setRatingOrder(null)} style={[styles.closeBtn, { backgroundColor: theme.backgroundElement }]}>
                <SymbolView tintColor={theme.text} name="xmark" size={13} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: Spacing.six }}>
              {/* Driver rating */}
              <ThemedText type="smallBold" style={styles.ratingLabel}>Delivery Driver</ThemedText>
              <View style={styles.driverRow}>
                <Image source={{ uri: activeDriver.avatar }} style={styles.driverAvatar} />
                <ThemedText type="smallBold" style={{ marginLeft: Spacing.two }}>{activeDriver.name}</ThemedText>
              </View>
              <View style={styles.starsRow}>
                {[1, 2, 3, 4, 5].map(s => (
                  <Pressable key={s} onPress={() => setDriverStars(s)}>
                    <SymbolView tintColor={s <= driverStars ? '#ffd700' : theme.border} name={s <= driverStars ? 'star.fill' : 'star'} size={30} style={{ marginHorizontal: 4 }} />
                  </Pressable>
                ))}
              </View>
              <TextInput
                placeholder="Comment on the delivery..."
                placeholderTextColor={theme.textSecondary}
                value={driverComment}
                onChangeText={setDriverComment}
                style={[styles.reviewInput, { borderColor: theme.border, color: theme.text, backgroundColor: theme.backgroundSelected + '18' }]}
              />

              {/* Item rating */}
              {ratingOrder && ratingOrder.items.length > 0 && (
                <>
                  <ThemedText type="smallBold" style={[styles.ratingLabel, { marginTop: Spacing.three }]}>Rate a Dish</ThemedText>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: Spacing.one, marginBottom: Spacing.two }}>
                    {ratingOrder.items.map(i => (
                      <Pressable
                        key={i.id}
                        onPress={() => setItemId(i.id)}
                        style={[styles.itemPill, {
                          backgroundColor: itemId === i.id ? theme.primary : theme.backgroundElement,
                          borderColor: itemId === i.id ? theme.primary : theme.border + '30', borderWidth: 1,
                        }]}
                      >
                        <ThemedText type="small" style={{ color: itemId === i.id ? theme.background : theme.text }}>
                          {i.name}
                        </ThemedText>
                      </Pressable>
                    ))}
                  </ScrollView>
                  <View style={styles.starsRow}>
                    {[1, 2, 3, 4, 5].map(s => (
                      <Pressable key={s} onPress={() => setItemStars(s)}>
                        <SymbolView tintColor={s <= itemStars ? '#ffd700' : theme.border} name={s <= itemStars ? 'star.fill' : 'star'} size={28} style={{ marginHorizontal: 4 }} />
                      </Pressable>
                    ))}
                  </View>
                  <TextInput
                    placeholder="How did this dish taste?"
                    placeholderTextColor={theme.textSecondary}
                    value={itemReview}
                    onChangeText={setItemReview}
                    style={[styles.reviewInput, { borderColor: theme.border, color: theme.text, backgroundColor: theme.backgroundSelected + '18' }]}
                  />
                </>
              )}

              <Pressable onPress={submitRating} style={[styles.submitBtn, { backgroundColor: theme.primary }]}>
                <ThemedText style={{ color: theme.background, fontWeight: '800', fontSize: 16 }}>Submit Rating</ThemedText>
              </Pressable>
            </ScrollView>
          </View>
        </View>
      </Modal>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: Platform.OS === 'ios' ? 124 : 104, paddingBottom: BottomTabInset + Spacing.six },
        ]}
      >
        <ThemedText type="subtitle" style={styles.pageTitle}>My Orders</ThemedText>
        <ThemedText type="small" themeColor="textSecondary" style={{ marginBottom: Spacing.four }}>
          Track active deliveries and view complete order details
        </ThemedText>

        {orders.length === 0 && (
          <View style={styles.empty}>
            <SymbolView tintColor={theme.border} name="bag" size={60} style={{ opacity: 0.5 }} />
            <ThemedText type="default" style={{ marginTop: Spacing.two, textAlign: 'center' }}>No orders yet</ThemedText>
            <ThemedText type="small" themeColor="textSecondary" style={{ marginTop: 4, textAlign: 'center' }}>
              Add items to your cart on discover screen and place an order!
            </ThemedText>
          </View>
        )}

        {orders.map(order => {
          const isActive = order.status === 'preparing' || order.status === 'on_the_way';
          const curStep = stepIndex(order.status);
          const isExpanded = !!expandedOrders[order.id] || isActive;

          return (
            <View key={order.id} style={[styles.orderCard, {
              backgroundColor: theme.backgroundElement,
              borderColor: theme.border + '20', 
              borderWidth: 1,
            }]}>
              
              {/* ── Order head / Summary strip ────────────────────────────── */}
              <Pressable 
                onPress={() => !isActive && toggleExpand(order.id)}
                style={[styles.orderHead, { borderBottomColor: theme.border + '15' }]}
              >
                <View style={{ flex: 1 }}>
                  <ThemedText type="smallBold" style={{ fontSize: 13, letterSpacing: 0.5 }}>
                    ORDER {order.id.toUpperCase()}
                  </ThemedText>
                  
                  {/* Summary info if collapsed */}
                  {!isExpanded ? (
                    <ThemedText type="small" themeColor="textSecondary" style={{ fontSize: 11, marginTop: 3 }}>
                      {order.items.length} {order.items.length === 1 ? 'item' : 'items'} · RWF {order.total_amount.toLocaleString()}
                    </ThemedText>
                  ) : (
                    <ThemedText type="small" themeColor="textSecondary" style={{ fontSize: 11, marginTop: 3 }}>
                      {new Date(order.created_at).toLocaleDateString('en-RW', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </ThemedText>
                  )}
                </View>
                
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
                  <View style={[styles.statusPill, { backgroundColor: statusColor(order.status) + '18' }]}>
                    <SymbolView tintColor={statusColor(order.status)} name={statusIcon(order.status)} size={12} />
                    <ThemedText type="smallBold" style={{ color: statusColor(order.status), fontSize: 11, marginLeft: 5 }}>
                      {statusLabel(order.status)}
                    </ThemedText>
                  </View>

                  {!isActive && (
                    <SymbolView 
                      tintColor={theme.textSecondary} 
                      name={isExpanded ? "chevron.up" : "chevron.down"} 
                      size={14} 
                    />
                  )}
                </View>
              </Pressable>

              {/* ── Collapsible Content Container ─────────────────────────── */}
              {isExpanded && (
                <View style={styles.expandedContent}>
                  
                  {/* ── Active Route / Tracker Map ─────────────────────────── */}
                  <View style={styles.mapWrapper}>
                    <RealMap
                      userCoords={userCoords}
                      restaurantCoords={restaurantCoords}
                      driverCoords={order.status === 'on_the_way' ? activeDriver : undefined}
                      height={isActive ? 160 : 120}
                      interactive={false}
                    />
                  </View>

                  {/* ── Step tracker (active orders only) ─────────────────────── */}
                  {isActive && (
                    <View style={[styles.stepTrack, { backgroundColor: theme.backgroundSelected + '15' }]}>
                      {STEPS.map((step, idx) => {
                        const done = curStep >= idx;
                        const active = curStep === idx;
                        return (
                          <React.Fragment key={step.key}>
                            <View style={styles.stepCol}>
                              <View style={[styles.stepBubble, {
                                backgroundColor: done ? theme.primary : theme.border + '30',
                              }]}>
                                <SymbolView tintColor={done ? theme.background : theme.border} name={step.icon} size={11} />
                              </View>
                              <ThemedText style={[styles.stepLabel, {
                                color: done ? theme.text : theme.textSecondary,
                                fontWeight: active ? '800' : '500',
                              }]}>
                                {step.label}
                              </ThemedText>
                            </View>
                            {idx < STEPS.length - 1 && (
                              <View style={[styles.stepLine, {
                                backgroundColor: curStep > idx ? theme.primary : theme.border + '30',
                              }]} />
                            )}
                          </React.Fragment>
                        );
                      })}
                    </View>
                  )}

                  {/* ── Driver banner (active orders only) ───────────────────── */}
                  {isActive && (
                    <View style={[styles.driverBanner, { borderColor: theme.border + '20' }]}>
                      <Image source={{ uri: activeDriver.avatar }} style={styles.driverAvatarSm} />
                      <View style={{ flex: 1, marginLeft: Spacing.two }}>
                        <ThemedText type="smallBold">{activeDriver.name}</ThemedText>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 2 }}>
                          <SymbolView tintColor="#ffd700" name="star.fill" size={11} />
                          <ThemedText type="small" themeColor="textSecondary" style={{ marginLeft: 3, fontSize: 11 }}>
                            4.8 · Top Rated Rider
                          </ThemedText>
                        </View>
                      </View>
                      <View style={{ flexDirection: 'row', gap: Spacing.one }}>
                        <View style={[styles.driverBtn, { backgroundColor: theme.primary }]}>
                          <SymbolView tintColor={theme.background} name="phone.fill" size={12} />
                        </View>
                        <View style={[styles.driverBtn, { backgroundColor: theme.primary }]}>
                          <SymbolView tintColor={theme.background} name="message.fill" size={12} />
                        </View>
                      </View>
                    </View>
                  )}

                  {/* ── Order Items with Images ────────────────────────────── */}
                  <View style={styles.itemsList}>
                    <ThemedText type="smallBold" style={styles.sectionHeader}>Items Ordered</ThemedText>
                    {order.items.map(item => (
                      <View key={item.id} style={[styles.itemRow, { borderBottomColor: theme.border + '15' }]}>
                        <Image source={{ uri: item.image_url }} style={styles.itemImg} />
                        <View style={{ flex: 1, marginLeft: Spacing.two }}>
                          <ThemedText type="smallBold" numberOfLines={1}>{item.name}</ThemedText>
                          <ThemedText type="small" themeColor="textSecondary" style={{ fontSize: 11, marginTop: 2 }}>
                            {item.quantity} × RWF {item.price.toLocaleString()}
                          </ThemedText>
                          
                          {/* Selection options / Customizations display */}
                          {item.selectedCustomizations && Object.keys(item.selectedCustomizations).length > 0 && (
                            <ThemedText type="small" themeColor="textSecondary" style={{ fontSize: 10, fontStyle: 'italic', marginTop: 2 }}>
                              Size/Type: {Object.values(item.selectedCustomizations).map(opt => opt.name).join(', ')}
                            </ThemedText>
                          )}
                          {item.selectedExtras && item.selectedExtras.length > 0 && (
                            <ThemedText type="small" themeColor="textSecondary" style={{ fontSize: 10, marginTop: 2 }}>
                              Extras: {item.selectedExtras.map(e => e.name).join(', ')}
                            </ThemedText>
                          )}
                          {item.notes ? (
                            <ThemedText type="small" themeColor="textSecondary" style={{ fontSize: 10, fontStyle: 'italic', marginTop: 2 }}>
                              Note: "{item.notes}"
                            </ThemedText>
                          ) : null}
                        </View>
                        <ThemedText type="smallBold" style={{ color: theme.accent, fontWeight: '700' }}>
                          RWF {(item.price * item.quantity).toLocaleString()}
                        </ThemedText>
                      </View>
                    ))}
                  </View>

                  {/* ── Complete Payment Receipt breakdown ────────────────── */}
                  <View style={[styles.billBox, { backgroundColor: theme.backgroundSelected + '12', borderColor: theme.border + '20' }]}>
                    <ThemedText type="smallBold" style={{ fontSize: 13, marginBottom: Spacing.two }}>Payment Summary</ThemedText>
                    
                    <BillRow label="Subtotal" value={`RWF ${order.subtotal.toLocaleString()}`} theme={theme} />
                    <BillRow label="Delivery fee" value={`RWF ${order.delivery_fee.toLocaleString()}`} theme={theme} />
                    <BillRow label="Service fee" value={`RWF ${order.service_fee.toLocaleString()}`} theme={theme} />
                    {order.discount_amount > 0 && (
                      <BillRow label="Discount coupon" value={`-RWF ${order.discount_amount.toLocaleString()}`} theme={theme} green />
                    )}
                    
                    <View style={[styles.billDivider, { backgroundColor: theme.border + '30' }]} />
                    <BillRow
                      label="Total Paid"
                      value={`RWF ${order.total_amount.toLocaleString()}`}
                      theme={theme}
                      bold
                    />

                    {/* Delivery Location information */}
                    <View style={[styles.addressRow, { borderTopColor: theme.border + '15' }]}>
                      <SymbolView tintColor={theme.accent} name="mappin.and.ellipse" size={13} />
                      <ThemedText type="small" themeColor="textSecondary" style={{ marginLeft: 6, flex: 1, fontSize: 11 }}>
                        Deliver to: {order.delivery_address} ({order.delivery_distance_km} km)
                      </ThemedText>
                    </View>
                  </View>

                  {/* ── Review section (delivered orders only) ─────────────── */}
                  {order.status === 'delivered' && (
                    <View style={[styles.ratingFooter, { borderTopColor: theme.border + '15' }]}>
                      {order.driver_rating ? (
                        <View style={[styles.ratedRow, { backgroundColor: theme.backgroundSelected + '20' }]}>
                          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            {[1, 2, 3, 4, 5].map(s => (
                              <SymbolView key={s} tintColor={s <= order.driver_rating!.rating ? '#ffd700' : theme.border + '60'} name={s <= order.driver_rating!.rating ? 'star.fill' : 'star'} size={12} style={{ marginRight: 2 }} />
                            ))}
                            <ThemedText type="smallBold" style={{ marginLeft: 6, fontSize: 12 }}>
                              Rated {order.driver_rating.rating}/5
                            </ThemedText>
                          </View>
                          {order.driver_rating.comment ? (
                            <ThemedText type="small" themeColor="textSecondary" style={{ fontSize: 11, marginTop: 3, fontStyle: 'italic' }}>
                              "{order.driver_rating.comment}"
                            </ThemedText>
                          ) : null}
                        </View>
                      ) : (
                        <Pressable
                          onPress={() => openRating(order)}
                          style={[styles.rateBtn, { borderColor: theme.accent }]}
                        >
                          <SymbolView tintColor={theme.accent} name="star.bubble" size={14} />
                          <ThemedText type="smallBold" style={{ color: theme.accent, marginLeft: Spacing.one }}>
                            Rate Delivery & Food
                          </ThemedText>
                        </Pressable>
                      )}
                    </View>
                  )}
                </View>
              )}
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

function BillRow({ label, value, theme, bold, green }: { label: string; value: string; theme: any; bold?: boolean; green?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginVertical: 4 }}>
      <ThemedText type="small" themeColor={bold ? undefined : 'textSecondary'}
        style={bold ? { fontWeight: '800', fontSize: 13 } : { fontSize: 11 }}>
        {label}
      </ThemedText>
      <ThemedText type="smallBold" style={bold ? { color: theme.accent, fontSize: 14, fontWeight: '800' } : green ? { color: '#2e7d32', fontSize: 11 } : { fontSize: 11 }}>
        {value}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: Spacing.three },
  pageTitle: { fontWeight: '900', fontSize: 24, letterSpacing: -0.5 },
  empty: { alignItems: 'center', paddingVertical: Spacing.six },
  orderCard: { borderRadius: 28, marginBottom: Spacing.three, overflow: 'hidden' },
  orderHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: Spacing.three, borderBottomWidth: 1 },
  statusPill: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.two, paddingVertical: 5, borderRadius: 14 },
  expandedContent: { paddingBottom: Spacing.two },
  mapWrapper: { height: 160, width: '100%', borderBottomWidth: 1, borderColor: 'rgba(215,184,155,0.1)' },
  stepTrack: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.three, paddingVertical: Spacing.two, margin: Spacing.three, borderRadius: 18 },
  stepCol: { alignItems: 'center', flex: 1 },
  stepBubble: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  stepLabel: { fontSize: 9, marginTop: 4, textAlign: 'center' },
  stepLine: { height: 3, flex: 2, marginBottom: 14 },
  driverBanner: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.three, paddingVertical: Spacing.two, borderTopWidth: 1, borderBottomWidth: 1 },
  driverAvatarSm: { width: 38, height: 38, borderRadius: 19 },
  driverBtn: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  itemsList: { paddingHorizontal: Spacing.three, marginTop: Spacing.two },
  sectionHeader: { fontSize: 13, marginBottom: Spacing.one },
  itemRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.two, borderBottomWidth: 1 },
  itemImg: { width: 52, height: 52, borderRadius: 12 },
  billBox: { margin: Spacing.three, borderRadius: 18, borderWidth: 1, padding: Spacing.two },
  billDivider: { height: 1, marginVertical: Spacing.one },
  addressRow: { flexDirection: 'row', alignItems: 'center', marginTop: Spacing.one, paddingTop: Spacing.one, borderTopWidth: 1 },
  ratingFooter: { padding: Spacing.three, borderTopWidth: 1 },
  ratedRow: { padding: Spacing.two, borderRadius: 14 },
  rateBtn: { flexDirection: 'row', height: 44, borderRadius: 22, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  ratingSheet: { borderTopLeftRadius: 36, borderTopRightRadius: 36, maxHeight: '90%', paddingHorizontal: Spacing.three },
  dragHandle: { width: 44, height: 5, borderRadius: 2.5, alignSelf: 'center', marginTop: Spacing.two, marginBottom: Spacing.two },
  ratingHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: Spacing.two },
  closeBtn: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  ratingLabel: { fontSize: 15, marginBottom: Spacing.one },
  driverRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.two },
  driverAvatar: { width: 44, height: 44, borderRadius: 22 },
  starsRow: { flexDirection: 'row', justifyContent: 'center', marginVertical: Spacing.two },
  reviewInput: { borderRadius: 16, borderWidth: 1.5, paddingHorizontal: Spacing.three, paddingTop: Spacing.two, paddingBottom: Spacing.two, fontSize: 14, minHeight: 60, textAlignVertical: 'top' },
  itemPill: { paddingHorizontal: Spacing.two, paddingVertical: 7, borderRadius: 14 },
  submitBtn: { height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', marginTop: Spacing.four },
});
