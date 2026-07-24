import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../types/navigation';
import { NativeDownloadManager, STATUS_SUCCESSFUL, STATUS_FAILED } from '../native/DownloadManager';
import { useDownloadStore } from '../store/useDownloadStore';
import { Feather } from '@expo/vector-icons';
import Animated, { FadeIn, FadeInUp, SlideInDown, useAnimatedStyle, withSpring } from 'react-native-reanimated';

type DownloadScreenRouteProp = RouteProp<RootStackParamList, 'Download'>;

export default function DownloadScreen() {
  const route = useRoute<DownloadScreenRouteProp>();
  const navigation = useNavigation<any>();
  const { downloadId, fileName, fileSize } = route.params;
  
  const [progress, setProgress] = useState(0);
  const [downloadedBytes, setDownloadedBytes] = useState(0);
  const [speed, setSpeed] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [statusText, setStatusText] = useState('Starting...');
  
  const updateDownloadProgress = useDownloadStore(state => state.updateDownloadProgress);

  useEffect(() => {
    let lastBytes = 0;
    let lastTime = Date.now();
    
    // Start native download immediately when screen opens
    NativeDownloadManager.startDownload(route.params.url, fileName)
      .then(() => console.log('Download started via native module'))
      .catch((e) => console.error('Failed to start native download:', e));
    
    const interval = setInterval(async () => {
      if (isCompleted) return;
      try {
        const status = await NativeDownloadManager.getDownloadStatus(downloadId);
        
        if (status.status === STATUS_SUCCESSFUL) {
          setIsCompleted(true);
          setProgress(100);
          setStatusText('Completed');
          updateDownloadProgress(downloadId, status.totalBytes, 'successful');
          clearInterval(interval);
          return;
        } else if (status.status === STATUS_FAILED) {
          setIsCompleted(true);
          setStatusText('Failed');
          updateDownloadProgress(downloadId, status.bytesDownloaded, 'failed');
          clearInterval(interval);
          return;
        }

        const currentBytes = status.bytesDownloaded;
        const totalBytes = status.totalBytes > 0 ? status.totalBytes : fileSize;
        const currentProgress = totalBytes > 0 ? (currentBytes / totalBytes) * 100 : 0;
        
        setProgress(currentProgress);
        setDownloadedBytes(currentBytes);
        setStatusText('Downloading...');
        
        const now = Date.now();
        const timeDiff = (now - lastTime) / 1000;
        if (timeDiff >= 1) {
          const speedBps = (currentBytes - lastBytes) / timeDiff;
          setSpeed(speedBps);
          lastBytes = currentBytes;
          lastTime = now;
        }
        
        updateDownloadProgress(downloadId, currentBytes, 'running');
        
      } catch (e) {
        // Status fetch might fail initially, keep polling
      }
    }, 1000);

    const subscription = NativeDownloadManager.addListener('DownloadComplete', (completedId) => {
      if (completedId === downloadId) {
        setIsCompleted(true);
        setProgress(100);
        setStatusText('Completed');
        updateDownloadProgress(downloadId, fileSize, 'successful');
        clearInterval(interval);
      }
    });

    return () => {
      clearInterval(interval);
      subscription.remove();
    };
  }, [downloadId, fileSize, isCompleted, updateDownloadProgress, route.params.url, fileName]);

  const formatSpeed = (bytesPerSec: number) => {
    if (bytesPerSec < 1024) return bytesPerSec.toFixed(0) + ' B/s';
    if (bytesPerSec < 1024 * 1024) return (bytesPerSec / 1024).toFixed(1) + ' KB/s';
    return (bytesPerSec / (1024 * 1024)).toFixed(1) + ' MB/s';
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const animatedProgressStyle = useAnimatedStyle(() => {
    return {
      width: withSpring(`${Math.max(0, Math.min(100, progress))}%`, { damping: 15, stiffness: 90 }),
    };
  });

  return (
    <View className="flex-1 bg-slate-50 p-8 justify-center">
      
      <Animated.View entering={FadeIn.duration(600)} className="items-center mb-12">
        <View className={`w-28 h-28 rounded-full items-center justify-center mb-6 ${isCompleted ? 'bg-teal-50' : 'bg-indigo-50'}`}
              style={{ shadowColor: isCompleted ? '#14b8a6' : '#6366f1', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.15, shadowRadius: 20, elevation: 6 }}>
          <Feather name={isCompleted ? "check-circle" : "arrow-down-circle"} size={50} color={isCompleted ? "#14b8a6" : "#6366f1"} />
        </View>
        <Text className="text-2xl font-extrabold text-slate-800 mt-2 text-center" numberOfLines={2}>{fileName}</Text>
        <Text className="text-slate-500 mt-2 font-medium tracking-wide uppercase text-xs">{statusText}</Text>
      </Animated.View>

      <View className="bg-slate-200 rounded-full h-5 mb-4 overflow-hidden border border-slate-300">
        <Animated.View 
          className={`h-full rounded-full ${isCompleted ? 'bg-teal-500' : 'bg-indigo-500'}`} 
          style={animatedProgressStyle} 
        />
      </View>

      <View className="flex-row justify-between mb-12 px-2">
        <Text className="text-slate-600 font-bold tracking-wide">
          {formatBytes(downloadedBytes)} / {formatBytes(fileSize > 0 ? fileSize : downloadedBytes)}
        </Text>
        {!isCompleted && (
          <Text className="text-indigo-600 font-extrabold">{formatSpeed(speed)}</Text>
        )}
      </View>

      <Animated.View entering={SlideInDown.delay(300).duration(500).springify()}>
        {isCompleted ? (
          <Animated.View 
            entering={FadeInUp.delay(500).duration(400).springify()}
            className="w-full mt-auto"
          >
            <TouchableOpacity 
              onPress={() => navigation.navigate('Home')}
              activeOpacity={0.8}
            >
              <View
                className="h-16 rounded-2xl flex-row items-center justify-center shadow-lg bg-indigo-500"
                style={{ shadowColor: '#6366f1', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 16, elevation: 8 }}
              >
                <Feather name="check" size={24} color="#ffffff" />
                <Text className="text-white font-bold text-lg ml-3 tracking-wide">Done</Text>
              </View>
            </TouchableOpacity>
          </Animated.View>
        ) : (
          <TouchableOpacity
            onPress={() => navigation.navigate('MainTabs')}
            className="h-16 rounded-2xl flex-row items-center justify-center border-2 border-slate-300 bg-white"
          >
            <Text className="text-slate-600 font-bold text-lg tracking-wide">Run in Background</Text>
          </TouchableOpacity>
        )}
      </Animated.View>

    </View>
  );
}
