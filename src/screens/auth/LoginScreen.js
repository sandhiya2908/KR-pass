import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { loginUser } from '../../services/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { COLORS } from '../../constants/colors';

const LoginScreen = ({ navigation }) => {
  const [selectedRole, setSelectedRole] = useState('student');
  const [regNo, setRegNo] = useState('8115U25AM001'); // Real student registration number
  const [password, setPassword] = useState('8115U25AM001'); // Real student password
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();

  useEffect(() => {
    // Update default credentials based on role using real dataset
    if (selectedRole === 'student') {
      setRegNo('8115U25AM001'); // First student from dataset
      setPassword('8115U25AM001'); // Student password is same as reg_no
    } else if (selectedRole === 'staff') {
      setRegNo('STFAM1'); // First staff from dataset
      setPassword('STFAM1'); // Staff password is same as staff_id
    } else if (selectedRole === 'warden') {
      setRegNo('WARDEN001');
      setPassword('password123');
    }
  }, [selectedRole]);

  const handleLogin = async () => {
    if (!regNo.trim() || !password.trim()) {
      Alert.alert('Error', 'Please enter all fields');
      return;
    }

    setIsLoading(true);
    try {
      const result = await loginUser(selectedRole, regNo.trim(), password.trim());
      
      if (result.success) {
        login(result.data, selectedRole);
      } else {
        Alert.alert('Login Failed', result.error);
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const RoleButton = ({ role, title }) => (
    <TouchableOpacity
      style={[
        styles.roleButton,
        selectedRole === role && styles.roleButtonActive,
      ]}
      onPress={() => setSelectedRole(role)}
    >
      <Text
        style={[
          styles.roleButtonText,
          selectedRole === role && styles.roleButtonTextActive,
        ]}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ flexGrow: 1 }}>
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Text style={styles.logoText}>🏢</Text>
            <Text style={styles.headerTitle}>KR Pass</Text>
          </View>
          <Text style={styles.headerSubtitle}>   Digital Campus Outpass Ecosystem</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.welcomeText}>Welcome Back</Text>
          <Text style={styles.welcomeSubtitle}>Sign in to manage your hostel permissions</Text>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>
              {selectedRole === 'student' ? 'REGISTRATION NUMBER' : 
               selectedRole === 'staff' ? 'STAFF ID' : 'WARDEN ID'}
            </Text>
            <View style={styles.inputWrapper}>
              <Icon 
                name={selectedRole === 'student' ? 'badge' : 'person'} 
                size={20} 
                color={COLORS.textSecondary} 
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                value={regNo}
                onChangeText={setRegNo}
                placeholder={
                  selectedRole === 'student' ? 'Enter your registration number' :
                  selectedRole === 'staff' ? 'Enter your staff ID' :
                  'Enter your warden ID'
                }
                placeholderTextColor="#9CA3AF"
                autoCapitalize="characters"
              />
            </View>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>PASSWORD</Text>
            <View style={styles.inputWrapper}>
              <Icon name="lock" size={20} color={COLORS.textSecondary} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, styles.passwordInput]}
                value={password}
                onChangeText={setPassword}
                placeholder="Enter your password"
                placeholderTextColor="#9CA3AF"
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => setShowPassword(!showPassword)}
              >
                <Icon 
                  name={showPassword ? 'visibility' : 'visibility-off'} 
                  size={20} 
                  color={COLORS.textSecondary} 
                />
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity style={styles.forgotPassword}>
            <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.loginButton, isLoading && styles.loginButtonDisabled]}
            onPress={handleLogin}
            disabled={isLoading}
          >
            <Text style={styles.loginButtonText}>
              {isLoading ? 'Logging in...' : 'Login'}
            </Text>
            <Icon name="arrow-forward" size={18} color="#FFFFFF" style={styles.loginArrow} />
          </TouchableOpacity>

          <View style={styles.roleContainer}>
            <Text style={styles.roleLabel}>SELECT ROLE</Text>
            <View style={styles.roleButtons}>
              <RoleButton role="student" title="Student" />
              <RoleButton role="staff" title="Staff" />
              <RoleButton role="warden" title="Warden" />
            </View>
          </View>

          <TouchableOpacity
            style={styles.verifyAccount}
            onPress={() => navigation.navigate('Signup')}
          >
            <Text style={styles.verifyAccountText}>Verify your account</Text>
            <Icon name="arrow-forward" size={14} color={COLORS.primary} style={styles.verifyArrow} />
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <View style={styles.infoContainer}>
            <Text style={styles.infoIcon}>ℹ️</Text>
            <Text style={styles.infoText}>
              Don't have an account? <Text style={styles.linkText}>Sign up</Text>
            </Text>
          </View>
        </View>
        <Text style={styles.poweredBy}>POWERED BY CAMPUS SECURITY INFRASTRUCTURE</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 30,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  logoText: {
    fontSize: 24,
    marginRight: 8,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
    textAlign: 'center',
  },
  welcomeSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 25,
    textAlign: 'center',
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 8,
    fontWeight: '500',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    backgroundColor: '#F9FAFB',
  },
  inputIcon: {
    paddingHorizontal: 12,
  },
  input: {
    flex: 1,
    padding: 12,
    fontSize: 14,
    color: '#1F2937',
  },
  passwordInput: {
    paddingRight: 0,
  },
  eyeIcon: {
    padding: 12,
    justifyContent: 'center',
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: 25,
  },
  forgotPasswordText: {
    fontSize: 12,
    color: COLORS.primary,
  },
  loginButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 25,
  },
  loginButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  loginArrow: {
    marginLeft: 4,
  },
  roleContainer: {
    marginBottom: 25,
  },
  roleLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 10,
    fontWeight: '500',
  },
  roleButtons: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    padding: 4,
  },
  roleButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: 'center',
  },
  roleButtonActive: {
    backgroundColor: COLORS.primary,
  },
  roleButtonText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  roleButtonTextActive: {
    color: '#FFFFFF',
  },
  verifyFirstButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F0F9FF',
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  verifyFirstButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
    marginLeft: 8,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: '#E5E7EB',
  },
  dividerText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginHorizontal: 15,
  },
  verifyAccount: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F0F9FF',
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  verifyAccountText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
    flex: 1,
    textAlign: 'center',
  },
  verifyArrow: {
    marginLeft: 8,
  },
  footer: {
    marginTop: 30,
    alignItems: 'center',
    marginBottom: 20,
  },
  infoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  infoIcon: {
    fontSize: 12,
    marginRight: 5,
  },
  infoText: {
    fontSize: 10,
    color: '#6B7280',
    flex: 1,
    textAlign: 'center',
  },
  poweredBy: {
    fontSize: 8,
    color: '#9CA3AF',
  },
});

export default LoginScreen;
