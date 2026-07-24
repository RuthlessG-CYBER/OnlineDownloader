import { NativeModules, NativeEventEmitter } from 'react-native';

const { DownloadModule } = NativeModules;

if (!DownloadModule) {
  console.warn('DownloadModule is not linked. Make sure you have run prebuild and rebuilt the app.');
}

const DownloadEventEmitter = new NativeEventEmitter(DownloadModule);

export interface DownloadStatus {
  status: number;
  bytesDownloaded: number;
  totalBytes: number;
}

// DownloadManager Status Constants (from Android's DownloadManager)
export const STATUS_PENDING = 1 << 0;
export const STATUS_RUNNING = 1 << 1;
export const STATUS_PAUSED = 1 << 2;
export const STATUS_SUCCESSFUL = 1 << 3;
export const STATUS_FAILED = 1 << 4;

export const NativeDownloadManager = {
  startDownload: (url: string, fileName: string): Promise<string> => {
    if (!DownloadModule) return Promise.reject('Module not linked');
    return DownloadModule.startDownload(url, fileName);
  },
  
  getDownloadStatus: (downloadId: string): Promise<DownloadStatus> => {
    if (!DownloadModule) return Promise.reject('Module not linked');
    return DownloadModule.getDownloadStatus(downloadId);
  },

  addListener: (eventName: 'DownloadComplete', callback: (downloadId: string) => void) => {
    return DownloadEventEmitter.addListener(eventName, callback);
  }
};
