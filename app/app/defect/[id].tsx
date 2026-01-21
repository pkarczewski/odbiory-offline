import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
  Dimensions,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '@/components/Header';
import { useDefectStore } from '@/stores/defectStore';
import { useReceptionStore } from '@/stores/receptionStore';
import { takePhoto, pickPhoto } from '@/services/fileService';
import { colors, spacing, borderRadius, fontSize } from '@/constants/theme';
import { formatFullDate } from '@/utils/date';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function DefectDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const { currentDefect, loadDefect, deleteDefect, addPhoto, deletePhoto } = useDefectStore();
  const currentReception = useReceptionStore(state => state.currentReception);

  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);

  useEffect(() => {
    if (id) {
      loadDefect(id);
    }
  }, [id]);

  const handleDelete = () => {
    Alert.alert(
      'Usuń usterkę',
      'Czy na pewno chcesz usunąć tę usterkę?',
      [
        { text: 'Anuluj', style: 'cancel' },
        {
          text: 'Usuń',
          style: 'destructive',
          onPress: async () => {
            if (id) {
              await deleteDefect(id);
              router.back();
            }
          },
        },
      ]
    );
  };

  const handleAddPhoto = async (fromCamera: boolean) => {
    try {
      const uri = fromCamera ? await takePhoto() : await pickPhoto();
      if (uri && id) {
        await addPhoto(id, uri);
      }
    } catch (error) {
      Alert.alert('Błąd', (error as Error).message);
    }
  };

  const handleDeletePhoto = (photoId: string) => {
    Alert.alert(
      'Usuń zdjęcie',
      'Czy na pewno chcesz usunąć to zdjęcie?',
      [
        { text: 'Anuluj', style: 'cancel' },
        {
          text: 'Usuń',
          style: 'destructive',
          onPress: async () => {
            if (id) {
              await deletePhoto(photoId, id);
              setSelectedPhotoIndex(0);
            }
          },
        },
      ]
    );
  };

  if (!currentDefect) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <Header title="Ładowanie..." onBack={() => router.back()} />
      </SafeAreaView>
    );
  }

  const defectIndex = currentDefect ? 1 : 0; // Would need to calculate actual index

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header
        title={`Usterka #${defectIndex}`}
        onBack={() => router.back()}
        rightIcon="trash-outline"
        onRightPress={handleDelete}
      />

      <ScrollView style={styles.content}>
        {currentDefect.photos.length > 0 ? (
          <View style={styles.photoSection}>
            <Image
              source={{ uri: currentDefect.photos[selectedPhotoIndex]?.uri }}
              style={styles.mainPhoto}
              resizeMode="cover"
            />
            <TouchableOpacity
              style={styles.deletePhotoBtn}
              onPress={() => handleDeletePhoto(currentDefect.photos[selectedPhotoIndex].id)}
            >
              <Ionicons name="trash" size={20} color="white" />
            </TouchableOpacity>

            {currentDefect.photos.length > 1 && (
              <View style={styles.photoIndicators}>
                {currentDefect.photos.map((_, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.indicator,
                      index === selectedPhotoIndex && styles.indicatorActive,
                    ]}
                    onPress={() => setSelectedPhotoIndex(index)}
                  />
                ))}
              </View>
            )}
          </View>
        ) : (
          <View style={styles.noPhoto}>
            <Ionicons name="image-outline" size={48} color={colors.textLight} />
            <Text style={styles.noPhotoText}>Brak zdjęć</Text>
          </View>
        )}

        <View style={styles.details}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Opis</Text>
            <Text style={styles.detailValue}>
              {currentDefect.description || 'Brak opisu'}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Data dodania</Text>
            <Text style={styles.detailValue}>
              {formatFullDate(currentDefect.createdAt)}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Status synchronizacji</Text>
            <View style={[
              styles.statusBadge,
              currentDefect.syncStatus === 'pending' ? styles.statusPending : styles.statusSynced
            ]}>
              <Text style={[
                styles.statusText,
                { color: currentDefect.syncStatus === 'pending' ? colors.warning : colors.success }
              ]}>
                {currentDefect.syncStatus === 'pending' ? 'Oczekuje' : 'Zsynchronizowane'}
              </Text>
            </View>
          </View>

          {currentDefect.markerX !== null && currentDefect.markerY !== null && currentReception?.floorPlanUri && (
            <View style={styles.locationSection}>
              <Text style={styles.sectionTitle}>Lokalizacja na rzucie</Text>
              <View style={styles.miniFloorPlan}>
                <Image
                  source={{ uri: currentReception.floorPlanUri }}
                  style={styles.miniFloorPlanImage}
                  resizeMode="contain"
                />
                <View
                  style={[
                    styles.miniMarker,
                    {
                      left: `${currentDefect.markerX * 100}%`,
                      top: `${currentDefect.markerY * 100}%`,
                    },
                  ]}
                />
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      <View style={styles.bottomAction}>
        <TouchableOpacity
          style={styles.addPhotoButton}
          onPress={() => {
            Alert.alert(
              'Dodaj zdjęcie',
              'Wybierz źródło',
              [
                { text: 'Aparat', onPress: () => handleAddPhoto(true) },
                { text: 'Galeria', onPress: () => handleAddPhoto(false) },
                { text: 'Anuluj', style: 'cancel' },
              ]
            );
          }}
        >
          <Ionicons name="camera" size={24} color={colors.primary} />
          <Text style={styles.addPhotoButtonText}>Dodaj zdjęcie</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgLight,
  },
  content: {
    flex: 1,
  },
  photoSection: {
    position: 'relative',
  },
  mainPhoto: {
    width: SCREEN_WIDTH,
    height: SCREEN_WIDTH * 0.75,
    backgroundColor: colors.bgWhite,
  },
  deletePhotoBtn: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    width: 40,
    height: 40,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoIndicators: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.bgWhite,
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.border,
  },
  indicatorActive: {
    width: 24,
    backgroundColor: colors.primary,
  },
  noPhoto: {
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bgWhite,
  },
  noPhotoText: {
    fontSize: fontSize.md,
    color: colors.textLight,
    marginTop: spacing.sm,
  },
  details: {
    backgroundColor: colors.bgWhite,
    margin: spacing.lg,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
  },
  detailRow: {
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.bgLight,
  },
  detailLabel: {
    fontSize: fontSize.sm,
    color: colors.textLight,
    marginBottom: 4,
  },
  detailValue: {
    fontSize: fontSize.md,
    color: colors.textDark,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.md,
    marginTop: 4,
  },
  statusPending: {
    backgroundColor: '#FFF3E0',
  },
  statusSynced: {
    backgroundColor: '#E8F5E9',
  },
  statusText: {
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
  locationSection: {
    marginTop: spacing.lg,
  },
  sectionTitle: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.textMedium,
    marginBottom: spacing.md,
  },
  miniFloorPlan: {
    position: 'relative',
    borderRadius: borderRadius.md,
    overflow: 'hidden',
    backgroundColor: colors.bgLight,
  },
  miniFloorPlanImage: {
    width: '100%',
    height: 150,
    opacity: 0.8,
  },
  miniMarker: {
    position: 'absolute',
    width: 20,
    height: 20,
    backgroundColor: colors.primary,
    borderRadius: 10,
    borderWidth: 3,
    borderColor: 'white',
    transform: [{ translateX: -10 }, { translateY: -10 }],
  },
  bottomAction: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  addPhotoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.bgWhite,
    borderWidth: 2,
    borderColor: colors.primary,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
  },
  addPhotoButtonText: {
    color: colors.primary,
    fontSize: fontSize.lg,
    fontWeight: '600',
  },
});
