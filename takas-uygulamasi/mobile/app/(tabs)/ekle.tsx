import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image, Alert, ScrollView, ActivityIndicator } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

// 👇 YENİ NGROK LİNKİ
const API_URL = "https://piquantly-unplodding-junko.ngrok-free.dev"; 

export default function IlanVerScreen() {
  const router = useRouter();
  const [urunAdi, setUrunAdi] = useState('');
  const [aciklama, setAciklama] = useState('');
  const [kategoriAdi, setKategoriAdi] = useState('Elektronik');
  const [image, setImage] = useState<string | null>(null);
  const [yukleniyor, setYukleniyor] = useState(false);

  const kategoriler = ["Elektronik", "Kitap", "Ev Eşyası", "Giyim", "Diğer"];

  const resimSec = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.5,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const ilaniKaydet = async () => {
    if (!urunAdi || !aciklama) {
      Alert.alert("Hata", "Lütfen bilgileri doldurun.");
      return;
    }

    setYukleniyor(true);
    try {
      const token = await AsyncStorage.getItem('userToken');
      
      const formData = new FormData();
      formData.append('urunAdi', urunAdi);
      formData.append('aciklama', aciklama);
      formData.append('kategoriAdi', kategoriAdi);

      if (image) {
        // Dosya uzantısını al
        const uriParts = image.split('.');
        const fileType = uriParts[uriParts.length - 1];

        // @ts-ignore
        formData.append('fotograf', {
          uri: image,
          name: `photo.${fileType}`,
          type: `image/${fileType}`, // örn: image/jpeg
        });
      }

      const response = await fetch(`${API_URL}/api/ilanlar/ekle`, {
        method: 'POST',
        headers: {
          'Authorization': token || '',
          // Content-Type'ı ekleme, FormData otomatik yapar!
        },
        body: formData
      });

      if (response.ok) {
        Alert.alert("Başarılı", "İlan eklendi! (Onay bekliyor)");
        setUrunAdi(''); setAciklama(''); setImage(null);
        router.push('/(tabs)');
      } else {
        // Hata metnini okumaya çalış
        const errorText = await response.text();
        console.log("Hata:", errorText);
        Alert.alert("Hata", "Eklenemedi. Lütfen tekrar deneyin.");
      }
    } catch (error) {
      Alert.alert("Hata", "Bağlantı hatası.");
    } finally {
      setYukleniyor(false);
    }
  };

  return (
    <View style={{flex:1, backgroundColor:'#fff'}}>
        <ScrollView contentContainerStyle={{padding: 20, paddingBottom: 150}}>
            <Text style={styles.header}>İlan Ver</Text>

            <TouchableOpacity style={styles.imageBox} onPress={resimSec}>
                {image ? <Image source={{ uri: image }} style={styles.img} /> : <Text>📷 Fotoğraf Ekle</Text>}
            </TouchableOpacity>

            <Text style={styles.label}>Başlık</Text>
            <TextInput style={styles.input} value={urunAdi} onChangeText={setUrunAdi} placeholder="Ürün adı..." />

            <Text style={styles.label}>Kategori</Text>
            <View style={{flexDirection:'row', flexWrap:'wrap', marginBottom:15}}>
                {kategoriler.map(kat => (
                    <TouchableOpacity key={kat} style={[styles.kat, kategoriAdi===kat && styles.activeKat]} onPress={()=>setKategoriAdi(kat)}>
                        <Text style={{color: kategoriAdi===kat?'#fff':'#333'}}>{kat}</Text>
                    </TouchableOpacity>
                ))}
            </View>

            <Text style={styles.label}>Açıklama</Text>
            <TextInput style={[styles.input, {height:100}]} value={aciklama} onChangeText={setAciklama} multiline placeholder="Detaylar..." />

            <TouchableOpacity style={styles.btn} onPress={ilaniKaydet} disabled={yukleniyor}>
                {yukleniyor ? <ActivityIndicator color="#fff"/> : <Text style={styles.btnText}>Yayınla</Text>}
            </TouchableOpacity>
        </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, marginTop:40 },
  imageBox: { height: 200, backgroundColor:'#f0f0f0', borderRadius:10, justifyContent:'center', alignItems:'center', marginBottom:20 },
  img: { width:'100%', height:'100%', borderRadius:10 },
  label: { fontWeight:'bold', marginBottom:5 },
  input: { borderWidth:1, borderColor:'#ddd', padding:10, borderRadius:8, marginBottom:15, backgroundColor:'#f9f9f9' },
  kat: { padding:8, backgroundColor:'#eee', borderRadius:20, marginRight:8, marginBottom:8 },
  activeKat: { backgroundColor:'#5cb2d6ff' },
  btn: { backgroundColor:'#5cb2d6ff', padding:15, borderRadius:10, alignItems:'center', marginTop:10 },
  btnText: { color:'#fff', fontWeight:'bold', fontSize:16 }
});