import React, { useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '@/components/Header';
import { useSyncStore } from '@/stores/syncStore';
import { colors, spacing, borderRadius, fontSize } from '@/constants/theme';
import { formatDate } from '@/utils/date';

export default function SyncScreen() {
  const {
    queueItems,
    queueCount,
    isOnline,
    isSyncing,
    lastSyncTime,
    loadQueueItems,
    syncAll,
  } = useSyncStore();

  useEffect(() => {
    loadQueueItems();
  }, []);

  const getEntityIcon = (type: string): keyof typeof Ionicons.glyphMap => {
    switch (type) {
      case 'reception': return 'business';
      case 'defect': return 'alert-circle';
      case 'photo': return 'image';
      default: return 'document';
    }
  };

  const getEntityColor = (type: string) => {
    switch (type) {
      case 'reception': return { bg: colors.primaryLight, icon: colors.primaryDark };
      case 'defect': return { bg: '#FFEBEE', icon: colors.error };
      case 'photo': return { bg: '#E3F2FD', icon: '#1976D2' };
      default: return { bg: colors.bgLight, icon: colors.textMedium };
    }
  };

  const getActionText = (action: string): string => {
    switch (action) {
      case 'create': return 'Nowy';
      case 'update': return 'Aktualizacja';
      case 'delete': return 'Usunięcie';
      default: return action;
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header title="Synchronizacja" />

      <View style={styles.content}>
        <View style={[styles.networkStatus, isOnline ? styles.online : styles.offline]}>
          <Ionicons
            name={isOnline ? 'wifi' : 'wifi-outline'}
            size={20}
            color={isOnline ? colors.success : colors.error}
          />
          <Text style={[styles.networkText, { color: isOnline ? colors.success : colors.error }]}>
            {isOnline ? 'Połączono z internetem' : 'Brak połączenia'}
          </Text>
        </View>

        <View style={styles.summary}>
          <View style={styles.stat}>
            <Text style={styles.statNumber}>{queueCount}</Text>
            <Text style={styles.statLabel}>Do wysłania</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statNumber}>-</Text>
            <Text style={styles.statLabel}>Zsynchronizowane</Text>
          </View>
        </View>

        {queueCount > 0 && (
          <>
            <Text style={styles.sectionTitle}>Oczekujące na synchronizację</Text>

            <FlatList
              data={queueItems}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => {
                const colorScheme = getEntityColor(item.entityType);
                return (
                  <View style={styles.queueItem}>
                    <View style={[styles.queueIcon, { backgroundColor: colorScheme.bg }]}>
                      <Ionicons
                        name={getEntityIcon(item.entityType)}
                        size={18}
                        color={colorScheme.icon}
                      />
                    </View>
                    <View style={styles.queueInfo}>
                      <Text style={styles.queueName}>
                        {item.entityType === 'reception' ? 'Odbiór' :
                         item.entityType === 'defect' ? 'Usterka' : 'Zdjęcie'}
                      </Text>
                      <Text style={styles.queueType}>{getActionText(item.action)}</Text>
                    </View>
                    <View style={styles.queueStatus}>
                      <Ionicons name="time" size={16} color={colors.warning} />
                    </View>
                  </View>
                );
              }}
              style={styles.list}
            />
          </>
        )}

        {queueCount === 0 && (
          <View style={styles.empty}>
            <Ionicons name="checkmark-circle" size={48} color={colors.success} />
            <Text style={styles.emptyText}>Wszystko zsynchronizowane!</Text>
            {lastSyncTime && (
              <Text style={styles.emptySubtext}>
                Ostatnia synchronizacja: {formatDate(lastSyncTime)}
              </Text>
            )}
          </View>
        )}
      </View>

      {queueCount > 0 && (
        <View style={styles.bottomAction}>
          <TouchableOpacity
            style={[styles.syncButton, (!isOnline || isSyncing) && styles.syncButtonDisabled]}
            onPress={syncAll}
            disabled={!isOnline || isSyncing}
          >
            {isSyncing ? (
              <ActivityIndicator color="white" />
            ) : (
              <>
                <Ionicons name="sync" size={20} color="white" />
                <Text style={styles.syncButtonText}>Synchronizuj teraz</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      )}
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
    padding: spacing.lg,
  },
  networkStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginBottom: spacing.xl,
  },
  online: {
    backgroundColor: '#E8F5E9',
  },
  offline: {
    backgroundColor: '#FFEBEE',
  },
  networkText: {
    fontSize: fontSize.md,
    fontWeight: '500',
  },
  summary: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  stat: {
    flex: 1,
    backgroundColor: colors.bgWhite,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.primary,
  },
  statLabel: {
    fontSize: fontSize.xs,
    color: colors.textLight,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.textMedium,
    marginBottom: spacing.md,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  list: {
    flex: 1,
  },
  queueItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bgWhite,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  queueIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  queueInfo: {
    flex: 1,
  },
  queueName: {
    fontSize: fontSize.md,
    fontWeight: '500',
    color: colors.textDark,
  },
  queueType: {
    fontSize: fontSize.sm,
    color: colors.textLight,
  },
  queueStatus: {
    width: 28,
    height: 28,
    backgroundColor: '#FFF3E0',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: colors.textDark,
    marginTop: spacing.lg,
  },
  emptySubtext: {
    fontSize: fontSize.md,
    color: colors.textLight,
    marginTop: spacing.sm,
  },
  bottomAction: {
    padding: spacing.lg,
    paddingBottom: 80,
  },
  syncButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
  },
  syncButtonDisabled: {
    backgroundColor: colors.textLight,
  },
  syncButtonText: {
    color: 'white',
    fontSize: fontSize.lg,
    fontWeight: '600',
  },
});
