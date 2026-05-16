import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/MaterialIcons';

import StaffDashboard from '../screens/staff/StaffDashboard';
import RequestDetail from '../screens/staff/RequestDetail';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const StaffTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'HOME') {
            iconName = 'home';
          } else if (route.name === 'HISTORY') {
            iconName = 'history';
          } else if (route.name === 'PROFILE') {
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
      <Tab.Screen name="HOME" component={StaffDashboard} />
      <Tab.Screen name="HISTORY" component={StaffDashboard} />
      <Tab.Screen name="PROFILE" component={StaffDashboard} />
    </Tab.Navigator>
  );
};

const StaffStack = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="StaffTabs" component={StaffTabNavigator} />
      <Stack.Screen name="RequestDetail" component={RequestDetail} />
    </Stack.Navigator>
  );
};

export default StaffStack;
