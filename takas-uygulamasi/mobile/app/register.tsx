import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';

// 👇 BURAYA NGROK LİNKİNİ YAPIŞTIR
const API_URL = "https://piquantly-unplodding-junko.ngrok-free.dev"; 

export default function RegisterScreen() {
  const router = useRouter();
  const [adSoyad, setAdSoyad] = useState('');
  const [kullaniciAdi, setKullaniciAdi] = useState('');
  const [sifre, setSifre] = useState('');
  const [universite, setUniversite] = useState('');
  const [yukleniyor, setYukleniyor] = useState(false);

  const kayitOl = async () => {
    if (!adSoyad || !kullaniciAdi || !sifre || !universite) {
      Alert.alert("Hata", "Lütfen tüm alanları doldurun.");
      return;
    }

    setYukleniyor(true);
    try {
      const response = await fetch(`${API_URL}/api/auth/kayit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            adSoyad,
            kullaniciAdi, // Backend bunu email olarak kullanıyor
            sifre,
            universite
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        Alert.alert("Başarılı", "Kayıt oldunuz! Şimdi giriş yapabilirsiniz.");
        router.replace('/giris');
      } else {
        Alert.alert("Hata", data.message || "Kayıt başarısız.");
      }
    } catch (error) {
      Alert.alert("Hata", "Sunucuya bağlanılamadı.");
    } finally {
      setYukleniyor(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Kayıt Ol</Text>
      <Text style={styles.subtitle}>Kampüs Takas'a Katıl</Text>

      <TextInput style={styles.input} placeholder="Ad Soyad" value={adSoyad} onChangeText={setAdSoyad} />
      <TextInput style={styles.input} placeholder="Okul E-postası (.edu.tr)" value={kullaniciAdi} onChangeText={setKullaniciAdi} autoCapitalize="none" />
      <TextInput style={styles.input} placeholder="Üniversite" value={universite} onChangeText={setUniversite} />
      <TextInput style={styles.input} placeholder="Şifre" value={sifre} onChangeText={setSifre} secureTextEntry />

      <TouchableOpacity style={styles.btn} onPress={kayitOl} disabled={yukleniyor}>
        {yukleniyor ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Hesap Oluştur</Text>}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.back()} style={{marginTop:20}}>
        <Text style={{color:'#5cb2d6ff'}}>Zaten hesabın var mı? Giriş Yap</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 20, backgroundColor: '#fff' },
  title: { fontSize: 32, fontWeight: 'bold', color: '#5cb2d6ff', marginBottom: 5 },
  subtitle: { fontSize: 16, color: '#666', marginBottom: 30 },
  input: { width: '100%', height: 50, borderWidth: 1, borderColor: '#ddd', borderRadius: 10, paddingHorizontal: 15, marginBottom: 15, backgroundColor: '#f9f9f9' },
  btn: { width: '100%', height: 50, backgroundColor: '#5cb2d6ff', borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginTop: 10 },
  btnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
});