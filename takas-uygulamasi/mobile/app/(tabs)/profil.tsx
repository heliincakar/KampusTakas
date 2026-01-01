import React, { useState, useCallback } from 'react';
// 👇 Alert BURAYA EKLENDİ (Artık hata vermeyecek)
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Image, ActivityIndicator, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

// 👇 NGROK LİNKİNİ GÜNCELLEMEYİ UNUTMA
const API_URL = "https://piquantly-unplodding-junko.ngrok-free.dev"; 

export default function ProfileScreen() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [benimIlanlarim, setBenimIlanlarim] = useState([]);
  const [yukleniyor, setYukleniyor] = useState(true);

  useFocusEffect(
    useCallback(() => {
      profilVerileriniGetir();
    }, [])
  );

  const profilVerileriniGetir = async () => {
    setYukleniyor(true);
    try {
      const token = await AsyncStorage.getItem('userToken');
      if(!token) return;

      const headers: any = { 'Authorization': token || '' };

      const profilRes = await fetch(`${API_URL}/api/kullanici/profil`, { headers });
      if (profilRes.ok) {
          const profilData = await profilRes.json();
          setUser(profilData);
          await AsyncStorage.setItem('user', JSON.stringify(profilData));
      }

      const ilanRes = await fetch(`${API_URL}/api/ilanlar/benim`, { headers });
      if (ilanRes.ok) {
          const ilanData = await ilanRes.json();
          setBenimIlanlarim(ilanData);
      }

    } catch (e) {
      console.error(e);
    } finally {
      setYukleniyor(false);
    }
  };

  const cikisYap = async () => {
    Alert.alert(
      "Çıkış Yap",
      "Uygulamadan çıkmak istediğine emin misin?",
      [
        { text: "Vazgeç", style: "cancel" },
        { 
          text: "Çıkış Yap", 
          style: "destructive", 
          onPress: async () => {
            try {
              // 1. Önce Ekrandaki Görüntüyü Temizle (Kullanıcı gittiğini görsün)
              setUser(null);
              setBenimIlanlarim([]);

              // 2. Hafızayı Temizle
              await AsyncStorage.clear();
              
              // 3. Giriş Ekranına Yönlendir (Artık ismi 'giris')
              router.replace('/giris'); 
            } catch (error) {
              console.error("Çıkış hatası:", error);
              router.replace('/giris');
            }
          }
        }
      ]
    );
  };

  const getImageSource = (url: string) => {
      if (!url) return { uri: 'https://via.placeholder.com/150' };
      if (url.startsWith('data:') || url.startsWith('http')) return { uri: url };
      return { uri: `${API_URL}/uploads/${url}` };
  };

  return (
    <SafeAreaView style={{flex: 1, backgroundColor: '#f8f9fa'}}>
      <View style={styles.container}>
        <View style={styles.header}>
            <View style={styles.avatar}>
                <Text style={styles.avatarHarf}>{user?.adSoyad?.charAt(0).toUpperCase() || "U"}</Text>
            </View>
            <Text style={styles.adSoyad}>{user?.adSoyad || "İsimsiz"}</Text>
            <Text style={styles.mail}>{user?.kullaniciAdi}</Text>
            <Text style={styles.uniBadge}>🏛️ {user?.universite || "Üniversite Yok"}</Text>
            
            <View style={{flexDirection:'row', marginTop:15, gap:10}}>
                <TouchableOpacity style={styles.btn} onPress={() => router.push('/profil-duzenle')}>
                    <Text style={styles.btnText}>Düzenle</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.btn, {backgroundColor:'#ffecec'}]} onPress={cikisYap}>
                    <Text style={[styles.btnText, {color:'red'}]}>Çıkış</Text>
                </TouchableOpacity>
            </View>
        </View>

        <Text style={styles.altBaslik}>İlanlarım ({benimIlanlarim.length})</Text>

        {yukleniyor ? <ActivityIndicator color="#5cb2d6ff" style={{marginTop: 20}}/> : (
            <FlatList
            data={benimIlanlarim}
            keyExtractor={(item: any) => item.id.toString()}
            contentContainerStyle={{paddingBottom:50}}
            renderItem={({ item }) => (
                <TouchableOpacity 
                    style={styles.ilanKart} 
                    onPress={() => router.push({ pathname: "/ilan-duzenle/[id]", params: { id: item.id } })}
                >
                    <Image source={getImageSource(item.fotografUrl)} style={styles.ilanResim} />
                    <View style={styles.ilanBilgi}>
                        <Text style={styles.ilanAd}>{item.urunAdi}</Text>
                        <Text numberOfLines={1} style={{fontSize:12, color:'#666'}}>{item.aciklama}</Text>
                        <View style={{flexDirection:'row', justifyContent:'space-between', alignItems:'center', marginTop:5}}>
                            {item.onayli ? 
                                <Text style={{color:'green', fontSize:10, fontWeight:'bold'}}>✅ Yayında</Text> : 
                                <Text style={{color:'orange', fontSize:10, fontWeight:'bold'}}>⏳ Onay Bekliyor</Text>
                            }
                            <Text style={{fontSize:12, color:'#5cb2d6ff'}}>✏ Düzenle</Text>
                        </View>
                    </View>
                </TouchableOpacity>
            )}
            ListEmptyComponent={<Text style={{textAlign:'center', marginTop:20, color:'#999'}}>Henüz ilan eklemedin.</Text>}
            />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  header: { alignItems: 'center', padding: 20, backgroundColor: '#fff', borderBottomWidth: 1, borderColor: '#eee' },
  avatar: { width: 70, height: 70, borderRadius: 35, backgroundColor: '#5cb2d6ff', justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  avatarHarf: { fontSize: 30, color: '#fff', fontWeight: 'bold' },
  adSoyad: { fontSize: 18, fontWeight: 'bold' },
  mail: { fontSize: 12, color:'#666', marginBottom:5 },
  uniBadge: { fontSize: 12, color: '#555', backgroundColor:'#eee', padding:5, borderRadius:5 },
  btn: { backgroundColor: '#f0f0f0', paddingVertical: 8, paddingHorizontal: 20, borderRadius: 20 },
  btnText: { color: '#333', fontWeight: '600' },
  altBaslik: { fontSize: 18, fontWeight: 'bold', margin: 15, color: '#333' },
  ilanKart: { flexDirection: 'row', backgroundColor: '#fff', marginHorizontal: 15, marginBottom: 10, padding: 10, borderRadius: 10, elevation: 2 },
  ilanResim: { width: 60, height: 60, borderRadius: 8, marginRight: 15, backgroundColor:'#eee' },
  ilanBilgi: { flex: 1, justifyContent: 'center' },
  ilanAd: { fontWeight: 'bold', fontSize: 16 }
});