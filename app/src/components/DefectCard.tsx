import React from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, fontSize } from '../constants/theme';
import { DefectWithPhotos } from '../types';

interface DefectCardProps {
  defect: DefectWithPhotos;
  index: number;
  onPress: () => void;
}

export const DefectCard: React.FC<DefectCardProps> = ({ defect, index, onPress }) => {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.number}>
        <Text style={styles.numberText}>{index + 1}</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.photos}>
          {defect.photos.slice(0, 3).map((photo, i) => (
            <Image key={photo.id} source={{ uri: photo.uri }} style={styles.photoThumb} />
          ))}
          {defect.photos.length === 0 && (
            <View style={styles.noPhoto}>
              <Ionicons name="image-outline" size={20} color={colors.textLight} />
            </View>
          )}
        </View>

        <View style={styles.info}>
          <Text style={styles.description} numberOfLines={2}>
            {defect.description || 'Brak opisu'}
          </Text>
          {defect.markerX !== null && defect.markerY !== null && (
            <Text style={styles.location}>
              <Ionicons name="location" size={12} color={colors.textLight} /> Zaznaczone na rzucie
            </Text>
          )}
        </View>
      </View>

      <Ionicons name="chevron-forward" size={20} color={colors.textLight} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bgWhite,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  number: {
    width: 32,
    height: 32,
    backgroundColor: colors.error,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  numberText: {
    color: 'white',
    fontSize: fontSize.md,
    fontWeight: '700',
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    gap: spacing.sm,
  },
  photos: {
    flexDirection: 'row',
    gap: 4,
  },
  photoThumb: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.border,
  },
  noPhoto: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.bgLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
  },
  description: {
    fontSize: fontSize.md,
    fontWeight: '500',
    color: colors.textDark,
    lineHeight: 20,
  },
  location: {
    fontSize: fontSize.sm,
    color: colors.textLight,
    marginTop: 2,
  },
});
