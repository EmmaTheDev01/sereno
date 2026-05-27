import { Spacing } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { useTheme } from '@/hooks/use-theme';
import { router, usePathname } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import React from 'react';
import { Dimensions, Platform, Pressable, StyleSheet, View } from 'react-native';
import { ThemedText } from './themed-text';

interface HeaderProps {
  onCartPress: () => void;
  showSearch?: boolean;
  searchQuery?: string;
  setSearchQuery?: (query: string) => void;
}

export function Header({ onCartPress, showSearch = false, searchQuery = '', setSearchQuery }: HeaderProps) {
  const { cartCount, deliveryAddress } = useApp();
  const theme = useTheme();

  const headerBg = theme.background === '#21140e'
    ? 'rgba(33, 20, 14, 0.92)'
    : 'rgba(243, 231, 216, 0.92)';

  return (
    <View style={styles.outerContainer}>
      <View style={[styles.blurContainer, { backgroundColor: headerBg }]}>
        <View style={styles.headerRow}>
          {/* Location Selector */}
          <View style={styles.locationContainer}>
            <View style={styles.locationLabelRow}>
              <SymbolView
                tintColor={theme.accent}
                name={{ ios: 'mappin.and.ellipse', android: 'place', web: 'place' }}
                size={16}
              />
              <ThemedText type="smallBold" style={{ color: theme.textSecondary, marginLeft: Spacing.one }}>
                DELIVER TO
              </ThemedText>
            </View>
            <View style={styles.addressRow}>
              <ThemedText type="default" numberOfLines={1} style={[styles.addressText, { color: theme.text }]}>
                {deliveryAddress}
              </ThemedText>
              <SymbolView
                tintColor={theme.text}
                name={{ ios: 'chevron.down', android: 'expand_more', web: 'expand_more' }}
                size={12}
                style={{ marginLeft: Spacing.half }}
              />
            </View>
          </View>

          {/* Action Icons */}
          <View style={styles.actionsContainer}>
            {/* Notification Bell */}
            {usePathname().startsWith('/notification') ? null : (
              <Pressable
                onPress={() => router.navigate('/notification')}
                style={[styles.iconButton, { backgroundColor: theme.backgroundSelected + '40' }]}
              >
                <SymbolView
                  tintColor={theme.text}
                  name={{ ios: 'bell.fill', android: 'notifications', web: 'notifications' }}
                  size={20}
                />
                <View style={[styles.notificationDot, { backgroundColor: theme.accent }]} />
              </Pressable>
            )}

            {/* Cart Button */}
            <Pressable
              onPress={onCartPress}
              style={[styles.iconButton, { backgroundColor: theme.primary }]}
            >
              <SymbolView
                tintColor={theme.background}
                name={{ ios: 'bag.fill', android: 'shopping_bag', web: 'shopping_bag' }}
                size={18}
              />
              {cartCount > 0 && (
                <View style={[styles.badgeContainer, { backgroundColor: theme.accent }]}>
                  <ThemedText style={[styles.badgeText, { color: '#ffffff' }]}>
                    {cartCount}
                  </ThemedText>
                </View>
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 500,
  },
  blurContainer: {
    paddingTop: Platform.OS === 'ios' ? 54 : 32,
    paddingBottom: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(160, 106, 75, 0.2)',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 56,
  },
  locationContainer: {
    flex: 1,
    marginRight: Spacing.four,
  },
  locationLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.half / 2,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addressText: {
    fontSize: 16,
    fontWeight: '700',
    maxWidth: Dimensions.get('window').width * 0.5,
  },
  actionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  notificationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    position: 'absolute',
    top: 10,
    right: 12,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  badgeContainer: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '900',
  },
});
