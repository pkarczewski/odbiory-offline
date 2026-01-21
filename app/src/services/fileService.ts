import * as FileSystem from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { generateId } from '../utils/uuid';

const getPhotosDir = () => `${FileSystem.documentDirectory}defect_photos/`;
const getFloorPlansDir = () => `${FileSystem.documentDirectory}floor_plans/`;

export const ensureDirectories = async (): Promise<void> => {
  const photosDir = getPhotosDir();
  const floorPlansDir = getFloorPlansDir();

  const photosInfo = await FileSystem.getInfoAsync(photosDir);
  if (!photosInfo.exists) {
    await FileSystem.makeDirectoryAsync(photosDir, { intermediates: true });
  }

  const plansInfo = await FileSystem.getInfoAsync(floorPlansDir);
  if (!plansInfo.exists) {
    await FileSystem.makeDirectoryAsync(floorPlansDir, { intermediates: true });
  }
};

export const takePhoto = async (): Promise<string | null> => {
  const { status } = await ImagePicker.requestCameraPermissionsAsync();
  if (status !== 'granted') {
    throw new Error('Brak uprawnień do aparatu');
  }

  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ['images'],
    quality: 0.8,
    allowsEditing: false,
  });

  if (result.canceled || !result.assets[0]) {
    return null;
  }

  return await savePhoto(result.assets[0].uri);
};

export const pickPhoto = async (): Promise<string | null> => {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (status !== 'granted') {
    throw new Error('Brak uprawnień do galerii');
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.8,
    allowsEditing: false,
  });

  if (result.canceled || !result.assets[0]) {
    return null;
  }

  return await savePhoto(result.assets[0].uri);
};

const savePhoto = async (sourceUri: string): Promise<string> => {
  await ensureDirectories();

  const fileName = `${generateId()}.jpg`;
  const destUri = `${getPhotosDir()}${fileName}`;

  await FileSystem.copyAsync({
    from: sourceUri,
    to: destUri,
  });

  return destUri;
};

export const pickFloorPlan = async (): Promise<string | null> => {
  const result = await DocumentPicker.getDocumentAsync({
    type: ['image/*', 'application/pdf'],
    copyToCacheDirectory: true,
  });

  if (result.canceled || !result.assets[0]) {
    return null;
  }

  return await saveFloorPlan(result.assets[0].uri, result.assets[0].name);
};

const saveFloorPlan = async (sourceUri: string, originalName: string): Promise<string> => {
  await ensureDirectories();

  const extension = originalName.split('.').pop() || 'jpg';
  const fileName = `${generateId()}.${extension}`;
  const destUri = `${getFloorPlansDir()}${fileName}`;

  await FileSystem.copyAsync({
    from: sourceUri,
    to: destUri,
  });

  return destUri;
};

export const deleteFile = async (uri: string): Promise<void> => {
  const info = await FileSystem.getInfoAsync(uri);
  if (info.exists) {
    await FileSystem.deleteAsync(uri);
  }
};

export const getFileInfo = async (uri: string): Promise<{ exists: boolean; size?: number }> => {
  const info = await FileSystem.getInfoAsync(uri);
  return {
    exists: info.exists,
    size: info.exists ? (info as any).size : undefined,
  };
};
