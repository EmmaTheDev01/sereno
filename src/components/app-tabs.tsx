import React from 'react';
import { View, Pressable, StyleSheet, Platform } from 'react-native';
import { Tabs } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useTheme } from '@/hooks/use-theme';
import { ThemedText } from './themed-text';
import { Spacing } from '@/constants/theme';

// Custom tab bar that works correctly in both light and dark mode on iOS
export default function AppTabs() {
  const theme = useTheme();

  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <CustomTabBar {...props} theme={theme} />}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="discover" />
      <Tabs.Screen name="orders" />
      <Tabs.Screen name="profile" />
      {/* Hide legacy explore route */}
      <Tabs.Screen name="explore" options={{ href: null }} />
    </Tabs>
  );
}

function CustomTabBar({ state, descriptors, navigation, theme }: any) {
  const TAB_CONFIG = [
    { name: 'index',    label: 'Home',     icon: 'house.fill',       iconWeb: 'home'          },
    { name: 'discover', label: 'Discover', icon: 'map.fill',         iconWeb: 'explore'       },
    { name: 'orders',   label: 'Orders',   icon: 'bag.fill',         iconWeb: 'receipt_long'  },
    { name: 'profile',  label: 'Profile',  icon: 'person.fill',      iconWeb: 'person'        },
  ];

  return (
    <View style={[styles.tabBar, {
      backgroundColor: theme.background,
      borderTopColor: theme.border + '40',
    }]}>
      {state.routes
        .filter((route: any) => route.name !== 'explore')
        .map((route: any, index: number) => {
          const cfg = TAB_CONFIG.find(t => t.name === route.name) ?? TAB_CONFIG[0];
          const isFocused = state.index === state.routes.findIndex((r: any) => r.name === route.name);

          const onPress = () => {
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              style={styles.tabItem}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
            >
              {/* Active pill indicator */}
              {isFocused && (
                <View style={[styles.activePill, { backgroundColor: theme.primary + '18' }]} />
              )}

              <SymbolView
                name={{ ios: cfg.icon, android: cfg.iconWeb, web: cfg.iconWeb }}
                size={22}
                tintColor={isFocused ? theme.primary : theme.textSecondary}
              />
              <ThemedText
                style={[
                  styles.tabLabel,
                  { color: isFocused ? theme.primary : theme.textSecondary },
                ]}
              >
                {cfg.label}
              </ThemedText>
            </Pressable>
          );
        })}
    </View>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingBottom: Platform.OS === 'ios' ? 28 : 8,
    paddingTop: 10,
    paddingHorizontal: Spacing.two,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    position: 'relative',
  },
  activePill: {
    position: 'absolute',
    top: -4,
    width: 48,
    height: 36,
    borderRadius: 18,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '700',
    marginTop: 3,
    letterSpacing: 0.2,
  },
});
