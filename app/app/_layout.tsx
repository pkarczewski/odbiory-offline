import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { colors } from '@/constants/theme';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { useSyncStore } from '@/stores/syncStore';
import { ensureDirectories } from '@/services/fileService';

export default function RootLayout() {
  useNetworkStatus();
  const loadQueueCount = useSyncStore(state => state.loadQueueCount);

  useEffect(() => {
    ensureDirectories();
    loadQueueCount();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.bgLight },
          }}
        >
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="reception/new" options={{ presentation: 'modal' }} />
          <Stack.Screen name="reception/[id]" />
          <Stack.Screen name="defect/new" options={{ presentation: 'modal' }} />
          <Stack.Screen name="defect/[id]" />
          <Stack.Screen name="floor-plan/[id]" options={{ presentation: 'fullScreenModal' }} />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
