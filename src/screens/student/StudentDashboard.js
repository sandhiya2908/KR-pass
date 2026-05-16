import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  RefreshControl,
  SafeAreaView,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useAuth } from '../../contexts/AuthContext';
import { fetchStudentRequests } from '../../services/supabase';
import { COLORS } from '../../constants/colors';
import { useFocusEffect } from '@react-navigation/native';

const StudentDashboard = ({ navigation }) => {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [summary, setSummary] = useState({
    pending: 0,
    approved: 0,
    rejected: 0,
  });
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
    try {
      const result = await fetchStudentRequests(user.id);
      if (result.success) {
        setRequests(result.data);
        calculateSummary(result.data);
      }
    } catch (error) {
      console.error('Error loading requests:', error);
    }
  };

  const calculateSummary = (data) => {
    const summary = data.reduce(
      (acc, request) => {
        if (request.status === 'pending') acc.pending++;
        else if (request.status === 'wardenApproved') acc.approved++;
        else if (request.status === 'rejected') acc.rejected++;
        return acc;
      },
      { pending: 0, approved: 0, rejected: 0 }
    );
    setSummary(summary);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return COLORS.pending;
      case 'wardenApproved':
        return COLORS.approved;
      case 'rejected':
        return COLORS.rejected;
      default:
        return COLORS.textSecondary;
    }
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

  const RequestCard = ({ request }) => {
    const getIconName = (reason) => {
      if (reason.toLowerCase().includes('weekend') || reason.toLowerCase().includes('home')) {
        return 'event';
      } else if (reason.toLowerCase().includes('market') || reason.toLowerCase().includes('shopping')) {
        return 'shopping-bag';
      } else if (reason.toLowerCase().includes('emergency') || reason.toLowerCase().includes('clinic')) {
        return 'local-hospital';
      }
      return 'description';
    };

    const getStatusColor = (status) => {
      switch (status) {
        case 'pending':
          return COLORS.pending;
        case 'wardenApproved':
          return COLORS.approved;
        case 'rejected':
          return COLORS.rejected;
        default:
          return COLORS.textSecondary;
      }
    };

    return (
      <TouchableOpacity
        style={styles.requestCard}
        onPress={() => navigation.navigate('OutpassStatus', { requestId: request.id })}
      >
        <View style={styles.requestHeader}>
          <View style={styles.requestIconContainer}>
            <Icon name={getIconName(request.reason)} size={20} color={COLORS.primary} />
          </View>
          <View style={[styles.statusTag, { backgroundColor: getStatusColor(request.status) }]}>
            <Text style={styles.statusText}>{request.status.toUpperCase()}</Text>
          </View>
        </View>
        <Text style={styles.requestTitle}>{request.reason}</Text>
        <Text style={styles.requestDate}>
          {formatDate(request.departure_date)} - {formatDate(request.return_date)}
        </Text>
        {request.status === 'wardenApproved' && (
          <View style={styles.signedByContainer}>
            <View style={styles.wardenImage}>
              <Text style={styles.wardenInitial}>WJ</Text>
            </View>
            <Text style={styles.signedBy}>Warden Joseph</Text>
          </View>
        )}
      </TouchableOpacity>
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
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.logo}>🏢</Text>
            <Text style={styles.headerTitle}>KR Pass</Text>
          </View>
          <TouchableOpacity style={styles.notificationIcon}>
            <Icon name="notifications" size={24} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.profileHeader}>
            <View style={styles.profileImage}>
              <Text style={styles.profileInitial}>{user?.name?.charAt(0) || 'A'}</Text>
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{user?.name || 'Arjun Raghavan'}</Text>
              <Text style={styles.profileRegNo}>Reg No: {user?.reg_no || '2021CSE0452'}</Text>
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

        {/* Apply Outpass Card */}
        <TouchableOpacity
          style={styles.applyCard}
          onPress={() => navigation.navigate('ApplyOutpass')}
        >
          <Text style={styles.applyCardTitle}>Need to head out?</Text>
          <Text style={styles.applyCardSubtitle}>
            Apply for an outpass quickly with your warden's approval.
          </Text>
          <View style={styles.applyButton}>
            <Icon name="add" size={16} color="#FFFFFF" />
            <Text style={styles.applyButtonText}>Apply Outpass</Text>
          </View>
        </TouchableOpacity>

        {/* Outpass Summary */}
        <View style={styles.summarySection}>
          <Text style={styles.summaryTitle}>OUTPASS SUMMARY</Text>
          <View style={styles.summaryCards}>
            <View style={styles.summaryCard}>
              <View style={styles.summaryIconContainer}>
                <Icon name="pending" size={20} color={COLORS.warning} />
              </View>
              <Text style={styles.summaryNumber}>{String(summary.pending).padStart(2, '0')}</Text>
              <Text style={styles.summaryLabel}>PENDING</Text>
            </View>
            <View style={styles.summaryCard}>
              <View style={styles.summaryIconContainer}>
                <Icon name="check-circle" size={20} color={COLORS.approved} />
              </View>
              <Text style={styles.summaryNumber}>{String(summary.approved).padStart(2, '0')}</Text>
              <Text style={styles.summaryLabel}>APPROVED</Text>
            </View>
            <View style={styles.summaryCard}>
              <View style={styles.summaryIconContainer}>
                <Icon name="cancel" size={20} color={COLORS.rejected} />
              </View>
              <Text style={styles.summaryNumber}>{String(summary.rejected).padStart(2, '0')}</Text>
              <Text style={styles.summaryLabel}>REJECTED</Text>
            </View>
          </View>
        </View>

        {/* Recent Requests */}
        <View style={styles.recentSection}>
          <View style={styles.recentHeader}>
            <Text style={styles.recentTitle}>RECENT REQUESTS</Text>
            <TouchableOpacity>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>
          {requests.slice(0, 3).map((request) => (
            <RequestCard key={request.id} request={request} />
          ))}
        </View>

        {/* Bottom padding for FAB */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('ApplyOutpass')}
      >
        <Icon name="add" size={24} color="#FFFFFF" />
      </TouchableOpacity>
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
  notificationIcon: {
    padding: 8,
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    margin: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  profileImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  profileInitial: {
    fontSize: 24,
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
    marginBottom: 4,
  },
  profileRegNo: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  profileTags: {
    flexDirection: 'row',
    gap: 10,
  },
  tag: {
    backgroundColor: COLORS.background,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  tagText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  applyCard: {
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  applyCardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 5,
  },
  applyCardSubtitle: {
    fontSize: 14,
    color: '#E0E7FF',
    marginBottom: 15,
  },
  applyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  applyButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  summarySection: {
    margin: 20,
    marginBottom: 15,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 15,
  },
  summaryCards: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryCard: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 15,
    marginHorizontal: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  summaryIconContainer: {
    marginBottom: 8,
  },
  summaryNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 10,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  recentSection: {
    margin: 20,
  },
  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  recentTitle: {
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
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  requestIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  requestTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  requestDate: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 8,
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
  signedByContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  wardenImage: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  wardenInitial: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  signedBy: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 30,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
});

export default StudentDashboard;
