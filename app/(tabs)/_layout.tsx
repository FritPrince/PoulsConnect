import { Tabs } from 'expo-router';
import { useAuth } from '../../hooks/useAuth';
import { ActivityIndicator, View, Text } from 'react-native';
import { useTheme } from '../../components/ThemeContext';

export default function TabLayout() {
  const { isAuthenticated, isLoading } = useAuth();
  const { theme } = useTheme();

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.backgroundColor }}>
        <ActivityIndicator size="large" color={theme.primaryColor} />
      </View>
    );
  }

  if (!isAuthenticated) {
    return null; // RootLayout will redirect to /login
  }

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: theme.primaryColor,
        tabBarInactiveTintColor: theme.textColor,
        tabBarStyle: { backgroundColor: theme.backgroundColor },
        headerStyle: { backgroundColor: theme.backgroundColor },
        headerTintColor: theme.textColor,
      }}
    >
      <Tabs.Screen 
        name="index" 
        options={{ 
          title: 'Accueil',
          tabBarIcon: ({ color }) => <Text style={{ color }}>🏠</Text>,
        }} 
      />
      <Tabs.Screen 
        name="rendez-vous" 
        options={{ 
          title: 'Rendez-vous',
          tabBarIcon: ({ color }) => <Text style={{ color }}>📅</Text>,
        }} 
      />
      <Tabs.Screen 
        name="traitements"
         
        options={{ 
          title: 'Traitements',
          tabBarIcon: ({ color }) => <Text style={{ color }}>💊</Text>,
        }} 
      />
      <Tabs.Screen 
        name="professionnels" 
        options={{ 
          title: 'Professionnels',
          tabBarIcon: ({ color }) => <Text style={{ color }}>👨‍⚕️</Text>,
        }} 
      />
    </Tabs>
  );
}