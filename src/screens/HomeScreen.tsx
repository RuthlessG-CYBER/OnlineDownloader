import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { fetchFileMetadata } from '../services/api';
import { Feather } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

type HomeScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'MainTabs'>;

export default function HomeScreen() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation<HomeScreenNavigationProp>();

  const handlePaste = async () => {
    const text = await Clipboard.getStringAsync();
    if (text) {
      setUrl(text);
    }
  };

  const handleAnalyze = async () => {
    if (!url || !url.startsWith('http')) {
      Alert.alert('Invalid URL', 'Please enter a valid HTTP or HTTPS URL.');
      return;
    }
    
    setLoading(true);
    try {
      const metadata = await fetchFileMetadata(url);
      navigation.navigate('Metadata', {
        url: metadata.resolvedUrl || url,
        fileName: metadata.fileName,
        fileSize: metadata.fileSize,
        mimeType: metadata.mimeType
      });
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Could not fetch metadata.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-slate-50 pt-16 px-6">
      
      <Animated.View entering={FadeInDown.duration(600).springify()} className="mb-10 mt-6">
        <Text className="text-4xl font-extrabold text-slate-800 tracking-tight">Download</Text>
        <Text className="text-4xl font-extrabold text-indigo-500 tracking-tight mt-1">Anything.</Text>
        <Text className="text-slate-500 mt-4 text-base leading-relaxed">
          Paste a direct link or social media URL to extract and download the highest quality media instantly.
        </Text>
      </Animated.View>

      <Animated.View entering={FadeInUp.delay(200).duration(600).springify()} className="mb-6">
        <View className="flex-row items-center bg-white rounded-2xl px-5 py-2 border border-slate-200" 
              style={{ shadowColor: '#94a3b8', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 12, elevation: 5 }}>
          <Feather name="link" size={22} color="#94a3b8" />
          <TextInput
            className="flex-1 h-14 ml-3 text-base text-slate-800"
            placeholder="https://example.com/video.mp4"
            placeholderTextColor="#94a3b8"
            value={url}
            onChangeText={setUrl}
            autoCapitalize="none"
            autoCorrect={false}
          />
          {url.length > 0 ? (
            <TouchableOpacity onPress={() => setUrl('')} className="p-2">
              <Feather name="x-circle" size={20} color="#94a3b8" />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={handlePaste} className="bg-slate-100 px-3 py-2 rounded-xl">
              <Text className="text-xs font-bold text-slate-600 tracking-wide">PASTE</Text>
            </TouchableOpacity>
          )}
        </View>
      </Animated.View>

      <Animated.View entering={FadeInUp.delay(400).duration(600).springify()}>
        <TouchableOpacity
          onPress={handleAnalyze}
          disabled={loading || url.length === 0}
          activeOpacity={0.8}
        >
          <View
            className={`h-16 rounded-2xl flex-row items-center justify-center shadow-lg ${loading || url.length === 0 ? 'bg-slate-400' : 'bg-indigo-500'}`}
            style={{ shadowColor: '#6366f1', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 16, elevation: 8 }}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <>
                <Feather name="search" size={22} color="white" />
                <Text className="text-white font-bold text-lg ml-3 tracking-wide">Analyze URL</Text>
              </>
            )}
          </View>
        </TouchableOpacity>
      </Animated.View>

    </View>
  );
}
