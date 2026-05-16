import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/MaterialIcons';

import StudentDashboard from '../screens/student/StudentDashboard';
import ApplyOutpass from '../screens/student/ApplyOutpass';
import OutpassStatus from '../screens/student/OutpassStatus';
import OutpassHistory from '../screens/student/OutpassHistory';
import FoodMenu from '../screens/student/FoodMenu';
import Attendance from '../screens/student/Attendance';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const StudentTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Home') {
            iconName = 'home';
          } else if (route.name === 'History') {
            iconName = 'history';
          } else if (route.name === 'Menu') {
            iconName = 'restaurant-menu';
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
      <Tab.Screen name="Home" component={StudentDashboard} />
      <Tab.Screen name="History" component={OutpassHistory} />
      <Tab.Screen name="Menu" component={FoodMenu} />
      <Tab.Screen name="Profile" component={StudentDashboard} />
    </Tab.Navigator>
  );
};

const StudentStack = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="StudentTabs" component={StudentTabNavigator} />
      <Stack.Screen name="ApplyOutpass" component={ApplyOutpass} />
      <Stack.Screen name="OutpassStatus" component={OutpassStatus} />
    </Stack.Navigator>
  );
};

export default StudentStack;
