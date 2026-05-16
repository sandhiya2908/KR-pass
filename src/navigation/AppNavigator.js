import React from 'react';
import AuthStack from './AuthStack';
import StudentStack from './StudentStack';
import StaffStack from './StaffStack';
import WardenStack from './WardenStack';
import { useAuth } from '../contexts/AuthContext';

const AppNavigator = () => {
  const { user, role } = useAuth();

  if (!user || !role) {
    return <AuthStack />;
  }

  if (role === 'student') {
    return <StudentStack />;
  } else if (role === 'staff') {
    return <StaffStack />;
  } else if (role === 'warden') {
    return <WardenStack />;
  }

  return <AuthStack />;
};

export default AppNavigator;
