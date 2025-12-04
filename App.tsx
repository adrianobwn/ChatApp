// ChatApp/App.tsx
import React, { useEffect, useState } from "react";
import { View, Text, ActivityIndicator, StyleSheet } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import LoginScreen from "./src/screens/LoginScreen";
import ChatScreen from "./src/screens/ChatScreen";
import { auth, onAuthStateChanged } from "./src/firebase";
import { User } from "firebase/auth";

export type RootStackParamList = { 
  Login: undefined; 
  Chat: { name: string }; 
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true); // State untuk Auto-Login loading

  useEffect(() => {
    // onAuthStateChanged akan mendeteksi token yang tersimpan
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setIsLoading(false); // Selesai loading
    });

    return () => unsub();
  }, []);

  // Tampilkan layar loading saat memverifikasi token
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text>Memverifikasi sesi...</Text>
      </View>
    );
  }

  // Tentukan rute awal: Jika user ada, langsung ke Chat.
  const initialRoute = user ? "Chat" : "Login";
  const userName = user?.displayName || 'Guest';

  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName={initialRoute as keyof RootStackParamList}>
        <Stack.Screen name="Login" component={LoginScreen} options={{ title: "Masuk" }} />
        <Stack.Screen 
          name="Chat" 
          component={ChatScreen} 
          initialParams={{ name: userName }} 
          options={{ title: "Chat Room" }} 
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});