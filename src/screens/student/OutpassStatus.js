import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { getRequestById, fetchStudentRequests } from '../../services/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { COLORS } from '../../constants/colors';

// Polyfill for TextEncoder if it doesn't exist
if (typeof TextEncoder === 'undefined') {
  global.TextEncoder = function() {};
  global.TextEncoder.prototype.encode = function(str) {
    return new Uint8Array(str.split('').map(c => c.charCodeAt(0)));
  };
}

// Import QRCode with error handling
let QRCode;
try {
  QRCode = require('react-native-qrcode-svg').default;
} catch (error) {
  console.log('QRCode library not available');
  QRCode = null;
}

const OutpassStatus = ({ route, navigation }) => {
  const { user } = useAuth();
  const { requestId } = route.params || {};
  const [currentRequest, setCurrentRequest] = useState(null);
  const [otherRequests, setOtherRequests] = useState([]);

  useEffect(() => {
    loadRequests();
  }, [requestId]);

  const loadRequests = async () => {
    try {
      const result = await fetchStudentRequests(user.id);
      if (result.success) {
        const requests = result.data;
        const current = requestId 
          ? requests.find(r => r.id === requestId)
          : requests.find(r => r.status === 'wardenApproved') || requests[0];
        
        setCurrentRequest(current);
        setOtherRequests(requests.filter(r => r.id !== current?.id).slice(0, 2));
      }
    } catch (error) {
      console.error('Error loading requests:', error);
    }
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
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const generateQRData = (request) => {
    return JSON.stringify({
      request_id: request.id,
      student_id: request.student_id,
      validity: {
        from: request.departure_date,
        to: request.return_date,
      },
    });
  };

  if (!currentRequest) {
    return (
      <View style={styles.container}>
        <Text style={styles.noDataText}>No requests found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>KRPass</Text>
        <View style={styles.logo}>
          <Text style={styles.logoText}>🏢</Text>
        </View>
      </View>

      <Text style={styles.currentRequestTitle}>CURRENT REQUEST</Text>
      <Text style={styles.outpassStatus}>Outpass Status</Text>

      <View style={styles.statusCard}>
        <View style={styles.statusHeader}>
          <Text style={styles.destinationLabel}>DESTINATION</Text>
          <View style={[styles.statusTag, { backgroundColor: getStatusColor(currentRequest.status) }]}>
            <Text style={styles.statusText}>{currentRequest.status.toUpperCase()}</Text>
          </View>
        </View>
        <Text style={styles.destination}>{currentRequest.destination}</Text>
      </View>

      {currentRequest.status === 'wardenApproved' && (
        <>
          <View style={styles.qrSection}>
            {QRCode ? (
              <QRCode
                value={generateQRData(currentRequest)}
                size={200}
                color="#000000"
                backgroundColor="#FFFFFF"
              />
            ) : (
              <View style={styles.qrPlaceholder}>
                <Text style={styles.qrPlaceholderText}>QR Code</Text>
                <Text style={styles.qrPlaceholderSubtext}>Not Available</Text>
              </View>
            )}
            <Text style={styles.passId}>Pass ID: #KRP-2024-0821</Text>
          </View>
          
          <View style={styles.validitySection}>
            <View style={styles.validityItem}>
              <Text style={styles.validityLabel}>VALID FROM</Text>
              <Text style={styles.validityDate}>{formatDate(currentRequest.departure_date)}</Text>
            </View>
            <View style={styles.validityItem}>
              <Text style={styles.validityLabel}>VALID UNTIL</Text>
              <Text style={styles.validityDate}>{formatDate(currentRequest.return_date)}</Text>
            </View>
          </View>
        </>
      )}

      {otherRequests.length > 0 && (
        <View style={styles.otherRequestsSection}>
          <Text style={styles.otherRequestsTitle}>Other Requests</Text>
          {otherRequests.map((request) => (
            <View key={request.id} style={styles.otherRequestCard}>
              <View style={styles.otherRequestHeader}>
                <Text style={styles.otherRequestTitle}>{request.reason}</Text>
                <View style={[styles.statusTag, { backgroundColor: getStatusColor(request.status) }]}>
                  <Text style={styles.statusText}>{request.status.toUpperCase()}</Text>
                </View>
              </View>
              <Text style={styles.otherRequestDate}>
                Submitted {formatDate(request.created_at)}
              </Text>
              {request.remark && (
                <Text style={styles.otherRequestRemark}>Remark: {request.remark}</Text>
              )}
            </View>
          ))}
        </View>
      )}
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
  currentRequestTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
    marginLeft: 20,
    marginTop: 10,
  },
  outpassStatus: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginLeft: 20,
    marginTop: 5,
    marginBottom: 20,
  },
  statusCard: {
    backgroundColor: '#FFFFFF',
    margin: 20,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  destinationLabel: {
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
  destination: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
  },
  qrSection: {
    alignItems: 'center',
    margin: 20,
  },
  qrCard: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  passId: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 15,
    fontWeight: '500',
  },
  validitySection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    width: '100%',
  },
  validityItem: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 8,
    marginHorizontal: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  validityLabel: {
    fontSize: 10,
    color: '#6B7280',
    fontWeight: '500',
    marginBottom: 5,
  },
  validityDate: {
    fontSize: 12,
    color: '#1F2937',
    fontWeight: '600',
  },
  otherRequestsSection: {
    margin: 20,
  },
  otherRequestsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 15,
  },
  otherRequestCard: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  otherRequestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  otherRequestTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    flex: 1,
  },
  otherRequestDate: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 5,
  },
  remark: {
    fontSize: 10,
    color: '#EF4444',
    fontStyle: 'italic',
  },
  newRequestButton: {
    backgroundColor: COLORS.primary,
    margin: 20,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  newRequestButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  qrPlaceholder: {
    width: 200,
    height: 200,
    backgroundColor: '#F3F4F6',
    borderWidth: 2,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qrPlaceholderText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#6B7280',
    marginBottom: 5,
  },
  qrPlaceholderSubtext: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  noDataText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 50,
  },
});

export default OutpassStatus;
