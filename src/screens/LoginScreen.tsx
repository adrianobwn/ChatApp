// ChatApp/src/screens/LoginScreen.tsx
import React, { useState } from "react";
import { View, Text, TextInput, Button, StyleSheet, Alert } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../App";
import { 
  auth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  updateProfile 
} from "../firebase";

type Props = NativeStackScreenProps<RootStackParamList, "Login">;

export default function LoginScreen({ navigation }: Props) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);

  const handleAuth = async () => {
    if (!email || !password || (isRegistering && !name)) {
      Alert.alert("Error", "Semua field harus diisi.");
      return;
    }

    try {
      let userCredential;
      
      if (isRegistering) {
        // --- PROSES DAFTAR (SIGN UP) ---
        userCredential = await createUserWithEmailAndPassword(auth, email, password);
        
        // Simpan nama pengguna (username) sebagai display name
        await updateProfile(userCredential.user, {
          displayName: name,
        });

      } else {
        // --- PROSES MASUK (SIGN IN) ---
        userCredential = await signInWithEmailAndPassword(auth, email, password);
      }

      // Navigasi ke ChatScreen dengan membawa display name pengguna
      navigation.navigate("Chat", { name: userCredential.user.displayName || name });

    } catch (error: any) {
      Alert.alert("Error Autentikasi", error.message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{isRegistering ? "DAFTAR AKUN BARU" : "MASUK CHAT"}</Text>
      
      {isRegistering && (
        <TextInput
          style={styles.input}
          placeholder="Nama Pengguna (Username)"
          value={name}
          onChangeText={setName}
        />
      )}

      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <TextInput
        style={styles.input}
        placeholder="Kata Sandi (Min. 6 Karakter)"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <Button title={isRegistering ? "Daftar" : "Masuk"} onPress={handleAuth} />
      
      <View style={styles.switchContainer}>
        <Text style={styles.switchText}>
          {isRegistering ? "Sudah punya akun?" : "Belum punya akun?"}
        </Text>
        <Button 
          title={isRegistering ? "Masuk" : "Daftar Sekarang"} 
          onPress={() => setIsRegistering(!isRegistering)} 
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20 },
  title: { fontSize: 24, textAlign: "center", marginBottom: 20, fontWeight: 'bold' },
  input: {
    borderWidth: 1,
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
    borderColor: "#ccc",
  },
  switchContainer: {
    marginTop: 20,
    alignItems: 'center',
  },
  switchText: {
    marginBottom: 10,
  }
});