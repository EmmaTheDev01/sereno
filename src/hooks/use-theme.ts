import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useApp } from '@/context/AppContext';

export function useTheme() {
  let activeTheme: 'light' | 'dark' = 'dark';
  try {
    const context = useApp();
    activeTheme = context.activeTheme;
  } catch (e) {
    const scheme = useColorScheme();
    activeTheme = scheme === 'dark' ? 'dark' : 'light';
  }

  return Colors[activeTheme];
}
