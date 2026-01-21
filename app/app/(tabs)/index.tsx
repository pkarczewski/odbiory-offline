import React, { useEffect, useCallback } from 'react';
import { View, FlatList, StyleSheet, RefreshControl, Text } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Header } from '@/components/Header';
import { ReceptionCard } from '@/components/ReceptionCard';
import { SyncBanner } from '@/components/SyncBanner';
import { FAB } from '@/components/FAB';
import { useReceptionStore } from '@/stores/receptionStore';
import { useSyncStore } from '@/stores/syncStore';
import { colors, spacing, fontSize } from '@/constants/theme';

export default function ReceptionsScreen() {
  const router = useRouter();
  const { receptions, isLoading, loadReceptions } = useReceptionStore();
  const { queueCount, loadQueueCount } = useSyncStore();

  useFocusEffect(
    useCallback(() => {
      loadReceptions();
      loadQueueCount();
    }, [])
  );

  const handleRefresh = async () => {
    await loadReceptions();
    await loadQueueCount();
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header
        title="Odbiory"
        rightIcon="sync"
        onRightPress={() => router.push('/(tabs)/sync')}
      />

      <FlatList
        data={receptions}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ReceptionCard
            reception={item}
            onPress={() => router.push(`/reception/${item.id}`)}
          />
        )}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={handleRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        ListHeaderComponent={
          <SyncBanner count={queueCount} onPress={() => router.push('/(tabs)/sync')} />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Brak odbiorów</Text>
            <Text style={styles.emptySubtext}>Dotknij + aby dodać pierwszy odbiór</Text>
          </View>
        }
      />

      <FAB onPress={() => router.push('/reception/new')} />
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
  empty: {
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyText: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: colors.textMedium,
    marginBottom: spacing.sm,
  },
  emptySubtext: {
    fontSize: fontSize.md,
    color: colors.textLight,
  },
});
