import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Dimensions,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useReceptionStore } from '@/stores/receptionStore';
import { useDefectStore } from '@/stores/defectStore';
import { colors, spacing, borderRadius, fontSize } from '@/constants/theme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function FloorPlanScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const currentReception = useReceptionStore(state => state.currentReception);
  const loadReception = useReceptionStore(state => state.loadReception);
  const { defects, loadDefects } = useDefectStore();

  const [imageDimensions, setImageDimensions] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (id) {
      loadReception(id);
      loadDefects(id);
    }
  }, [id]);

  const handlePress = (event: any) => {
    const { locationX, locationY } = event.nativeEvent;
    const x = locationX / imageDimensions.width;
    const y = locationY / imageDimensions.height;

    router.push(`/defect/new?receptionId=${id}&markerX=${x}&markerY=${y}`);
  };

  const handleMarkerPress = (defectId: string) => {
    router.push(`/defect/${defectId}`);
  };

  if (!currentReception?.floorPlanUri) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.closeButton} onPress={() => router.back()}>
            <Ionicons name="close" size={28} color="white" />
          </TouchableOpacity>
        </View>
        <View style={styles.noImage}>
          <Text style={styles.noImageText}>Brak rzutu</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.closeButton} onPress={() => router.back()}>
          <Ionicons name="close" size={28} color="white" />
        </TouchableOpacity>
        <Text style={styles.title}>Zaznacz usterkę</Text>
        <View style={styles.placeholder} />
      </View>

      <View
        style={styles.imageContainer}
        onLayout={(e) => {
          const { width, height } = e.nativeEvent.layout;
          setImageDimensions({ width, height });
        }}
      >
        <TouchableOpacity
          style={styles.imageWrapper}
          onPress={handlePress}
          activeOpacity={0.95}
        >
          <Image
            source={{ uri: currentReception.floorPlanUri }}
            style={styles.image}
            resizeMode="contain"
          />

          {defects.map((defect, index) => {
            if (defect.markerX === null || defect.markerY === null) return null;

            return (
              <TouchableOpacity
                key={defect.id}
                style={[
                  styles.marker,
                  {
                    left: `${defect.markerX * 100}%`,
                    top: `${defect.markerY * 100}%`,
                  },
                ]}
                onPress={() => handleMarkerPress(defect.id)}
              >
                <Text style={styles.markerText}>{index + 1}</Text>
              </TouchableOpacity>
            );
          })}
        </TouchableOpacity>
      </View>

      <View style={styles.instructions}>
        <Ionicons name="hand-left" size={20} color="white" />
        <Text style={styles.instructionsText}>
          Dotknij miejsce usterki na rzucie
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
  },
  closeButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: fontSize.xl,
    fontWeight: '600',
    color: 'white',
  },
  placeholder: {
    width: 44,
  },
  imageContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageWrapper: {
    width: '100%',
    height: '100%',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  marker: {
    position: 'absolute',
    width: 32,
    height: 32,
    backgroundColor: colors.error,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ translateX: -16 }, { translateY: -16 }],
    borderWidth: 3,
    borderColor: 'white',
    shadowColor: colors.error,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
    elevation: 5,
  },
  markerText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '700',
  },
  instructions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: 'rgba(0,0,0,0.8)',
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  instructionsText: {
    color: 'white',
    fontSize: fontSize.md,
  },
  noImage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noImageText: {
    color: 'white',
    fontSize: fontSize.lg,
  },
});
