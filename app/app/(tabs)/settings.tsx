import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '@/components/Header';
import { colors, spacing, borderRadius, fontSize } from '@/constants/theme';

export default function SettingsScreen() {
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header title="Ustawienia" />

      <View style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informacje</Text>

          <View style={styles.item}>
            <Ionicons name="information-circle" size={24} color={colors.primary} />
            <View style={styles.itemContent}>
              <Text style={styles.itemLabel}>Wersja aplikacji</Text>
              <Text style={styles.itemValue}>1.0.0</Text>
            </View>
          </View>

          <View style={styles.item}>
            <Ionicons name="server" size={24} color={colors.primary} />
            <View style={styles.itemContent}>
              <Text style={styles.itemLabel}>Status CRM</Text>
              <Text style={styles.itemValue}>Nie skonfigurowano</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pamięć</Text>

          <View style={styles.item}>
            <Ionicons name="folder" size={24} color={colors.primary} />
            <View style={styles.itemContent}>
              <Text style={styles.itemLabel}>Dane lokalne</Text>
              <Text style={styles.itemValue}>Przechowywane na urządzeniu</Text>
            </View>
          </View>
        </View>

        <View style={styles.info}>
          <Text style={styles.infoText}>
            Aplikacja działa w trybie offline. Dane są przechowywane lokalnie
            i synchronizowane z CRM po połączeniu z internetem.
          </Text>
        </View>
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
    padding: spacing.lg,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.textMedium,
    marginBottom: spacing.md,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bgWhite,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    marginBottom: spacing.sm,
    gap: spacing.md,
  },
  itemContent: {
    flex: 1,
  },
  itemLabel: {
    fontSize: fontSize.md,
    fontWeight: '500',
    color: colors.textDark,
  },
  itemValue: {
    fontSize: fontSize.sm,
    color: colors.textLight,
    marginTop: 2,
  },
  info: {
    backgroundColor: colors.primaryLight,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    marginTop: 'auto',
    marginBottom: 80,
  },
  infoText: {
    fontSize: fontSize.md,
    color: colors.primaryDark,
    lineHeight: 22,
  },
});
