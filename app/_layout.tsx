import { Redirect, Slot, usePathname } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { useAuth } from '../hooks/useAuth';

function LoadingScreen() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator size="large" />
    </View>
  );
}

export default function RootLayout() {
  const { isAuthenticated, isLoading } = useAuth();
  const pathname = usePathname();

  console.log('Current route:', pathname);
  console.log('Auth status:', { isAuthenticated, isLoading });

  if (isLoading) {
    return <LoadingScreen />;
  }

  const isAuthPage = pathname === '/login' || pathname === '/register';

  if (!isAuthenticated && !isAuthPage) {
    console.log('Redirecting to login...');
    return <Redirect href="/login" />;
  }

  return <Slot />;
}