import React, { useEffect, useState } from 'react';
import { View, Text, Image, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

// 👇 NGROK GÜNCELLE
const API_URL = "https://piquantly-unplodding-junko.ngrok-free.dev"; 

export default function IlanDetayScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [ilan, setIlan] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isOwner, setIsOwner] = useState(false);

  useEffect(() => { fetchIlan(); }, [id]);

  const fetchIlan = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      // Token boş olabilir kontrolü
      const headers: any = token ? { 'Authorization': token } : {};
      
      const response = await fetch(`${API_URL}/api/ilanlar/${id}`, { headers });
      
      if (response.ok) {
        const data = await response.json();
        setIlan(data.ilan);
        setIsOwner(data.isOwner);
      } else {
        Alert.alert("Hata", "İlan bulunamadı.");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const mesajGonder = async () => {
    const token = await AsyncStorage.getItem('userToken');
    if (!token) {
      Alert.alert("Uyarı", "Mesaj göndermek için giriş yapmalısınız.");
      return;
    }
    router.push({
      pathname: "/chat/[id]",
      params: { 
        id: ilan.id, 
        ilanId: ilan.id, 
        aliciId: ilan.kullanici.id, 
        baslik: ilan.urunAdi 
      }
    });
  };

  const getImageSource = (url: string) => {
      if (!url) return { uri: 'https://via.placeholder.com/300' };
      if (url.startsWith('data:') || url.startsWith('http')) return { uri: url };
      return { uri: `${API_URL}/uploads/${url}` };
  };

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#5cb2d6ff" /></View>;
  if (!ilan) return <View style={styles.center}><Text>İlan bulunamadı.</Text></View>;

  return (
    <View style={{flex: 1, backgroundColor: '#fff'}}>
      <ScrollView contentContainerStyle={{paddingBottom: 100}}>
        {/* RESİM - Değişken adı 'item' değil 'ilan' yapıldı */}
        <Image 
          source={getImageSource(ilan.fotografUrl)} 
          style={styles.image} 
          resizeMode="cover"
        />

        <View style={styles.content}>
            <View style={styles.badge}><Text style={styles.badgeText}>{ilan.kategori?.ad || 'Genel'}</Text></View>
            <Text style={styles.title}>{ilan.urunAdi}</Text>
            
            {isOwner && <Text style={{color: ilan.onayli ? 'green' : 'orange', marginTop:5}}>{ilan.onayli ? "✅ Yayında" : "⏳ Onay Bekliyor"}</Text>}

            <Text style={styles.sectionTitle}>Açıklama</Text>
            <Text style={styles.desc}>{ilan.aciklama}</Text>

            <View style={styles.sellerCard}>
                <View style={styles.avatar}><Text style={styles.avatarText}>{ilan.kullanici?.adSoyad?.charAt(0).toUpperCase() || '?'}</Text></View>
                <View>
                    <Text style={styles.sellerName}>{ilan.kullanici?.adSoyad || 'Anonim'}</Text>
                    <Text style={styles.sellerUni}>{ilan.kullanici?.universite || 'Kampüs'}</Text>
                </View>
            </View>
        </View>
      </ScrollView>

      {!isOwner && (
        <View style={styles.footer}>
            <TouchableOpacity style={styles.msgBtn} onPress={mesajGonder}>
                <Ionicons name="chatbubble-ellipses-outline" size={20} color="#fff" style={{marginRight:8}} />
                <Text style={styles.btnText}>Satıcıya Mesaj Gönder</Text>
            </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  image: { width: '100%', height: 300, backgroundColor: '#eee' },
  content: { padding: 20 },
  badge: { backgroundColor: '#5cb2d6ff', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 5, alignSelf: 'flex-start' },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  title: { fontSize: 26, fontWeight: 'bold', color: '#333', marginTop: 10 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginTop: 20, marginBottom: 5, color: '#444' },
  desc: { fontSize: 16, color: '#555', lineHeight: 24 },
  sellerCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f9f9f9', padding: 15, borderRadius: 10, marginTop: 30, borderWidth: 1, borderColor: '#eee' },
  avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#ddd', alignItems: 'center', justifyContent: 'center', marginRight: 15 },
  avatarText: { fontSize: 20, fontWeight: 'bold', color: '#555' },
  sellerName: { fontSize: 16, fontWeight: 'bold' },
  sellerUni: { fontSize: 12, color: '#888' },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, paddingBottom: 30, backgroundColor: '#fff', borderTopWidth: 1, borderColor: '#eee' },
  msgBtn: { backgroundColor: '#5cb2d6ff', padding: 15, borderRadius: 10, alignItems: 'center', flexDirection: 'row', justifyContent: 'center' },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});