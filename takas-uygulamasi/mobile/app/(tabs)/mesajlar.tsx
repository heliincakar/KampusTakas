import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, RefreshControl } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

// 👇 NGROK LİNKİNİ GÜNCELLE
const API_URL = 'https://piquantly-unplodding-junko.ngrok-free.dev'; 

interface Kullanici { id: number; adSoyad: string; }
interface Ilan { id: number; urunAdi: string; }
interface Mesaj { id: number; icerik: string; tarih: string; gonderen: Kullanici; alici: Kullanici; ilan: Ilan; }
interface SohbetGrubu { uniqueKey: string; ilan: Ilan; karsiTaraf: Kullanici; sonMesaj: Mesaj; }

export default function MesajlarScreen() {
  const [sohbetler, setSohbetler] = useState<SohbetGrubu[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();
  const [benimId, setBenimId] = useState<number | null>(null);

  const fetchMesajlar = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      // Token hatasını önlemek için || '' ekledik
      const headers: any = { 'Authorization': token || '' }; 
      
      const profilRes = await fetch(`${API_URL}/api/kullanici/profil`, { headers });
      const profilData = await profilRes.json();
      setBenimId(profilData.id);

      const mesajRes = await fetch(`${API_URL}/api/mesajlar/kutusu`, { headers });
      
      if (mesajRes.ok) {
        const data: Mesaj[] = await mesajRes.json();
        const gruplanmis = sohbetleriGrupla(data, profilData.id);
        setSohbetler(gruplanmis);
      }
    } catch (error) {
      console.error("Hata:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchMesajlar(); }, []));

  const sohbetleriGrupla = (tumMesajlar: Mesaj[], myId: number): SohbetGrubu[] => {
    const gruplar: { [key: string]: SohbetGrubu } = {};
    tumMesajlar.forEach((msg) => {
      if(!msg.ilan || !msg.gonderen || !msg.alici) return;

      const karsiTaraf = msg.gonderen.id === myId ? msg.alici : msg.gonderen;
      const key = `${msg.ilan.id}-${karsiTaraf.id}`;
      if (!gruplar[key]) {
        gruplar[key] = { uniqueKey: key, ilan: msg.ilan, karsiTaraf: karsiTaraf, sonMesaj: msg };
      }
    });
    return Object.values(gruplar);
  };

  const sohbetiAc = (item: SohbetGrubu) => {
    router.push({
      pathname: "/chat/[id]", 
      params: { id: item.ilan.id, aliciId: item.karsiTaraf.id, ilanId: item.ilan.id, baslik: item.ilan.urunAdi }
    });
  };

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#5cb2d6ff" /></View>;

  return (
    <View style={styles.container}>
      <View style={styles.header}><Text style={styles.headerTitle}>Mesajlar</Text></View>
      <FlatList
        data={sohbetler}
        keyExtractor={(item) => item.uniqueKey}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={fetchMesajlar} />}
        ListEmptyComponent={<View style={styles.center}><Text style={{color:'#999', marginTop:50}}>Henüz mesajınız yok.</Text></View>}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => sohbetiAc(item)}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {/* charAt HATASINI ÇÖZEN KISIM */}
                {item.karsiTaraf?.adSoyad ? item.karsiTaraf.adSoyad.charAt(0).toUpperCase() : '?'}
              </Text>
            </View>
            <View style={styles.content}>
              <View style={styles.topRow}>
                <Text style={styles.name}>{item.karsiTaraf?.adSoyad || 'Bilinmeyen'}</Text>
                <Text style={styles.date}>{new Date(item.sonMesaj.tarih).toLocaleDateString()}</Text>
              </View>
              
              <View style={styles.productRow}>
                 <Ionicons name="pricetag" size={12} color="#5cb2d6ff" />
                 <Text style={styles.productName}>{item.ilan?.urunAdi}</Text>
              </View>

              <Text style={styles.messageText} numberOfLines={1}>
                {item.sonMesaj.gonderen.id === benimId ? 'Ben: ' : ''}{item.sonMesaj.icerik}
              </Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

// ✅ EKSİK STİLLER EKLENDİ
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { paddingTop: 50, paddingBottom: 15, paddingHorizontal: 20, borderBottomWidth: 1, borderColor: '#eee' },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#333' },
  card: { flexDirection: 'row', padding: 15, borderBottomWidth: 1, borderColor: '#f0f0f0', alignItems: 'center' },
  avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#eee', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  avatarText: { fontSize: 20, fontWeight: 'bold', color: '#555' },
  content: { flex: 1 },
  
  // EKLENEN STİLLER:
  topRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 2 },
  name: { fontSize: 16, fontWeight: 'bold' },
  date: { fontSize: 12, color: '#999' },
  productRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 2 },
  productName: { fontSize: 13, color: '#5cb2d6ff', fontWeight: 'bold', marginLeft: 4 },
  messageText: { fontSize: 14, color: '#666' }
});