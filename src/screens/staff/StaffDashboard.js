import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  Alert,
  RefreshControl,
  SafeAreaView,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useAuth } from '../../contexts/AuthContext';
import { fetchStaffRequests, updateStatus } from '../../services/supabase';
import { COLORS } from '../../constants/colors';
import { useFocusEffect } from '@react-navigation/native';

const StaffDashboard = ({ navigation }) => {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadRequests();
  }, []);

  // Refresh data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadRequests();
    }, [])
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadRequests().finally(() => setRefreshing(false));
  }, []);

  const loadRequests = async () => {
    setIsLoading(true);
    try {
      const result = await fetchStaffRequests(user.department, user.year);
      if (result.success) {
        setRequests(result.data);
      }
    } catch (error) {
      console.error('Error loading requests:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = async (requestId) => {
    try {
      const result = await updateStatus(requestId, 'staffApproved', null, 'staff');
      if (result.success) {
        Alert.alert('Success', 'Request approved successfully');
        loadRequests();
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
              const result = await updateStatus(requestId, 'rejected', remark, 'staff');
              if (result.success) {
                Alert.alert('Success', 'Request rejected successfully');
                loadRequests();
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

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const filteredRequests = requests.filter(request => {
    if (filter === 'all') return true;
    if (filter === 'urgent') return request.type === 'medical';
    if (filter === 'today') {
      const today = new Date().toDateString();
      return new Date(request.created_at).toDateString() === today;
    }
    return true;
  });

  const RequestCard = ({ item }) => {
    const getAvatarColor = (index) => {
      const colors = ['#60A5FA', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6'];
      return colors[index % colors.length];
    };

    return (
      <View style={[
        styles.requestCard,
        item.type === 'medical' && styles.urgentCard
      ]}>
        <View style={styles.requestHeader}>
          <View style={styles.studentInfo}>
            <View style={[
              styles.avatar,
              { backgroundColor: getAvatarColor(item.id) }
            ]}>
              <Icon name="person" size={20} color="#FFFFFF" />
            </View>
            <View style={styles.studentDetails}>
              <Text style={styles.studentName}>{item.student_name}</Text>
              <Text style={styles.studentRegNo}>Reg No: {item.roll_number}</Text>
            </View>
          </View>
          <View style={[
            styles.statusTag,
            { backgroundColor: COLORS.pending }
          ]}>
            <Text style={styles.statusText}>{item.type === 'medical' ? 'URGENT' : 'PENDING'}</Text>
          </View>
        </View>
        
        <Text style={styles.requestDate}>
          {formatDate(item.created_at)}
        </Text>
        
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.actionButton, styles.rejectButton]}
            onPress={() => handleReject(item.id)}
          >
            <Text style={styles.rejectButtonText}>Reject</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.approveButton]}
            onPress={() => handleApprove(item.id)}
          >
            <Text style={styles.approveButtonText}>Approve</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const FilterButton = ({ status, label }) => (
    <TouchableOpacity
      style={[
        styles.filterButton,
        filter === status && styles.filterButtonActive,
      ]}
      onPress={() => setFilter(status)}
    >
      <Text
        style={[
          styles.filterButtonText,
          filter === status && styles.filterButtonTextActive,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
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
            <Text style={styles.profileText}>{user?.name?.charAt(0) || 'S'}</Text>
          </View>
        </View>
      </View>

      {/* Staff Profile Card */}
      <View style={styles.profileCard}>
        <View style={styles.profileHeader}>
          <View style={styles.profileImage}>
            <Text style={styles.profileInitial}>{user?.name?.charAt(0) || 'S'}</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{user?.name || 'Staff Name'}</Text>
            <Text style={styles.profileRegNo}>Staff ID: {user?.staff_id || 'STAFF001'}</Text>
          </View>
        </View>
        <View style={styles.profileTags}>
          <View style={styles.tag}>
            <Text style={styles.tagText}>{user?.department || 'COMPUTER SCIENCE'}</Text>
          </View>
          <View style={styles.tag}>
            <Text style={styles.tagText}>{user?.year || '3RD YEAR'}</Text>
          </View>
        </View>
      </View>

      {/* Pending Requests Section */}
      <View style={styles.pendingSection}>
        <Text style={styles.sectionTitle}>Pending Requests</Text>
        
        {/* Filter Options */}
        <View style={styles.filterContainer}>
          <FilterButton status="all" label="All" />
          <FilterButton status="urgent" label="Urgent" />
          <FilterButton status="today" label="Today" />
        </View>

        {/* Request Cards */}
        <FlatList
          data={filteredRequests}
          renderItem={RequestCard}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No pending requests</Text>
            </View>
          }
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        />
      </View>

      {/* Efficiency Insight Card */}
      <View style={styles.insightCard}>
        <Text style={styles.insightTitle}>Efficiency Insight</Text>
        <Text style={styles.insightDescription}>
          You've cleared 85% of today's requests. The average approval time is currently 12 minutes.
        </Text>
        <TouchableOpacity style={styles.analyticsButton}>
          <Text style={styles.analyticsButtonText}>View Analytics</Text>
        </TouchableOpacity>
      </View>

      {/* Bottom padding */}
      <View style={{ height: 100 }} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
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
  pendingSection: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 15,
  },
  filterContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.background,
    borderRadius: 8,
    padding: 4,
    marginBottom: 20,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: COLORS.primary,
  },
  filterButtonText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  filterButtonTextActive: {
    color: '#FFFFFF',
  },
  listContainer: {
    paddingBottom: 20,
  },
  requestCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  urgentCard: {
    borderLeftWidth: 4,
    borderLeftColor: COLORS.rejected,
  },
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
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
  studentDetails: {
    flex: 1,
  },
  studentName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  studentRegNo: {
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
  requestDate: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 15,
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
  rejectButton: {
    backgroundColor: '#F3F4F6',
  },
  rejectButtonText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  approveButton: {
    backgroundColor: COLORS.primary,
  },
  approveButtonText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 50,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  insightCard: {
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    padding: 20,
    margin: 20,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  insightTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 10,
  },
  insightDescription: {
    fontSize: 14,
    color: '#E0E7FF',
    lineHeight: 20,
    marginBottom: 15,
  },
  analyticsButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  analyticsButtonText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '600',
  },
});

export default StaffDashboard;
