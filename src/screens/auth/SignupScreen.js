import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { verifyUser } from '../../services/supabase';
import { COLORS } from '../../constants/colors';

const SignupScreen = ({ navigation }) => {
  const [selectedRole, setSelectedRole] = useState('student');
  const [regNo, setRegNo] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [verifiedUser, setVerifiedUser] = useState(null);

  const handleVerify = async () => {
    if (!regNo.trim()) {
      Alert.alert('Error', 'Please enter registration number');
      return;
    }

    setIsLoading(true);
    try {
      const result = await verifyUser(selectedRole, regNo.trim());
      
      if (result.success) {
        setVerifiedUser(result.data);
      } else {
        Alert.alert('Verification Failed', result.error);
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleProceedToLogin = () => {
    navigation.navigate('Login');
  };

  const RoleButton = ({ role, title }) => (
    <TouchableOpacity
      style={[
        styles.roleButton,
        selectedRole === role && styles.roleButtonActive,
      ]}
      onPress={() => {
        setSelectedRole(role);
        setVerifiedUser(null);
        setRegNo('');
      }}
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
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.backArrow}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>KRPass</Text>
          <View style={styles.logo}>
            <Text style={styles.logoText}>🏢</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.title}>Verify Student</Text>
          <Text style={styles.subtitle}>
            Enter registration number to access your campus mobility portal.
          </Text>

          <View style={styles.roleContainer}>
            <Text style={styles.roleLabel}>SELECT ROLE</Text>
            <View style={styles.roleButtons}>
              <RoleButton role="student" title="Student" />
              <RoleButton role="staff" title="Staff" />
              <RoleButton role="warden" title="Warden" />
            </View>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>REGISTRATION NUMBER</Text>
            <TextInput
              style={styles.input}
              value={regNo}
              onChangeText={setRegNo}
              placeholder="e.g. 2024CS1001"
              placeholderTextColor="#9CA3AF"
              autoCapitalize="characters"
            />
          </View>

          <TouchableOpacity
            style={[styles.verifyButton, isLoading && styles.verifyButtonDisabled]}
            onPress={handleVerify}
            disabled={isLoading}
          >
            <Text style={styles.verifyButtonText}>
              {isLoading ? 'Verifying...' : 'Verify'}
            </Text>
          </TouchableOpacity>

          {verifiedUser && (
            <View style={styles.verifiedContainer}>
              <Text style={styles.verifiedTitle}>STUDENT VERIFIED SUCCESSFULLY</Text>
              
              <View style={styles.studentCard}>
                <View style={styles.studentInfo}>
                  <Text style={styles.studentInfoLabel}>Name:</Text>
                  <Text style={styles.studentInfoValue}>{verifiedUser.name}</Text>
                </View>
                <View style={styles.studentInfo}>
                  <Text style={styles.studentInfoLabel}>Department:</Text>
                  <Text style={styles.studentInfoValue}>{verifiedUser.department}</Text>
                </View>
                <View style={styles.studentInfo}>
                  <Text style={styles.studentInfoLabel}>Year:</Text>
                  <Text style={styles.studentInfoValue}>{verifiedUser.year}</Text>
                </View>
                <View style={styles.studentInfo}>
                  <Text style={styles.studentInfoLabel}>Status:</Text>
                  <Text style={styles.studentInfoValue}>ACTIVE</Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.proceedButton}
                onPress={handleProceedToLogin}
              >
                <Text style={styles.proceedButtonText}>Proceed to Login</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 40,
    marginBottom: 30,
  },
  backArrow: {
    fontSize: 24,
    color: '#1F2937',
    fontWeight: 'bold',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  logo: {
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    fontSize: 20,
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
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 25,
    lineHeight: 20,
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
  inputContainer: {
    marginBottom: 25,
  },
  inputLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 8,
    fontWeight: '500',
  },
  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#1F2937',
    backgroundColor: '#F9FAFB',
  },
  verifyButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  verifyButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  verifyButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  verifiedContainer: {
    marginTop: 20,
  },
  verifiedTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.approved,
    textAlign: 'center',
    marginBottom: 15,
  },
  studentCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
  },
  studentInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  studentInfoLabel: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  studentInfoValue: {
    fontSize: 14,
    color: '#1F2937',
    fontWeight: '600',
  },
  proceedButton: {
    backgroundColor: '#6B7280',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
  },
  proceedButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default SignupScreen;
