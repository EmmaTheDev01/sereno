import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import React from 'react';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';
import { AuthGateway } from '@/components/AuthGateway';
import { AppProvider, useApp } from '@/context/AppContext';

function RootApp() {
  const { user } = useApp();

  if (!user) {
    return (
      <>
        <AnimatedSplashOverlay />
        <AuthGateway />
      </>
    );
  }

  return (
    <>
      <AnimatedSplashOverlay />
      <AppTabs />
    </>
  );
}

export default function TabLayout() {
  const colorScheme = useColorScheme();
  return (
    <AppProvider>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <RootApp />
      </ThemeProvider>
    </AppProvider>
  );
}
