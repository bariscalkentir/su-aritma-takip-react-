import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet } from 'react-native';
import { useApp } from '../context/AppContext';
import DashboardScreen from '../screens/DashboardScreen';
import CustomersScreen from '../screens/CustomersScreen';
import ProductsScreen from '../screens/ProductsScreen';
import MaintenanceScreen from '../screens/MaintenanceScreen';
import SalesScreen from '../screens/SalesScreen';
import FinanceScreen from '../screens/FinanceScreen';
import ServiceScreen from '../screens/ServiceScreen';

const Tab = createBottomTabNavigator();

const TabIcon = ({ name, focused }: { name: string; focused: boolean }) => {
  const icons: Record<string, string> = {
    Dashboard: '📊',
    Müşteriler: '👥',
    Ürünler: '📦',
    Bakım: '🔧',
    Satış: '🛒',
    Finans: '💰',
    Servis: '🎧',
  };
  return (
    <View style={[styles.iconContainer, focused && styles.iconContainerActive]}>
      <Text style={styles.iconText}>{icons[name] || '📱'}</Text>
    </View>
  );
};

export default function MainTabs() {
  const { user } = useApp();
  const allowedTabs = user?.permissions || ['dashboard'];

  const tabs = [
    { name: 'Dashboard', component: DashboardScreen },
    { name: 'Müşteriler', component: CustomersScreen },
    { name: 'Ürünler', component: ProductsScreen },
    { name: 'Bakım', component: MaintenanceScreen },
    { name: 'Satış', component: SalesScreen },
    { name: 'Finans', component: FinanceScreen },
    { name: 'Servis', component: ServiceScreen },
  ];

  const visibleTabs = tabs.filter(t => {
    const key = t.name.toLowerCase();
    if (key === 'dashboard') return allowedTabs.includes('dashboard');
    if (key === 'müşteriler') return allowedTabs.includes('customers');
    if (key === 'ürünler') return allowedTabs.includes('products');
    if (key === 'bakım') return allowedTabs.includes('maintenance');
    if (key === 'satış') return allowedTabs.includes('sales');
    if (key === 'finans') return allowedTabs.includes('finance');
    if (key === 'servis') return allowedTabs.includes('service');
    return true;
  });

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused }) => <TabIcon name={route.name} focused={focused} />,
        tabBarActiveTintColor: '#3b82f6',
        tabBarInactiveTintColor: '#6b7280',
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
      })}
    >
      {visibleTabs.map(tab => (
        <Tab.Screen key={tab.name} name={tab.name} component={tab.component} />
      ))}
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  iconContainer: {
    width: 28,
    height: 28,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainerActive: {
    backgroundColor: '#dbeafe',
  },
  iconText: {
    fontSize: 18,
  },
  tabBar: {
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    paddingTop: 8,
    paddingBottom: 8,
    height: 70,
  },
  tabLabel: {
    fontSize: 11,
    marginTop: 2,
  },
});
