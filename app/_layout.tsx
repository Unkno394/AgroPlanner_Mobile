// app/_layout.tsx
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { ThemeProviderCustom } from '../constants/ThemeContext';
import { useFonts } from 'expo-font';
import { SplashScreen, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import SplashScreenComponent from './splash-screen';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [appIsReady, setAppIsReady] = useState(false);
  const [splashAnimationCompleted, setSplashAnimationCompleted] = useState(false);

  // Загрузка шрифтов
  const [fontsLoaded, fontError] = useFonts({
    'Montserrat-SemiBold': require('../assets/fonts/static/Montserrat-SemiBold.ttf'),
    'Montserrat-Regular': require('../assets/fonts/static/Montserrat-Regular.ttf'),
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
      setAppIsReady(true);
    }
  }, [fontsLoaded, fontError]);

  // Показываем кастомный splash screen пока не завершилась анимация
  if (!splashAnimationCompleted) {
    return (
      <SplashScreenComponent 
        onAnimationComplete={() => setSplashAnimationCompleted(true)}
      />
    );
  }

  // После завершения анимации показываем основное приложение
  if (appIsReady) {
    return (
      <ThemeProviderCustom>
        <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
          <Stack>
            <Stack.Screen 
              name="(tabs)" 
              options={{ 
                headerShown: false
              }} 
            />
            <Stack.Screen 
              name="modal" 
              options={{ 
                presentation: 'modal', 
                headerShown: false 
              }} 
            />
          </Stack>
          <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} translucent backgroundColor="transparent" />
        </ThemeProvider>
      </ThemeProviderCustom>
    );
  }

  return null;
}