import React, { useState, useEffect } from "react";
import { View, Text, TextInput, Button, StyleSheet, Alert } from "react-native";
import { useRouter } from "expo-router";
import { 
  auth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  updateProfile,
  onAuthStateChanged
} from "../src/firebase";

export default function LoginScreen() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        router.replace('/chat');
      }
    });

    return () => unsub();
  }, []);

  const handleAuth = async () => {
    // Validasi field kosong
    if (!email || !password || (isRegistering && !name)) {
      Alert.alert("Error", "Semua field harus diisi.");
      return;
    }
    
    // Validasi format email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert("Email Tidak Valid", "Mohon masukkan email yang valid.");
      return;
    }
    
    // Validasi panjang password
    if (password.length < 6) {
      Alert.alert("Password Terlalu Pendek", "Password minimal 6 karakter.");
      return;
    }
    
    // Validasi nama (jika registrasi)
    if (isRegistering) {
      if (name.length < 2) {
        Alert.alert("Nama Terlalu Pendek", "Nama minimal 2 karakter.");
        return;
      }
      if (name.length > 30) {
        Alert.alert("Nama Terlalu Panjang", "Nama maksimal 30 karakter.");
        return;
      }
      // Cek karakter berbahaya di nama
      if (/<|>|script|javascript/i.test(name)) {
        Alert.alert("Nama Tidak Valid", "Nama mengandung karakter yang tidak diizinkan.");
        return;
      }
    }

    try {
      let userCredential;
      
      if (isRegistering) {
        console.log("Membuat akun dengan email:", email);
        userCredential = await createUserWithEmailAndPassword(auth, email, password);
        console.log("Akun berhasil dibuat, UID:", userCredential.user.uid);
        
        try {
          await updateProfile(userCredential.user, {
            displayName: name,
          });
          console.log("Profile berhasil diupdate dengan nama:", name);
        } catch (profileError: any) {
          console.log("Warning: Profile update failed, but account created:", profileError.message);
        }
        
        Alert.alert("Berhasil!", `Akun berhasil dibuat! Selamat datang ${name}!`);
      } else {
        console.log("Login dengan email:", email);
        userCredential = await signInWithEmailAndPassword(auth, email, password);
        console.log("Login berhasil, UID:", userCredential.user.uid);
      }

      router.replace('/chat');

    } catch (error: any) {
      console.log("Error code:", error.code);
      console.log("Error message:", error.message);
      
      let errorMessage = "";
      
      switch (error.code) {
        case "auth/invalid-credential":
          errorMessage = "Email atau password salah. Silakan coba lagi atau daftar akun baru.";
          break;
        case "auth/user-not-found":
          errorMessage = "Akun tidak ditemukan. Silakan daftar terlebih dahulu.";
          break;
        case "auth/wrong-password":
          errorMessage = "Password salah. Silakan coba lagi.";
          break;
        case "auth/email-already-in-use":
          errorMessage = "Email sudah terdaftar. Silakan gunakan email lain atau masuk.";
          break;
        case "auth/weak-password":
          errorMessage = "Password terlalu lemah. Minimal 6 karakter.";
          break;
        case "auth/invalid-email":
          errorMessage = "Format email tidak valid.";
          break;
        case "auth/network-request-failed":
          errorMessage = "Tidak ada koneksi internet. Periksa koneksi Anda.";
          break;
        default:
          errorMessage = `${error.code}: ${error.message}`;
      }
      
      Alert.alert("Error Autentikasi", errorMessage);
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
          maxLength={30}
        />
      )}

      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        maxLength={100}
      />

      <TextInput
        style={styles.input}
        placeholder="Kata Sandi (Min. 6 Karakter)"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        maxLength={50}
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
