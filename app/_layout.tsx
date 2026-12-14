// app/_layout.tsx
import "../global.css";
import { Stack, useRouter, useSegments } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useEffect, useState } from "react";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { Modal, Platform, StatusBar, Text, TouchableOpacity, View } from "react-native";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { store, persistor } from "../src/store";
import { loadLanguage } from "../src/locales";
import { useAppDispatch, useAppSelector } from "../src/store/hooks";
import { loadUserFromStorage, selectIsAuthenticated, selectAuthLoading, getProfile } from "../src/store/slices/authSlice";
import { registerFcmToken } from "../src/hooks/useFcmToken";
let NetworkLogger: React.ComponentType | null = null;
if (Platform.OS !== "web") {
  // react-native-network-logger relies on XHRInterceptor, which is unavailable on web/SSR
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const networkLogger = require("react-native-network-logger");
  NetworkLogger = networkLogger.default;
  networkLogger.startNetworkLogging();
}

SplashScreen.preventAutoHideAsync();

function RootLayoutNav() {
  const router = useRouter();
  const segments = useSegments();
  const dispatch = useAppDispatch();

  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const isAuthLoading = useAppSelector(selectAuthLoading);
  const [isInitialized, setIsInitialized] = useState(false);
  const [showLogger, setShowLogger] = useState(false);

  // Load user from storage on mount
  useEffect(() => {
    const initAuth = async () => {
      try {
        const result = await dispatch(loadUserFromStorage()).unwrap();
        // Refresh profile from API so name matches current language (Accept-Language header)
        if (result?.tokens?.accessToken) {
          dispatch(getProfile());
          registerFcmToken().catch(() => {});
        }
      } catch (error) {
        console.error('Failed to load user from storage:', error);
      } finally {
        setIsInitialized(true);
      }
    };

    initAuth();
  }, []);

  // Auth guard - redirect based on auth state
  useEffect(() => {
    if (!isInitialized || isAuthLoading) return;
    const inAuthGroup = segments[0] === '(auth)';
    const inParentGroup = segments[0] === '(parent)';
    // Prevent redirect loops
    if (isAuthenticated && !inParentGroup && !inAuthGroup) {
      // User is authenticated but not in parent or auth group, redirect to parent home
      router.replace('/(parent)/home');
    } else if (isAuthenticated && inAuthGroup) {
      // User is authenticated but in auth screens, redirect to parent home
      router.replace('/(parent)/home');
    } else if (!isAuthenticated && inParentGroup) {
      // User is not authenticated but trying to access parent routes, redirect to login
      router.replace('/(auth)/login');
    }
  }, [isAuthenticated, segments, isInitialized, isAuthLoading, router]);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <Stack screenOptions={{ headerShown: false }} />

      {/* Network Logger Modal */}
      <Modal visible={showLogger} animationType="slide" onRequestClose={() => setShowLogger(false)}>
        <View className="mt-16" style={{ flex: 1 }}>
          {NetworkLogger ? <NetworkLogger /> : null}
          <TouchableOpacity
            onPress={() => setShowLogger(false)}
            style={{ backgroundColor: '#EF4444', padding: 14, alignItems: 'center' }}
          >
            <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 16 }}>Close Logger</Text>
          </TouchableOpacity>
        </View>
      </Modal>

      {/* DEBUG FAB - Network Logger */}
      {/* <TouchableOpacity
        onPress={() => setShowLogger(true)}
        style={{
          position: 'absolute',
          bottom: 80,
          right: 20,
          width: 52,
          height: 52,
          borderRadius: 26,
          backgroundColor: '#1A5CFF',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          elevation: 10,
        }}
      >
        <Text style={{ color: 'white', fontSize: 20 }}>🌐</Text>
      </TouchableOpacity> */}
    </SafeAreaProvider>
  );
}

export default function RootLayout() {
  const [loaded] = useFonts({
    InterRegular: require("../assets/fonts/regular.otf"),
    InterMedium:  require("../assets/fonts/medium.otf"),
    InterBold:    require("../assets/fonts/bold.otf"),
  });

  useEffect(() => {
    const initialize = async () => {
      // Load saved language first
      await loadLanguage();

      // Hide splash screen after language is loaded and fonts are ready
      if (loaded) {
        await SplashScreen.hideAsync();
      }
    };

    initialize();
  }, [loaded]);

  if (!loaded) return null;

  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <RootLayoutNav />
      </PersistGate>
    </Provider>
  );
}
