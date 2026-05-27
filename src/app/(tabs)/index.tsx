import React, { useState, useRef, useEffect } from 'react';
import {
  View, StyleSheet, ScrollView, Pressable, Image,
  Platform, Dimensions, FlatList, Animated,
} from 'react-native';
import { SymbolView } from 'expo-symbols';
import { useApp } from '@/context/AppContext';
import { useTheme } from '@/hooks/use-theme';
import { ThemedText } from '@/components/themed-text';
import { Header } from '@/components/Header';
import { CartModal } from '@/components/CartModal';
import { ItemDetailModal } from '@/components/ItemDetailModal';
import { Spacing, BottomTabInset } from '@/constants/theme';
import { router } from 'expo-router';
import type { MenuItem } from '@/context/AppContext';

const { width } = Dimensions.get('window');

const PROMOS = [
  {
    id: '1',
    tag: 'LIMITED TIME',
    title: 'Thanksgiving\nSpecial Feast',
    subtitle: 'Enjoy our premium seasonal menu — 20% off today',
    cta: 'View Offer',
    color: '#6b3f2a',
    accentColor: '#d7b89b',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=400',
  },
  {
    id: '2',
    tag: 'NEW ARRIVALS',
    title: 'Cold Brew\nCollection',
    subtitle: 'Our freshest additions — smooth, bold and unforgettable',
    cta: 'Order Now',
    color: '#3b2417',
    accentColor: '#a06a4b',
    image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&q=80&w=400',
  },
  {
    id: '3',
    tag: 'WEEKEND SPECIAL',
    title: 'Breakfast Club\nBundle',
    subtitle: 'Complete breakfast + coffee combo at an exclusive price',
    cta: 'Get Bundle',
    color: '#a06a4b',
    accentColor: '#f3e7d8',
    image: 'https://images.unsplash.com/photo-1528736235302-52922df5c122?auto=format&fit=crop&q=80&w=400',
  },
];

export default function HomeScreen() {
  const { menuItems, addToCart } = useApp();
  const theme = useTheme();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [cartVisible, setCartVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const bannerRef = useRef<FlatList>(null);
  const slideAnim = useRef(new Animated.Value(0)).current;

  // Auto-advance carousel every 4 seconds
  useEffect(() => {
    const SLIDE_COUNT = PROMOS.length;
    const interval = setInterval(() => {
      setActiveSlide(prev => {
        const next = (prev + 1) % SLIDE_COUNT;
        bannerRef.current?.scrollToIndex({ index: next, animated: true });
        return next;
      });
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const categories = ['All', 'Pizzas', 'Burgers', 'General Meals', 'Coffee', 'Soft Drinks'];
  const filteredItems = selectedCategory === 'All'
    ? menuItems
    : menuItems.filter(i => i.category === selectedCategory);

  const newItems = menuItems.filter(i => i.isNew);
  const bestSellers = menuItems.filter(i => i.isBestSeller);

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <Header onCartPress={() => setCartVisible(true)} />
      <CartModal
        visible={cartVisible}
        onClose={() => setCartVisible(false)}
        onNavigateToOrders={() => router.navigate('/orders')}
      />
      <ItemDetailModal item={selectedItem} onClose={() => setSelectedItem(null)} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: Platform.OS === 'ios' ? 124 : 104, paddingBottom: BottomTabInset + Spacing.six },
        ]}
      >
        {/* ── Promo Carousel ─────────────────────────────────────────────── */}
        <View style={styles.carouselWrapper}>
          <FlatList
            ref={bannerRef}
            data={PROMOS}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            keyExtractor={p => p.id}
            scrollEventThrottle={16}
            decelerationRate="fast"
            snapToInterval={width - Spacing.three * 2}
            onMomentumScrollEnd={e => {
              const idx = Math.round(e.nativeEvent.contentOffset.x / (width - Spacing.three * 2));
              setActiveSlide(idx);
            }}
            renderItem={({ item: promo, index }) => (
              <Animated.View
                style={[
                  styles.bannerCard,
                  { backgroundColor: promo.color, width: width - Spacing.three * 2 },
                ]}
              >
                {/* Decorative rings */}
                <View style={[styles.bannerRing, { borderColor: promo.accentColor + '30' }]} />
                <View style={[styles.bannerRing2, { borderColor: promo.accentColor + '18' }]} />
                <View style={[styles.bannerRingSmall, { borderColor: promo.accentColor + '12' }]} />

                <View style={styles.bannerContent}>
                  <View style={[styles.promoTag, { backgroundColor: promo.accentColor + '35' }]}>
                    <ThemedText style={[styles.promoTagText, { color: promo.accentColor }]}>
                      {promo.tag}
                    </ThemedText>
                  </View>
                  <ThemedText style={[styles.bannerTitle, { color: '#f3e7d8' }]}>
                    {promo.title}
                  </ThemedText>
                  <ThemedText style={[styles.bannerSubtitle, { color: '#f3e7d8bb' }]}>
                    {promo.subtitle}
                  </ThemedText>
                  <Pressable style={[styles.bannerCta, { backgroundColor: promo.accentColor }]}>
                    <ThemedText style={[styles.bannerCtaText, { color: promo.color }]}>
                      {promo.cta}
                    </ThemedText>
                    <SymbolView tintColor={promo.color} name="arrow.right" size={12} style={{ marginLeft: 6 }} />
                  </Pressable>
                </View>

                <View style={styles.bannerImageWrap}>
                  <Image source={{ uri: promo.image }} style={styles.bannerImage} />
                  {/* Gradient edge fade */}
                  <View style={[styles.bannerImageFade, { backgroundColor: promo.color }]} />
                </View>
              </Animated.View>
            )}
          />

          {/* Dot indicators */}
          <View style={styles.dotsRow}>
            {PROMOS.map((_, i) => (
              <Pressable
                key={i}
                onPress={() => {
                  bannerRef.current?.scrollToIndex({ index: i, animated: true });
                  setActiveSlide(i);
                }}
                style={[
                  styles.dot,
                  {
                    backgroundColor: i === activeSlide ? theme.accent : theme.border + '60',
                    width: i === activeSlide ? 24 : 6,
                    opacity: i === activeSlide ? 1 : 0.5,
                  },
                ]}
              />
            ))}
          </View>
        </View>

        {/* ── Categories ──────────────────────────────────────────────────── */}
        <ThemedText type="subtitle" style={styles.sectionTitle}>Menu</ThemedText>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catRow}>
          {categories.map(cat => {
            const active = selectedCategory === cat;
            return (
              <Pressable
                key={cat}
                onPress={() => setSelectedCategory(cat)}
                style={[
                  styles.catPill,
                  {
                    backgroundColor: active ? theme.primary : theme.backgroundElement,
                    borderColor: active ? theme.primary : theme.border + '25',
                    borderWidth: 1,
                  },
                ]}
              >
                <ThemedText type="smallBold" style={{ color: active ? theme.background : theme.text }}>
                  {cat}
                </ThemedText>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* ── Food Grid ───────────────────────────────────────────────────── */}
        <View style={styles.grid}>
          {filteredItems.map(item => (
            <FoodCard
              key={item.id}
              item={item}
              theme={theme}
              onPress={() => setSelectedItem(item)}
              onAddQuick={() => addToCart(item)}
            />
          ))}
        </View>

        {/* ── New Menu ────────────────────────────────────────────────────── */}
        {newItems.length > 0 && selectedCategory === 'All' && (
          <>
            <View style={styles.sectionRow}>
              <ThemedText type="subtitle" style={styles.sectionTitle}>New Menu</ThemedText>
              <View style={[styles.newBadge, { backgroundColor: theme.accent + '20' }]}>
                <ThemedText type="smallBold" style={{ color: theme.accent, fontSize: 11 }}>
                  {newItems.length} items
                </ThemedText>
              </View>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalRow}>
              {newItems.map(item => (
                <Pressable
                  key={item.id}
                  onPress={() => setSelectedItem(item)}
                  style={[styles.newCard, {
                    backgroundColor: theme.backgroundElement,
                    borderColor: theme.border + '20',
                    borderWidth: 1,
                  }]}
                >
                  <Image source={{ uri: item.image_url }} style={styles.newCardImage} />
                  <View style={[styles.newBadgeOverlay, { backgroundColor: theme.accent }]}>
                    <ThemedText style={{ color: '#fff', fontSize: 9, fontWeight: '900' }}>NEW</ThemedText>
                  </View>
                  <View style={styles.newCardMeta}>
                    <ThemedText type="smallBold" numberOfLines={1} style={{ fontSize: 14 }}>
                      {item.name}
                    </ThemedText>
                    <View style={styles.ratingRow}>
                      <SymbolView tintColor="#ffd700" name="star.fill" size={10} />
                      <ThemedText type="small" themeColor="textSecondary" style={{ fontSize: 11, marginLeft: 3 }}>
                        {item.avg_rating}
                      </ThemedText>
                    </View>
                    <View style={styles.newCardFooter}>
                      <ThemedText type="smallBold" style={{ color: theme.accent, fontSize: 13 }}>
                        RWF {item.price.toLocaleString()}
                      </ThemedText>
                      <Pressable
                        onPress={() => addToCart(item)}
                        style={[styles.addQuickBtn, { backgroundColor: theme.primary }]}
                      >
                        <SymbolView tintColor={theme.background} name="plus" size={12} />
                      </Pressable>
                    </View>
                  </View>
                </Pressable>
              ))}
            </ScrollView>
          </>
        )}
      </ScrollView>
    </View>
  );
}

// ─── Food Card ───────────────────────────────────────────────────────────────

function FoodCard({
  item, theme, onPress, onAddQuick,
}: {
  item: MenuItem;
  theme: ReturnType<typeof useTheme>;
  onPress: () => void;
  onAddQuick: () => void;
}) {
  const cardWidth = (width - Spacing.three * 2 - Spacing.two) / 2;
  return (
    <Pressable
      onPress={onPress}
      style={[styles.foodCard, {
        width: cardWidth,
        backgroundColor: theme.backgroundElement,
        borderColor: theme.border + '18',
        borderWidth: 1,
      }]}
    >
      <Image source={{ uri: item.image_url }} style={styles.foodImage} />

      {/* Badges overlay */}
      <View style={styles.cardBadgesOverlay}>
        {item.isBestSeller && (
          <View style={[styles.cardBadge, { backgroundColor: theme.primary }]}>
            <ThemedText style={{ color: theme.background, fontSize: 9, fontWeight: '900' }}>
              ⭐ BEST
            </ThemedText>
          </View>
        )}
        {item.isNew && (
          <View style={[styles.cardBadge, { backgroundColor: theme.accent }]}>
            <ThemedText style={{ color: '#fff', fontSize: 9, fontWeight: '900' }}>NEW</ThemedText>
          </View>
        )}
      </View>

      {/* Rating tag */}
      <View style={[styles.ratingTag, { backgroundColor: 'rgba(33,20,14,0.8)' }]}>
        <SymbolView tintColor="#ffd700" name="star.fill" size={9} />
        <ThemedText style={styles.ratingTagText}>{item.avg_rating}</ThemedText>
      </View>

      <View style={styles.foodMeta}>
        <ThemedText type="smallBold" numberOfLines={1} style={{ fontSize: 14 }}>{item.name}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary" numberOfLines={1} style={{ fontSize: 11, marginTop: 2 }}>
          {item.description}
        </ThemedText>
        <View style={styles.foodFooter}>
          <ThemedText type="smallBold" style={{ color: theme.accent, fontSize: 13 }}>
            RWF {item.price.toLocaleString()}
          </ThemedText>
          <Pressable
            onPress={onAddQuick}
            style={[styles.addQuickBtn, { backgroundColor: theme.primary }]}
          >
            <SymbolView tintColor={theme.background} name="plus" size={13} />
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scrollContent: { paddingHorizontal: Spacing.three },

  // Carousel
  carouselWrapper: { marginBottom: Spacing.two },
  bannerCard: {
    borderRadius: 28,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    height: 220,
    position: 'relative',
  },
  bannerRing: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    borderWidth: 44,
    right: -70,
    top: -70,
  },
  bannerRing2: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 32,
    right: 50,
    bottom: -70,
  },
  bannerRingSmall: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 20,
    right: 100,
    top: -30,
  },
  bannerContent: {
    flex: 1,
    padding: Spacing.three,
    zIndex: 2,
  },
  promoTag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginBottom: Spacing.one,
  },
  promoTagText: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },
  bannerTitle: {
    fontSize: 20,
    fontWeight: '900',
    lineHeight: 24,
  },
  bannerSubtitle: {
    fontSize: 11,
    lineHeight: 15,
    marginTop: 4,
  },
  bannerCta: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.two,
    paddingVertical: 6,
    borderRadius: 12,
    marginTop: Spacing.two,
  },
  bannerCtaText: {
    fontSize: 12,
    fontWeight: '800',
  },
  bannerImage: {
    width: 140,
    height: '100%',
    resizeMode: 'cover',
    zIndex: 1,
  },
  bannerImageWrap: {
    position: 'relative',
    width: 140,
    height: '100%',
  },
  bannerImageFade: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 20,
    opacity: 0.6,
    zIndex: 2,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 5,
    marginTop: Spacing.two,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },

  // Sections
  sectionTitle: { fontWeight: '800', fontSize: 20, marginBottom: Spacing.two },
  sectionRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, marginTop: Spacing.three },
  newBadge: { paddingHorizontal: Spacing.two, paddingVertical: 3, borderRadius: 10 },

  // Categories
  catRow: { gap: Spacing.two, paddingVertical: Spacing.one, marginBottom: Spacing.two },
  catPill: {
    paddingHorizontal: Spacing.three,
    paddingVertical: 8,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Food Grid
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: Spacing.two,
    marginBottom: Spacing.four,
  },
  foodCard: {
    borderRadius: 22,
    overflow: 'hidden',
    paddingBottom: Spacing.two,
    position: 'relative',
  },
  foodImage: { width: '100%', height: 130, resizeMode: 'cover' },
  cardBadgesOverlay: { position: 'absolute', top: 8, left: 8, flexDirection: 'row', gap: 4, zIndex: 5 },
  cardBadge: { paddingHorizontal: 6, paddingVertical: 3, borderRadius: 7 },
  ratingTag: {
    position: 'absolute',
    top: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 8,
    zIndex: 5,
  },
  ratingTagText: { color: '#ffd700', fontSize: 10, fontWeight: '900', marginLeft: 2 },
  foodMeta: { paddingHorizontal: Spacing.two, paddingTop: Spacing.one },
  foodFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: Spacing.one },
  addQuickBtn: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },

  // New Menu horizontal
  horizontalRow: { gap: Spacing.two, paddingVertical: Spacing.one, marginBottom: Spacing.four },
  newCard: { width: 180, borderRadius: 22, overflow: 'hidden', paddingBottom: Spacing.two, position: 'relative' },
  newCardImage: { width: '100%', height: 110, resizeMode: 'cover' },
  newBadgeOverlay: { position: 'absolute', top: 8, left: 8, paddingHorizontal: 7, paddingVertical: 3, borderRadius: 8 },
  newCardMeta: { paddingHorizontal: Spacing.two, paddingTop: Spacing.one },
  newCardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: Spacing.one },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
});
