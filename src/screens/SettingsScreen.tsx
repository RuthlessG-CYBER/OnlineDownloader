import React, { useState } from 'react';
import { View, Text, Switch, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

export default function SettingsScreen() {
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [autoClear, setAutoClear] = useState(false);

  const renderSettingRow = (icon: keyof typeof Feather.glyphMap, title: string, subtitle: string, value: boolean, onValueChange: (val: boolean) => void) => (
    <View className="flex-row items-center justify-between py-4 border-b border-slate-100">
      <View className="flex-row items-center flex-1 pr-4">
        <View className="w-10 h-10 rounded-full bg-slate-100 items-center justify-center mr-4">
          <Feather name={icon} size={20} color="#64748b" />
        </View>
        <View className="flex-1">
          <Text className="text-slate-800 font-bold text-base">{title}</Text>
          <Text className="text-slate-500 text-xs mt-1" numberOfLines={2}>{subtitle}</Text>
        </View>
      </View>
      <Switch 
        value={value} 
        onValueChange={onValueChange} 
        trackColor={{ false: '#e2e8f0', true: '#818cf8' }}
        thumbColor={value ? '#ffffff' : '#f8fafc'}
      />
    </View>
  );

  const handleClearHistory = () => {
    Alert.alert("Clear History", "This will remove all download records. Your files will not be deleted.", [
      { text: "Cancel", style: "cancel" },
      { text: "Clear All", style: "destructive", onPress: () => console.log('Clear history') }
    ]);
  };

  return (
    <ScrollView className="flex-1 bg-slate-50 pt-16 px-6" contentContainerStyle={{ paddingBottom: 100 }}>
      
      <Animated.View entering={FadeIn.duration(500)} className="mb-6 mt-6">
        <Text className="text-3xl font-extrabold text-slate-800 tracking-tight">Settings</Text>
        <Text className="text-slate-500 mt-2 text-base">Preferences & Configuration</Text>
      </Animated.View>

      <Animated.View 
        entering={FadeInDown.delay(100).duration(500)} 
        className="bg-white rounded-3xl p-5 mb-6 border border-slate-100"
        style={{ shadowColor: '#94a3b8', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 }}
      >
        <Text className="text-xs font-bold text-indigo-500 uppercase tracking-widest mb-2 ml-1">App Settings</Text>
        {renderSettingRow('bell', 'Notifications', 'Get notified when downloads finish', notifications, setNotifications)}
        {renderSettingRow('moon', 'Dark Mode', 'Beautiful dark theme (Coming soon)', darkMode, setDarkMode)}
        {renderSettingRow('trash-2', 'Auto-Clear History', 'Clear history after 30 days', autoClear, setAutoClear)}
      </Animated.View>

      <Animated.View 
        entering={FadeInDown.delay(200).duration(500)} 
        className="bg-white rounded-3xl p-5 mb-6 border border-slate-100"
        style={{ shadowColor: '#94a3b8', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 }}
      >
        <Text className="text-xs font-bold text-indigo-500 uppercase tracking-widest mb-2 ml-1">Data & Storage</Text>
        <TouchableOpacity 
          className="flex-row items-center justify-between py-4 border-b border-slate-100"
          onPress={handleClearHistory}
        >
          <View className="flex-row items-center">
            <View className="w-10 h-10 rounded-full bg-red-50 items-center justify-center mr-4">
              <Feather name="x-octagon" size={20} color="#ef4444" />
            </View>
            <Text className="text-slate-800 font-bold text-base">Clear Download History</Text>
          </View>
          <Feather name="chevron-right" size={20} color="#cbd5e1" />
        </TouchableOpacity>
        
        <TouchableOpacity className="flex-row items-center justify-between py-4">
          <View className="flex-row items-center">
            <View className="w-10 h-10 rounded-full bg-slate-100 items-center justify-center mr-4">
              <Feather name="folder" size={20} color="#64748b" />
            </View>
            <Text className="text-slate-800 font-bold text-base">Open Downloads Folder</Text>
          </View>
          <Feather name="chevron-right" size={20} color="#cbd5e1" />
        </TouchableOpacity>
      </Animated.View>

      <Animated.View entering={FadeIn.delay(400).duration(600)} className="items-center mt-4">
        <Text className="text-slate-400 font-medium text-sm">OnlineDownloader v1.0.0</Text>
        <Text className="text-slate-400 text-xs mt-1">Made with ❤️ for Android</Text>
      </Animated.View>

    </ScrollView>
  );
}
