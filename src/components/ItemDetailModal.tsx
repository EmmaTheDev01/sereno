import React, { useState, useRef } from 'react';
import {
  View, StyleSheet, Modal, Pressable, ScrollView,
  Image, TextInput, Platform, Dimensions, FlatList,
} from 'react-native';
import { SymbolView } from 'expo-symbols';
import { useApp, MenuItem, MenuCustomizationOption, MenuCustomizationGroup } from '@/context/AppContext';
import { useTheme } from '@/hooks/use-theme';
import { ThemedText } from './themed-text';
import { Spacing } from '@/constants/theme';

interface ItemDetailModalProps {
  item: MenuItem | null;
  onClose: () => void;
}

const { width, height } = Dimensions.get('window');

export function ItemDetailModal({ item, onClose }: ItemDetailModalProps) {
  const { addToCart } = useApp();
  const theme = useTheme();

  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');
  const [selectedExtras, setSelectedExtras] = useState<{ id: string; name: string; price: number }[]>([]);
  const [selectedCustomizations, setSelectedCustomizations] = useState<Record<string, MenuCustomizationOption>>({});
  const [activeSlide, setActiveSlide] = useState(0);

  const flatListRef = useRef<FlatList>(null);

  if (!item) return null;

  const toggleExtra = (extra: { id: string; name: string; price: number }) => {
    setSelectedExtras(prev =>
      prev.find(e => e.id === extra.id)
        ? prev.filter(e => e.id !== extra.id)
        : [...prev, extra]
    );
  };

  const handleSelectOption = (group: MenuCustomizationGroup, option: MenuCustomizationOption) => {
    setSelectedCustomizations(prev => ({
      ...prev,
      [group.id]: option
    }));
  };

  const extrasTotal = selectedExtras.reduce((s, e) => s + e.price, 0);
  const customizationsTotal = Object.values(selectedCustomizations).reduce((s, o) => s + o.price_modifier, 0);
  const lineTotal = (item.price + extrasTotal + customizationsTotal) * quantity;

  const handleAddToCart = () => {
    // Validate required selections
    if (item.customizationGroups) {
      for (const group of item.customizationGroups) {
        if (group.is_required && !selectedCustomizations[group.id]) {
          // Highlight/default to first option to prevent crash/UX blocks
          const defaultOpt = group.options[0];
          selectedCustomizations[group.id] = defaultOpt;
        }
      }
    }

    addToCart(item, quantity, notes, selectedExtras, selectedCustomizations);
    onClose();
    setQuantity(1);
    setNotes('');
    setSelectedExtras([]);
    setSelectedCustomizations({});
    setActiveSlide(0);
  };

  // Image renderer helper
  const hasMultipleImages = item.image_urls && item.image_urls.length > 1;

  return (
    <Modal visible={!!item} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFillObject} onPress={onClose} />

        <View style={[styles.sheet, { backgroundColor: theme.background }]}>
          {/* Image Area: Carousel vs. Static Single Image */}
          <View style={styles.imageContainer}>
            {hasMultipleImages ? (
              <>
                <FlatList
                  ref={flatListRef}
                  data={item.image_urls}
                  horizontal
                  pagingEnabled
                  showsHorizontalScrollIndicator={false}
                  keyExtractor={(img, index) => index.toString()}
                  onMomentumScrollEnd={e => {
                    const idx = Math.round(e.nativeEvent.contentOffset.x / width);
                    setActiveSlide(idx);
                  }}
                  renderItem={({ item: url }) => (
                    <Image source={{ uri: url }} style={[styles.heroImage, { width }]} />
                  )}
                />
                {/* Dot Indicators */}
                <View style={styles.dotsRow}>
                  {item.image_urls!.map((_, i) => (
                    <Pressable
                      key={i}
                      onPress={() => flatListRef.current?.scrollToIndex({ index: i, animated: true })}
                      style={[
                        styles.dot,
                        {
                          backgroundColor: i === activeSlide ? theme.primary : '#ffffff80',
                          width: i === activeSlide ? 18 : 6,
                        },
                      ]}
                    />
                  ))}
                </View>
              </>
            ) : (
              <Image source={{ uri: item.image_url }} style={styles.heroImage} />
            )}

            {/* Close button */}
            <Pressable
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: 'rgba(29, 18, 12, 0.6)' }]}
            >
              <SymbolView tintColor="#fff" name="xmark" size={14} />
            </Pressable>

            {/* Badges */}
            <View style={styles.badgeRow}>
              {item.isBestSeller && (
                <View style={[styles.badge, { backgroundColor: theme.primary }]}>
                  <ThemedText style={[styles.badgeText, { color: theme.background }]}>⭐ Best Seller</ThemedText>
                </View>
              )}
              {item.isNew && (
                <View style={[styles.badge, { backgroundColor: theme.accent }]}>
                  <ThemedText style={[styles.badgeText, { color: '#fff' }]}>✨ New</ThemedText>
                </View>
              )}
            </View>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {/* Name & Rating */}
            <View style={styles.titleRow}>
              <View style={{ flex: 1 }}>
                <ThemedText type="subtitle" style={styles.itemName}>{item.name}</ThemedText>
                <View style={styles.ratingRow}>
                  <SymbolView tintColor="#ffd700" name="star.fill" size={13} />
                  <ThemedText type="smallBold" style={{ marginLeft: 4, color: theme.textSecondary }}>
                    {item.avg_rating} ({item.total_ratings} reviews)
                  </ThemedText>
                </View>
              </View>
              <View style={[styles.priceTag, { backgroundColor: theme.primary + '18' }]}>
                <ThemedText type="smallBold" style={{ color: theme.primary, fontSize: 17 }}>
                  RWF {item.price.toLocaleString()}
                </ThemedText>
              </View>
            </View>

            {/* Description */}
            <ThemedText type="small" themeColor="textSecondary" style={styles.description}>
              {item.description}
            </ThemedText>

            {/* Core Customizations */}
            {item.customizationGroups && item.customizationGroups.length > 0 && (
              <View style={styles.section}>
                {item.customizationGroups.map(group => (
                  <View key={group.id} style={styles.customGroupContainer}>
                    <View style={styles.customGroupHeader}>
                      <ThemedText type="smallBold" style={styles.sectionTitle}>
                        {group.name}
                      </ThemedText>
                      {group.is_required && (
                        <View style={[styles.requiredBadge, { backgroundColor: theme.accent + '15' }]}>
                          <ThemedText style={{ color: theme.accent, fontSize: 9, fontWeight: '900' }}>REQUIRED</ThemedText>
                        </View>
                      )}
                    </View>

                    <View style={styles.optionsPillRow}>
                      {group.options.map(option => {
                        const isSelected = selectedCustomizations[group.id]?.id === option.id;
                        return (
                          <Pressable
                            key={option.id}
                            onPress={() => handleSelectOption(group, option)}
                            style={[
                              styles.optionPill,
                              {
                                backgroundColor: isSelected ? theme.primary : theme.backgroundElement,
                                borderColor: isSelected ? theme.primary : theme.border + '30',
                                borderWidth: 1
                              }
                            ]}
                          >
                            <ThemedText type="smallBold" style={{ color: isSelected ? theme.background : theme.text, fontSize: 12 }}>
                              {option.name}
                            </ThemedText>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                ))}
              </View>
            )}

            {/* Ingredients */}
            {item.ingredients && item.ingredients.length > 0 && (
              <View style={styles.section}>
                <ThemedText type="smallBold" style={styles.sectionTitle}>Ingredients</ThemedText>
                <View style={styles.ingredientsWrap}>
                  {item.ingredients.map(ing => (
                    <View key={ing} style={[styles.ingredientPill, { backgroundColor: theme.backgroundSelected + '40', borderColor: theme.border + '30' }]}>
                      <ThemedText type="small" style={{ fontSize: 12 }}>{ing}</ThemedText>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Extras / Add-ons */}
            {item.extras && item.extras.length > 0 && (
              <View style={styles.section}>
                <ThemedText type="smallBold" style={styles.sectionTitle}>Add-ons</ThemedText>
                {item.extras.map(extra => {
                  const selected = selectedExtras.some(e => e.id === extra.id);
                  return (
                    <Pressable
                      key={extra.id}
                      onPress={() => toggleExtra(extra)}
                      style={[
                        styles.extraRow,
                        {
                          borderColor: selected ? theme.primary : theme.border + '30',
                          backgroundColor: selected ? theme.primary + '12' : 'transparent',
                        },
                      ]}
                    >
                      <View style={[
                        styles.checkbox,
                        {
                          borderColor: selected ? theme.primary : theme.border,
                          backgroundColor: selected ? theme.primary : 'transparent',
                        },
                      ]}>
                        {selected && <SymbolView tintColor={theme.background} name="checkmark" size={10} />}
                      </View>
                      <ThemedText type="smallBold" style={{ flex: 1, marginLeft: Spacing.two }}>
                        {extra.name}
                      </ThemedText>
                      <ThemedText type="smallBold" style={{ color: theme.accent }}>
                        +RWF {extra.price.toLocaleString()}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </View>
            )}

            {/* Special Notes */}
            <View style={styles.section}>
              <ThemedText type="smallBold" style={styles.sectionTitle}>Special Notes</ThemedText>
              <TextInput
                placeholder="Any special requests or allergies?"
                placeholderTextColor={theme.textSecondary}
                value={notes}
                onChangeText={setNotes}
                multiline
                numberOfLines={3}
                style={[
                  styles.notesInput,
                  { borderColor: theme.border + '50', color: theme.text, backgroundColor: theme.backgroundSelected + '15' },
                ]}
              />
            </View>

            {/* Quantity Selector */}
            <View style={styles.quantitySection}>
              <ThemedText type="smallBold" style={styles.sectionTitle}>Quantity</ThemedText>
              <View style={[styles.qtyControl, { backgroundColor: theme.backgroundElement }]}>
                <Pressable
                  onPress={() => setQuantity(q => Math.max(1, q - 1))}
                  style={[styles.qtyBtn, { backgroundColor: theme.backgroundSelected + '40' }]}
                >
                  <SymbolView tintColor={theme.text} name="minus" size={14} />
                </Pressable>
                <ThemedText type="subtitle" style={styles.qtyNumber}>{quantity}</ThemedText>
                <Pressable
                  onPress={() => setQuantity(q => q + 1)}
                  style={[styles.qtyBtn, { backgroundColor: theme.primary }]}
                >
                  <SymbolView tintColor={theme.background} name="plus" size={14} />
                </Pressable>
              </View>
            </View>
          </ScrollView>

          {/* Add to Cart Footer */}
          <View style={[styles.footer, { borderTopColor: theme.border + '20', backgroundColor: theme.background }]}>
            <Pressable onPress={handleAddToCart} style={[styles.addBtn, { backgroundColor: theme.primary }]}>
              <ThemedText style={[styles.addBtnText, { color: theme.background }]}>
                Add to Cart
              </ThemedText>
              <View style={[styles.totalBadge, { backgroundColor: theme.background + '30' }]}>
                <ThemedText style={[styles.addBtnText, { color: theme.background, fontSize: 14 }]}>
                  RWF {lineTotal.toLocaleString()}
                </ThemedText>
              </View>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'flex-end',
  },
  sheet: {
    height: height * 0.92,
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    overflow: 'hidden',
  },
  imageContainer: {
    position: 'relative',
    height: 220,
    width: '100%',
  },
  heroImage: {
    height: 220,
    resizeMode: 'cover',
  },
  dotsRow: {
    position: 'absolute',
    bottom: 12,
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    zIndex: 11,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  closeBtn: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  badgeRow: {
    position: 'absolute',
    top: 16,
    left: 16,
    flexDirection: 'row',
    gap: Spacing.one,
    zIndex: 10,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  scrollContent: {
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.six,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingTop: Spacing.three,
    gap: Spacing.two,
  },
  itemName: {
    fontSize: 22,
    fontWeight: '800',
    lineHeight: 28,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  priceTag: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  description: {
    lineHeight: 22,
    marginTop: Spacing.two,
    marginBottom: Spacing.one,
  },
  section: {
    marginTop: Spacing.three,
  },
  sectionTitle: {
    fontSize: 15,
    marginBottom: Spacing.two,
  },
  customGroupContainer: {
    marginBottom: Spacing.three,
  },
  customGroupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  requiredBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    marginBottom: Spacing.two,
  },
  optionsPillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  optionPill: {
    paddingHorizontal: Spacing.three,
    paddingVertical: 8,
    borderRadius: 18,
  },
  ingredientsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.one,
  },
  ingredientPill: {
    paddingHorizontal: Spacing.two,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
  },
  extraRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.two,
    borderRadius: 16,
    borderWidth: 1.5,
    marginBottom: Spacing.one,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notesInput: {
    borderRadius: 16,
    borderWidth: 1.5,
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.two,
    fontSize: 14,
    textAlignVertical: 'top',
    minHeight: 72,
  },
  quantitySection: {
    marginTop: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  qtyControl: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    padding: 4,
    gap: Spacing.two,
  },
  qtyBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyNumber: {
    fontSize: 20,
    fontWeight: '800',
    minWidth: 32,
    textAlign: 'center',
  },
  footer: {
    padding: Spacing.three,
    paddingBottom: Platform.OS === 'ios' ? 36 : Spacing.three,
    borderTopWidth: 1,
  },
  addBtn: {
    flexDirection: 'row',
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.four,
  },
  addBtnText: {
    fontWeight: '800',
    fontSize: 16,
  },
  totalBadge: {
    paddingHorizontal: Spacing.two,
    paddingVertical: 6,
    borderRadius: 14,
  },
});
