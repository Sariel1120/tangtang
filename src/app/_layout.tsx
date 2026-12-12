import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { StoreProvider } from '@/lib/store';
import { useTheme } from '@/lib/theme';

export default function RootLayout() {
  const t = useTheme();
  return (
    <StoreProvider>
      <StatusBar style="auto" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: t.bg },
          headerTintColor: t.accent,
          headerTitleStyle: { color: t.text },
          headerShadowVisible: false,
          headerBackTitle: '返回',
          contentStyle: { backgroundColor: t.bg },
        }}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="student/new" options={{ title: '新增學生', presentation: 'modal' }} />
        <Stack.Screen name="student/[id]" options={{ title: '' }} />
      </Stack>
    </StoreProvider>
  );
}
