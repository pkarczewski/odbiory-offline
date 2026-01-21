import React from 'react';
import { View, Image, TouchableOpacity, StyleSheet, Dimensions, Text } from 'react-native';
import { colors, borderRadius } from '../constants/theme';
import { DefectWithPhotos } from '../types';

interface FloorPlanViewerProps {
  uri: string;
  defects: DefectWithPhotos[];
  onPress?: () => void;
  onMarkerPress?: (defect: DefectWithPhotos) => void;
  onLongPress?: (x: number, y: number) => void;
  showHint?: boolean;
  interactive?: boolean;
}

export const FloorPlanViewer: React.FC<FloorPlanViewerProps> = ({
  uri,
  defects,
  onPress,
  onMarkerPress,
  onLongPress,
  showHint = false,
  interactive = false,
}) => {
  const [dimensions, setDimensions] = React.useState({ width: 0, height: 0 });

  const handleLongPress = (event: any) => {
    if (!onLongPress || !interactive) return;

    const { locationX, locationY } = event.nativeEvent;
    const x = locationX / dimensions.width;
    const y = locationY / dimensions.height;
    onLongPress(x, y);
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      onLongPress={handleLongPress}
      delayLongPress={500}
      activeOpacity={interactive ? 0.9 : 0.7}
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout;
        setDimensions({ width, height });
      }}
    >
      <Image
        source={{ uri }}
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
            onPress={() => onMarkerPress?.(defect)}
          >
            <Text style={styles.markerText}>{index + 1}</Text>
          </TouchableOpacity>
        );
      })}

      {showHint && (
        <View style={styles.hint}>
          <Text style={styles.hintText}>Dotknij aby dodać usterkę</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    backgroundColor: colors.bgWhite,
    borderRadius: borderRadius.md,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 200,
  },
  marker: {
    position: 'absolute',
    width: 28,
    height: 28,
    backgroundColor: colors.error,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ translateX: -14 }, { translateY: -14 }],
    borderWidth: 2,
    borderColor: 'white',
    shadowColor: colors.error,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 4,
  },
  markerText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '700',
  },
  hint: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
    padding: 10,
  },
  hintText: {
    color: 'white',
    fontSize: 13,
    textAlign: 'center',
  },
});
