import React, { useState } from 'react';
import {
  View, StyleSheet, ScrollView, Pressable, Image,
  Platform, Dimensions, TextInput,
} from 'react-native';
import { SymbolView } from 'expo-symbols';
import { useApp, MenuItem } from '@/context/AppContext';
import { useTheme } from '@/hooks/use-theme';
import { ThemedText } from '@/components/themed-text';
import { Header } from '@/components/Header';
import { CartModal } from '@/components/CartModal';
import { ItemDetailModal } from '@/components/ItemDetailModal';
import { Spacing, BottomTabInset } from '@/constants/theme';
import { router } from 'expo-router';

const { width } = Dimensions.get('window');

export default function DiscoverScreen() {
  const { menuItems, addToCart, user } = useApp();
  const theme = useTheme();

  const [cartVisible, setCartVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [cat, setCat] = useState('All');

  // Categories list
  const cats = ['All', 'Drinks', 'Food', 'Snacks'];

  // Filter logic: category & search
  const filtered = menuItems.filter(item => {
    const matchesCategory = cat === 'All' || item.category === cat;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Extract first name for a cozy greeting
  const firstName = user?.name ? user.name.split(' ')[0] : 'Coffee Lover';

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
          styles.scroll,
          { paddingTop: Platform.OS === 'ios' ? 124 : 104, paddingBottom: BottomTabInset + Spacing.six },
        ]}
      >
        {/* ── Premium Hero Welcome Header ───────────────────────────────── */}
        <View style={styles.heroContainer}>
          <ThemedText type="smallBold" style={{ color: theme.accent, letterSpacing: 1.5, textTransform: 'uppercase' }}>
            Welcome back, {firstName}
          </ThemedText>
          <ThemedText type="title" style={styles.heroHeading}>
            What would you like to crave today?
          </ThemedText>
        </View>

        {/* ── Modern Search Bar ─────────────────────────────────────────── */}
        <View style={[styles.searchWrapper, { 
          backgroundColor: theme.backgroundElement,
          borderColor: theme.border + '25',
          borderWidth: 1
        }]}>
          <SymbolView tintColor={theme.textSecondary} name="magnifyingglass" size={18} />
          <TextInput
            placeholder="Search mocha, chocolate croissants..."
            placeholderTextColor={theme.textSecondary + 'aa'}
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={[styles.searchInput, { color: theme.text }]}
            clearButtonMode="while-editing"
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery('')}>
              <SymbolView tintColor={theme.textSecondary} name="xmark.circle.fill" size={16} />
            </Pressable>
          )}
        </View>

        {/* ── Category Pill Row ────────────────────────────────────────── */}
        <View style={styles.catHeader}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>Categories</ThemedText>
        </View>
        
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          contentContainerStyle={styles.catRow}
        >
          {cats.map(c => {
            const active = cat === c;
            const iconName = c === 'All' ? 'sparkles' : c === 'Drinks' ? 'cup.and.saucer.fill' : c === 'Food' ? 'fork.knife' : 'birthday.cake.fill';
            
            return (
              <Pressable
                key={c}
                onPress={() => setCat(c)}
                style={[styles.catPill, {
                  backgroundColor: active ? theme.primary : theme.backgroundElement,
                  borderColor: active ? theme.primary : theme.border + '25', 
                  borderWidth: 1,
                }]}
              >
                <SymbolView 
                  tintColor={active ? theme.background : theme.text} 
                  name={iconName} 
                  size={12} 
                  style={{ marginRight: 6 }}
                />
                <ThemedText type="smallBold" style={{ color: active ? theme.background : theme.text }}>
                  {c}
                </ThemedText>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* ── Menu Grid ────────────────────────────────────────────────── */}
        <View style={styles.menuHeader}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            {searchQuery ? 'Search Results' : 'Recommended for You'}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {filtered.length} {filtered.length === 1 ? 'item' : 'items'} available
          </ThemedText>
        </View>

        {filtered.length === 0 ? (
          <View style={styles.emptyContainer}>
            <SymbolView tintColor={theme.textSecondary} name="cup.and.saucer" size={48} style={{ marginBottom: 12, opacity: 0.5 }} />
            <ThemedText type="smallBold" themeColor="textSecondary" style={{ textAlign: 'center' }}>
              No matches found for "{searchQuery}"
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary" style={{ textAlign: 'center', marginTop: 4 }}>
              Try adjusting your filters or category choice
            </ThemedText>
          </View>
        ) : (
          <View style={styles.menuGrid}>
            {filtered.map(item => (
              <Pressable
                key={item.id}
                onPress={() => setSelectedItem(item)}
                style={[styles.menuCard, {
                  backgroundColor: theme.backgroundElement,
                  borderColor: theme.border + '18', 
                  borderWidth: 1,
                }]}
              >
                <Image source={{ uri: item.image_url }} style={styles.menuImg} />
                {(item.isNew || item.isBestSeller) && (
                  <View style={[styles.menuBadge, {
                    backgroundColor: item.isBestSeller ? theme.primary : theme.accent,
                  }]}>
                    <ThemedText style={{ color: theme.background, fontSize: 8, fontWeight: '900' }}>
                      {item.isBestSeller ? '⭐ BEST' : 'NEW'}
                    </ThemedText>
                  </View>
                )}
                
                {/* Rating Badge */}
                <View style={styles.ratingBadge}>
                  <SymbolView tintColor="#f59e0b" name="star.fill" size={8} style={{ marginRight: 2 }} />
                  <ThemedText style={{ fontSize: 9, fontWeight: '800', color: '#f59e0b' }}>
                    {item.avg_rating}
                  </ThemedText>
                </View>

                <View style={styles.menuMeta}>
                  <ThemedText type="smallBold" numberOfLines={1} style={{ fontSize: 14, fontWeight: '700' }}>
                    {item.name}
                  </ThemedText>
                  
                  <ThemedText type="small" themeColor="textSecondary" numberOfLines={2} style={styles.itemDesc}>
                    {item.description}
                  </ThemedText>

                  <View style={styles.menuBottom}>
                    <ThemedText type="smallBold" style={{ color: theme.accent, fontSize: 13, fontWeight: '800' }}>
                      RWF {item.price.toLocaleString()}
                    </ThemedText>
                    
                    <Pressable
                      onPress={() => addToCart(item)}
                      style={[styles.addBtn, { backgroundColor: theme.primary }]}
                    >
                      <SymbolView tintColor={theme.background} name="plus" size={12} />
                    </Pressable>
                  </View>
                </View>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: Spacing.three },
  heroContainer: {
    marginBottom: Spacing.three,
    marginTop: Spacing.one,
  },
  heroHeading: {
    fontSize: 28,
    fontWeight: '900',
    lineHeight: 34,
    marginTop: 6,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'sans-serif',
  },
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
    height: 52,
    borderRadius: 26,
    marginBottom: Spacing.four,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    marginLeft: 10,
    paddingVertical: 8,
  },
  catHeader: {
    marginBottom: Spacing.one,
  },
  sectionTitle: { 
    fontWeight: '900', 
    fontSize: 20, 
    letterSpacing: -0.5 
  },
  catRow: { 
    gap: Spacing.two, 
    paddingVertical: Spacing.one, 
    marginBottom: Spacing.four 
  },
  catPill: { 
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.three, 
    paddingVertical: 10, 
    borderRadius: 22 
  },
  menuHeader: { 
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: Spacing.three 
  },
  menuGrid: {
    flexDirection: 'row', 
    flexWrap: 'wrap',
    justifyContent: 'space-between', 
    gap: Spacing.three,
    paddingBottom: Spacing.two,
  },
  menuCard: {
    width: (width - Spacing.three * 2 - Spacing.three) / 2,
    borderRadius: 24, 
    overflow: 'hidden', 
    paddingBottom: Spacing.two, 
    position: 'relative',
  },
  menuImg: { width: '100%', height: 120, resizeMode: 'cover' },
  menuBadge: { 
    position: 'absolute', 
    top: 10, 
    left: 10, 
    paddingHorizontal: 7, 
    paddingVertical: 4, 
    borderRadius: 8,
    zIndex: 1
  },
  ratingBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.6)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
    zIndex: 1,
  },
  menuMeta: { paddingHorizontal: Spacing.two, paddingTop: Spacing.two },
  itemDesc: {
    fontSize: 11,
    marginTop: 4,
    lineHeight: 14,
    height: 28, // Fit 2 lines nicely
  },
  menuBottom: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    marginTop: Spacing.two 
  },
  addBtn: { 
    width: 32, 
    height: 32, 
    borderRadius: 16, 
    alignItems: 'center', 
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.six,
    paddingHorizontal: Spacing.four,
  },
});

