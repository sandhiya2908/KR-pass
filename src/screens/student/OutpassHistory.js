import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
} from 'react-native';
import { fetchStudentRequests } from '../../services/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { COLORS } from '../../constants/colors';

const OutpassHistory = ({ navigation }) => {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      const result = await fetchStudentRequests(user.id);
      if (result.success) {
        setRequests(result.data);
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

  const filteredRequests = requests.filter(request => {
    if (filter === 'all') return true;
    return request.status === filter;
  });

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

  const RequestCard = ({ item }) => (
    <TouchableOpacity
      style={styles.requestCard}
      onPress={() => navigation.navigate('OutpassStatus', { requestId: item.id })}
    >
      <View style={styles.requestHeader}>
        <View>
          <Text style={styles.requestTitle}>{item.reason}</Text>
          <Text style={styles.requestDestination}>{item.destination}</Text>
        </View>
        <View style={[styles.statusTag, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status.toUpperCase()}</Text>
        </View>
      </View>
      
      <View style={styles.requestDetails}>
        <Text style={styles.requestDate}>
          {formatDate(item.departure_date)} - {formatDate(item.return_date)}
        </Text>
        <Text style={styles.requestType}>
          Type: {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
        </Text>
      </View>
      
      {item.status === 'rejected' && (
        <View style={styles.remarkSection}>
          <Text style={styles.remarkLabel}>Remark:</Text>
          <Text style={styles.remarkText}>
            {item.warden_remark || item.staff_remark || 'No remark provided'}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.logo}>
          <Text style={styles.logoText}>🏢</Text>
        </View>
        <Text style={styles.headerTitle}>KRPass</Text>
        <TouchableOpacity style={styles.notificationIcon}>
          <Text style={styles.notificationText}>🔔</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>History</Text>
        <Text style={styles.subtitle}>View all your outpass requests</Text>

        <View style={styles.filterContainer}>
          <FilterButton status="all" label="All" />
          <FilterButton status="pending" label="Pending" />
          <FilterButton status="wardenApproved" label="Approved" />
          <FilterButton status="rejected" label="Rejected" />
        </View>

        <FlatList
          data={filteredRequests}
          renderItem={RequestCard}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No requests found</Text>
            </View>
          }
        />
      </View>
    </View>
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
    flex: 1,
    padding: 20,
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
    marginBottom: 20,
  },
  filterContainer: {
    flexDirection: 'row',
    marginBottom: 20,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    padding: 4,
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
    color: '#6B7280',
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
    padding: 15,
    borderRadius: 8,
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
  requestTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 3,
  },
  requestDestination: {
    fontSize: 12,
    color: '#6B7280',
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
  requestDetails: {
    marginBottom: 10,
  },
  requestDate: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 3,
  },
  requestType: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  remarkSection: {
    backgroundColor: '#FEF2F2',
    padding: 10,
    borderRadius: 6,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.rejected,
  },
  remarkLabel: {
    fontSize: 11,
    color: COLORS.rejected,
    fontWeight: '600',
    marginBottom: 3,
  },
  remarkText: {
    fontSize: 12,
    color: '#7F1D1D',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 50,
  },
  emptyText: {
    fontSize: 16,
    color: '#6B7280',
  },
});

export default OutpassHistory;
