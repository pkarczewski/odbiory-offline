import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '@/components/Header';
import { useDefectStore } from '@/stores/defectStore';
import { takePhoto, pickPhoto } from '@/services/fileService';
import { colors, spacing, borderRadius, fontSize } from '@/constants/theme';

export default function NewDefectScreen() {
  const { receptionId, markerX, markerY } = useLocalSearchParams<{
    receptionId: string;
    markerX?: string;
    markerY?: string;
  }>();
  const router = useRouter();

  const { createDefect, addPhoto } = useDefectStore();

  const [description, setDescription] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const parsedMarkerX = markerX ? parseFloat(markerX) : null;
  const parsedMarkerY = markerY ? parseFloat(markerY) : null;

  const handleTakePhoto = async () => {
    try {
      const uri = await takePhoto();
      if (uri) {
        setPhotos([...photos, uri]);
      }
    } catch (error) {
      Alert.alert('Błąd', (error as Error).message);
    }
  };

  const handlePickPhoto = async () => {
    try {
      const uri = await pickPhoto();
      if (uri) {
        setPhotos([...photos, uri]);
      }
    } catch (error) {
      Alert.alert('Błąd', (error as Error).message);
    }
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos(photos.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (!receptionId) {
      Alert.alert('Błąd', 'Brak ID odbioru');
      return;
    }

    setIsLoading(true);
    try {
      const defect = await createDefect(
        receptionId,
        description.trim(),
        parsedMarkerX,
        parsedMarkerY
      );

      // Add photos
      for (const photoUri of photos) {
        await addPhoto(defect.id, photoUri);
      }

      router.back();
    } catch (error) {
      Alert.alert('Błąd', (error as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header title="Nowa usterka" onBack={() => router.back()} />

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {parsedMarkerX !== null && parsedMarkerY !== null && (
            <View style={styles.locationBadge}>
              <Ionicons name="location" size={18} color={colors.success} />
              <Text style={styles.locationText}>Pozycja zaznaczona na rzucie</Text>
            </View>
          )}

          <View style={styles.formGroup}>
            <Text style={styles.label}>Opis usterki</Text>
            <TextInput
              style={styles.textArea}
              placeholder="Opisz usterkę..."
              value={description}
              onChangeText={setDescription}
              placeholderTextColor={colors.textLight}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Zdjęcia</Text>

            <View style={styles.photosGrid}>
              {photos.map((uri, index) => (
                <View key={index} style={styles.photoItem}>
                  <Image source={{ uri }} style={styles.photoImage} />
                  <TouchableOpacity
                    style={styles.photoRemove}
                    onPress={() => handleRemovePhoto(index)}
                  >
                    <Ionicons name="close" size={16} color="white" />
                  </TouchableOpacity>
                </View>
              ))}

              <TouchableOpacity style={styles.addPhotoBtn} onPress={handleTakePhoto}>
                <Ionicons name="camera" size={28} color={colors.primary} />
                <Text style={styles.addPhotoText}>Aparat</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.addPhotoBtn} onPress={handlePickPhoto}>
                <Ionicons name="images" size={28} color={colors.primary} />
                <Text style={styles.addPhotoText}>Galeria</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.bottomAction}>
            <TouchableOpacity
              style={[styles.saveButton, isLoading && styles.saveButtonDisabled]}
              onPress={handleSave}
              disabled={isLoading}
            >
              <Ionicons name="checkmark" size={24} color="white" />
              <Text style={styles.saveButtonText}>Zapisz usterkę</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgLight,
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.lg,
  },
  locationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: '#E8F5E9',
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.xl,
  },
  locationText: {
    fontSize: fontSize.md,
    color: colors.success,
    fontWeight: '500',
  },
  formGroup: {
    marginBottom: spacing.xl,
  },
  label: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.textMedium,
    marginBottom: spacing.sm,
  },
  textArea: {
    backgroundColor: colors.bgWhite,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    fontSize: fontSize.lg,
    color: colors.textDark,
    minHeight: 100,
  },
  photosGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  photoItem: {
    width: '31%',
    aspectRatio: 1,
    borderRadius: borderRadius.md,
    overflow: 'hidden',
    position: 'relative',
  },
  photoImage: {
    width: '100%',
    height: '100%',
  },
  photoRemove: {
    position: 'absolute',
    top: spacing.xs,
    right: spacing.xs,
    width: 24,
    height: 24,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addPhotoBtn: {
    width: '31%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bgWhite,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    gap: spacing.xs,
  },
  addPhotoText: {
    fontSize: fontSize.sm,
    color: colors.textMedium,
  },
  bottomAction: {
    padding: spacing.lg,
    paddingTop: spacing.md,
    backgroundColor: colors.bgLight,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
  },
  saveButtonDisabled: {
    backgroundColor: colors.textLight,
  },
  saveButtonText: {
    color: 'white',
    fontSize: fontSize.lg,
    fontWeight: '600',
  },
});
