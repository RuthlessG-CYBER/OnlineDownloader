import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface DownloadItem {
  id: string; // The downloadId from Android DownloadManager
  url: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  dateAdded: number;
  status: 'pending' | 'running' | 'paused' | 'successful' | 'failed';
  bytesDownloaded: number;
}

export interface AppSettings {
  darkMode: boolean;
  wifiOnly: boolean;
  notificationsEnabled: boolean;
}

interface DownloadState {
  history: DownloadItem[];
  settings: AppSettings;
  addDownload: (item: DownloadItem) => void;
  updateDownloadProgress: (id: string, bytesDownloaded: number, status: DownloadItem['status']) => void;
  removeDownload: (id: string) => void;
  updateSettings: (settings: Partial<AppSettings>) => void;
}

export const useDownloadStore = create<DownloadState>()(
  persist(
    (set) => ({
      history: [],
      settings: {
        darkMode: false,
        wifiOnly: false,
        notificationsEnabled: true,
      },
      addDownload: (item) => set((state) => ({ history: [item, ...state.history] })),
      updateDownloadProgress: (id, bytesDownloaded, status) => set((state) => ({
        history: state.history.map((item) => 
          item.id === id ? { ...item, bytesDownloaded, status } : item
        )
      })),
      removeDownload: (id) => set((state) => ({
        history: state.history.filter((item) => item.id !== id)
      })),
      updateSettings: (newSettings) => set((state) => ({
        settings: { ...state.settings, ...newSettings }
      })),
    }),
    {
      name: 'download-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
