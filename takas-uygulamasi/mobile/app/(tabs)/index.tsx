import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, Image, StyleSheet, TouchableOpacity, TextInput, ScrollView, Dimensions } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

// 👇 NGROK LİNKİNİ GÜNCELLE
const API_URL = "https://piquantly-unplodding-junko.ngrok-free.dev"; 

const { width } = Dimensions.get('window'); 

const bannerData = [
    { id: 1, resim: 'https://images.pexels.com/photos/590493/pexels-photo-590493.jpeg', baslik: 'Vize & Final Notları', altBaslik: 'Notları kap!' },
    { id: 2, resim: 'https://images.pexels.com/photos/1866149/pexels-photo-1866149.jpeg', baslik: 'Öğrenci Evi Eşyaları', altBaslik: 'Uygun fiyata.' },
];

export default function HomeScreen() {
  const router = useRouter();
  const [tumIlanlar, setTumIlanlar] = useState<any[]>([]); // Tüm veriyi tutar
  const [gosterilenIlanlar, setGosterilenIlanlar] = useState<any[]>([]); // Filtrelenmiş veriyi tutar
  const [aramaMetni, setAramaMetni] = useState("");
  const [benimUniversitem, setBenimUniversitem] = useState(""); 
  const [secilenKategori, setSecilenKategori] = useState("Tümü");

  // ✅ KATEGORİ İSİMLERİ VERİTABANIYLA AYNI OLMALI
  const kategoriler = [
      {id:0, ad:"Tümü"}, 
      {id:1, ad:"Elektronik"}, 
      {id:2, ad:"Kitap & Ders Notu"}, // Web'deki isim bu
      {id:3, ad:"Ev Eşyası"},
      {id:4, ad:"Giyim"},
      {id:5, ad:"Diğer"}
  ];

  useFocusEffect(
    useCallback(() => {
      veriGetir();
    }, [])
  );

  const veriGetir = async () => {
    try {
        const userJson = await AsyncStorage.getItem('user');
        if (userJson) {
            const user = JSON.parse(userJson);
            if(user.universite) setBenimUniversitem(user.universite);
        }

        const ilanRes = await fetch(`${API_URL}/api/ilanlar`);
        if(ilanRes.ok) {
            const ilanData = await ilanRes.json();
            setTumIlanlar(ilanData); 
            setGosterilenIlanlar(ilanData);
        }
    } catch (e) {
        console.log("Hata:", e);
    }
  };

  // FİLTRELEME MANTIĞI
  React.useEffect(() => {
      let sonuc = tumIlanlar;

      if (secilenKategori !== "Tümü") {
          sonuc = sonuc.filter(ilan => ilan.kategori && ilan.kategori.ad === secilenKategori);
      }

      if (aramaMetni) {
          sonuc = sonuc.filter(ilan => 
              ilan.urunAdi.toLowerCase().includes(aramaMetni.toLowerCase())
          );
      }
      setGosterilenIlanlar(sonuc);
  }, [aramaMetni, secilenKategori, tumIlanlar]);

  // Resim URL Düzeltici
  const getImageSource = (url: string) => {
      if (!url) return { uri: 'https://via.placeholder.com/150' };
      if (url.startsWith('data:') || url.startsWith('http')) return { uri: url };
      return { uri: `${API_URL}/uploads/${url}` };
  };

  return (
    <SafeAreaView style={{flex: 1, backgroundColor: '#fff'}} edges={['top']}>
        <View style={styles.fixedHeader}>
            <View style={styles.headerTopRow}>
                <Image source={require('../../assets/images/app-logo.png')} style={styles.logoImage} />

                <View style={styles.headerTextContainer}>
                    <Text style={styles.logoText}>Kampüs Takas</Text>
                    <Text style={styles.badge} numberOfLines={1}>
                        🇹🇷 {benimUniversitem || "Türkiye"}
                    </Text>
                </View>
            </View>

            {/* Arama Çubuğu */}
            <TextInput style={styles.searchBar} placeholder="🔍 Ara..." value={aramaMetni} onChangeText={setAramaMetni} />
        </View>

        <FlatList
            data={gosterilenIlanlar}
            keyExtractor={(item: any) => item.id.toString()}
            numColumns={2} 
            contentContainerStyle={{ paddingBottom: 100 }}
            ListHeaderComponent={() => (
                <View>
                    {/* Banner */}
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bannerContainer}>
                        {bannerData.map((item) => (
                            <View key={item.id} style={styles.bannerWrapper}>
                                <Image source={{ uri: item.resim }} style={styles.bannerImage} />
                                <View style={styles.bannerOverlay}>
                                    <Text style={styles.bannerTitle}>{item.baslik}</Text>
                                </View>
                            </View>
                        ))}
                    </ScrollView>
                    
                    {/* Kategoriler */}
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{paddingHorizontal:15, marginBottom:15}}>
                        {kategoriler.map(kat => (
                            <TouchableOpacity key={kat.id} style={[styles.katBtn, secilenKategori===kat.ad && styles.activeKatBtn]} onPress={()=>setSecilenKategori(kat.ad)}>
                                <Text style={{color: secilenKategori===kat.ad?'#fff':'#333'}}>{kat.ad}</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                    <Text style={styles.sectionTitle}>Son İlanlar</Text>
                </View>
            )}
            renderItem={({ item }) => (
                <TouchableOpacity style={styles.card} onPress={() => router.push({ pathname: "/ilan-detay/[id]", params: { id: item.id } })}>
                    <Image source={getImageSource(item.fotografUrl)} style={styles.cardImage} />
                    <View style={styles.cardContent}>
                        <Text style={styles.price}>{item.urunAdi}</Text> 
                        <Text style={styles.konum}>📍 {item.kullanici?.universite || "Kampüs"}</Text>
                    </View>
                </TouchableOpacity>
            )}
            columnWrapperStyle={{ justifyContent: 'space-between', paddingHorizontal: 15 }} 
            ListEmptyComponent={<Text style={{textAlign:'center', marginTop:20}}>İlan bulunamadı.</Text>}
        />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fixedHeader: { padding: 20, paddingTop: 10, backgroundColor: '#fff', borderBottomWidth: 1, borderColor: '#f0f0f0' },

  headerTopRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  logoImage: { width: 70, height: 70, resizeMode: 'contain' },
  headerTextContainer: { marginLeft: 12, justifyContent: 'center', flex: 1 },

  logoText: { fontSize: 22, fontWeight: 'bold', color: '#27255E', lineHeight: 26 },
  badge: { fontSize: 13, color: '#555', backgroundColor:'#f8f9fa', paddingHorizontal:10, paddingVertical:4, borderRadius:12, marginTop: 4, alignSelf: 'flex-start', overflow: 'hidden' },
  searchBar: { backgroundColor: '#f1f1f1', padding: 10, borderRadius: 10, marginTop:10 },
  bannerContainer: { height: 160, marginVertical: 15 },
  bannerWrapper: { width: width - 40, height: 160, marginHorizontal: 15, borderRadius: 15, overflow: 'hidden' },
  bannerImage: { width: '100%', height: '100%' },
  bannerOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(0,0,0,0.5)', padding: 10 },
  bannerTitle: { color: '#fff', fontWeight: 'bold' },
  katBtn: { padding:8, paddingHorizontal:15, backgroundColor:'#fff', borderWidth:1, borderColor:'#ddd', borderRadius:20, marginRight:10 },
  activeKatBtn: { backgroundColor:'#5cb2d6ff', borderColor:'#5cb2d6ff' },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginLeft: 15, marginBottom: 10 },
  card: { backgroundColor: '#fff', width: (width / 2) - 22, borderRadius: 10, marginBottom: 15, elevation: 3 },
  cardImage: { width: '100%', height: 120, borderTopLeftRadius: 10, borderTopRightRadius: 10, resizeMode: 'cover' },
  cardContent: { padding: 10 },
  price: { fontWeight: 'bold', fontSize: 14 },
  konum: { fontSize: 10, color: '#999', marginTop: 5 }
});