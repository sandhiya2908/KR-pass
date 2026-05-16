import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Image,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useAuth } from '../../contexts/AuthContext';
import { createOutpass, findStaffByDepartmentAndYear } from '../../services/supabase';
import { COLORS } from '../../constants/colors';

const ApplyOutpass = ({ navigation }) => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    reason: '',
    type: 'general',
    destination: '',
    departure_date: '',
    return_date: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [assignedStaff, setAssignedStaff] = useState(null);
  
  // Load assigned staff when component mounts
  useEffect(() => {
    loadAssignedStaff();
  }, []);

  // Date picker states
  const [showDepartureDatePicker, setShowDepartureDatePicker] = useState(false);
  const [showReturnDatePicker, setShowReturnDatePicker] = useState(false);
  const [showDepartureTimePicker, setShowDepartureTimePicker] = useState(false);
  const [showReturnTimePicker, setShowReturnTimePicker] = useState(false);
  const [departureDateTime, setDepartureDateTime] = useState(null);
  const [returnDateTime, setReturnDateTime] = useState(null);

  // Load assigned staff information
  const loadAssignedStaff = async () => {
    try {
      const staff = await findStaffByDepartmentAndYear(user.department, user.year);
      setAssignedStaff(staff);
    } catch (error) {
      console.error('Error loading assigned staff:', error);
    }
  };

  // Date picker functions
  const onDepartureDateChange = (event, selectedDate) => {
    setShowDepartureDatePicker(false);
    if (selectedDate) {
      const newDateTime = departureDateTime ? new Date(departureDateTime) : new Date();
      newDateTime.setFullYear(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate());
      setDepartureDateTime(newDateTime);
      setFormData({ 
        ...formData, 
        departure_date: newDateTime.toISOString() 
      });
    }
  };

  const onReturnDateChange = (event, selectedDate) => {
    setShowReturnDatePicker(false);
    if (selectedDate) {
      const newDateTime = returnDateTime ? new Date(returnDateTime) : new Date();
      newDateTime.setFullYear(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate());
      setReturnDateTime(newDateTime);
      setFormData({ 
        ...formData, 
        return_date: newDateTime.toISOString() 
      });
    }
  };

  const onDepartureTimeChange = (event, selectedTime) => {
    setShowDepartureTimePicker(false);
    if (selectedTime) {
      const newDateTime = departureDateTime ? new Date(departureDateTime) : new Date();
      newDateTime.setHours(selectedTime.getHours(), selectedTime.getMinutes(), 0, 0);
      setDepartureDateTime(newDateTime);
      setFormData({ 
        ...formData, 
        departure_date: newDateTime.toISOString() 
      });
    }
  };

  const onReturnTimeChange = (event, selectedTime) => {
    setShowReturnTimePicker(false);
    if (selectedTime) {
      const newDateTime = returnDateTime ? new Date(returnDateTime) : new Date();
      newDateTime.setHours(selectedTime.getHours(), selectedTime.getMinutes(), 0, 0);
      setReturnDateTime(newDateTime);
      setFormData({ 
        ...formData, 
        return_date: newDateTime.toISOString() 
      });
    }
  };

  const handleSubmit = async () => {
    if (!formData.reason.trim() || !formData.destination.trim() || 
        !formData.departure_date || !formData.return_date) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }

    setIsLoading(true);
    try {
      const requestData = {
        student_id: user.id,
        student_name: user.name,
        roll_number: user.reg_no,
        department: user.department,
        year: user.year,
        reason: formData.reason,
        type: formData.type,
        destination: formData.destination,
        departure_date: new Date(formData.departure_date).toISOString(),
        return_date: new Date(formData.return_date).toISOString(),
        status: 'pending',
      };

      const result = await createOutpass(requestData);
      
      if (result.success) {
        Alert.alert(
          'Success',
          'Your outpass request has been submitted successfully!',
          [
            { text: 'OK', onPress: () => navigation.goBack() }
          ]
        );
      } else {
        Alert.alert('Error', result.error);
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  // Get assigned staff information
  const getAssignedStaff = async () => {
    try {
      // Import the function we created
      const { findStaffByDepartmentAndYear } = await import('../../services/supabase').then(module => module.findStaffByDepartmentAndYear);
      
      const assignedStaff = await findStaffByDepartmentAndYear(user.department, user.year);
      
      if (assignedStaff) {
        return {
          name: assignedStaff.name,
          staff_id: assignedStaff.staff_id,
          department: assignedStaff.department,
          year: assignedStaff.year
        };
      }
      return null;
    } catch (error) {
      return null;
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.logo}>
          <Text style={styles.logoText}>🏢</Text>
        </View>
        <Text style={styles.headerTitle}>KRPass</Text>
        <TouchableOpacity style={styles.notificationIcon}>
          <Text style={styles.notificationText}>🔔</Text>
        </TouchableOpacity>
      </View>

      {/* Assigned Staff Information */}
      {assignedStaff && (
        <View style={styles.assignedStaffCard}>
          <Text style={styles.assignedStaffTitle}>Your Request Will Be Reviewed By:</Text>
          <View style={styles.assignedStaffInfo}>
            <Text style={styles.assignedStaffName}>{assignedStaff.name}</Text>
            <Text style={styles.assignedStaffDetails}>
              {assignedStaff.staff_id} • {assignedStaff.department} • {assignedStaff.year}
            </Text>
          </View>
        </View>
      )}

      <View style={styles.content}>
        <Text style={styles.title}>Request Outpass</Text>
        <Text style={styles.subtitle}>
          Fill in the details below to submit your outpass request
        </Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>STUDENT IDENTITY</Text>
          <View style={styles.studentCard}>
            <View style={styles.studentInfo}>
              <Text style={styles.studentLabel}>NAME</Text>
              <Text style={styles.studentValue}>{user?.name || 'Arjun Varma'}</Text>
            </View>
            <View style={styles.studentInfo}>
              <Text style={styles.studentLabel}>REG NO</Text>
              <Text style={styles.studentValue}>{user?.reg_no || '2021CSE0842'}</Text>
            </View>
            <View style={styles.studentInfo}>
              <Text style={styles.studentLabel}>DEPARTMENT</Text>
              <Text style={styles.studentValue}>{user?.department || 'Comp. Science'}</Text>
            </View>
            <View style={styles.studentInfo}>
              <Text style={styles.studentLabel}>YEAR</Text>
              <Text style={styles.studentValue}>{user?.year || '3rd Year'}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>PASS TYPE</Text>
          <TouchableOpacity style={styles.dropdown}>
            <Text style={styles.dropdownText}>
              {formData.type.charAt(0).toUpperCase() + formData.type.slice(1)}
            </Text>
            <Text style={styles.dropdownArrow}>▼</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>REASON FOR LEAVE</Text>
          <TextInput
            style={styles.textArea}
            value={formData.reason}
            onChangeText={(text) => setFormData({ ...formData, reason: text })}
            placeholder="Enter the reason for your outpass request..."
            placeholderTextColor="#9CA3AF"
            multiline
            numberOfLines={4}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>DESTINATION</Text>
          <TextInput
            style={styles.input}
            value={formData.destination}
            onChangeText={(text) => setFormData({ ...formData, destination: text })}
            placeholder="Where are you going?"
            placeholderTextColor="#9CA3AF"
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>DEPARTURE DETAILS</Text>
          <View style={styles.dateTimeContainer}>
            <TouchableOpacity 
              style={styles.dateTimeButton}
              onPress={() => setShowDepartureDatePicker(true)}
            >
              <Text style={styles.dateTimeButtonText}>
                📅 {departureDateTime ? 
                  new Date(departureDateTime).toLocaleDateString('en-IN') : 
                  'Select Date'
                }
              </Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.dateTimeButton}
              onPress={() => setShowDepartureTimePicker(true)}
            >
              <Text style={styles.dateTimeButtonText}>
                🕐 {departureDateTime ? 
                  new Date(departureDateTime).toLocaleTimeString('en-IN', {
                    hour: '2-digit',
                    minute: '2-digit'
                  }) : 
                  'Select Time'
                }
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>RETURN DETAILS</Text>
          <View style={styles.dateTimeContainer}>
            <TouchableOpacity 
              style={styles.dateTimeButton}
              onPress={() => setShowReturnDatePicker(true)}
            >
              <Text style={styles.dateTimeButtonText}>
                📅 {returnDateTime ? 
                  new Date(returnDateTime).toLocaleDateString('en-IN') : 
                  'Select Date'
                }
              </Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.dateTimeButton}
              onPress={() => setShowReturnTimePicker(true)}
            >
              <Text style={styles.dateTimeButtonText}>
                🕐 {returnDateTime ? 
                  new Date(returnDateTime).toLocaleTimeString('en-IN', {
                    hour: '2-digit',
                    minute: '2-digit'
                  }) : 
                  'Select Time'
                }
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Date Time Pickers */}
        {showDepartureDatePicker && (
          <DateTimePicker
            value={departureDateTime || new Date()}
            mode="date"
            display="default"
            onChange={onDepartureDateChange}
            minimumDate={new Date()}
          />
        )}

        {showDepartureTimePicker && (
          <DateTimePicker
            value={departureDateTime || new Date()}
            mode="time"
            display="default"
            onChange={onDepartureTimeChange}
          />
        )}

        {showReturnDatePicker && (
          <DateTimePicker
            value={returnDateTime || new Date()}
            mode="date"
            display="default"
            onChange={onReturnDateChange}
            minimumDate={new Date()}
          />
        )}

        {showReturnTimePicker && (
          <DateTimePicker
            value={returnDateTime || new Date()}
            mode="time"
            display="default"
            onChange={onReturnTimeChange}
          />
        )}

        <TouchableOpacity
          style={[styles.submitButton, isLoading && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={isLoading}
        >
          <Text style={styles.submitButtonText}>
            {isLoading ? 'Submitting...' : 'Submit Request'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    paddingTop: 40,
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
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  notificationIcon: {
    padding: 5,
  },
  notificationText: {
    fontSize: 20,
  },
  content: {
    padding: 20,
  },
  assignedStaffCard: {
    backgroundColor: '#F0F9FF',
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  assignedStaffTitle: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
    marginBottom: 8,
  },
  assignedStaffInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  assignedStaffName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginRight: 8,
  },
  assignedStaffDetails: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 25,
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 10,
    fontWeight: '500',
  },
  studentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 15,
  },
  studentInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  studentLabel: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  studentValue: {
    fontSize: 12,
    color: '#1F2937',
    fontWeight: '600',
  },
  dropdown: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    padding: 12,
  },
  dropdownText: {
    fontSize: 14,
    color: '#1F2937',
  },
  dropdownArrow: {
    fontSize: 12,
    color: '#6B7280',
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#1F2937',
  },
  textArea: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#1F2937',
    height: 100,
    textAlignVertical: 'top',
  },
  dateTimeContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  dateTimeButton: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateTimeButtonText: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
  dateTimeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dateTimeInput: {
    flex: 1,
  },
  submitButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 10,
  },
  submitButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ApplyOutpass;
