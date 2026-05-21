/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#3b2417',              // Espresso Darkest Brown
    background: '#f3e7d8',        // Creamy Latte Background
    backgroundElement: '#ffffff', // Premium Card White
    backgroundSelected: '#d7b89b',// Warm Latte Sand
    textSecondary: '#6b3f2a',     // Medium Coffee Brown
    primary: '#6b3f2a',           // Brand Primary Brown
    accent: '#a06a4b',            // Caramel Highlight
    border: '#d7b89b',            // Latte Sand Border
  },
  dark: {
    text: '#f3e7d8',              // Creamy Latte Text
    background: '#21140e',        // Deep Roasted Espresso Backing
    backgroundElement: '#3b2417', // Dark Espresso Card
    backgroundSelected: '#6b3f2a',// Medium Coffee Selected
    textSecondary: '#d7b89b',     // Warm Latte Sand Secondary
    primary: '#d7b89b',           // Tan Call-To-Action
    accent: '#a06a4b',            // Caramel Highlight
    border: '#6b3f2a',            // Coffee Dark Border
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
