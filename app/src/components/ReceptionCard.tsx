import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, fontSize } from '../constants/theme';
import { ReceptionWithDefects } from '../types';
import { formatDate } from '../utils/date';

interface ReceptionCardProps {
  reception: ReceptionWithDefects;
  onPress: () => void;
}

export const ReceptionCard: React.FC<ReceptionCardProps> = ({ reception, onPress }) => {
  const isPending = reception.syncStatus === 'pending';

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.iconContainer}>
        <Ionicons
          name={reception.address?.includes('Garaż') ? 'car' : 'business'}
          size={24}
          color={colors.primaryDark}
        />
      </View>

      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={1}>{reception.name}</Text>
        {reception.address && (
          <Text style={styles.address} numberOfLines={1}>{reception.address}</Text>
        )}
        <View style={styles.meta}>
          <View style={styles.defectBadge}>
            <Ionicons name="alert-circle" size={14} color={colors.warning} />
            <Text style={styles.defectCount}>{reception.defectCount} usterek</Text>
          </View>
          <Text style={styles.date}>{formatDate(reception.createdAt)}</Text>
        </View>
      </View>

      <View style={[styles.syncStatus, isPending ? styles.pending : styles.synced]}>
        <Ionicons
          name={isPending ? 'time' : 'checkmark'}
          size={16}
          color={isPending ? colors.warning : colors.success}
        />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bgWhite,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    marginBottom: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  iconContainer: {
    width: 48,
    height: 48,
    backgroundColor: colors.primaryLight,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  content: {
    flex: 1,
  },
  name: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: colors.textDark,
    marginBottom: 2,
  },
  address: {
    fontSize: fontSize.sm,
    color: colors.textMedium,
    marginBottom: spacing.xs,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  defectBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  defectCount: {
    fontSize: fontSize.sm,
    color: colors.warning,
    fontWeight: '500',
  },
  date: {
    fontSize: fontSize.sm,
    color: colors.textLight,
  },
  syncStatus: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.sm,
  },
  pending: {
    backgroundColor: '#FFF3E0',
  },
  synced: {
    backgroundColor: '#E8F5E9',
  },
});
