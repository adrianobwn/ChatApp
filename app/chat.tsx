import React, { useEffect, useState, useRef } from "react";
import {
  View, Text, StyleSheet, Alert, TouchableOpacity, StatusBar, FlatList, Platform, KeyboardAvoidingView
} from "react-native";
import { useRouter } from "expo-router";
import { MaterialIcons } from '@expo/vector-icons';
import {
    addDoc, serverTimestamp, query, orderBy, onSnapshot,
    messagesCollection, signOut, auth
} from "../src/firebase";
import MessageBubble from "../src/components/MessageBubble";
import ChatInput from "../src/components/ChatInput";
import { MessageType } from "../src/types";

export default function ChatScreen() {
  const router = useRouter();
  const name = auth.currentUser?.displayName || 'User';
  const flatListRef = useRef<FlatList>(null);

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<MessageType[]>([]);
  const [replyingTo, setReplyingTo] = useState<MessageType | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [lastMessageTime, setLastMessageTime] = useState(0);

  const handleLogout = async () => {
      Alert.alert(
        "Konfirmasi Logout",
        "Apakah Anda yakin ingin keluar?",
        [
          { text: "Batal", style: "cancel" },
          {
            text: "Keluar",
            style: "destructive",
            onPress: async () => {
              try {
                await signOut(auth);
                router.replace('/');
              } catch (error: any) {
                Alert.alert("Error", error.message);
              }
            }
          }
        ]
      );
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

      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    });
    return () => unsub();
  }, []);

  const sendMessage = async () => {
    const trimmedMessage = message.trim();

    if (!trimmedMessage) {
      Alert.alert("Pesan Kosong", "Mohon ketik pesan terlebih dahulu.");
      return;
    }

    if (trimmedMessage.length < 1) {
      Alert.alert("Pesan Terlalu Pendek", "Pesan minimal 1 karakter.");
      return;
    }

    if (trimmedMessage.length > 500) {
      Alert.alert("Pesan Terlalu Panjang", "Pesan maksimal 500 karakter.");
      return;
    }

    const now = Date.now();
    if (now - lastMessageTime < 2000) {
      Alert.alert("Terlalu Cepat", "Mohon tunggu 2 detik sebelum mengirim pesan lagi.");
      return;
    }

    if (isSending) {
      return;
    }

    setIsSending(true);

    try {
      const sanitizedText = trimmedMessage
        .replace(/<script[^>]*>.*?<\/script>/gi, '')
        .replace(/<[^>]+>/g, '')
        .slice(0, 500);

      const messageData: any = {
        text: sanitizedText,
        user: name,
        createdAt: serverTimestamp(),
      };

      if (replyingTo) {
        messageData.replyTo = {
          id: replyingTo.id,
          text: replyingTo.text.slice(0, 200),
          user: replyingTo.user
        };
      }

      await addDoc(messagesCollection, messageData);
      setMessage("");
      setReplyingTo(null);
      setLastMessageTime(now);
    } catch (error: any) {
      Alert.alert("Error", "Gagal mengirim pesan. Silakan coba lagi.");
    } finally {
      setIsSending(false);
    }
  };

  const renderItem = ({ item }: { item: MessageType }) => {
    const isMyMessage = item.user === name;

    const handleLongPress = () => {
      Alert.alert(
        "Balas Pesan",
        "Balas pesan ini?",
        [
          { text: "Batal", style: "cancel" },
          {
            text: "Balas",
            onPress: () => setReplyingTo(item)
          }
        ]
      );
    };

    return (
      <MessageBubble
        message={item}
        isMyMessage={isMyMessage}
        onPress={() => {}}
        onLongPress={handleLongPress}
      />
    );
  };

  const renderDateHeader = () => {
    if (messages.length === 0) return null;
    return (
      <View style={styles.dateSeparator}>
        <Text style={styles.dateText}>Hari Ini</Text>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <StatusBar barStyle="light-content" backgroundColor="#007AFF" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleLogout} style={styles.headerButton}>
          <MaterialIcons name="arrow-back-ios" size={24} color="#fff" />
        </TouchableOpacity>

        <View style={styles.headerInfo}>
          <View style={styles.headerAvatar}>
            <MaterialIcons name="groups" size={24} color="#fff" />
          </View>
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>Group Chat</Text>
            <Text style={styles.headerSubtitle}>
              {messages.length} pesan
            </Text>
          </View>
        </View>

        <TouchableOpacity onPress={handleLogout} style={styles.headerButton}>
          <MaterialIcons name="logout" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Messages List */}
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListHeaderComponent={renderDateHeader}
        contentContainerStyle={styles.messagesList}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIcon}>
              <MaterialIcons name="chat-bubble-outline" size={64} color="#C7C7CC" />
            </View>
            <Text style={styles.emptyTitle}>Mulai Percakapan</Text>
            <Text style={styles.emptySubtitle}>
              Kirim pesan untuk memulai mengobrol dengan teman-teman
            </Text>
          </View>
        )}
      />

      {/* Chat Input */}
      <ChatInput
        value={message}
        onChangeText={setMessage}
        onSend={sendMessage}
        replyingTo={
          replyingTo
            ? {
                user: replyingTo.user,
                text: replyingTo.text,
                onCancelReply: () => setReplyingTo(null),
              }
            : undefined
        }
        isLoading={isSending}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 35 : 8,
    paddingBottom: 12,
  },
  headerButton: {
    padding: 8,
  },
  headerInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
  },
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  headerSubtitle: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
    marginTop: 2,
  },
  messagesList: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 4,
  },
  dateSeparator: {
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 8,
  },
  dateText: {
    backgroundColor: 'rgba(0,0,0,0.05)',
    color: '#8E8E93',
    fontSize: 13,
    fontWeight: '500',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 12,
    overflow: 'hidden',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    marginTop: 80,
  },
  emptyIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#F2F2F7',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 22,
  },
});