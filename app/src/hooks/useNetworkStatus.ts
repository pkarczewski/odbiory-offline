import { useEffect } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { useSyncStore } from '../stores/syncStore';

export const useNetworkStatus = () => {
  const setOnlineStatus = useSyncStore(state => state.setOnlineStatus);
  const isOnline = useSyncStore(state => state.isOnline);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setOnlineStatus(state.isConnected ?? false);
    });

    // Initial check
    NetInfo.fetch().then(state => {
      setOnlineStatus(state.isConnected ?? false);
    });

    return () => unsubscribe();
  }, [setOnlineStatus]);

  return isOnline;
};
