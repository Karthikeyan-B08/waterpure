import React, { useEffect } from 'react';
import { ActivityIndicator, View, Text, TouchableOpacity } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { ThemeProvider, useTheme } from './src/theme/ThemeContext';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { CartProvider, useCart } from './src/context/CartContext';

import LoginScreen from './src/screens/LoginScreen';
import PendingScreen from './src/screens/PendingScreen';
import HomeScreen from './src/screens/HomeScreen';
import ProductDetailScreen from './src/screens/ProductDetailScreen';
import CartScreen from './src/screens/CartScreen';
import OrdersScreen from './src/screens/OrdersScreen';
import ServiceScreen from './src/screens/ServiceScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import { registerForPush } from './src/services/push';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Bottom tabs: the five main screens.
function Tabs() {
  const { colors } = useTheme();
  const { count } = useCart();
  return (
    <Tab.Navigator screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: colors.primary,
      tabBarInactiveTintColor: colors.inkSoft,
      tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
    }}>
      <Tab.Screen name="Shop" component={HomeScreen} />
      <Tab.Screen name="Cart" component={CartScreen} options={{ tabBarBadge: count > 0 ? count : undefined }} />
      <Tab.Screen name="Orders" component={OrdersScreen} />
      <Tab.Screen name="Service" component={ServiceScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

// Decides which screen to show: loading, login, dealer waiting, or the app.
function Root() {
  const { colors } = useTheme();
  const { user, profile, loading, logout } = useAuth();


  
  // Once the user is logged in, save this phone's push address so the server can notify it.
  useEffect(() => {
    if (user && profile) registerForPush(user.uid);
  }, [user?.uid, !!profile]);


  if (loading) {
    return <View style={{ flex: 1, justifyContent: 'center', backgroundColor: colors.background }}><ActivityIndicator color={colors.primary} /></View>;
  }
  if (!user) return <LoginScreen />;
  if (!profile) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: colors.background }}>
        <ActivityIndicator color={colors.primary} />
        <Text style={{ color: colors.inkSoft, marginTop: 12, textAlign: 'center' }}>
          Loading your profile. If this does not finish, your profile was not saved. Log out and sign up again.
        </Text>
        <TouchableOpacity onPress={logout} style={{ marginTop: 16 }}>
          <Text style={{ color: colors.primary, fontWeight: '700' }}>Log out</Text>
        </TouchableOpacity>
      </View>
    );
  }
  if (profile.role === 'Dealer' && profile.status !== 'approved') return <PendingScreen />;

  return (
    <Stack.Navigator>
      <Stack.Screen name="Main" component={Tabs} options={{ headerShown: false }} />
      <Stack.Screen name="ProductDetail" component={ProductDetailScreen} options={{ title: 'Product', headerStyle: { backgroundColor: colors.card }, headerTintColor: colors.ink }} />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CartProvider>
          <NavigationContainer>
            <StatusBar style="auto" />
            <Root />
          </NavigationContainer>
        </CartProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
