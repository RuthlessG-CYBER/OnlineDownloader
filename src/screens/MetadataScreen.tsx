import React from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/types';
import Animated, { FadeIn, FadeInDown, SlideInUp } from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import { NativeDownloadManager, STATUS_PENDING } from '../native/DownloadManager';
import { useDownloadStore } from '../store/useDownloadStore';

type MetadataScreenRouteProp = RouteProp<RootStackParamList, 'Metadata'>;

export default function MetadataScreen() {
  const route = useRoute<MetadataScreenRouteProp>();
  const navigation = useNavigation<any>();
  const { url, fileName, fileSize, mimeType } = route.params;
  const addDownload = useDownloadStore((state) => state.addDownload);

  const formatBytes = (bytes: number) => {
    if (!bytes || bytes === 0) return 'Unknown Size';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const downloadId = Date.now().toString();

  return (
    <View className="flex-1 bg-slate-50 pt-10 px-6">
      
      <Animated.View entering={FadeInDown.duration(500)} className="items-center mb-8 mt-6">
        <View className="w-24 h-24 rounded-full bg-indigo-50 items-center justify-center mb-4"
              style={{ shadowColor: '#6366f1', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.15, shadowRadius: 16, elevation: 6 }}>
          <Feather name="file-text" size={40} color="#6366f1" />
        </View>
        <Text className="text-2xl font-bold text-slate-800 text-center">{fileName}</Text>
        <Text className="text-slate-500 font-medium mt-1 uppercase tracking-widest text-xs">{mimeType}</Text>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(200).duration(500)} className="bg-white rounded-3xl p-6 mb-8 border border-slate-100"
                     style={{ shadowColor: '#94a3b8', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.08, shadowRadius: 12, elevation: 4 }}>
        
        <View className="mb-6">
          <Text className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Source URL</Text>
          <Text className="text-slate-700 leading-5" numberOfLines={3}>{url}</Text>
        </View>

        <View className="flex-row justify-between pt-4 border-t border-slate-100">
          <View>
            <Text className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Size</Text>
            <Text className="text-lg font-extrabold text-slate-800">{formatBytes(fileSize)}</Text>
          </View>
        </View>
      </Animated.View>

      <Animated.View entering={SlideInUp.delay(400).duration(500).springify()} className="mt-auto mb-10">
        <TouchableOpacity 
          onPress={() => navigation.navigate('Download', { downloadId, url, fileName, fileSize })}
          activeOpacity={0.8}
        >
          <View
            className="h-16 rounded-2xl flex-row items-center justify-center shadow-lg bg-indigo-500"
            style={{ shadowColor: '#6366f1', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 16, elevation: 8 }}
          >
            <Feather name="download" size={24} color="#ffffff" />
            <Text className="text-white font-bold text-lg ml-3 tracking-wide">Start Download</Text>
          </View>
        </TouchableOpacity>
        
        <TouchableOpacity 
          onPress={() => navigation.goBack()}
          className="mt-4 h-14 items-center justify-center rounded-xl bg-slate-100"
        >
          <Text className="text-slate-600 font-bold tracking-wide">Cancel</Text>
        </TouchableOpacity>
      </Animated.View>

    </View>
  );
}
