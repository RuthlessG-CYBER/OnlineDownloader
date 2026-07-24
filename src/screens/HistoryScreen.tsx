import React from 'react';
import { View, Text, FlatList, TouchableOpacity, Alert } from 'react-native';
import { useDownloadStore, DownloadItem } from '../store/useDownloadStore';
import { Feather } from '@expo/vector-icons';
import Animated, { FadeInRight, Layout, FadeIn } from 'react-native-reanimated';

export default function HistoryScreen() {
  const history = useDownloadStore(state => state.downloads);
  const removeDownload = useDownloadStore(state => state.removeDownload);

  const formatBytes = (bytes: number) => {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleOpen = (item: DownloadItem) => {
    Alert.alert('File Downloaded', `Saved as ${item.fileName} in your Downloads folder.`);
  };

  const handleDelete = (id: string) => {
    Alert.alert(
      "Remove History",
      "Are you sure you want to remove this from history? The actual file will not be deleted.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Remove", style: "destructive", onPress: () => removeDownload(id) }
      ]
    );
  };

  const renderItem = ({ item, index }: { item: DownloadItem; index: number }) => {
    const isCompleted = item.status === 'successful';
    const isFailed = item.status === 'failed';
    const isRunning = item.status === 'running';

    let statusColor = '#94a3b8'; // slate-400
    let StatusIcon: keyof typeof Feather.glyphMap = 'clock';

    if (isCompleted) {
      statusColor = '#14b8a6'; // teal-500
      StatusIcon = 'check-circle';
    } else if (isFailed) {
      statusColor = '#ef4444'; // red-500
      StatusIcon = 'x-circle';
    } else if (isRunning) {
      statusColor = '#6366f1'; // indigo-500
      StatusIcon = 'download';
    }

    return (
      <Animated.View 
        entering={FadeInRight.delay(index * 100).duration(400).springify()}
        layout={Layout.springify()}
        className="bg-white rounded-3xl p-5 mb-4 border border-slate-100 flex-row items-center"
        style={{ shadowColor: '#94a3b8', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 }}
      >
        <View className="w-14 h-14 rounded-full items-center justify-center mr-4" style={{ backgroundColor: `${statusColor}15` }}>
          <Feather name={StatusIcon} size={24} color={statusColor} />
        </View>
        
        <View className="flex-1">
          <Text className="text-slate-800 font-bold text-base mb-1" numberOfLines={1}>{item.fileName}</Text>
          <View className="flex-row items-center">
            <Text className={`text-xs font-bold uppercase tracking-wider mr-2`} style={{ color: statusColor }}>{item.status}</Text>
            <View className="w-1 h-1 rounded-full bg-slate-300 mr-2" />
            <Text className="text-slate-500 text-xs font-medium mr-2">{formatBytes(item.fileSize)}</Text>
          </View>
        </View>
        
        <View className="flex-row items-center">
          <TouchableOpacity onPress={() => handleOpen(item)} className="p-3">
            <Feather name="folder" size={20} color="#6366f1" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => handleDelete(item.id)} className="p-3">
            <Feather name="trash-2" size={20} color="#ef4444" />
          </TouchableOpacity>
        </View>
      </Animated.View>
    );
  };

  return (
    <View className="flex-1 bg-slate-50 pt-16 px-6">
      
      <Animated.View entering={FadeIn.duration(500)} className="mb-6 mt-6">
        <Text className="text-3xl font-extrabold text-slate-800 tracking-tight">History</Text>
        <Text className="text-slate-500 mt-2 text-base">Your recent downloads</Text>
      </Animated.View>

      {history.length === 0 ? (
        <Animated.View entering={FadeIn.delay(300).duration(600)} className="flex-1 items-center justify-center pb-20">
          <View className="w-24 h-24 rounded-full bg-slate-100 items-center justify-center mb-6">
            <Feather name="inbox" size={40} color="#cbd5e1" />
          </View>
          <Text className="text-slate-500 text-lg font-medium">No downloads yet</Text>
        </Animated.View>
      ) : (
        <FlatList
          data={[...history].reverse()}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 100 }}
        />
      )}
    </View>
  );
}
