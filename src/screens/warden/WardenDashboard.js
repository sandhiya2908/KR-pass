import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
  RefreshControl,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useAuth } from '../../contexts/AuthContext';
import { COLORS } from '../../constants/colors';
import { fetchWardenRequests, updateStatus } from '../../services/supabase';

const { width } = Dimensions.get('window');

const WardenDashboard = ({ navigation }) => {
  const { user } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [liveCampusStatus, setLiveCampusStatus] = useState(true);
  const [studentsOutside, setStudentsOutside] = useState(124);
  const [totalCapacity, setTotalCapacity] = useState(165);
  const [activeCurfewTime, setActiveCurfewTime] = useState('21:00');
  const [curfewRemaining, setCurfewRemaining] = useState('1h 45m remaining');
  const [outpassViolations, setOutpassViolations] = useState(3);

  // Load real requests from database
  const [pendingRequests, setPendingRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    setIsLoading(true);
    try {
      const result = await fetchWardenRequests();
      if (result.success) {
        // Filter only staff-approved requests for warden to approve
        const staffApprovedRequests = result.data.filter(req => req.status === 'staffApproved');
        setPendingRequests(staffApprovedRequests);
      } else {
        console.error('Error loading requests:', result.error);
      }
    } catch (error) {
      console.error('Error loading requests:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const [recentEntries, setRecentEntries] = useState([
    {
      id: '1',
      name: 'Arjun Reddy',
      action: 'Entered',
      time: '18:42 PM',
    },
    {
      id: '2',
      name: 'Sarah Khan',
      action: 'Exited',
      time: '18:36 PM',
    },
    {
      id: '3',
      name: 'Priya Das',
      action: 'Entered',
      time: '18:20 PM',
    },
  ]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadRequests();
    setTimeout(() => {
      setRefreshing(false);
    }, 2000);
  }, []);

  const handleApprove = async (requestId) => {
    try {
      const result = await updateStatus(requestId, 'wardenApproved', null, 'warden');
      if (result.success) {
        Alert.alert('Success', 'Request approved successfully');
        // Remove the approved request from the list
        setPendingRequests(prev => prev.filter(req => req.id !== requestId));
      } else {
        Alert.alert('Error', result.error);
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong');
    }
  };

  const handleReject = async (requestId) => {
    Alert.prompt(
      'Reject Request',
      'Please enter a remark for rejection:',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          onPress: async (remark) => {
            try {
              const result = await updateStatus(requestId, 'rejected', remark, 'warden');
              if (result.success) {
                Alert.alert('Success', 'Request rejected successfully');
                // Remove the rejected request from the list
                setPendingRequests(prev => prev.filter(req => req.id !== requestId));
              } else {
                Alert.alert('Error', result.error);
              }
            } catch (error) {
              Alert.alert('Error', 'Something went wrong');
            }
          },
        },
      ],
      'plain-text'
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Text style={styles.logo}>🏢</Text>
              <Text style={styles.headerTitle}>KRPass</Text>
            </View>
            <View style={styles.headerIcons}>
              <TouchableOpacity style={styles.notificationIcon}>
                <Icon name="notifications" size={24} color={COLORS.textPrimary} />
              </TouchableOpacity>
              <View style={styles.profileIcon}>
                <Text style={styles.profileText}>{user?.name?.charAt(0) || 'W'}</Text>
              </View>
            </View>
          </View>

          {/* Warden Profile Card */}
          <View style={styles.profileCard}>
            <View style={styles.profileHeader}>
              <View style={styles.profileImage}>
                <Text style={styles.profileInitial}>{user?.name?.charAt(0) || 'W'}</Text>
              </View>
              <View style={styles.profileInfo}>
                <Text style={styles.profileName}>{user?.name || 'Warden Name'}</Text>
                <Text style={styles.profileRegNo}>Warden ID: {user?.warden_id || 'WARDEN001'}</Text>
              </View>
            </View>
            <View style={styles.profileTags}>
              <View style={styles.tag}>
                <Text style={styles.tagText}>{user?.hostel_block || 'Block A'}</Text>
              </View>
              <View style={styles.tag}>
                <Text style={styles.tagText}>Campus Warden</Text>
              </View>
            </View>
          </View>

          {/* Dashboard Overview */}
          <View style={styles.overviewSection}>
            <Text style={styles.title}>DASHBOARD OVERVIEW</Text>
            <Text style={styles.subtitle}>Welcome back, Warden.</Text>
          </View>

          {/* Live Campus Status */}
          <View style={styles.statusSection}>
            <Text style={styles.statusTitle}>Live Campus Status</Text>
            
            <View style={styles.statusCard}>
              <View style={styles.statusItem}>
                <Text style={styles.statusNumber}>{studentsOutside}</Text>
                <Text style={styles.statusLabel}>Students Outside</Text>
                <View style={styles.progressBar}>
                  <View style={[styles.progressFill, { width: '75%' }]} />
                </View>
                <Text style={styles.progressText}>75% of total capacity reached today.</Text>
              </View>
              
              <View style={styles.divider} />
              
              <View style={styles.statusItem}>
                <Text style={styles.statusNumber}>{activeCurfewTime}</Text>
                <Text style={styles.statusLabel}>Active Curfew</Text>
                <Text style={styles.curfewText}>{curfewRemaining}</Text>
              </View>
            </View>
          </View>

          {/* Scan QR Code Button */}
          <TouchableOpacity
            style={styles.scanButton}
            onPress={() => navigation.navigate('QRScanner')}
          >
            <Icon name="qr-code-scanner" size={20} color="#FFFFFF" style={styles.scanIcon} />
            <Text style={styles.scanButtonText}>Scan Student QR Code</Text>
          </TouchableOpacity>

          {/* Pending Requests Section */}
          <View style={styles.requestsSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Pending Requests</Text>
              <TouchableOpacity>
                <Text style={styles.viewAllText}>View All</Text>
              </TouchableOpacity>
            </View>
            
            {pendingRequests.map((request) => (
              <View key={request.id} style={styles.requestCard}>
                <View style={styles.requestHeader}>
                  <View style={styles.studentInfo}>
                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>
                        {request.student_name?.charAt(0)?.toUpperCase() || 'S'}
                      </Text>
                    </View>
                    <View style={styles.studentDetails}>
                      <Text style={styles.studentName}>{request.student_name}</Text>
                      <Text style={styles.studentInfo}>{request.roll_number} • {request.department}</Text>
                    </View>
                  </View>
                  <View style={[styles.statusTag, { backgroundColor: COLORS.pending }]}>
                    <Text style={styles.statusText}>{request.status.toUpperCase()}</Text>
                  </View>
                </View>
                
                <Text style={styles.requestReason}>{request.reason}</Text>
                
                <View style={styles.actionButtons}>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.reviewButton]}
                    onPress={() => console.log('Review Details:', request.id)}
                  >
                    <Text style={styles.reviewButtonText}>Review Details</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.quickApproveButton]}
                    onPress={() => handleApprove(request.id)}
                  >
                    <Text style={styles.quickApproveButtonText}>Quick Approve</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>

          {/* Recent Entries Section */}
          <View style={styles.entriesSection}>
            <Text style={styles.sectionTitle}>Recent Entries</Text>
            
            {recentEntries.map((entry) => (
              <View key={entry.id} style={styles.entryCard}>
                <View style={styles.entryInfo}>
                  <Text style={styles.entryName}>{entry.name}</Text>
                  <Text style={styles.entryTime}>
                    {entry.action} • {entry.time}
                  </Text>
                </View>
                <View style={styles.entryIcon}>
                  <Text style={styles.entryIconText}>
                    {entry.action === 'Entered' ? '✓' : '→'}
                  </Text>
                </View>
              </View>
            ))}
          </View>

          {/* Current Critical Status */}
          <View style={styles.criticalSection}>
            <Text style={styles.criticalTitle}>CURRENT CRITICAL STATUS</Text>
            <View style={styles.criticalCard}>
              <View style={styles.criticalInfo}>
                <Text style={styles.criticalNumber}>{outpassViolations}</Text>
                <Text style={styles.criticalLabel}>Outpass Violations</Text>
              </View>
              <TouchableOpacity style={styles.resolveButton}>
                <Text style={styles.resolveButtonText}>RESOLVE NOW</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Bottom padding for navigation */}
          <View style={{ height: 100 }} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    fontSize: 20,
    marginRight: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  headerIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  notificationIcon: {
    padding: 8,
    marginRight: 12,
  },
  profileIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  profileImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  profileInitial: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 3,
  },
  profileRegNo: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  profileTags: {
    flexDirection: 'row',
    marginTop: 10,
  },
  tag: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginRight: 8,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  overviewSection: {
    marginBottom: 25,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 25,
  },
  statusSection: {
    marginBottom: 25,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 15,
  },
  statusCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statusItem: {
    flex: 1,
  },
  statusNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 5,
  },
  statusLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  progressBar: {
    height: 4,
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
    marginBottom: 5,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.warning,
    borderRadius: 2,
  },
  progressText: {
    fontSize: 10,
    color: COLORS.textSecondary,
  },
  divider: {
    width: 1,
    backgroundColor: '#E5E7EB',
    marginHorizontal: 20,
  },
  curfewText: {
    fontSize: 12,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  scanButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 15,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  scanIcon: {
    marginRight: 8,
  },
  scanButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  requestsSection: {
    marginBottom: 25,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  viewAllText: {
    fontSize: 12,
    color: COLORS.primary,
  },
  requestCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  studentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  avatarText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.textSecondary,
  },
  studentDetails: {
    flex: 1,
  },
  studentName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  studentInfo: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  statusTag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 10,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  requestReason: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 15,
    lineHeight: 16,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  reviewButton: {
    backgroundColor: '#F3F4F6',
  },
  reviewButtonText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  quickApproveButton: {
    backgroundColor: COLORS.primary,
  },
  quickApproveButtonText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  entriesSection: {
    marginBottom: 25,
  },
  entryCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  entryInfo: {
    flex: 1,
  },
  entryName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 3,
  },
  entryTime: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  entryIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.approved,
    justifyContent: 'center',
    alignItems: 'center',
  },
  entryIconText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  criticalSection: {
    marginBottom: 25,
  },
  criticalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.rejected,
    marginBottom: 15,
  },
  criticalCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  criticalInfo: {
    flex: 1,
  },
  criticalNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.rejected,
    marginBottom: 5,
  },
  criticalLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  resolveButton: {
    backgroundColor: COLORS.rejected,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 6,
  },
  resolveButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
});

export default WardenDashboard;
