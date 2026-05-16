import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { getRequestById, updateStatus } from '../../services/supabase';
import { COLORS } from '../../constants/colors';

const ApprovalScreen = ({ route, navigation }) => {
  const { requestId } = route.params;
  const [request, setRequest] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadRequest();
  }, [requestId]);

  const loadRequest = async () => {
    try {
      const result = await getRequestById(requestId);
      if (result.success) {
        setRequest(result.data);
      } else {
        Alert.alert('Error', result.error);
        navigation.goBack();
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong');
      navigation.goBack();
    }
  };

  const handleApprove = async () => {
    setIsLoading(true);
    try {
      const result = await updateStatus(requestId, 'wardenApproved', null, 'warden');
      if (result.success) {
        Alert.alert('Success', 'Request approved successfully', [
          { text: 'OK', onPress: () => navigation.goBack() }
        ]);
      } else {
        Alert.alert('Error', result.error);
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReject = async () => {
    Alert.prompt(
      'Reject Request',
      'Please enter a remark for rejection:',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          onPress: async (remark) => {
            setIsLoading(true);
            try {
              const result = await updateStatus(requestId, 'rejected', remark, 'warden');
              if (result.success) {
                Alert.alert('Success', 'Request rejected successfully', [
                  { text: 'OK', onPress: () => navigation.goBack() }
                ]);
              } else {
                Alert.alert('Error', result.error);
              }
            } catch (error) {
              Alert.alert('Error', 'Something went wrong');
            } finally {
              setIsLoading(false);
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
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return COLORS.pending;
      case 'staffApproved':
        return COLORS.approved;
      case 'wardenApproved':
        return COLORS.approved;
      case 'rejected':
        return COLORS.rejected;
      default:
        return COLORS.textSecondary;
    }
  };

  if (!request) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Request Detail</Text>
        <View style={styles.logo}>
          <Text style={styles.logoText}>🏢</Text>
        </View>
        <TouchableOpacity style={styles.notificationIcon}>
          <Text style={styles.notificationText}>🔔</Text>
        </TouchableOpacity>
        <View style={styles.alertIcon}>
          <Text style={styles.alertText}>🟠</Text>
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>STUDENT IDENTITY</Text>
            <View style={[styles.statusTag, { backgroundColor: getStatusColor(request.status) }]}>
              <Text style={styles.statusText}>{request.status.toUpperCase()}</Text>
            </View>
          </View>
          
          <View style={styles.studentCard}>
            <View style={styles.studentInfo}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {request.student_name?.charAt(0)?.toUpperCase() || 'S'}
                </Text>
              </View>
              <View style={styles.studentDetails}>
                <Text style={styles.studentName}>{request.student_name}</Text>
                <Text style={styles.studentRegNo}>REG NO: {request.roll_number}</Text>
                <Text style={styles.studentDept}>DEPARTMENT: {request.department}</Text>
                <Text style={styles.studentYear}>YEAR: {request.year} (VI Sem)</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>OUTPASS REQUEST</Text>
          <View style={styles.requestCard}>
            <Text style={styles.requestLabel}>Reason for Request</Text>
            <Text style={styles.requestReason}>{request.reason}</Text>
            
            <View style={styles.dateRow}>
              <View style={styles.dateItem}>
                <Text style={styles.dateLabel}>Departure</Text>
                <Text style={styles.dateValue}>{formatDate(request.departure_date)}</Text>
              </View>
              <View style={styles.dateItem}>
                <Text style={styles.dateLabel}>Return</Text>
                <Text style={styles.dateValue}>{formatDate(request.return_date)}</Text>
              </View>
            </View>
            
            <View style={styles.requestMeta}>
              <Text style={styles.metaLabel}>Destination: {request.destination}</Text>
              <Text style={styles.metaLabel}>Type: {request.type.charAt(0).toUpperCase() + request.type.slice(1)}</Text>
            </View>
            
            {request.staff_remark && (
              <View style={styles.remarkSection}>
                <Text style={styles.remarkLabel}>Staff Remark:</Text>
                <Text style={styles.remarkText}>{request.staff_remark}</Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>STUDENT HISTORY</Text>
          <View style={styles.historyCard}>
            <View style={styles.historyStats}>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>12</Text>
                <Text style={styles.statLabel}>TOTAL</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>0</Text>
                <Text style={styles.statLabel}>VIOLATIONS</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.viewLogButton}>
              <Text style={styles.viewLogButtonText}>VIEW FULL LOG</Text>
            </TouchableOpacity>
          </View>
        </View>

        {request.status === 'staffApproved' && (
          <View style={styles.actionSection}>
            <TouchableOpacity
              style={[styles.actionButton, styles.rejectButton]}
              onPress={handleReject}
              disabled={isLoading}
            >
              <Text style={styles.rejectButtonText}>Reject</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.approveButton]}
              onPress={handleApprove}
              disabled={isLoading}
            >
              <Text style={styles.approveButtonText}>Approve Request</Text>
            </TouchableOpacity>
          </View>
        )}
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
  notificationIcon: {
    padding: 5,
  },
  notificationText: {
    fontSize: 20,
  },
  alertIcon: {
    padding: 5,
  },
  alertText: {
    fontSize: 16,
  },
  content: {
    padding: 20,
  },
  section: {
    marginBottom: 25,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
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
  studentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  studentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#6B7280',
  },
  studentDetails: {
    flex: 1,
  },
  studentName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 3,
  },
  studentRegNo: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 2,
  },
  studentDept: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 2,
  },
  studentYear: {
    fontSize: 12,
    color: '#6B7280',
  },
  requestCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  requestLabel: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
    marginBottom: 8,
  },
  requestReason: {
    fontSize: 14,
    color: '#1F2937',
    marginBottom: 15,
    lineHeight: 20,
  },
  dateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  dateItem: {
    flex: 1,
  },
  dateLabel: {
    fontSize: 10,
    color: '#6B7280',
    fontWeight: '500',
    marginBottom: 3,
  },
  dateValue: {
    fontSize: 12,
    color: '#1F2937',
    fontWeight: '600',
  },
  requestMeta: {
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 10,
    marginBottom: 10,
  },
  metaLabel: {
    fontSize: 11,
    color: '#6B7280',
    marginBottom: 3,
  },
  remarkSection: {
    backgroundColor: '#FEF3C7',
    padding: 10,
    borderRadius: 6,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.warning,
  },
  remarkLabel: {
    fontSize: 11,
    color: '#92400E',
    fontWeight: '600',
    marginBottom: 3,
  },
  remarkText: {
    fontSize: 12,
    color: '#78350F',
  },
  historyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  historyStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 15,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 10,
    color: '#6B7280',
    fontWeight: '500',
  },
  viewLogButton: {
    backgroundColor: '#F3F4F6',
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: 'center',
  },
  viewLogButtonText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  actionSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  rejectButton: {
    backgroundColor: '#6B7280',
  },
  rejectButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  approveButton: {
    backgroundColor: COLORS.primary,
  },
  approveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 50,
  },
});

export default ApprovalScreen;
