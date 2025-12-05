import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { MessageType } from '../types';
import { Timestamp } from 'firebase/firestore';

interface MessageBubbleProps {
  message: MessageType;
  isMyMessage: boolean;
  onPress: () => void;
  onLongPress: () => void;
}

export default function MessageBubble({ message, isMyMessage, onPress, onLongPress }: MessageBubbleProps) {
  const formatTime = (timestamp: Timestamp | null) => {
    if (!timestamp) return '';
    const date = timestamp.toDate();
    const now = new Date();

    // Jika pesan dikirim hari ini, tampilkan jam saja
    if (date.toDateString() === now.toDateString()) {
      return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    }

    // Jika pesan kemarin, tampilkan "Kemarin"
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    if (date.toDateString() === yesterday.toDateString()) {
      return "Kemarin";
    }

    // Jika lebih lama, tampilkan tanggal
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(word => word[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <View style={[
      styles.container,
      isMyMessage ? styles.myMessageContainer : styles.otherMessageContainer
    ]}>
      {/* Avatar di kiri untuk pesan orang lain */}
      {!isMyMessage && (
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{getInitials(message.user)}</Text>
          </View>
        </View>
      )}

      {/* Message Content */}
      <View style={[
        styles.messageWrapper,
        isMyMessage ? styles.myMessageWrapper : styles.otherMessageWrapper
      ]}>
        {!isMyMessage && <Text style={styles.senderName}>{message.user}</Text>}

        {message.replyTo && (
          <View style={styles.replyContainer}>
            <View style={styles.replyIndicator} />
            <View style={styles.replyContent}>
              <Text style={styles.replyUser}>{message.replyTo.user}</Text>
              <Text style={styles.replyText} numberOfLines={2}>
                {message.replyTo.text}
              </Text>
            </View>
          </View>
        )}

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={onPress}
          onLongPress={onLongPress}
          style={[
            styles.bubble,
            isMyMessage ? styles.myBubble : styles.otherBubble
          ]}
        >
          <Text style={[
            styles.messageText,
            isMyMessage ? styles.myMessageText : styles.otherMessageText
          ]}>
            {message.text}
          </Text>
        </TouchableOpacity>

        <View style={[
          styles.messageInfo,
          isMyMessage ? styles.myMessageInfo : styles.otherMessageInfo
        ]}>
          <Text style={styles.timeText}>
            {formatTime(message.createdAt)}
          </Text>
          {isMyMessage && (
            <View style={styles.readReceipt}>
              <MaterialIcons name="done-all" size={14} color="#34C759" />
            </View>
          )}
        </View>
      </View>

      {/* Avatar di kanan untuk pesan saya */}
      {isMyMessage && (
        <View style={styles.avatarContainer}>
          <View style={[styles.avatar, styles.myAvatar]}>
            <Text style={[styles.avatarText, styles.myAvatarText]}>
              {getInitials(message.user)}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginTop: 2,
    marginBottom: 1,
    paddingHorizontal: 16,
  },
  myMessageContainer: {
    justifyContent: 'flex-end',
  },
  otherMessageContainer: {
    justifyContent: 'flex-start',
  },
  avatarContainer: {
    justifyContent: 'flex-end',
    paddingBottom: 4,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E5E5EA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  myAvatar: {
    backgroundColor: '#007AFF',
  },
  avatarText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  myAvatarText: {
    color: '#fff',
  },
  messageWrapper: {
    maxWidth: '75%',
    marginHorizontal: 8,
  },
  myMessageWrapper: {
    alignItems: 'flex-end',
  },
  otherMessageWrapper: {
    alignItems: 'flex-start',
  },
  senderName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
    marginBottom: 4,
    marginLeft: 12,
  },
  replyContainer: {
    flexDirection: 'row',
    backgroundColor: '#F2F2F7',
    borderRadius: 8,
    padding: 8,
    marginBottom: 6,
    marginLeft: 12,
    borderLeftWidth: 3,
    borderLeftColor: '#007AFF',
  },
  replyIndicator: {
    width: 2,
    backgroundColor: '#007AFF',
    marginRight: 8,
    borderRadius: 1,
  },
  replyContent: {
    flex: 1,
  },
  replyUser: {
    fontSize: 12,
    fontWeight: '600',
    color: '#007AFF',
    marginBottom: 2,
  },
  replyText: {
    fontSize: 12,
    color: '#666',
    lineHeight: 16,
  },
  bubble: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    maxWidth: '100%',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  myBubble: {
    backgroundColor: '#007AFF',
    borderBottomRightRadius: 4,
    borderTopRightRadius: 20,
    borderTopLeftRadius: 20,
    borderBottomLeftRadius: 20,
  },
  otherBubble: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 4,
    borderTopRightRadius: 20,
    borderTopLeftRadius: 20,
    borderBottomRightRadius: 20,
    borderWidth: 0.5,
    borderColor: '#E5E5EA',
  },
  messageText: {
    fontSize: 16,
    lineHeight: 20,
  },
  myMessageText: {
    color: '#FFFFFF',
  },
  otherMessageText: {
    color: '#000000',
  },
  messageInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    paddingHorizontal: 4,
  },
  myMessageInfo: {
    justifyContent: 'flex-end',
  },
  otherMessageInfo: {
    justifyContent: 'flex-start',
  },
  timeText: {
    fontSize: 11,
    color: '#8E8E93',
  },
  readReceipt: {
    marginLeft: 4,
  },
});