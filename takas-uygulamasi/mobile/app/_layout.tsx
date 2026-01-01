// Dosya: app/_layout.tsx
import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* Login Ekranı */}
      <Stack.Screen name="index" />
      
      {/* Ana Uygulama (Alttaki sekmeler burada başlar) */}
      <Stack.Screen name="(tabs)" />
      
      {/* Diğer Sayfalar */}
      <Stack.Screen name="chat/[id]" />
      <Stack.Screen name="ilan-detay/[id]" options={{ presentation: 'modal' }} />
      <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
    </Stack>
  );
}