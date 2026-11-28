import { DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';

SplashScreen.preventAutoHideAsync();

const LabayhLightTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#1D6BFF',
    background: '#F6F8FC',
    card: '#FFFFFF',
    text: '#0F172A',
    border: '#E7ECF4',
    notification: '#1D6BFF',
  },
};

export default function TabLayout() {
  return (
    <ThemeProvider value={LabayhLightTheme}>
      <StatusBar style="dark" />
      <AnimatedSplashOverlay />
      <AppTabs />
    </ThemeProvider>
  );
}
