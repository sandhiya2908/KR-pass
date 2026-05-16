import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/colors';

const StatusBadge = ({ status, size = 'small' }) => {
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

  const getDisplayText = (status) => {
    switch (status) {
      case 'staffApproved':
        return 'STAFF APPROVED';
      case 'wardenApproved':
        return 'APPROVED';
      default:
        return status?.toUpperCase() || 'UNKNOWN';
    }
  };

  const badgeStyles = {
    small: {
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 4,
    },
    medium: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 6,
    },
    large: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 8,
    },
  };

  const textStyles = {
    small: {
      fontSize: 10,
      fontWeight: '600',
    },
    medium: {
      fontSize: 12,
      fontWeight: '600',
    },
    large: {
      fontSize: 14,
      fontWeight: '600',
    },
  };

  return (
    <View
      style={[
        styles.badge,
        badgeStyles[size],
        { backgroundColor: getStatusColor(status) },
      ]}
    >
      <Text
        style={[
          styles.text,
          textStyles[size],
          { color: '#FFFFFF' },
        ]}
      >
        {getDisplayText(status)}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    textAlign: 'center',
  },
});

export default StatusBadge;
