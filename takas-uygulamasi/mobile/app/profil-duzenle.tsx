import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';

const API_URL = "https://piquantly-unplodding-junko.ngrok-free.dev"; 

export default function ProfilDuzenleScreen() {
  const router = useRouter();
  const [adSoyad, setAdSoyad] = useState('');
  const [email, setEmail] = useState(''); // Değiştirilemez (Görsel amaçlı)
  const [universite, setUniversite] = useState('');
  const [sifre, setSifre] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    verileriGetir();
  }, []);

  const verileriGetir = async () => {
    try {
      const jsonValue = await AsyncStorage.getItem('user');
      if (jsonValue != null) {
        const user = JSON.parse(jsonValue);
        setAdSoyad(user.adSoyad || '');
        setEmail(user.kullaniciAdi || '');
        setUniversite(user.universite || '');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const kaydet = async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('userToken');
      
      const payload = {
        adSoyad: adSoyad,
        sifre: sifre // Boşsa sunucu değiştirmeyecek
      };

      const response = await fetch(`${API_URL}/api/kullanici/guncelle`, {
        method: 'PUT',
        headers: {
          'Authorization': token || '',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        const data = await response.json();
        // Güncel kullanıcıyı telefona kaydet
        await AsyncStorage.setItem('user', JSON.stringify(data.user));
        Alert.alert("Başarılı", "Profiliniz güncellendi!");
        router.back();
      } else {
        Alert.alert("Hata", "Güncelleme başarısız.");
      }
    } catch (error) {
      Alert.alert("Hata", "Bağlantı hatası.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Profili Düzenle</Text>

      <Text style={styles.label}>Ad Soyad</Text>
      <TextInput style={styles.input} value={adSoyad} onChangeText={setAdSoyad} />

      <Text style={styles.label}>Okul Maili (Değiştirilemez)</Text>
      <TextInput style={[styles.input, {backgroundColor:'#eee', color:'#999'}]} value={email} editable={false} />

      <Text style={styles.label}>Üniversite (Değiştirilemez)</Text>
      <TextInput style={[styles.input, {backgroundColor:'#eee', color:'#999'}]} value={universite} editable={false} />

      <Text style={styles.label}>Yeni Şifre (Değiştirmek istemiyorsanız boş bırakın)</Text>
      <TextInput 
        style={styles.input} 
        value={sifre} 
        onChangeText={setSifre} 
        placeholder="******" 
        secureTextEntry
      />

      <TouchableOpacity style={styles.btn} onPress={kaydet} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Kaydet</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 20 },
  header: { fontSize: 24, fontWeight: 'bold', marginVertical: 30, textAlign: 'center', color: '#333' },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 5, color: '#555' },
  input: { backgroundColor: '#f9f9f9', borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, marginBottom: 20, fontSize: 16 },
  btn: { backgroundColor: '#5cb2d6ff', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});