import React, { useState, useRef } from 'react';
import { 
  View, StyleSheet, ScrollView, Pressable, Image, 
  Platform, TextInput, Modal, Alert, KeyboardAvoidingView,
  ActivityIndicator
} from 'react-native';
import { SymbolView } from 'expo-symbols';
import { useApp, UserAddress, CreditCard } from '@/context/AppContext';
import { useTheme } from '@/hooks/use-theme';
import { ThemedText } from '@/components/themed-text';
import { Header } from '@/components/Header';
import { CartModal } from '@/components/CartModal';
import { Spacing, BottomTabInset } from '@/constants/theme';
import { router } from 'expo-router';

export default function ProfileScreen() {
  const { 
    user,
    logout,
    themeScheme, 
    setThemeScheme, 
    deliveryAddress, 
    setDeliveryAddress, 
    orders,
    savedAddresses,
    addSavedAddress,
    deleteSavedAddress,
    setDefaultAddress,
    paymentMethods,
    addPaymentMethod,
    deletePaymentMethod,
    setDefaultPaymentMethod,
    vouchers,
    requestUserLocation,
  } = useApp();

  const theme = useTheme();
  
  // Modals Visibility
  const [cartVisible, setCartVisible] = useState(false);
  const [activeModal, setActiveModal] = useState<'addresses' | 'payments' | 'vouchers' | 'support' | null>(null);

  // Addresses State
  const [newAddrLabel, setNewAddrLabel] = useState<'Home' | 'Work' | 'Other'>('Home');
  const [newAddrLine, setNewAddrLine] = useState('');
  const [addressLoading, setAddressLoading] = useState(false);

  // Payments State
  const [newCardBrand, setNewCardBrand] = useState<'Visa' | 'Mobile Money'>('Visa');
  const [newCardHolder, setNewCardHolder] = useState('');
  const [newCardNumber, setNewCardNumber] = useState('');

  // Support Chat State
  const [supportTab, setSupportTab] = useState<'faq' | 'chat'>('faq');
  const [chatMessage, setChatMessage] = useState('');
  const [chatLog, setChatLog] = useState<Array<{ sender: 'bot' | 'user'; text: string }>>([
    { sender: 'bot', text: 'Hello! ☕ I am your Sereno Barista Assistant. Ask me anything about our coffees, store hours, or your delivery route!' }
  ]);
  const [botTyping, setBotTyping] = useState(false);

  // FAQ Accordion State
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const completedCount = orders.filter(o => o.status === 'delivered').length;

  const handleLogout = () => {
    Alert.alert(
      'Log Out',
      'Are you sure you want to log out of Sereno?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Log Out', style: 'destructive', onPress: () => {
          logout();
          router.replace('/');
        }}
      ]
    );
  };

  // Add Address Handler
  const handleAddAddress = () => {
    if (!newAddrLine.trim()) return;
    addSavedAddress({
      label: newAddrLabel,
      address_line: newAddrLine.trim(),
      latitude: -1.9441 + (Math.random() - 0.5) * 0.02,
      longitude: 30.0619 + (Math.random() - 0.5) * 0.02,
      is_default: savedAddresses.length === 0,
    });
    setNewAddrLine('');
    Alert.alert('Success', 'Address added successfully!');
  };

  // GPS Locate Address
  const handleGPSLocate = async () => {
    setAddressLoading(true);
    await requestUserLocation();
    setNewAddrLine(deliveryAddress);
    setAddressLoading(false);
  };

  // Add Card Handler
  const handleAddCard = () => {
    if (!newCardHolder.trim() || !newCardNumber.trim()) return;
    
    // Extract last 4 digits or set default
    const digits = newCardNumber.trim().replace(/\s/g, '');
    const lastFour = digits.substring(digits.length - 4) || '1111';

    addPaymentMethod({
      brand: newCardBrand,
      card_holder: newCardHolder.trim(),
      last_four: lastFour,
      is_default: paymentMethods.length === 0
    });

    setNewCardHolder('');
    setNewCardNumber('');
    Alert.alert('Success', 'Payment method added successfully!');
  };

  // Support Chat Bot Logic
  const handleSendChatMessage = () => {
    if (!chatMessage.trim()) return;
    
    const userText = chatMessage.trim();
    setChatLog(prev => [...prev, { sender: 'user', text: userText }]);
    setChatMessage('');
    setBotTyping(true);

    setTimeout(() => {
      let reply = "I'm a little over-roasted at the moment, but that sounds wonderful! Would you like me to guide you to our espresso selection? ☕";
      const txt = userText.toLowerCase();

      if (txt.includes('mocha') || txt.includes('chocolate')) {
        reply = "Mmm, chocolate! 🍫 Our signature Mocha Dream Crème blends premium organic Belgian cocoa with volcanic Bourbon Arabica espresso. Highly recommended!";
      } else if (txt.includes('croissant') || txt.includes('pastry') || txt.includes('snacks')) {
        reply = "Our croissants are rolled fresh daily with real French butter and melted Belgian chocolate. Try the Chocolate Melt Croissant warm!";
      } else if (txt.includes('address') || txt.includes('deliver') || txt.includes('where')) {
        reply = `We deliver all across Kigali heights, Downtown, and Remera! Your current pin is set to: "${deliveryAddress}".`;
      } else if (txt.includes('fee') || txt.includes('price')) {
        reply = "We charge a flat RWF 500 service fee to support our high-end, temperature-controlled delivery equipment. Quality and warmth, guaranteed!";
      } else if (txt.includes('promo') || txt.includes('voucher') || txt.includes('coupon')) {
        reply = "You can view all your active promotions in the 'My Vouchers' tab. Use coupon code 'WELCOME50' for a flat RWF 500 discount!";
      } else if (txt.includes('order') || txt.includes('history')) {
        reply = `You have made ${orders.length} order(s) with Sereno so far. Go to the 'Orders' tab in the bottom bar to track deliveries!`;
      } else if (txt.includes('hello') || txt.includes('hi') || txt.includes('hey')) {
        reply = "Hey there! ☕ Welcome to the Sereno Coffee Lounge. What delicious brew can I assist you with today?";
      }

      setChatLog(prev => [...prev, { sender: 'bot', text: reply }]);
      setBotTyping(false);
    }, 1200);
  };

  // FAQ Seeds
  const FAQs = [
    { q: "Where does Sereno coffee come from?", a: "We source our premium Bourbon Arabica beans directly from the volcanic soils of Gisenyi, Rwanda, roasted locally in Kigali heights." },
    { q: "What is the service fee?", a: "The flat RWF 500 service fee allows us to maintain our high-end delivery ecosystem, ensuring your beverages arrive fresh and steaming hot." },
    { q: "How do I claim a promo code?", a: "Go to 'My Vouchers' under your profile and select any voucher to apply, or enter coupon codes like WELCOME50 directly at checkout!" },
    { q: "How does GPS location help my order?", a: "By requesting location access on start, Sereno pinpoints your delivery coords, reverse-geocoding them to standard Kigali sectors for fast, error-free courier paths." }
  ];

  return (
    <View style={[styles.mainContainer, { backgroundColor: theme.background }]}>
      <Header onCartPress={() => setCartVisible(true)} />

      <CartModal 
        visible={cartVisible} 
        onClose={() => setCartVisible(false)} 
        onNavigateToOrders={() => router.navigate('/orders')}
      />

      {/* ── PROFILE SCROLL VIEW ────────────────────────────────────────── */}
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { 
          paddingBottom: BottomTabInset + Spacing.six,
          paddingTop: Platform.OS === 'ios' ? 120 : 100 
        }]}
      >
        {/* Dynamic Profile Card */}
        <View style={[styles.profileCard, { 
          backgroundColor: theme.backgroundElement, 
          borderColor: theme.border + '20',
          borderWidth: 1 
        }]}>
          <Image 
            source={{ uri: user?.avatar || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200' }} 
            style={styles.avatar} 
          />
          <View style={styles.profileMeta}>
            <ThemedText type="subtitle" style={{ fontSize: 22, fontWeight: '900' }}>
              {user?.name || 'Emma The Dev'}
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary" style={{ marginTop: 2 }}>
              {user?.email || 'emma.developer@sereno.app'}
            </ThemedText>
            
            {/* Minimal Stat Badge */}
            <View style={styles.badgeRow}>
              <View style={[styles.statBadge, { backgroundColor: theme.primary + '15' }]}>
                <ThemedText type="smallBold" style={{ color: theme.primary, fontSize: 11 }}>
                  {completedCount} Delivered Orders
                </ThemedText>
              </View>
            </View>
          </View>
        </View>

        {/* Location strip */}
        <ThemedText type="smallBold" style={styles.sectionHeaderTitle}>
          Default Delivery Destination
        </ThemedText>

        <Pressable 
          onPress={() => setActiveModal('addresses')}
          style={[styles.settingsCard, styles.settingsItemRow, { 
            backgroundColor: theme.backgroundElement,
            borderColor: theme.border + '20',
            borderWidth: 1 
          }]}
        >
          <View style={styles.settingsIconWrapper}>
            <SymbolView tintColor={theme.accent} name="mappin.circle.fill" size={20} />
          </View>
          <View style={{ flex: 1, marginLeft: Spacing.two }}>
            <ThemedText type="smallBold">Current Address</ThemedText>
            <ThemedText type="small" themeColor="textSecondary" numberOfLines={1} style={{ marginTop: 2 }}>
              {deliveryAddress}
            </ThemedText>
          </View>
          <SymbolView tintColor={theme.border} name="chevron.right" size={12} style={{ marginRight: 6 }} />
        </Pressable>

        {/* Appearance setting */}
        <ThemedText type="smallBold" style={styles.sectionHeaderTitle}>
          Appearance Mode
        </ThemedText>

        <View style={[styles.settingsCard, { 
          backgroundColor: theme.backgroundElement,
          borderColor: theme.border + '20',
          borderWidth: 1 
        }]}>
          <View style={styles.themeSelectorRow}>
            {(['light', 'dark', 'system'] as const).map((mode) => {
              const isActive = themeScheme === mode;
              return (
                <Pressable
                  key={mode}
                  onPress={() => setThemeScheme(mode)}
                  style={[styles.themeOptionBtn, { 
                    backgroundColor: isActive ? theme.primary : theme.backgroundSelected + '20',
                    borderColor: isActive ? theme.primary : theme.border + '30',
                    borderWidth: 1
                  }]}
                >
                  <SymbolView 
                    tintColor={isActive ? theme.background : theme.text} 
                    name={mode === 'light' ? 'sun.max.fill' : mode === 'dark' ? 'moon.fill' : 'circle.grid.3x3.fill'} 
                    size={16} 
                  />
                  <ThemedText type="smallBold" style={{ 
                    color: isActive ? theme.background : theme.text,
                    fontSize: 12,
                    marginTop: Spacing.one,
                    textTransform: 'capitalize' 
                  }}>
                    {mode}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Account settings */}
        <ThemedText type="smallBold" style={styles.sectionHeaderTitle}>
          Account Details
        </ThemedText>

        <View style={[styles.settingsCard, { 
          backgroundColor: theme.backgroundElement,
          borderColor: theme.border + '20',
          borderWidth: 1 
        }]}>
          <Pressable onPress={() => setActiveModal('payments')} style={styles.optionRow}>
            <SymbolView tintColor={theme.text} name="creditcard.fill" size={16} />
            <ThemedText type="small" style={{ flex: 1, marginLeft: Spacing.three }}>Payment Methods</ThemedText>
            <SymbolView tintColor={theme.border} name="chevron.right" size={12} />
          </Pressable>

          <View style={[styles.menuLine, { backgroundColor: theme.border + '15' }]} />

          <Pressable onPress={() => setActiveModal('vouchers')} style={styles.optionRow}>
            <SymbolView tintColor={theme.text} name="ticket.fill" size={16} />
            <ThemedText type="small" style={{ flex: 1, marginLeft: Spacing.three }}>My Vouchers</ThemedText>
            <SymbolView tintColor={theme.border} name="chevron.right" size={12} />
          </Pressable>

          <View style={[styles.menuLine, { backgroundColor: theme.border + '15' }]} />

          <Pressable onPress={() => setActiveModal('support')} style={styles.optionRow}>
            <SymbolView tintColor={theme.text} name="questionmark.circle.fill" size={16} />
            <ThemedText type="small" style={{ flex: 1, marginLeft: Spacing.three }}>Support & Help Center</ThemedText>
            <SymbolView tintColor={theme.border} name="chevron.right" size={12} />
          </Pressable>

          <View style={[styles.menuLine, { backgroundColor: theme.border + '15' }]} />

          {/* RED ACCENTED LOGOUT TRIGGER ROW */}
          <Pressable onPress={handleLogout} style={styles.optionRow}>
            <SymbolView tintColor="#ef4444" name="power" size={16} />
            <ThemedText type="smallBold" style={{ flex: 1, marginLeft: Spacing.three, color: '#ef4444' }}>
              Log Out
            </ThemedText>
            <SymbolView tintColor="#ef444480" name="chevron.right" size={12} />
          </Pressable>
        </View>
      </ScrollView>

      {/* ── MODAL 1: SAVED ADDRESSES SHEET ─────────────────────────────── */}
      <Modal visible={activeModal === 'addresses'} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <Pressable style={StyleSheet.absoluteFillObject} onPress={() => setActiveModal(null)} />
          <View style={[styles.sheetContainer, { backgroundColor: theme.background }]}>
            <View style={[styles.dragHandle, { backgroundColor: theme.border + '80' }]} />
            <View style={styles.sheetHeader}>
              <ThemedText type="subtitle" style={{ fontWeight: '900' }}>Saved Addresses</ThemedText>
              <Pressable onPress={() => setActiveModal(null)} style={[styles.closeBtn, { backgroundColor: theme.backgroundElement }]}>
                <SymbolView tintColor={theme.text} name="xmark" size={12} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: Spacing.six }}>
              {savedAddresses.map((addr) => {
                const icon = addr.label === 'Home' ? 'house.fill' : addr.label === 'Work' ? 'briefcase.fill' : 'mappin.circle.fill';
                return (
                  <Pressable 
                    key={addr.id}
                    onPress={() => setDefaultAddress(addr.id)}
                    style={[styles.addrCard, { 
                      backgroundColor: theme.backgroundElement,
                      borderColor: addr.is_default ? theme.accent : theme.border + '15',
                      borderWidth: 1.5 
                    }]}
                  >
                    <SymbolView tintColor={addr.is_default ? theme.accent : theme.textSecondary} name={icon} size={18} />
                    <View style={{ flex: 1, marginLeft: Spacing.two }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <ThemedText type="smallBold">{addr.label}</ThemedText>
                        {addr.is_default && (
                          <View style={[styles.tag, { backgroundColor: theme.accent + '20' }]}>
                            <ThemedText style={{ color: theme.accent, fontSize: 9, fontWeight: '800' }}>DEFAULT</ThemedText>
                          </View>
                        )}
                      </View>
                      <ThemedText type="small" themeColor="textSecondary" numberOfLines={1} style={{ marginTop: 2, fontSize: 12 }}>
                        {addr.address_line}
                      </ThemedText>
                    </View>
                    <Pressable onPress={() => deleteSavedAddress(addr.id)} style={styles.trashBtn}>
                      <SymbolView tintColor="#ef4444" name="trash" size={14} />
                    </Pressable>
                  </Pressable>
                );
              })}

              <View style={[styles.dividerLine, { backgroundColor: theme.border + '20' }]} />
              
              <ThemedText type="smallBold" style={{ marginBottom: Spacing.two }}>Add New Address</ThemedText>
              
              {/* Add Label Row */}
              <View style={styles.labelSelector}>
                {(['Home', 'Work', 'Other'] as const).map(l => (
                  <Pressable 
                    key={l}
                    onPress={() => setNewAddrLabel(l)}
                    style={[styles.labelBtn, { 
                      backgroundColor: newAddrLabel === l ? theme.primary : theme.backgroundElement,
                      borderColor: newAddrLabel === l ? theme.primary : theme.border + '20',
                      borderWidth: 1
                    }]}
                  >
                    <ThemedText type="small" style={{ color: newAddrLabel === l ? theme.background : theme.text, fontSize: 12 }}>
                      {l}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>

              {/* Add Input & GPS Pin */}
              <View style={styles.addressInputGroup}>
                <TextInput
                  placeholder="Address lines (e.g. KN 3 St, Centenary House)"
                  placeholderTextColor={theme.textSecondary + 'bb'}
                  value={newAddrLine}
                  onChangeText={setNewAddrLine}
                  style={[styles.inputBox, { borderColor: theme.border, color: theme.text, backgroundColor: theme.backgroundElement }]}
                />
                
                <Pressable 
                  onPress={handleGPSLocate}
                  style={[styles.gpsBtn, { backgroundColor: theme.accent + '18', borderColor: theme.accent + '40', borderWidth: 1 }]}
                >
                  {addressLoading ? (
                    <ActivityIndicator size="small" color={theme.accent} />
                  ) : (
                    <>
                      <SymbolView tintColor={theme.accent} name="location.fill" size={13} />
                      <ThemedText type="smallBold" style={{ color: theme.accent, fontSize: 11, marginLeft: 4 }}>
                        Pin Current Location
                      </ThemedText>
                    </>
                  )}
                </Pressable>
              </View>

              <Pressable 
                onPress={handleAddAddress}
                style={[styles.actionBtn, { backgroundColor: theme.primary, marginTop: Spacing.three }]}
              >
                <ThemedText style={{ color: theme.background, fontWeight: '800' }}>Save Address</ThemedText>
              </Pressable>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ── MODAL 2: PAYMENT METHODS SHEET ─────────────────────────────── */}
      <Modal visible={activeModal === 'payments'} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <Pressable style={StyleSheet.absoluteFillObject} onPress={() => setActiveModal(null)} />
          <View style={[styles.sheetContainer, { backgroundColor: theme.background }]}>
            <View style={[styles.dragHandle, { backgroundColor: theme.border + '80' }]} />
            <View style={styles.sheetHeader}>
              <ThemedText type="subtitle" style={{ fontWeight: '900' }}>Payment Methods</ThemedText>
              <Pressable onPress={() => setActiveModal(null)} style={[styles.closeBtn, { backgroundColor: theme.backgroundElement }]}>
                <SymbolView tintColor={theme.text} name="xmark" size={12} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: Spacing.six }}>
              {paymentMethods.map((pm) => {
                const isVisa = pm.brand === 'Visa';
                const isMomo = pm.brand === 'Mobile Money';
                const cardColor = isVisa ? '#101726' : isMomo ? '#f59e0b' : '#333333';
                const textColor = isMomo ? '#1a1a1a' : '#ffffff';
                
                return (
                  <Pressable
                    key={pm.id}
                    onPress={() => setDefaultPaymentMethod(pm.id)}
                    style={[styles.creditCardBox, { 
                      backgroundColor: cardColor,
                      borderColor: pm.is_default ? theme.accent : 'transparent',
                      borderWidth: pm.is_default ? 2 : 0,
                    }]}
                  >
                    <View style={styles.cardHeaderRow}>
                      <ThemedText style={{ color: textColor, fontWeight: '900', fontSize: 16 }}>
                        {pm.brand.toUpperCase()}
                      </ThemedText>
                      {pm.is_default && (
                        <View style={[styles.cardTag, { backgroundColor: isMomo ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.2)' }]}>
                          <ThemedText style={{ color: textColor, fontSize: 8, fontWeight: '900' }}>DEFAULT</ThemedText>
                        </View>
                      )}
                    </View>
                    
                    <ThemedText style={{ color: textColor, fontSize: 15, marginVertical: Spacing.two, letterSpacing: 3, fontWeight: '700' }}>
                      {pm.last_four ? `••••  ••••  ••••  ${pm.last_four}` : 'MOBILE WALLET'}
                    </ThemedText>

                    <View style={styles.cardHeaderRow}>
                      <View style={{ flex: 1 }}>
                        <ThemedText style={{ color: textColor, fontSize: 9, opacity: 0.6 }}>CARD HOLDER</ThemedText>
                        <ThemedText style={{ color: textColor, fontSize: 11, fontWeight: '700', marginTop: 2 }}>
                          {pm.card_holder?.toUpperCase() || 'EMMA THE DEV'}
                        </ThemedText>
                      </View>
                      <Pressable onPress={() => deletePaymentMethod(pm.id)} style={styles.cardTrashBtn}>
                        <SymbolView tintColor={isMomo ? '#1a1a1a' : '#ffffff'} name="trash" size={14} />
                      </Pressable>
                    </View>
                  </Pressable>
                );
              })}

              <View style={[styles.dividerLine, { backgroundColor: theme.border + '20' }]} />

              <ThemedText type="smallBold" style={{ marginBottom: Spacing.two }}>Add Payment Option</ThemedText>
              
              {/* Brand Selector */}
              <View style={styles.labelSelector}>
                {(['Visa', 'Mobile Money'] as const).map(b => (
                  <Pressable 
                    key={b}
                    onPress={() => setNewCardBrand(b)}
                    style={[styles.labelBtn, { 
                      backgroundColor: newCardBrand === b ? theme.primary : theme.backgroundElement,
                      borderColor: newCardBrand === b ? theme.primary : theme.border + '20',
                      borderWidth: 1
                    }]}
                  >
                    <ThemedText type="small" style={{ color: newCardBrand === b ? theme.background : theme.text, fontSize: 12 }}>
                      {b === 'Visa' ? 'Credit Card (Visa)' : 'Mobile Money'}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>

              <TextInput
                placeholder="Account/Card Holder Name"
                placeholderTextColor={theme.textSecondary + 'bb'}
                value={newCardHolder}
                onChangeText={setNewCardHolder}
                style={[styles.inputBox, { borderColor: theme.border, color: theme.text, backgroundColor: theme.backgroundElement, marginBottom: Spacing.two }]}
              />

              <TextInput
                placeholder={newCardBrand === 'Visa' ? 'Card Number (16 Digits)' : 'MOMO Phone Number (e.g. 078...)'}
                placeholderTextColor={theme.textSecondary + 'bb'}
                keyboardType="number-pad"
                value={newCardNumber}
                onChangeText={setNewCardNumber}
                style={[styles.inputBox, { borderColor: theme.border, color: theme.text, backgroundColor: theme.backgroundElement }]}
              />

              <Pressable 
                onPress={handleAddCard}
                style={[styles.actionBtn, { backgroundColor: theme.primary, marginTop: Spacing.three }]}
              >
                <ThemedText style={{ color: theme.background, fontWeight: '800' }}>Save Payment</ThemedText>
              </Pressable>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ── MODAL 3: MY VOUCHERS SHEET ─────────────────────────────────── */}
      <Modal visible={activeModal === 'vouchers'} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <Pressable style={StyleSheet.absoluteFillObject} onPress={() => setActiveModal(null)} />
          <View style={[styles.sheetContainer, { backgroundColor: theme.background }]}>
            <View style={[styles.dragHandle, { backgroundColor: theme.border + '80' }]} />
            <View style={styles.sheetHeader}>
              <ThemedText type="subtitle" style={{ fontWeight: '900' }}>My Vouchers</ThemedText>
              <Pressable onPress={() => setActiveModal(null)} style={[styles.closeBtn, { backgroundColor: theme.backgroundElement }]}>
                <SymbolView tintColor={theme.text} name="xmark" size={12} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: Spacing.six }}>
              <ThemedText type="small" themeColor="textSecondary" style={{ marginBottom: Spacing.three }}>
                Active coupon tickets valid for orders. Simply copy and enter them at checkout!
              </ThemedText>

              {vouchers.map((v) => (
                <View 
                  key={v.id}
                  style={[styles.voucherTicket, { 
                    backgroundColor: theme.backgroundElement,
                    borderColor: theme.border + '30',
                    borderWidth: 1.5,
                  }]}
                >
                  <View style={[styles.ticketBadge, { backgroundColor: theme.accent }]}>
                    <SymbolView tintColor="#fff" name="ticket.fill" size={16} />
                  </View>

                  <View style={{ flex: 1, marginLeft: Spacing.two }}>
                    <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
                      <ThemedText type="subtitle" style={{ color: theme.accent, fontWeight: '900', fontSize: 16 }}>
                        {v.code}
                      </ThemedText>
                      <ThemedText type="small" themeColor="textSecondary" style={{ marginLeft: 6, fontSize: 11 }}>
                        (Min order RWF {v.min_order_value.toLocaleString()})
                      </ThemedText>
                    </View>
                    <ThemedText type="small" themeColor="textSecondary" style={{ marginTop: 2, fontSize: 12 }}>
                      {v.description}
                    </ThemedText>
                  </View>

                  <Pressable 
                    onPress={() => {
                      Alert.alert('Voucher Copied!', `Coupon code "${v.code}" has been copied. Enter it in your cart at checkout!`);
                    }}
                    style={[styles.ticketCopyBtn, { borderColor: theme.accent, borderWidth: 1 }]}
                  >
                    <ThemedText style={{ color: theme.accent, fontSize: 10, fontWeight: '800' }}>COPY</ThemedText>
                  </Pressable>
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ── MODAL 4: SUPPORT & HELP CENTER (FAQs & BARISTA CHATBOT) ────── */}
      <Modal visible={activeModal === 'support'} animationType="slide" transparent>
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : undefined} 
          style={{ flex: 1 }}
        >
          <View style={styles.modalOverlay}>
            <Pressable style={StyleSheet.absoluteFillObject} onPress={() => setActiveModal(null)} />
            <View style={[styles.sheetContainer, { backgroundColor: theme.background, height: '92%' }]}>
              <View style={[styles.dragHandle, { backgroundColor: theme.border + '80' }]} />
              <View style={styles.sheetHeader}>
                <ThemedText type="subtitle" style={{ fontWeight: '900' }}>Help Center</ThemedText>
                <Pressable onPress={() => setActiveModal(null)} style={[styles.closeBtn, { backgroundColor: theme.backgroundElement }]}>
                  <SymbolView tintColor={theme.text} name="xmark" size={12} />
                </Pressable>
              </View>

              {/* Sub-Header Tabs */}
              <View style={styles.tabBar}>
                <Pressable 
                  onPress={() => setSupportTab('faq')}
                  style={[styles.tabBtn, { borderBottomColor: supportTab === 'faq' ? theme.accent : 'transparent' }]}
                >
                  <ThemedText type="smallBold" style={{ color: supportTab === 'faq' ? theme.accent : theme.textSecondary }}>
                    FAQs
                  </ThemedText>
                </Pressable>
                <Pressable 
                  onPress={() => setSupportTab('chat')}
                  style={[styles.tabBtn, { borderBottomColor: supportTab === 'chat' ? theme.accent : 'transparent' }]}
                >
                  <ThemedText type="smallBold" style={{ color: supportTab === 'chat' ? theme.accent : theme.textSecondary }}>
                    AI Barista Chat
                  </ThemedText>
                </Pressable>
              </View>

              {/* Tab 1: FAQs */}
              {supportTab === 'faq' ? (
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: Spacing.six }}>
                  {FAQs.map((faq, idx) => {
                    const isExpanded = expandedFaq === idx;
                    return (
                      <View 
                        key={idx}
                        style={[styles.faqAccordion, { 
                          backgroundColor: theme.backgroundElement,
                          borderColor: theme.border + '15',
                          borderWidth: 1
                        }]}
                      >
                        <Pressable 
                          onPress={() => setExpandedFaq(isExpanded ? null : idx)}
                          style={styles.faqHead}
                        >
                          <ThemedText type="smallBold" style={{ flex: 1, fontSize: 13 }}>
                            {faq.q}
                          </ThemedText>
                          <SymbolView 
                            tintColor={theme.textSecondary} 
                            name={isExpanded ? 'chevron.up' : 'chevron.down'} 
                            size={12} 
                          />
                        </Pressable>
                        
                        {isExpanded && (
                          <View style={styles.faqBody}>
                            <ThemedText type="small" themeColor="textSecondary" style={{ lineHeight: 16 }}>
                              {faq.a}
                            </ThemedText>
                          </View>
                        )}
                      </View>
                    );
                  })}
                </ScrollView>
              ) : (
                /* Tab 2: AI Barista Chatbot */
                <View style={styles.chatWrapper}>
                  <ScrollView 
                    style={styles.chatLogScroll}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingVertical: Spacing.two }}
                  >
                    {chatLog.map((msg, i) => {
                      const isUser = msg.sender === 'user';
                      return (
                        <View 
                          key={i} 
                          style={[
                            styles.chatBubbleRow, 
                            isUser ? { justifyContent: 'flex-end' } : { justifyContent: 'flex-start' }
                          ]}
                        >
                          {!isUser && (
                            <View style={[styles.avatarChat, { backgroundColor: theme.primary }]}>
                              <SymbolView tintColor={theme.background} name="cup.and.saucer.fill" size={10} />
                            </View>
                          )}
                          <View style={[
                            styles.chatBubble, 
                            isUser ? [styles.userBubble, { backgroundColor: theme.accent }] : [styles.botBubble, { backgroundColor: theme.backgroundElement, borderColor: theme.border + '20', borderWidth: 1 }]
                          ]}>
                            <ThemedText style={{ color: isUser ? '#fff' : theme.text, fontSize: 12.5, lineHeight: 16 }}>
                              {msg.text}
                            </ThemedText>
                          </View>
                        </View>
                      );
                    })}

                    {botTyping && (
                      <View style={[styles.chatBubbleRow, { justifyContent: 'flex-start' }]}>
                        <View style={[styles.avatarChat, { backgroundColor: theme.primary }]}>
                          <SymbolView tintColor={theme.background} name="cup.and.saucer.fill" size={10} />
                        </View>
                        <View style={[styles.chatBubble, styles.botBubble, { backgroundColor: theme.backgroundElement, paddingVertical: 12 }]}>
                          <ActivityIndicator size="small" color={theme.accent} />
                        </View>
                      </View>
                    )}
                  </ScrollView>

                  {/* Input row */}
                  <View style={[styles.chatInputRow, { borderTopColor: theme.border + '20' }]}>
                    <TextInput
                      placeholder="Ask about mocha, vouchers, location..."
                      placeholderTextColor={theme.textSecondary + 'aa'}
                      value={chatMessage}
                      onChangeText={setChatMessage}
                      onSubmitEditing={handleSendChatMessage}
                      style={[styles.chatInputBox, { color: theme.text, borderColor: theme.border, backgroundColor: theme.backgroundElement }]}
                    />
                    <Pressable 
                      onPress={handleSendChatMessage}
                      style={[styles.chatSendBtn, { backgroundColor: theme.primary }]}
                    >
                      <SymbolView tintColor={theme.background} name="paperplane.fill" size={14} />
                    </Pressable>
                  </View>
                </View>
              )}
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1 },
  scrollContent: { paddingHorizontal: Spacing.three },
  profileCard: { flexDirection: 'row', alignItems: 'center', padding: Spacing.four, borderRadius: 32, marginBottom: Spacing.four },
  avatar: { width: 72, height: 72, borderRadius: 36 },
  profileMeta: { flex: 1, marginLeft: Spacing.three },
  badgeRow: { flexDirection: 'row', marginTop: Spacing.two },
  statBadge: { paddingHorizontal: Spacing.two, paddingVertical: Spacing.one / 2, borderRadius: 8 },
  sectionHeaderTitle: { fontSize: 15, marginBottom: Spacing.two, marginTop: Spacing.two, fontWeight: '800' },
  settingsCard: { borderRadius: 28, padding: Spacing.three, marginBottom: Spacing.four },
  settingsItemRow: { flexDirection: 'row', alignItems: 'center' },
  settingsIconWrapper: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  themeSelectorRow: { flexDirection: 'row', justifyContent: 'space-between', gap: Spacing.two },
  themeOptionBtn: { flex: 1, height: 64, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  optionRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.two + 2 },
  menuLine: { height: 1 },

  // Sheets Common
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  sheetContainer: { borderTopLeftRadius: 36, borderTopRightRadius: 36, height: '88%', width: '100%', paddingHorizontal: Spacing.three },
  dragHandle: { width: 44, height: 5, borderRadius: 2.5, alignSelf: 'center', marginTop: Spacing.two, marginBottom: Spacing.two },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: Spacing.two },
  closeBtn: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  dividerLine: { height: 1, marginVertical: Spacing.four },
  inputBox: { height: 46, borderRadius: 14, borderWidth: 1.5, paddingHorizontal: Spacing.three, fontSize: 13 },
  actionBtn: { height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },

  // Addresses Sheet
  addrCard: { flexDirection: 'row', alignItems: 'center', padding: Spacing.three, borderRadius: 20, marginBottom: Spacing.two },
  tag: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6, marginLeft: Spacing.one },
  trashBtn: { padding: Spacing.one },
  labelSelector: { flexDirection: 'row', gap: Spacing.two, marginBottom: Spacing.three },
  labelBtn: { paddingHorizontal: Spacing.three, paddingVertical: Spacing.one, borderRadius: 12 },
  addressInputGroup: { gap: Spacing.two },
  gpsBtn: { flexDirection: 'row', height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', alignSelf: 'flex-start', paddingHorizontal: Spacing.two },

  // Payments Sheet
  creditCardBox: { padding: Spacing.four, borderRadius: 24, marginBottom: Spacing.three, justifyContent: 'space-between', height: 155, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
  cardHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardTag: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 },
  cardTrashBtn: { padding: 4 },

  // Vouchers Sheet
  voucherTicket: { flexDirection: 'row', alignItems: 'center', padding: Spacing.three, borderRadius: 22, marginBottom: Spacing.two, overflow: 'hidden' },
  ticketBadge: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  ticketCopyBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },

  // Support Help Center Sheet
  tabBar: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: 'rgba(215,184,155,0.15)', marginBottom: Spacing.three },
  tabBtn: { flex: 1, paddingVertical: Spacing.two, alignItems: 'center', borderBottomWidth: 2 },
  faqAccordion: { borderRadius: 20, padding: Spacing.three, marginBottom: Spacing.two, overflow: 'hidden' },
  faqHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  faqBody: { marginTop: Spacing.two, borderTopWidth: 1, borderTopColor: 'rgba(215,184,155,0.1)', paddingTop: Spacing.two },

  // AI Barista Chat
  chatWrapper: { flex: 1, justifyContent: 'space-between' },
  chatLogScroll: { flex: 1 },
  chatBubbleRow: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: Spacing.three, gap: Spacing.two },
  avatarChat: { width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  chatBubble: { maxWidth: '80%', padding: Spacing.two + 2, borderRadius: 18 },
  userBubble: { borderBottomRightRadius: 2 },
  botBubble: { borderBottomLeftRadius: 2 },
  chatInputRow: { flexDirection: 'row', paddingVertical: Spacing.two, borderTopWidth: 1, gap: Spacing.two, alignItems: 'center' },
  chatInputBox: { flex: 1, height: 46, borderRadius: 23, borderWidth: 1.5, paddingHorizontal: Spacing.four, fontSize: 13 },
  chatSendBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
