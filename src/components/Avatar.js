import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { COLORS } from '../constants/colors';

const Avatar = ({
  source,
  name,
  size = 'medium',
  backgroundColor = '#E5E7EB',
}) => {
  const getSizeStyles = () => {
    const sizes = {
      small: {
        width: 32,
        height: 32,
        borderRadius: 16,
        fontSize: 12,
      },
      medium: {
        width: 40,
        height: 40,
        borderRadius: 20,
        fontSize: 16,
      },
      large: {
        width: 50,
        height: 50,
        borderRadius: 25,
        fontSize: 20,
      },
      xlarge: {
        width: 80,
        height: 80,
        borderRadius: 40,
        fontSize: 32,
      },
    };

    return sizes[size] || sizes.medium;
  };

  const sizeStyles = getSizeStyles();

  if (source) {
    return (
      <Image
        source={source}
        style={[
          styles.avatar,
          {
            width: sizeStyles.width,
            height: sizeStyles.height,
            borderRadius: sizeStyles.borderRadius,
          },
        ]}
      />
    );
  }

  const getInitials = (name) => {
    if (!name) return '?';
    const names = name.trim().split(' ');
    if (names.length === 1) {
      return names[0].charAt(0).toUpperCase();
    }
    return `${names[0].charAt(0)}${names[names.length - 1].charAt(0)}`.toUpperCase();
  };

  return (
    <View
      style={[
        styles.avatar,
        {
          width: sizeStyles.width,
          height: sizeStyles.height,
          borderRadius: sizeStyles.borderRadius,
          backgroundColor,
        },
      ]}
    >
      <Text
        style={[
          styles.text,
          {
            fontSize: sizeStyles.fontSize,
            color: backgroundColor === '#E5E7EB' ? '#6B7280' : '#FFFFFF',
          },
        ]}
      >
        {getInitials(name)}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  avatar: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    fontWeight: 'bold',
  },
});

export default Avatar;
