import React, { useState } from 'react';
import { StyleSheet, View, Pressable, FlatList, Dimensions, Platform } from 'react-native';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useApp } from '@/context/AppContext';
import { useTheme } from '@/hooks/use-theme';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';

const { width } = Dimensions.get('window');

interface Notification {
  id: string;
  type: 'order' | 'delivery' | 'offer' | 'system';
  title: string;
  body: string;
  time: string;
  read: boolean;
}

export default function NotificationScreen() {
  const { deliveryAddress } = useApp();
  const theme = useTheme();

  // Manage notifications state locally
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      type: 'order',
      title: 'Order Ready',
      body: 'Your pizza is ready for pickup.',
      time: '2 mins ago',
      read: false,
    },
    {
      id: '2',
      type: 'delivery',
      title: 'Delivery Update',
      body: 'Driver is 2km away.',
      time: '5 mins ago',
      read: false,
    },
    {
      id: '3',
      type: 'offer',
      title: 'Special Offer',
      body: 'Get 20% off on all burgers today! Use code BURGER20.',
      time: '1 hour ago',
      read: false,
    },
    {
      id: '4',
      type: 'system',
      title: 'Welcome to Sereno',
      body: 'Explore our premium seasonal menu. Tap to browse now.',
      time: '1 day ago',
      read: true,
    },
  ]);

  // Mark single notification as read
  const toggleRead = (id: string) => {
    setNotifications(prev =>
      prev.map(item => (item.id === id ? { ...item, read: true } : item))
    );
  };

  // Delete single notification
  const deleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(item => item.id !== id));
  };

  // Mark all as read
  const markAllRead = () => {
    setNotifications(prev => prev.map(item => ({ ...item, read: true })));
  };

  // Clear all notifications
  const clearAll = () => {
    setNotifications([]);
  };

  // Helper to fetch details based on notification type
  const getTypeDetails = (type: Notification['type']) => {
    switch (type) {
      case 'order':
        return {
          icon: 'bag.fill',
          iconWeb: 'shopping_bag',
          color: theme.accent,
          bgColor: theme.accent + '18',
        };
      case 'delivery':
        return {
          icon: 'bicycle',
          iconWeb: 'directions_bike',
          color: theme.accent,
          bgColor: theme.accent + '18',
        };
      case 'offer':
        return {
          icon: 'tag.fill',
          iconWeb: 'local_offer',
          color: theme.accent,
          bgColor: theme.accent + '18',
        };
      case 'system':
      default:
        return {
          icon: 'sparkles',
          iconWeb: 'auto_awesome',
          color: theme.accent,
          bgColor: theme.accent + '18',
        };
    }
  };

  const renderItem = ({ item }: { item: Notification }) => {
    const config = getTypeDetails(item.type);

    return (
      <Pressable
        onPress={() => toggleRead(item.id)}
        style={({ pressed }) => [
          styles.notificationItem,
          {
            backgroundColor: theme.backgroundElement,
            borderColor: item.read ? theme.border + '15' : theme.accent + '35',
            borderWidth: 1.5,
            opacity: pressed ? 0.9 : 1,
          },
        ]}
      >
        {/* Unread vertical bar indicator */}
        {!item.read && (
          <View style={[styles.unreadBar, { backgroundColor: theme.accent }]} />
        )}

        {/* Icon Container */}
        <View style={[styles.iconContainer, { backgroundColor: config.bgColor }]}>
          <SymbolView
            name={{ ios: config.icon, android: config.iconWeb, web: config.iconWeb } as any}
            size={18}
            tintColor={config.color}
          />
        </View>

        {/* Notification details */}
        <View style={styles.notificationContent}>
          <View style={styles.notificationHeader}>
            <View style={styles.titleRow}>
              <ThemedText
                type="smallBold"
                style={{
                  color: theme.text,
                  fontSize: 14,
                  fontWeight: item.read ? '600' : '800',
                }}
              >
                {item.title}
              </ThemedText>
              {!item.read && (
                <View style={[styles.unreadDot, { backgroundColor: theme.accent }]} />
              )}
            </View>
            <ThemedText
              type="small"
              style={{
                color: theme.textSecondary,
                fontSize: 11,
                opacity: item.read ? 0.7 : 1,
              }}
            >
              {item.time}
            </ThemedText>
          </View>
          <ThemedText
            type="small"
            style={{
              color: theme.textSecondary,
              marginTop: 4,
              fontSize: 12.5,
              lineHeight: 16,
              opacity: item.read ? 0.8 : 1,
            }}
          >
            {item.body}
          </ThemedText>
        </View>

        {/* Dismiss Button */}
        <Pressable
          onPress={() => deleteNotification(item.id)}
          style={[styles.dismissBtn, { backgroundColor: theme.backgroundSelected + '15' }]}
        >
          <SymbolView
            name={{ ios: 'xmark', android: 'close', web: 'close' }}
            size={10}
            tintColor={theme.textSecondary}
          />
        </Pressable>
      </Pressable>
    );
  };

  const hasUnread = notifications.some(n => !n.read);

  // Match the header background from Header.tsx
  const headerBg = theme.background === '#21140e'
    ? 'rgba(33, 20, 14, 0.92)'
    : 'rgba(243, 231, 216, 0.92)';

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Floating Header matching Header.tsx */}
      <View style={styles.outerHeaderContainer}>
        <View style={[styles.blurHeaderContainer, { backgroundColor: headerBg }]}>
          <View style={styles.headerRow}>
            {/* Left side: Back Button & Title */}
            <View style={styles.headerLeft}>
              <Pressable
                onPress={() => router.back()}
                style={({ pressed }) => [
                  styles.backBtn,
                  {
                    backgroundColor: theme.backgroundSelected + '40',
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <SymbolView
                  name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
                  size={20}
                  tintColor={theme.text}
                />
              </Pressable>

              <View style={styles.titleContainer}>
                <ThemedText
                  type="smallBold"
                  style={{
                    color: theme.accent,
                    letterSpacing: 1.5,
                    textTransform: 'uppercase',
                    fontSize: 9,
                    fontWeight: '900',
                  }}
                >
                  NOTIFICATIONS
                </ThemedText>
                <ThemedText
                  type="default"
                  numberOfLines={1}
                  style={[styles.titleText, { color: theme.text }]}
                >
                  Inbox & Updates
                </ThemedText>
              </View>
            </View>

            {/* Right side: Action Buttons matching main header style */}
            {notifications.length > 0 && (
              <View style={styles.actionsContainer}>
                {/* Mark All Read */}
                {hasUnread && (
                  <Pressable
                    onPress={markAllRead}
                    style={[styles.iconButton, { backgroundColor: theme.backgroundSelected + '40' }]}
                  >
                    <SymbolView
                      tintColor={theme.text}
                      name={{ ios: 'checkmark.circle.fill', android: 'done', web: 'done' }}
                      size={20}
                    />
                  </Pressable>
                )}

                {/* Clear All */}
                <Pressable
                  onPress={clearAll}
                  style={[styles.iconButton, { backgroundColor: theme.primary }]}
                >
                  <SymbolView
                    tintColor={theme.background}
                    name={{ ios: 'trash.fill', android: 'delete', web: 'delete' }}
                    size={18}
                  />
                </Pressable>
              </View>
            )}
          </View>
        </View>
      </View>

      {/* Main List / Empty State */}
      {notifications.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={[styles.emptyIconCircle, { backgroundColor: theme.backgroundElement, borderColor: theme.border + '18', borderWidth: 2 }]}>
            <SymbolView
              name={{ ios: 'bell.slash.fill', android: 'notifications_off', web: 'notifications_off' }}
              size={36}
              tintColor={theme.textSecondary}
              style={{ opacity: 0.5 }}
            />
          </View>
          <ThemedText type="subtitle" style={{ marginTop: Spacing.three, fontWeight: '800', textAlign: 'center' }}>
            You're all caught up! ☕
          </ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary, textAlign: 'center', marginTop: Spacing.one, maxWidth: width * 0.7, lineHeight: 18 }}>
            Check back later for delivery updates, special discount vouchers, and coffee releases.
          </ThemedText>
          <Pressable
            onPress={() => router.replace('/')}
            style={[styles.browseBtn, { backgroundColor: theme.primary }]}
          >
            <ThemedText type="smallBold" style={{ color: theme.background }}>
              Browse Menu
            </ThemedText>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={n => n.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  outerHeaderContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 500,
  },
  blurHeaderContainer: {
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
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: Spacing.two,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.two,
  },
  titleContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  titleText: {
    fontSize: 16,
    fontWeight: '700',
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
  list: {
    paddingHorizontal: Spacing.three,
    paddingTop: Platform.OS === 'ios' ? 124 : 104,
    paddingBottom: Spacing.six,
  },
  notificationItem: {
    padding: Spacing.two + 2,
    borderRadius: 20,
    marginBottom: Spacing.two,
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  unreadBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4.5,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.two,
  },
  notificationContent: {
    flex: 1,
    paddingRight: Spacing.two,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  unreadDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginLeft: 6,
  },
  notificationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  dismissBtn: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Empty State
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.five,
    paddingTop: Platform.OS === 'ios' ? 124 : 104,
  },
  emptyIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  browseBtn: {
    marginTop: Spacing.four,
    paddingHorizontal: Spacing.four,
    paddingVertical: 12,
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
});
