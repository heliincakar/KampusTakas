import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image, Alert, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';

// 👇 NGROK LİNKİNİ KONTROL ET
const API_URL = "https://piquantly-unplodding-junko.ngrok-free.dev"; 

export default function LoginScreen() {
  const router = useRouter();
  const [kullaniciAdi, setKullaniciAdi] = useState('');
  const [sifre, setSifre] = useState('');
  const [yukleniyor, setYukleniyor] = useState(false);

  const girisYap = async () => {
    if (!kullaniciAdi || !sifre) {
      Alert.alert("Hata", "Lütfen bilgileri doldurun.");
      return;
    }

    setYukleniyor(true);
    try {
      const response = await fetch(`${API_URL}/api/auth/giris`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kullaniciAdi, sifre })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        const token = btoa(`${kullaniciAdi}:${sifre}`);
        await AsyncStorage.setItem('userToken', `Basic ${token}`);
        await AsyncStorage.setItem('user', JSON.stringify({
            kullaniciAdi: data.kullaniciAdi,
            rol: data.rol,
            universite: data.universite || "Kampüs", 
            adSoyad: data.adSoyad || kullaniciAdi 
        }));

        Alert.alert("Başarılı", "Giriş yapıldı!");
        router.replace('/(tabs)'); 
      } else {
        Alert.alert("Hata", data.message || "Giriş başarısız.");
      }
    } catch (error) {
      console.error(error);
      Alert.alert("Bağlantı Hatası", "Sunucuya ulaşılamadı.");
    } finally {
      setYukleniyor(false);
    }
  };

  return (
    <View style={styles.container}>
      
      {/* 👇 LOGO KISMI GÜNCELLENDİ 👇 */}
      {/* require('../assets/app-logo.png') dosya yoluna dikkat! */}
      <Image 
        source={require('../assets/images/app-logo.png')} 
        style={styles.logoImage} 
      />
      
      <Text style={styles.title}>Kampüs Takas</Text>
      <Text style={styles.subtitle}>Öğrenci Girişi</Text>

      <TextInput 
        style={styles.input} 
        placeholder="Okul E-postası (.edu.tr)" 
        value={kullaniciAdi}
        onChangeText={setKullaniciAdi}
        autoCapitalize="none"
      />
      
      <TextInput 
        style={styles.input} 
        placeholder="Şifre" 
        value={sifre}
        onChangeText={setSifre}
        secureTextEntry
      />

      <TouchableOpacity style={styles.btn} onPress={girisYap} disabled={yukleniyor}>
        {yukleniyor ? <ActivityIndicator color="#fff"/> : <Text style={styles.btnText}>Giriş Yap</Text>}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.push('/register')} style={{marginTop:20}}>
        <Text style={{color:'#5cb2d6ff'}}>Hesabın yok mu? Kayıt Ol</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20, backgroundColor: '#fff' },
  
  // ✅ İŞTE EKSİK OLAN STİL BUYDU:
  logoImage: { width: 120, height: 120, resizeMode: 'contain', marginBottom: 20 },

  title: { fontSize: 32, fontWeight: 'bold', color: '#5cb2d6ff', marginBottom: 5 },
  subtitle: { fontSize: 16, color: '#666', marginBottom: 30 },
  input: { width: '100%', height: 50, borderWidth: 1, borderColor: '#ddd', borderRadius: 10, paddingHorizontal: 15, marginBottom: 15, backgroundColor: '#f9f9f9' },
  btn: { width: '100%', height: 50, backgroundColor: '#5cb2d6ff', borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginTop: 10 },
  btnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
});