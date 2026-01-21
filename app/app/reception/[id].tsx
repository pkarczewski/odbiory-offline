import React, { useEffect, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '@/components/Header';
import { FloorPlanViewer } from '@/components/FloorPlanViewer';
import { DefectCard } from '@/components/DefectCard';
import { FAB } from '@/components/FAB';
import { useReceptionStore } from '@/stores/receptionStore';
import { useDefectStore } from '@/stores/defectStore';
import { colors, spacing, borderRadius, fontSize } from '@/constants/theme';

export default function ReceptionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const { currentReception, loadReception, deleteReception } = useReceptionStore();
  const { defects, loadDefects, clearDefects } = useDefectStore();

  useFocusEffect(
    useCallback(() => {
      if (id) {
        loadReception(id);
        loadDefects(id);
      }
      return () => {
        clearDefects();
      };
    }, [id])
  );

  const handleDelete = () => {
    Alert.alert(
      'Usuń odbiór',
      'Czy na pewno chcesz usunąć ten odbiór wraz ze wszystkimi usterkami?',
      [
        { text: 'Anuluj', style: 'cancel' },
        {
          text: 'Usuń',
          style: 'destructive',
          onPress: async () => {
            if (id) {
              await deleteReception(id);
              router.back();
            }
          },
        },
      ]
    );
  };

  if (!currentReception) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <Header title="Ładowanie..." onBack={() => router.back()} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header
        title={currentReception.name}
        onBack={() => router.back()}
        rightIcon="trash-outline"
        onRightPress={handleDelete}
      />

      <FlatList
        data={defects}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <DefectCard
            defect={item}
            index={index}
            onPress={() => router.push(`/defect/${item.id}`)}
          />
        )}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <>
            {currentReception.address && (
              <View style={styles.addressRow}>
                <Ionicons name="location" size={16} color={colors.textLight} />
                <Text style={styles.addressText}>{currentReception.address}</Text>
              </View>
            )}

            {currentReception.floorPlanUri && (
              <FloorPlanViewer
                uri={currentReception.floorPlanUri}
                defects={defects}
                onPress={() => router.push(`/floor-plan/${id}`)}
                onMarkerPress={(defect) => router.push(`/defect/${defect.id}`)}
                showHint
              />
            )}

            {!currentReception.floorPlanUri && (
              <TouchableOpacity
                style={styles.noFloorPlan}
                onPress={() => router.push(`/reception/new?edit=${id}`)}
              >
                <Ionicons name="map-outline" size={32} color={colors.textLight} />
                <Text style={styles.noFloorPlanText}>Brak rzutu lokalu</Text>
                <Text style={styles.noFloorPlanHint}>Dotknij aby dodać</Text>
              </TouchableOpacity>
            )}

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Usterki ({defects.length})</Text>
            </View>
          </>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Brak usterek</Text>
            <Text style={styles.emptySubtext}>
              {currentReception.floorPlanUri
                ? 'Dotknij rzut aby zaznaczyć usterkę'
                : 'Dotknij + aby dodać usterkę'}
            </Text>
          </View>
        }
      />

      <FAB
        onPress={() =>
          currentReception.floorPlanUri
            ? router.push(`/floor-plan/${id}`)
            : router.push(`/defect/new?receptionId=${id}`)
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgLight,
  },
  list: {
    padding: spacing.lg,
    paddingBottom: 100,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.lg,
  },
  addressText: {
    fontSize: fontSize.md,
    color: colors.textMedium,
  },
  noFloorPlan: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bgWhite,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    padding: spacing.xxl,
    marginBottom: spacing.xl,
  },
  noFloorPlanText: {
    fontSize: fontSize.lg,
    fontWeight: '500',
    color: colors.textMedium,
    marginTop: spacing.md,
  },
  noFloorPlanHint: {
    fontSize: fontSize.sm,
    color: colors.textLight,
    marginTop: spacing.xs,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.textMedium,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  empty: {
    alignItems: 'center',
    paddingTop: spacing.xxl,
  },
  emptyText: {
    fontSize: fontSize.lg,
    fontWeight: '500',
    color: colors.textMedium,
  },
  emptySubtext: {
    fontSize: fontSize.md,
    color: colors.textLight,
    marginTop: spacing.xs,
  },
});
