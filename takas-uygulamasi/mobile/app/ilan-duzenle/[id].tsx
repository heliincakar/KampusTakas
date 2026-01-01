import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image, Alert, ScrollView, ActivityIndicator } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter, useLocalSearchParams } from 'expo-router';

// 👇 NGROK GÜNCELLE
const API_URL = "https://piquantly-unplodding-junko.ngrok-free.dev"; 

export default function IlanDuzenleScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  
  const [urunAdi, setUrunAdi] = useState('');
  const [aciklama, setAciklama] = useState('');
  const [kategoriAdi, setKategoriAdi] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const kategoriler = ["Elektronik", "Kitap & Ders Notu", "Ev Eşyası", "Giyim", "Diğer"];

  useEffect(() => { verileriGetir(); }, []);

  const verileriGetir = async () => {
    try {
        const token = await AsyncStorage.getItem('userToken');
        const res = await fetch(`${API_URL}/api/ilanlar/${id}`, { headers: { 'Authorization': token || '' } });
        const data = await res.json();
        setUrunAdi(data.ilan.urunAdi);
        setAciklama(data.ilan.aciklama);
        setKategoriAdi(data.ilan.kategori?.ad || "Diğer");
        
        let imgUrl = data.ilan.fotografUrl;
        if(imgUrl && !imgUrl.startsWith('data:') && !imgUrl.startsWith('http')) imgUrl = `${API_URL}/uploads/${imgUrl}`;
        setImage(imgUrl);
    } catch (e) { Alert.alert("Hata", "Bilgiler alınamadı"); }
  };

  const resimSec = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, aspect: [4, 3], quality: 0.5,
    });
    if (!result.canceled) setImage(result.assets[0].uri);
  };

  const guncelle = async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('userToken');
      const formData = new FormData();
      formData.append('urunAdi', urunAdi);
      formData.append('aciklama', aciklama);
      formData.append('kategoriAdi', kategoriAdi);

      if (image && image.startsWith('file:')) {
        const filename = image.split('/').pop();
        const match = /\.(\w+)$/.exec(filename || '');
        const type = match ? `image/${match[1]}` : `image/jpeg`;
        // @ts-ignore
        formData.append('fotograf', { uri: image, name: filename, type });
      }

      const response = await fetch(`${API_URL}/api/ilanlar/${id}`, {
        method: 'PUT',
        headers: { 'Authorization': token || '' },
        body: formData
      });

      if (response.ok) {
        Alert.alert("Başarılı", "İlan güncellendi.");
        router.push('/(tabs)/profil');
      } else { Alert.alert("Hata", "Güncellenemedi."); }
    } catch (error) { Alert.alert("Hata", "Bağlantı sorunu."); } finally { setLoading(false); }
  };

  const sil = async () => {
    Alert.alert("Sil", "Emin misin?", [
        { text: "Vazgeç" },
        { text: "Sil", style: 'destructive', onPress: async () => {
            const token = await AsyncStorage.getItem('userToken');
            const res = await fetch(`${API_URL}/api/ilanlar/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': token || '' }
            });
            if(res.ok) { Alert.alert("Tamam", "Silindi."); router.push('/(tabs)/profil'); }
        }}
    ]);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>İlanı Düzenle</Text>
      <TouchableOpacity style={styles.imgBox} onPress={resimSec}>
        {image ? <Image source={{ uri: image }} style={styles.img} /> : <Text>Resim Seç</Text>}
      </TouchableOpacity>
      <TextInput style={styles.input} value={urunAdi} onChangeText={setUrunAdi} placeholder="Başlık" />
      <View style={{flexDirection:'row', flexWrap:'wrap', marginBottom:15}}>
        {kategoriler.map(kat => (
            <TouchableOpacity key={kat} style={[styles.kat, kategoriAdi===kat && styles.activeKat]} onPress={()=>setKategoriAdi(kat)}>
                <Text style={{color: kategoriAdi===kat?'#fff':'#333'}}>{kat}</Text>
            </TouchableOpacity>
        ))}
      </View>
      <TextInput style={[styles.input, {height:100}]} multiline value={aciklama} onChangeText={setAciklama} placeholder="Açıklama" />
      <TouchableOpacity style={styles.btn} onPress={guncelle} disabled={loading}><Text style={styles.btnText}>Güncelle</Text></TouchableOpacity>
      <TouchableOpacity style={[styles.btn, {backgroundColor:'#ffecec', marginTop:15}]} onPress={sil}><Text style={[styles.btnText, {color:'red'}]}>Sil</Text></TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor:'#fff', flexGrow:1 },
  header: { fontSize: 24, fontWeight: 'bold', marginVertical: 20, textAlign:'center' },
  imgBox: { height: 200, backgroundColor: '#f0f0f0', borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  img: { width: '100%', height: '100%', borderRadius: 10 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 10, marginBottom: 15, backgroundColor:'#f9f9f9' },
  kat: { padding:8, backgroundColor:'#eee', borderRadius:20, marginRight:8, marginBottom:8 },
  activeKat: { backgroundColor:'#5cb2d6ff' },
  btn: { backgroundColor: '#5cb2d6ff', padding: 15, borderRadius: 10, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});