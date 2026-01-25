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
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '@/components/Header';
import { useReceptionStore } from '@/stores/receptionStore';
import { pickFloorPlan } from '@/services/fileService';
import { colors, spacing, borderRadius, fontSize } from '@/constants/theme';

export default function NewReceptionScreen() {
  const router = useRouter();
  const createReception = useReceptionStore(state => state.createReception);

  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [floorPlanUri, setFloorPlanUri] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handlePickFloorPlan = async () => {
    try {
      const uri = await pickFloorPlan();
      if (uri) {
        setFloorPlanUri(uri);
      }
    } catch (error) {
      Alert.alert('Błąd', (error as Error).message);
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Błąd', 'Podaj nazwę odbioru');
      return;
    }

    setIsLoading(true);
    try {
      const reception = await createReception(name.trim(), address.trim(), floorPlanUri);
      router.replace(`/reception/${reception.id}`);
    } catch (error) {
      Alert.alert('Błąd', (error as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header title="Nowy odbiór" onBack={() => router.back()} />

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
          <View style={styles.formGroup}>
            <Text style={styles.label}>Nazwa odbioru *</Text>
            <TextInput
              style={styles.input}
              placeholder="np. Mieszkanie 15A"
              value={name}
              onChangeText={setName}
              placeholderTextColor={colors.textLight}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Adres</Text>
            <TextInput
              style={styles.input}
              placeholder="np. ul. Słoneczna 12, Warszawa"
              value={address}
              onChangeText={setAddress}
              placeholderTextColor={colors.textLight}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Rzut lokalu</Text>

            {floorPlanUri ? (
              <View style={styles.floorPlanPreview}>
                <Image source={{ uri: floorPlanUri }} style={styles.previewImage} />
                <TouchableOpacity
                  style={styles.removeButton}
                  onPress={() => setFloorPlanUri(null)}
                >
                  <Ionicons name="close" size={20} color="white" />
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.uploadButtons}>
                <TouchableOpacity style={styles.uploadBtn} onPress={handlePickFloorPlan}>
                  <Ionicons name="folder-open" size={28} color={colors.primary} />
                  <Text style={styles.uploadText}>Wybierz plik</Text>
                  <Text style={styles.uploadHint}>PDF lub obraz</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          <View style={styles.bottomAction}>
            <TouchableOpacity
              style={[styles.saveButton, isLoading && styles.saveButtonDisabled]}
              onPress={handleSave}
              disabled={isLoading}
            >
              <Ionicons name="checkmark" size={24} color="white" />
              <Text style={styles.saveButtonText}>Utwórz odbiór</Text>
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
  formGroup: {
    marginBottom: spacing.xl,
  },
  label: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.textMedium,
    marginBottom: spacing.sm,
  },
  input: {
    backgroundColor: colors.bgWhite,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    fontSize: fontSize.lg,
    color: colors.textDark,
  },
  uploadButtons: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  uploadBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bgWhite,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    padding: spacing.xl,
    gap: spacing.sm,
  },
  uploadText: {
    fontSize: fontSize.md,
    fontWeight: '500',
    color: colors.textDark,
  },
  uploadHint: {
    fontSize: fontSize.sm,
    color: colors.textLight,
  },
  floorPlanPreview: {
    position: 'relative',
    borderRadius: borderRadius.md,
    overflow: 'hidden',
  },
  previewImage: {
    width: '100%',
    height: 200,
    backgroundColor: colors.bgWhite,
  },
  removeButton: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    width: 32,
    height: 32,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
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
