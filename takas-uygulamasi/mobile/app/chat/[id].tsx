import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

// 👇 NGROK LİNKİNİ GÜNCELLE
const API_URL = "https://piquantly-unplodding-junko.ngrok-free.dev"; 

export default function ChatScreen() {
  const { id, aliciId, baslik } = useLocalSearchParams(); 
  const router = useRouter();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [myId, setMyId] = useState<number | null>(null);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    // Sayfa açılınca önce kimliğimizi öğrenelim
    fetchMyIdentity();
    
    // Mesajları çek ve her 3 saniyede bir yenile
    fetchMessages();
    const interval = setInterval(fetchMessages, 3000); 
    return () => clearInterval(interval);
  }, []);

  // 1. KENDİ ID'MİZİ ÖĞRENME (Tek sefer çalışır)
  const fetchMyIdentity = async () => {
    try {
        const token = await AsyncStorage.getItem('userToken');
        if (!token) return;

        // Header formatı kesinlikle 'Basic ...' olmalı
        const headers: any = { 'Authorization': token };

        const profilRes = await fetch(`${API_URL}/api/kullanici/profil`, { headers });
        if (profilRes.ok) {
            const profilData = await profilRes.json();
            setMyId(profilData.id);
        } else {
            console.log("Profil çekilemedi Status:", profilRes.status);
        }
    } catch (e) {
        console.error("Profil hatası:", e);
    }
  };

  // 2. MESAJLARI ÇEKME
  const fetchMessages = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      if (!token) return;

      const headers: any = { 'Authorization': token };
      
      const targetId = Number(aliciId);
      
      const response = await fetch(`${API_URL}/api/mesajlar/sohbet?ilanId=${id}&karsiTarafId=${targetId}`, { headers });
      
      if (response.ok) {
        const data = await response.json();
        // Tarihe göre sırala
        setMessages(data.sort((a:any, b:any) => new Date(a.tarih).getTime() - new Date(b.tarih).getTime()));
      } else {
        const errText = await response.text();
        console.log("Mesaj yükleme hatası:", response.status, errText);
      }
    } catch (error) {
      console.error("Bağlantı hatası:", error);
    }
  };

  const sendMessage = async () => {
    if (!text.trim()) return;

    try {
      const token = await AsyncStorage.getItem('userToken');
      const headers: any = { 
          'Authorization': token || '',
          'Content-Type': 'application/json'
      };

      const payload = {
        ilanId: Number(id),
        aliciId: Number(aliciId),
        icerik: text
      };

      const response = await fetch(`${API_URL}/api/mesajlar/gonder`, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        setText('');
        fetchMessages(); // Listeyi hemen yenile
        // Klavyeyi kapatma ki yazmaya devam edebilsin
      } else {
        Alert.alert("Hata", "Mesaj gönderilemedi.");
      }
    } catch (error) {
      console.error("Mesaj hatası:", error);
    }
  };

  return (
    <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"} 
        style={styles.container}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={{padding:5}}>
            <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <View style={{marginLeft: 15}}>
            <Text style={styles.headerTitle}>{baslik || "Sohbet"}</Text> 
            <Text style={styles.headerSub}>Mesajlaşma</Text>
        </View>
      </View>

      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item: any) => item.id.toString()}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
        contentContainerStyle={{ padding: 15, paddingBottom: 20 }}
        renderItem={({ item }) => (
          <View style={[
            styles.bubble, 
            // Eğer myId null ise veya eşleşmiyorsa karşı taraf kabul et
            (myId && item.gonderen.id === myId) ? styles.myBubble : styles.theirBubble
          ]}>
            <Text style={[
                styles.text,
                (myId && item.gonderen.id === myId) ? styles.myText : styles.theirText
            ]}>{item.icerik}</Text>
            
            <Text style={[
                styles.date,
                (myId && item.gonderen.id === myId) ? {color:'#eee'} : {color:'#999'}
            ]}>
                {new Date(item.tarih).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Text>
          </View>
        )}
        ListEmptyComponent={<Text style={{textAlign:'center', marginTop:50, color:'#999'}}>Henüz mesaj yok. İlk mesajı sen at!</Text>}
      />

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          value={text}
          onChangeText={setText}
          placeholder="Mesaj yaz..."
        />
        <TouchableOpacity onPress={sendMessage} style={styles.sendBtn}>
          <Ionicons name="send" size={20} color="#fff" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f2f2f2' },
  header: { 
    flexDirection:'row', alignItems:'center', 
    backgroundColor:'#fff', paddingTop: 50, paddingBottom:15, paddingHorizontal:15,
    borderBottomWidth:1, borderColor:'#ddd', elevation:2
  },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color:'#333' },
  headerSub: { fontSize: 12, color:'green' },
  
  bubble: { maxWidth: '80%', padding: 12, borderRadius: 15, marginBottom: 10 },
  myBubble: { alignSelf: 'flex-end', backgroundColor: '#5cb2d6ff', borderBottomRightRadius: 2 },
  theirBubble: { alignSelf: 'flex-start', backgroundColor: '#fff', borderBottomLeftRadius: 2 },
  
  text: { fontSize: 16 },
  myText: { color: '#fff' },
  theirText: { color: '#333' },
  
  date: { fontSize: 10, marginTop: 5, alignSelf:'flex-end' },

  inputContainer: { 
    flexDirection: 'row', 
    padding: 10, 
    paddingBottom: 30, 
    backgroundColor: '#fff', 
    alignItems: 'center',
    borderTopWidth:1, borderColor:'#eee' 
  },
  input: { flex: 1, backgroundColor: '#f9f9f9', borderRadius: 20, paddingHorizontal: 15, paddingVertical: 10, borderWidth:1, borderColor:'#eee', height: 45 },
  sendBtn: { marginLeft: 10, backgroundColor: '#5cb2d6ff', padding: 12, borderRadius: 25, alignItems:'center', justifyContent:'center' }
});