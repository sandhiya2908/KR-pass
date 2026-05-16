import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { COLORS } from '../constants/colors';

const Button = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  style,
}) => {
  const getButtonStyles = () => {
    const baseStyles = {
      primary: {
        backgroundColor: COLORS.primary,
      },
      secondary: {
        backgroundColor: '#6B7280',
      },
      outline: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: COLORS.primary,
      },
      danger: {
        backgroundColor: COLORS.rejected,
      },
    };

    const sizeStyles = {
      small: {
        paddingVertical: 8,
        paddingHorizontal: 16,
      },
      medium: {
        paddingVertical: 12,
        paddingHorizontal: 20,
      },
      large: {
        paddingVertical: 16,
        paddingHorizontal: 24,
      },
    };

    return [
      styles.button,
      baseStyles[variant],
      sizeStyles[size],
      disabled && styles.disabled,
      style,
    ];
  };

  const getTextStyles = () => {
    const baseStyles = {
      primary: {
        color: '#FFFFFF',
      },
      secondary: {
        color: '#FFFFFF',
      },
      outline: {
        color: COLORS.primary,
      },
      danger: {
        color: '#FFFFFF',
      },
    };

    const sizeStyles = {
      small: {
        fontSize: 12,
      },
      medium: {
        fontSize: 14,
      },
      large: {
        fontSize: 16,
      },
    };

    return [
      styles.text,
      baseStyles[variant],
      sizeStyles[size],
    ];
  };

  return (
    <TouchableOpacity
      style={getButtonStyles()}
      onPress={onPress}
      disabled={disabled || loading}
    >
      {loading ? (
        <ActivityIndicator color="#FFFFFF" size="small" />
      ) : (
        <Text style={getTextStyles()}>{title}</Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    backgroundColor: '#9CA3AF',
  },
  text: {
    fontWeight: '600',
  },
});

export default Button;
