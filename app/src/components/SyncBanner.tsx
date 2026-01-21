import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, fontSize } from '../constants/theme';

interface SyncBannerProps {
  count: number;
  onPress: () => void;
}

export const SyncBanner: React.FC<SyncBannerProps> = ({ count, onPress }) => {
  if (count === 0) return null;

  return (
    <TouchableOpacity style={styles.banner} onPress={onPress} activeOpacity={0.7}>
      <Ionicons name="cloud-upload" size={20} color={colors.warning} />
      <Text style={styles.text}>{count} elementów do synchronizacji</Text>
      <Ionicons name="chevron-forward" size={20} color={colors.textLight} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: '#FFF3E0',
    borderWidth: 1,
    borderColor: '#FFE0B2',
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.xl,
  },
  text: {
    flex: 1,
    fontSize: fontSize.md,
    fontWeight: '500',
    color: colors.textDark,
  },
});
