// ChatApp/src/screens/ChatScreen.tsx
import React, { useEffect, useState, useLayoutEffect } from "react";
import {
  View, Text, TextInput, Button, FlatList, StyleSheet, KeyboardAvoidingView, Platform, Alert
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../App";
import { 
    addDoc, serverTimestamp, query, orderBy, onSnapshot, 
    messagesCollection, signOut, auth
} from "../firebase";
import { Timestamp } from "firebase/firestore";

type MessageType = { id: string; text: string; user: string; createdAt: Timestamp | null; };
type Props = NativeStackScreenProps<RootStackParamList, "Chat">;

export default function ChatScreen({ route, navigation }: Props) {
  // Ambil username dari parameter rute (dapat berasal dari Login atau Auto-Login)
  const name = route.params?.name || 'User'; 
  
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<MessageType[]>([]);

  // Tambahkan tombol Logout di header
  useLayoutEffect(() => {
    navigation.setOptions({
        headerRight: () => (
            <Button onPress={handleLogout} title="Keluar" color="#FF0000" />
        ),
    });
  }, [navigation]);

  const handleLogout = async () => {
      try {
          await signOut(auth);
          // Firebase Auth akan secara otomatis memicu App.tsx untuk kembali ke LoginScreen
      } catch (error: any) {
          Alert.alert("Error Logout", error.message);
      }
  };


  // Real-time listener ke Firestore
  useEffect(() => {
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
    if (!message.trim()) return;
    await addDoc(messagesCollection, { text: message, user: name, createdAt: serverTimestamp(), });
    setMessage("");
  };

  const renderItem = ({ item }: { item: MessageType }) => {
    const isMyMessage = item.user === name;
    return (
      <View style={[styles.msgBox, isMyMessage ? styles.myMsg : styles.otherMsg]}>
        {!isMyMessage && <Text style={styles.sender}>{item.user}</Text>}
        <Text>{item.text}</Text>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
    >
      <FlatList 
        data={messages} 
        keyExtractor={(item) => item.id} 
        renderItem={renderItem} 
        contentContainerStyle={{ padding: 10 }} 
      />
      
      {/* Input Row */}
      <View style={styles.inputRow}>
        <TextInput 
          style={styles.input} 
          placeholder="Ketik pesan..." 
          value={message} 
          onChangeText={setMessage} 
          onSubmitEditing={sendMessage} 
        />
        <Button title="Kirim" onPress={sendMessage} disabled={!message.trim()} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
 msgBox: { padding: 10, marginVertical: 6, borderRadius: 6, maxWidth: "80%", elevation: 3, },
 myMsg: { backgroundColor: "#d1f0ff", alignSelf: "flex-end", },
 otherMsg: { backgroundColor: "#eee", alignSelf: "flex-start", },
 sender: { fontWeight: "bold", marginBottom: 2, fontSize: 12, color: "#444" },
 inputRow: { flexDirection: "row", padding: 10, borderTopWidth: 1, borderColor: "#ccc", backgroundColor: "#fff", },
 input: { flex: 1, borderWidth: 1, marginRight: 10, padding: 8, borderRadius: 6, borderColor: "#ddd", },
});