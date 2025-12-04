import React, { useEffect, useState } from "react";
import {
  View, Text, TextInput, Button, FlatList, StyleSheet, KeyboardAvoidingView, Platform, Alert, TouchableOpacity
} from "react-native";
import { useRouter } from "expo-router";
import { 
    addDoc, serverTimestamp, query, orderBy, onSnapshot, 
    messagesCollection, signOut, auth
} from "../src/firebase";
import { Timestamp } from "firebase/firestore";

type MessageType = { 
  id: string; 
  text: string; 
  user: string; 
  createdAt: Timestamp | null;
  replyTo?: { id: string; text: string; user: string; };
};

export default function ChatScreen() {
  const router = useRouter();
  const name = auth.currentUser?.displayName || 'User';
  
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<MessageType[]>([]);
  const [replyingTo, setReplyingTo] = useState<MessageType | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [lastMessageTime, setLastMessageTime] = useState(0);

  const handleLogout = async () => {
      try {
          await signOut(auth);
          router.replace('/');
      } catch (error: any) {
          Alert.alert("Error Logout", error.message);
      }
  };

  useEffect(() => {
    if (!auth.currentUser) {
      router.replace('/');
      return;
    }

    const q = query(messagesCollection, orderBy("createdAt", "asc"));
    const unsub = onSnapshot(q, (snapshot) => {
      const list: MessageType[] = [];
      snapshot.forEach((doc) => {
        list.push({ id: doc.id, ...(doc.data() as Omit<MessageType, 'id'>) } as MessageType);
      });
      setMessages(list);
    });
    return () => unsub();
  }, []);

  const sendMessage = async () => {
    const trimmedMessage = message.trim();
    
    // Validasi pesan kosong
    if (!trimmedMessage) {
      Alert.alert("Pesan Kosong", "Mohon ketik pesan terlebih dahulu.");
      return;
    }
    
    // Validasi panjang minimum
    if (trimmedMessage.length < 1) {
      Alert.alert("Pesan Terlalu Pendek", "Pesan minimal 1 karakter.");
      return;
    }
    
    // Validasi panjang maksimum (sudah ada maxLength di input, tapi double check)
    if (trimmedMessage.length > 500) {
      Alert.alert("Pesan Terlalu Panjang", "Pesan maksimal 500 karakter.");
      return;
    }
    
    // Rate limiting: maksimal 1 pesan per 2 detik
    const now = Date.now();
    if (now - lastMessageTime < 2000) {
      Alert.alert("Terlalu Cepat", "Mohon tunggu 2 detik sebelum mengirim pesan lagi.");
      return;
    }
    
    // Cegah spam saat mengirim
    if (isSending) {
      return;
    }
    
    setIsSending(true);
    
    try {
      // Sanitasi text: hilangkan karakter berbahaya
      const sanitizedText = trimmedMessage
        .replace(/<script[^>]*>.*?<\/script>/gi, '') // Remove script tags
        .replace(/<[^>]+>/g, '') // Remove HTML tags
        .slice(0, 500); // Extra safety trim
      
      const messageData: any = { 
        text: sanitizedText, 
        user: name, 
        createdAt: serverTimestamp(),
      };
      
      if (replyingTo) {
        messageData.replyTo = {
          id: replyingTo.id,
          text: replyingTo.text.slice(0, 200), // Limit reply text
          user: replyingTo.user
        };
      }
      
      await addDoc(messagesCollection, messageData);
      setMessage("");
      setReplyingTo(null);
      setLastMessageTime(now);
    } catch (error: any) {
      Alert.alert("Error Mengirim Pesan", error.message);
    } finally {
      setIsSending(false);
    }
  };

  const renderItem = ({ item }: { item: MessageType }) => {
    const isMyMessage = item.user === name;
    return (
      <TouchableOpacity 
        onLongPress={() => setReplyingTo(item)}
        activeOpacity={0.7}
      >
        <View style={[styles.msgBox, isMyMessage ? styles.myMsg : styles.otherMsg]}>
          {!isMyMessage && <Text style={styles.sender}>{item.user}</Text>}
          
          {item.replyTo && (
            <View style={styles.replyBox}>
              <Text style={styles.replyUser}>{item.replyTo.user}</Text>
              <Text style={styles.replyText} numberOfLines={1}>{item.replyTo.text}</Text>
            </View>
          )}
          
          <Text>{item.text}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Chat Room</Text>
        <Button onPress={handleLogout} title="Keluar" color="#FF0000" />
      </View>
      
      <FlatList 
        data={messages} 
        keyExtractor={(item) => item.id} 
        renderItem={renderItem} 
        contentContainerStyle={{ padding: 10 }} 
      />
      
      {replyingTo && (
        <View style={styles.replyPreview}>
          <View style={{ flex: 1 }}>
            <Text style={styles.replyPreviewLabel}>Membalas {replyingTo.user}</Text>
            <Text style={styles.replyPreviewText} numberOfLines={1}>{replyingTo.text}</Text>
          </View>
          <Button title="✕" onPress={() => setReplyingTo(null)} color="#999" />
        </View>
      )}
      
      <View style={styles.inputRow}>
        <TextInput 
          style={styles.input} 
          placeholder={replyingTo ? "Balas pesan..." : "Ketik pesan..."} 
          value={message} 
          onChangeText={setMessage} 
          onSubmitEditing={sendMessage}
          maxLength={500}
          multiline
          numberOfLines={1}
        />
        <Button title={isSending ? "Mengirim..." : "Kirim"} onPress={sendMessage} disabled={!message.trim() || isSending} />
      </View>
      
      <Text style={styles.charCount}>{message.length}/500</Text>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
 header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 10, backgroundColor: '#f4511e' },
 headerTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
 msgBox: { padding: 10, marginVertical: 6, borderRadius: 6, maxWidth: "80%", elevation: 3, },
 myMsg: { backgroundColor: "#d1f0ff", alignSelf: "flex-end", },
 otherMsg: { backgroundColor: "#eee", alignSelf: "flex-start", },
 sender: { fontWeight: "bold", marginBottom: 2, fontSize: 12, color: "#444" },
 replyBox: { 
   backgroundColor: 'rgba(0,0,0,0.05)', 
   borderLeftWidth: 3, 
   borderLeftColor: '#f4511e', 
   padding: 6, 
   marginBottom: 6, 
   borderRadius: 4 
 },
 replyUser: { fontWeight: 'bold', fontSize: 11, color: '#f4511e' },
 replyText: { fontSize: 12, color: '#666', fontStyle: 'italic' },
 replyPreview: { 
   flexDirection: 'row', 
   alignItems: 'center', 
   padding: 10, 
   backgroundColor: '#fff3cd', 
   borderTopWidth: 1, 
   borderColor: '#ccc' 
 },
 replyPreviewLabel: { fontWeight: 'bold', fontSize: 12, color: '#f4511e' },
 replyPreviewText: { fontSize: 12, color: '#666', marginTop: 2 },
 inputRow: { flexDirection: "row", padding: 10, borderTopWidth: 1, borderColor: "#ccc", backgroundColor: "#fff", alignItems: 'center' },
 input: { flex: 1, borderWidth: 1, marginRight: 10, padding: 8, borderRadius: 6, borderColor: "#ddd", maxHeight: 100 },
 charCount: { fontSize: 10, color: '#999', textAlign: 'right', paddingRight: 10, paddingBottom: 5, backgroundColor: '#fff' },
});
