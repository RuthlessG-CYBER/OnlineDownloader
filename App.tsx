import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './src/navigation/AppNavigator';
import Animated, { 
  FadeOut, 
  withTiming, 
  useAnimatedStyle, 
  useSharedValue,
  withSequence
} from 'react-native-reanimated';
import './global.css';

function AnimatedSplashScreen({ onFinish }: { onFinish: () => void }) {
  const scale = useSharedValue(0.8);
  const opacity = useSharedValue(0);

  useEffect(() => {
    // Play heartbeat animation
    opacity.value = withTiming(1, { duration: 500 });
    scale.value = withSequence(
      withTiming(1.1, { duration: 400 }),
      withTiming(1, { duration: 400 }),
      withTiming(1.1, { duration: 400 }),
      withTiming(1, { duration: 400 })
    );

    // After 2.5 seconds, tell parent we are done
    const timeout = setTimeout(() => {
      onFinish();
    }, 2500);

    return () => clearTimeout(timeout);
  }, [onFinish, opacity, scale]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
      opacity: opacity.value
    };
  });

  return (
    <Animated.View exiting={FadeOut.duration(600)} style={StyleSheet.absoluteFill}>
      <View
        style={[StyleSheet.absoluteFill, { backgroundColor: '#6366f1' }]}
        className="items-center justify-center"
      >
        <Animated.View style={animatedStyle} className="items-center">
          <View className="w-32 h-32 bg-white rounded-3xl items-center justify-center mb-6 shadow-2xl overflow-hidden"
                style={{ shadowColor: '#ffffff', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.5, shadowRadius: 20 }}>
            <Image 
              source={require('./assets/logo.png')} 
              style={{ width: 128, height: 128 }} 
              resizeMode="cover" 
            />
          </View>
          <Text className="text-white text-4xl font-extrabold tracking-tight shadow-sm">Downloader</Text>
          <Text className="text-indigo-100 mt-2 text-base font-medium tracking-widest uppercase">Premium Edition</Text>
        </Animated.View>
      </View>
    </Animated.View>
  );
}

export default function App() {
  const [appReady, setAppReady] = useState(false);
  const [splashFinished, setSplashFinished] = useState(false);

  useEffect(() => {
    // Simulate any initialization logic (fonts, storage, etc.)
    setTimeout(() => {
      setAppReady(true);
    }, 500);
  }, []);

  return (
    <SafeAreaProvider>
      <View style={{ flex: 1, backgroundColor: '#f8fafc' }}>
        {appReady && <AppNavigator />}
        
        {(!appReady || !splashFinished) && (
          <AnimatedSplashScreen onFinish={() => setSplashFinished(true)} />
        )}
      </View>
    </SafeAreaProvider>
  );
}
