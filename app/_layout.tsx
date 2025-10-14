import { Fragment, useEffect, useState } from 'react';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { ColorModeProvider } from '@/src/theme/ColorModeProvider';
import { Box } from '@/gluestackComponents';
import { useFonts as useFontsExpo } from 'expo-font';
import * as Zendesk from 'react-native-zendesk-messaging';
import { VStack, useColorMode } from '@/gluestackComponents';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  useFonts,
} from '@expo-google-fonts/plus-jakarta-sans';

import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts as useFontsInter,
} from '@expo-google-fonts/inter';

import { Stack } from 'expo-router';

import * as SplashScreen from 'expo-splash-screen';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { StripeProvider } from '@stripe/stripe-react-native';

import { GoogleSignin } from '@react-native-google-signin/google-signin';

import { AuthProvider, useAuth } from '@/Context/AuthProvider';
import { SocketProvider } from '@/Context/SocketProvider';
import { GoogleAuthProvider } from '@/Context/GoogleAuthProvider';
import { ChatProvider } from '@/Context/ChatProvider';
import { FaceTecProvider } from '@/Context/FaceTecProvider';

import { BalanceProvider } from '@/providers/BalanceProvider';
import { LanguageProvider } from '@/providers/LanguageProvider';

import * as LocalAuthentication from 'expo-local-authentication';

import { ExploreSkeleton } from '@/components/skeletons/ExploreSkeleton';
import { LoginSkeleton } from '@/components/skeletons/LoginSkeleton';
import { PriceUpdateListener } from '@/components/ui/PriceUpdateListener';

import 'react-native-reanimated';
import 'react-native-gesture-handler';

import '../src/i18n';
import { Platform } from 'react-native';

GoogleSignin.configure({
  webClientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID,
  offlineAccess: true,
  scopes: ['profile', 'email'],
});

SplashScreen.preventAutoHideAsync();

SplashScreen.setOptions({
  duration: 500,
  fade: true,
});

const RootLayout = () => {
  const [loaded] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });

  const [loadedInter] = useFontsInter({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  const [loadedExpo] = useFontsExpo({
    NovaBold: require('../assets/fonts/static/ProxNova/proxBold.otf'),
    NovaRegular: require('../assets/fonts/static/ProxNova/proxRegular.otf'),
    NovaSemiBold: require('../assets/fonts/static/ProxNova/proxSemiBold.otf'),
    NovaMedium: require('../assets/fonts/static/ProxNova/proxMedium.otf'),
    Arial: require('../assets/fonts/static/Arial/arial.ttf'),
    ArialBold: require('../assets/fonts/static/Arial/arialBold.ttf'),
  });

  const { isAuthenticated, loading } = useAuth();

  const [isBiometricSupported, setIsBiometricSupported] = useState(false);
  const [isAuthenticatedLocal, setIsAuthenticatedLocal] = useState(false);
  const [appReady, setAppReady] = useState(false);

  useEffect(() => {
    if (loaded && !loading && loadedExpo && loadedInter) {
      SplashScreen.hideAsync();
    }
  }, [loaded, loading, loadedExpo, loadedInter]);

  useEffect(() => {
    (async () => {
      try {
        const compatible = await LocalAuthentication.hasHardwareAsync();
        // const enrolled = await LocalAuthentication.isEnrolledAsync();
        setIsBiometricSupported(compatible);
      } catch (error) {
        console.log('Local auth error', error);
      }
    })();
  }, []);

  useEffect(() => {
    if (isBiometricSupported) {
      onAuthenticate();
    }
  }, [isBiometricSupported]);

  async function onAuthenticate() {
    try {
      await LocalAuthentication.authenticateAsync({
        promptMessage: 'Confirme sua identidade',
        fallbackLabel: 'Usar senha',
        disableDeviceFallback: false,
      });

      setIsAuthenticatedLocal(true);
    } catch (error) {
      console.log('local auth error', error);
    }
  }

  useEffect(() => {
    const checkReady = async () => {
      const fontsReady = loadedInter && loadedExpo;
      const authReady = !loading;
      const biometriaReady = !isBiometricSupported || isAuthenticatedLocal;

      if (fontsReady && authReady && biometriaReady) {
        setAppReady(true);
        await SplashScreen.hideAsync();
      }
    };
    checkReady();
  }, [
    loadedInter,
    loadedExpo,
    loading,
    isBiometricSupported,
    isAuthenticatedLocal,
  ]);

  if (!loaded || loading || !loadedExpo || !loadedInter || !appReady) {
    return (
      <SafeAreaProvider>
        <SafeAreaView
          style={{ flex: 1, backgroundColor: 'white' }}
          edges={['right', 'left', 'bottom']}
        >
          <Box flex={1} bg="white">
            {loading ? (
              <Fragment></Fragment>
            ) : false ? (
              <ExploreSkeleton />
            ) : (
              <LoginSkeleton />
            )}
          </Box>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView
        style={{ flex: 1, backgroundColor: 'white' }}
        edges={['right', 'left', 'bottom']}
      >
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: {
              backgroundColor: 'transparent',
            },
            animation: 'fade_from_bottom',
            animationDuration: 400,
          }}
          initialRouteName={
            isAuthenticated &&
            (isBiometricSupported ? isAuthenticatedLocal : true)
              ? '(tabs)'
              : '(auth)/index'
          }
        >
          <Stack.Screen name="(tabs)" />

          {/* Auth */}
          <Stack.Screen name="(auth)/index" />
          <Stack.Screen name="(auth)/password" />
          <Stack.Screen name="(auth)/reset-password" />
          <Stack.Screen name="(auth)/signup" />
          <Stack.Screen name="(auth)/signup-welcome" />
          {/* Config */}
          {/* Account */}
          <Stack.Screen name="(config)/(account)/accountType" />
          <Stack.Screen name="(config)/(account)/privacy" />
          <Stack.Screen name="(config)/(account)/security" />
          <Stack.Screen name="(config)/(account)/securitytwofa" />
          <Stack.Screen name="(config)/(account)/listblockusers" />
          <Stack.Screen name="(config)/(account)/gender" />
          <Stack.Screen name="(config)/(account)/changePassword" />
          <Stack.Screen name="(config)/(account)/deleteAccount" />
          {/* Message */}
          <Stack.Screen name="(config)/(message)/notifications" />
          <Stack.Screen name="(config)/(message)/values" />
          <Stack.Screen name="(config)/(message)/permissions" />
          <Stack.Screen name="(config)/(message)/chatoptions" />

          {/* App */}
          <Stack.Screen name="(config)/(app)/themes" />
          <Stack.Screen name="(config)/(app)/about" />
          <Stack.Screen name="(config)/(app)/invitefriends" />
          <Stack.Screen name="(config)/(app)/terms" />
          <Stack.Screen name="(config)/(app)/privacy" />
          <Stack.Screen name="(config)/(app)/languages" />
          <Stack.Screen name="(config)/(app)/help" />

          {/* Notifications */}
          <Stack.Screen name="notifications" />

          {/* Wallet */}
          <Stack.Screen name="(wallet)/extract" />
          <Stack.Screen name="(wallet)/totalbalance" />
          {/* Donation */}
          <Stack.Screen name="(wallet)/(donation)/list" />
          <Stack.Screen name="(wallet)/(donation)/institution" />
          <Stack.Screen name="(wallet)/(donation)/profile" />
          {/* card */}
          <Stack.Screen name="(wallet)/(card)/cards" />

          <Stack.Screen
            name="(wallet)/(card)/newcard"
            options={{ presentation: 'modal', headerTitle: 'New card' }}
          />

          {/* Profile */}
          <Stack.Screen name="(profile)/(screens)/categories" />
          <Stack.Screen name="(profile)/(screens)/interests" />
          <Stack.Screen name="(profile)/(screens)/editprofile" />
          <Stack.Screen name="(profile)/(screens)/social" />
          <Stack.Screen name="(profile)/(screens)/ProfileDataScreen" />
          <Stack.Screen name="(profile)/(screens)/PersonalDataScreen" />
        </Stack>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

export default function App() {
  const queryClient = new QueryClient();

  const isIos = Platform.OS === 'ios';

  const CHANNEL_KEY = isIos
    ? process.env.EXPO_PUBLIC_ZENDESK_KEY_IOS
    : process.env.EXPO_PUBLIC_ZENDESK_KEY_ANDROID;

  useEffect(() => {
    Zendesk.initialize({ channelKey: CHANNEL_KEY || '' })
      .then(() => {})
      .catch((error) => {
        console.log('Error initializing Zendesk:', error);
      });
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <SocketProvider>
          <AuthProvider>
            <GoogleAuthProvider>
              <StripeProvider
                publishableKey={process.env.EXPO_PUBLIC_STRIPE_KEY ?? ''}
              >
                <ChatProvider>
                  <BalanceProvider>
                    <FaceTecProvider>
                      <ColorModeProvider>
                        <RootLayout />
                      </ColorModeProvider>
                      <PriceUpdateListener />
                    </FaceTecProvider>
                  </BalanceProvider>
                </ChatProvider>
              </StripeProvider>
            </GoogleAuthProvider>
          </AuthProvider>
        </SocketProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}
