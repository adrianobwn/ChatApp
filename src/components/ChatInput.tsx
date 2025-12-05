import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Text,
  Platform,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface ChatInputProps {
  value: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  replyingTo?: {
    user: string;
    text: string;
    onCancelReply: () => void;
  };
  isLoading?: boolean;
}

export default function ChatInput({
  value,
  onChangeText,
  onSend,
  replyingTo,
  isLoading = false,
}: ChatInputProps) {
  const insets = useSafeAreaInsets();
  const [inputHeight, setInputHeight] = useState(50);

  const handleSendPress = () => {
    onSend();
  };

  const handleContentSizeChange = (event: any) => {
    const newHeight = Math.min(Math.max(50, event.nativeEvent.contentSize.height), 120);
    setInputHeight(newHeight);
  };

  const canSend = value.trim().length > 0 && !isLoading;

  return (
    <View style={[
      styles.container,
      { paddingBottom: Platform.OS === 'ios' ? insets.bottom : 16 }
    ]}>
      {/* Reply Preview */}
      {replyingTo && (
        <View style={styles.replyContainer}>
          <View style={styles.replyIndicator} />
          <View style={styles.replyContent}>
            <Text style={styles.replyUser}>Membalas {replyingTo.user}</Text>
            <Text style={styles.replyText} numberOfLines={2}>
              {replyingTo.text}
            </Text>
          </View>
          <TouchableOpacity
            onPress={replyingTo.onCancelReply}
            style={styles.closeButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <MaterialIcons name="close" size={18} color="#8E8E93" />
          </TouchableOpacity>
        </View>
      )}

      {/* Main Input Area */}
      <View style={styles.inputArea}>
        <View style={styles.inputContainer}>
          {/* Text Input */}
          <View style={styles.textInputContainer}>
            <TextInput
              style={[
                styles.textInput,
                { height: Math.max(50, inputHeight) }
              ]}
              placeholder="Tulis pesan..."
              placeholderTextColor="#C7C7CC"
              value={value}
              onChangeText={onChangeText}
              multiline
              onContentSizeChange={handleContentSizeChange}
              maxLength={500}
              editable={!isLoading}
              textAlignVertical="center"
              scrollEnabled={inputHeight >= 120}
            />
          </View>

          {/* Send Button Container */}
          <View style={styles.sendContainer}>
            {/* Character Count */}
            <Text style={[
              styles.characterCount,
              value.length > 400 && styles.characterCountWarning
            ]}>
              {value.length}
            </Text>

            {/* Send Button */}
            <TouchableOpacity
              style={[
                styles.sendButton,
                canSend && styles.sendButtonActive
              ]}
              onPress={handleSendPress}
              disabled={!canSend}
              activeOpacity={0.8}
            >
              <MaterialIcons
                name={isLoading ? "hourglass-empty" : "send"}
                size={22}
                color={canSend ? "#FFFFFF" : "#C7C7CC"}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Input Footer */}
        <View style={styles.inputFooter}>
          <Text style={styles.hintText}>
            {value.length > 450 ? "Mendekati batas karakter" : "Tekan Enter untuk baris baru"}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 4,
  },
  replyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F2F2F7',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  replyIndicator: {
    width: 3,
    height: 28,
    backgroundColor: '#007AFF',
    borderRadius: 2,
    marginRight: 12,
  },
  replyContent: {
    flex: 1,
  },
  replyUser: {
    fontSize: 13,
    fontWeight: '600',
    color: '#007AFF',
    marginBottom: 3,
  },
  replyText: {
    fontSize: 14,
    color: '#3C3C43',
    lineHeight: 18,
  },
  closeButton: {
    padding: 6,
    marginLeft: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  inputArea: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
  },
  textInputContainer: {
    flex: 1,
    backgroundColor: '#F2F2F7',
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    minHeight: 50,
    maxHeight: 120,
    justifyContent: 'center',
  },
  textInputFocused: {
    borderColor: '#007AFF',
    backgroundColor: '#FFFFFF',
  },
  textInput: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    fontSize: 16,
    color: '#000000',
    borderRadius: 25,
    maxHeight: 108,
  },
  sendContainer: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  characterCount: {
    fontSize: 12,
    color: '#C7C7CC',
    fontWeight: '500',
  },
  characterCountWarning: {
    color: '#FF3B30',
  },
  sendButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#E5E5EA',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  sendButtonActive: {
    backgroundColor: '#007AFF',
  },
  inputFooter: {
    marginTop: 4,
    paddingHorizontal: 4,
  },
  hintText: {
    fontSize: 12,
    color: '#8E8E93',
    textAlign: 'center',
    fontStyle: 'italic',
  },
});