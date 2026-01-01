import React from 'react';
import { Tabs } from 'expo-router';
import { Image, Platform } from 'react-native';

// RENKLER
const AKTIF_RENK = '#000000'; 
const PASIF_RENK = '#999999'; 

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false, 
        tabBarActiveTintColor: AKTIF_RENK,
        tabBarInactiveTintColor: PASIF_RENK,
        
        tabBarStyle: {
          height: Platform.OS === 'android' ? 100 : 80, // Yüksekliği artırdım
          paddingBottom: Platform.OS === 'android' ? 35 : 30, // Alttan boşluğu artırdım
          paddingTop: 10,
          backgroundColor: '#ffffff',
          borderTopWidth: 1,
          borderTopColor: '#f0f0f0',
          elevation: 10,
          position: 'absolute', // Bazı telefonlarda bu gereklidir
          bottom: 0,
          left: 0,
          right: 0,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginBottom: 5,
        },
      }}>

      {/* 1. ANA SAYFA */}
      <Tabs.Screen name="index" options={{ title: 'Ana Sayfa', tabBarIcon: ({ focused }) => ( <Image source={require('../../assets/images/home.png')} style={{ width: 24, height: 24, tintColor: focused ? AKTIF_RENK : PASIF_RENK, resizeMode: 'contain' }} /> ), }} />

      {/* 2. İLAN VER */}
      <Tabs.Screen name="ekle" options={{ title: 'İlan Ver', tabBarIcon: ({ focused }) => ( <Image source={require('../../assets/images/add.png')} style={{ width: 24, height: 24, tintColor: focused ? AKTIF_RENK : PASIF_RENK, resizeMode: 'contain' }} /> ), }} />

       {/* 3. MESAJLAR */}
      <Tabs.Screen name="mesajlar" options={{ title: 'Mesajlar', tabBarIcon: ({ focused }) => ( <Image source={require('../../assets/images/chat.png')} style={{ width: 24, height: 24, tintColor: focused ? AKTIF_RENK : PASIF_RENK, resizeMode: 'contain' }} /> ), }} />

      {/* 4. PROFIL */}
      <Tabs.Screen name="profil" options={{ title: 'Profil', tabBarIcon: ({ focused }) => ( <Image source={require('../../assets/images/user.png')} style={{ width: 24, height: 24, tintColor: focused ? AKTIF_RENK : PASIF_RENK, resizeMode: 'contain' }} /> ), }} />

    </Tabs>
  );
}