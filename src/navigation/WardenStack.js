import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/MaterialIcons';

import WardenDashboard from '../screens/warden/WardenDashboard';
import ApprovalScreen from '../screens/warden/ApprovalScreen';
import QRScanner from '../screens/warden/QRScanner';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const WardenTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Dashboard') {
            iconName = 'home';
          } else if (route.name === 'History') {
            iconName = 'history';
          } else if (route.name === 'Profile') {
            iconName = 'person';
          }

          return <Icon name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#2563EB',
        tabBarInactiveTintColor: '#6B7280',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#E5E7EB',
        },
        headerShown: false,
      })}
    >
      <Tab.Screen name="Dashboard" component={WardenDashboard} />
      <Tab.Screen name="History" component={WardenDashboard} />
      <Tab.Screen name="Profile" component={WardenDashboard} />
    </Tab.Navigator>
  );
};

const WardenStack = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="WardenTabs" component={WardenTabNavigator} />
      <Stack.Screen name="Approval" component={ApprovalScreen} />
      <Stack.Screen name="QRScanner" component={QRScanner} />
    </Stack.Navigator>
  );
};

export default WardenStack;
