import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Dimensions,
  Animated,
  PanResponder,
  Vibration,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useReceptionStore } from '@/stores/receptionStore';
import { useDefectStore } from '@/stores/defectStore';
import { colors, spacing, fontSize } from '@/constants/theme';

const LONG_PRESS_DURATION = 600; // ms
const PAN_SPEED = 0.6;

export default function FloorPlanScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const currentReception = useReceptionStore(state => state.currentReception);
  const loadReception = useReceptionStore(state => state.loadReception);
  const { defects, loadDefects } = useDefectStore();

  // Use refs for values that panResponder needs to access
  const containerLayoutRef = useRef({ width: 0, height: 0 });
  const [containerLayout, setContainerLayout] = useState({ width: 0, height: 0 });

  // Animation values
  const scale = useRef(new Animated.Value(1)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;

  // Track current values for gesture calculations
  const scaleValue = useRef(1);
  const translateXValue = useRef(0);
  const translateYValue = useRef(0);
  const lastDistance = useRef(0);
  const isPinching = useRef(false);
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressPosition = useRef<{ x: number; y: number } | null>(null);
  const startTranslateX = useRef(0);
  const startTranslateY = useRef(0);
  const hasMoved = useRef(false);

  useEffect(() => {
    if (id) {
      loadReception(id);
      loadDefects(id);
    }
  }, [id]);

  // Listen to animated value changes
  useEffect(() => {
    const scaleListener = scale.addListener(({ value }) => {
      scaleValue.current = value;
    });
    const translateXListener = translateX.addListener(({ value }) => {
      translateXValue.current = value;
    });
    const translateYListener = translateY.addListener(({ value }) => {
      translateYValue.current = value;
    });

    return () => {
      scale.removeListener(scaleListener);
      translateX.removeListener(translateXListener);
      translateY.removeListener(translateYListener);
      if (longPressTimer.current) {
        clearTimeout(longPressTimer.current);
      }
    };
  }, []);

  const handleClose = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(`/reception/${id}`);
    }
  };

  const handleAddMarkerNav = useCallback((x: number, y: number) => {
    if (x >= 0 && x <= 1 && y >= 0 && y <= 1) {
      Vibration.vibrate(50);
      router.push(`/defect/new?receptionId=${id}&markerX=${x}&markerY=${y}`);
    }
  }, [id, router]);

  const handleMarkerPress = (defectId: string) => {
    router.push(`/defect/${defectId}`);
  };

  const clampTranslation = (tx: number, ty: number, currentScale: number) => {
    const layout = containerLayoutRef.current;
    if (currentScale <= 1 || layout.width === 0) {
      return { x: 0, y: 0 };
    }

    const maxTranslateX = (layout.width * (currentScale - 1)) / 2;
    const maxTranslateY = (layout.height * (currentScale - 1)) / 2;

    return {
      x: Math.max(-maxTranslateX, Math.min(maxTranslateX, tx)),
      y: Math.max(-maxTranslateY, Math.min(maxTranslateY, ty)),
    };
  };

  const resetZoom = () => {
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, useNativeDriver: true }),
      Animated.spring(translateX, { toValue: 0, useNativeDriver: true }),
      Animated.spring(translateY, { toValue: 0, useNativeDriver: true }),
    ]).start();
    scaleValue.current = 1;
    translateXValue.current = 0;
    translateYValue.current = 0;
  };

  const getDistance = (touches: any[]) => {
    if (touches.length < 2) return 0;
    const dx = touches[0].pageX - touches[1].pageX;
    const dy = touches[0].pageY - touches[1].pageY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const clearLongPress = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
    longPressPosition.current = null;
  };

  const processLongPress = useCallback(() => {
    const layout = containerLayoutRef.current;
    const pos = longPressPosition.current;

    if (!pos || layout.width === 0) {
      return;
    }

    Vibration.vibrate(100);

    const tapX = pos.x;
    const tapY = pos.y;

    const currentScale = scaleValue.current;
    const currentTranslateX = translateXValue.current;
    const currentTranslateY = translateYValue.current;

    const centerX = layout.width / 2;
    const centerY = layout.height / 2;

    const imageX = (tapX - centerX - currentTranslateX) / currentScale + centerX;
    const imageY = (tapY - centerY - currentTranslateY) / currentScale + centerY;

    const normalizedX = imageX / layout.width;
    const normalizedY = imageY / layout.height;

    handleAddMarkerNav(normalizedX, normalizedY);
  }, [handleAddMarkerNav]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dx) > 5 || Math.abs(gestureState.dy) > 5;
      },
      onPanResponderGrant: (evt) => {
        const touches = evt.nativeEvent.touches;
        hasMoved.current = false;

        startTranslateX.current = translateXValue.current;
        startTranslateY.current = translateYValue.current;

        if (touches.length === 2) {
          isPinching.current = true;
          lastDistance.current = getDistance(touches);
          clearLongPress();
        } else if (touches.length === 1) {
          isPinching.current = false;

          const touchX = evt.nativeEvent.locationX;
          const touchY = evt.nativeEvent.locationY;
          longPressPosition.current = { x: touchX, y: touchY };

          longPressTimer.current = setTimeout(() => {
            if (!hasMoved.current && longPressPosition.current) {
              processLongPress();
            }
          }, LONG_PRESS_DURATION);
        }
      },
      onPanResponderMove: (evt, gestureState) => {
        const touches = evt.nativeEvent.touches;

        if (Math.abs(gestureState.dx) > 8 || Math.abs(gestureState.dy) > 8) {
          hasMoved.current = true;
          clearLongPress();
        }

        if (touches.length === 2) {
          isPinching.current = true;
          clearLongPress();
          hasMoved.current = true;

          const distance = getDistance(touches);
          if (lastDistance.current > 0) {
            const scaleChange = distance / lastDistance.current;
            const newScale = Math.min(Math.max(scaleValue.current * scaleChange, 1), 4);
            scale.setValue(newScale);
          }
          lastDistance.current = distance;
        } else if (touches.length === 1 && !isPinching.current) {
          // Pan - works at any zoom level when zoomed in
          if (scaleValue.current > 1) {
            hasMoved.current = true;
            clearLongPress();

            const newTx = startTranslateX.current + gestureState.dx * PAN_SPEED;
            const newTy = startTranslateY.current + gestureState.dy * PAN_SPEED;

            const clamped = clampTranslation(newTx, newTy, scaleValue.current);
            translateX.setValue(clamped.x);
            translateY.setValue(clamped.y);
          }
        }
      },
      onPanResponderRelease: (evt, gestureState) => {
        clearLongPress();

        if (scaleValue.current > 1 && !isPinching.current) {
          const newTx = startTranslateX.current + gestureState.dx * PAN_SPEED;
          const newTy = startTranslateY.current + gestureState.dy * PAN_SPEED;
          const clamped = clampTranslation(newTx, newTy, scaleValue.current);
          translateXValue.current = clamped.x;
          translateYValue.current = clamped.y;
        }

        if (scaleValue.current < 1) {
          resetZoom();
        }

        isPinching.current = false;
        lastDistance.current = 0;
        hasMoved.current = false;
      },
      onPanResponderTerminate: () => {
        clearLongPress();
        isPinching.current = false;
        lastDistance.current = 0;
        hasMoved.current = false;
      },
    })
  ).current;

  const handleZoomIn = () => {
    const newScale = Math.min(scaleValue.current * 1.5, 4);
    Animated.spring(scale, { toValue: newScale, useNativeDriver: true }).start();
    scaleValue.current = newScale;
  };

  const handleZoomOut = () => {
    const newScale = Math.max(scaleValue.current / 1.5, 1);
    Animated.spring(scale, { toValue: newScale, useNativeDriver: true }).start();
    scaleValue.current = newScale;
    if (newScale === 1) {
      Animated.parallel([
        Animated.spring(translateX, { toValue: 0, useNativeDriver: true }),
        Animated.spring(translateY, { toValue: 0, useNativeDriver: true }),
      ]).start();
      translateXValue.current = 0;
      translateYValue.current = 0;
    }
  };

  const onContainerLayout = (e: any) => {
    const { width, height } = e.nativeEvent.layout;
    containerLayoutRef.current = { width, height };
    setContainerLayout({ width, height });
  };

  if (!currentReception?.floorPlanUri) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.headerButton} onPress={handleClose}>
            <Ionicons name="close" size={28} color="white" />
          </TouchableOpacity>
          <Text style={styles.title}>Rzut lokalu</Text>
          <View style={styles.headerButton} />
        </View>
        <View style={styles.noImage}>
          <Ionicons name="image-outline" size={64} color="#666" />
          <Text style={styles.noImageText}>Brak rzutu lokalu</Text>
          <TouchableOpacity style={styles.backButton} onPress={handleClose}>
            <Text style={styles.backButtonText}>Wróć</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerButton} onPress={handleClose}>
          <Ionicons name="close" size={28} color="white" />
        </TouchableOpacity>
        <Text style={styles.title}>Zaznacz usterkę</Text>
        <TouchableOpacity style={styles.headerButton} onPress={handleClose}>
          <Text style={styles.doneText}>Gotowe</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.toolbar}>
        <TouchableOpacity style={styles.toolButton} onPress={handleZoomOut}>
          <Ionicons name="remove" size={20} color="white" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.toolButton} onPress={resetZoom}>
          <Ionicons name="scan-outline" size={20} color="white" />
          <Text style={styles.toolText}>Reset</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.toolButton} onPress={handleZoomIn}>
          <Ionicons name="add" size={20} color="white" />
        </TouchableOpacity>
      </View>

      <View
        style={styles.imageContainer}
        onLayout={onContainerLayout}
        {...panResponder.panHandlers}
      >
        <Animated.View
          style={[
            styles.imageWrapper,
            {
              transform: [
                { translateX: translateX },
                { translateY: translateY },
                { scale: scale },
              ],
            },
          ]}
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
        </Animated.View>
      </View>

      <View style={styles.footer}>
        <View style={styles.instructions}>
          <Ionicons name="hand-left" size={22} color={colors.primary} />
          <Text style={styles.instructionsText}>
            Przytrzymaj 0.6s aby dodać usterkę
          </Text>
        </View>
        <TouchableOpacity style={styles.doneButton} onPress={handleClose}>
          <Ionicons name="checkmark-circle" size={24} color="white" />
          <Text style={styles.doneButtonText}>Zakończ</Text>
        </TouchableOpacity>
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
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  headerButton: {
    minWidth: 70,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: 'white',
  },
  doneText: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.primary,
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: '#222',
  },
  toolButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: '#444',
    borderRadius: 8,
  },
  toolText: {
    color: 'white',
    fontSize: fontSize.sm,
  },
  imageContainer: {
    flex: 1,
    overflow: 'hidden',
  },
  imageWrapper: {
    width: '100%',
    height: '100%',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  marker: {
    position: 'absolute',
    width: 36,
    height: 36,
    backgroundColor: colors.error,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ translateX: -18 }, { translateY: -18 }],
    borderWidth: 3,
    borderColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 5,
  },
  markerText: {
    color: 'white',
    fontSize: 15,
    fontWeight: '700',
  },
  footer: {
    backgroundColor: '#111',
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.md,
    gap: spacing.md,
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  instructions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  instructionsText: {
    color: '#ccc',
    fontSize: fontSize.md,
  },
  doneButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    borderRadius: 12,
  },
  doneButtonText: {
    color: 'white',
    fontSize: fontSize.lg,
    fontWeight: '600',
  },
  noImage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  noImageText: {
    color: '#888',
    fontSize: fontSize.lg,
  },
  backButton: {
    marginTop: spacing.lg,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    backgroundColor: colors.primary,
    borderRadius: 8,
  },
  backButtonText: {
    color: 'white',
    fontSize: fontSize.md,
    fontWeight: '600',
  },
});
