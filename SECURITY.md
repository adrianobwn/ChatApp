# Security Guidelines - ChatApp

## Fitur Keamanan yang Sudah Diterapkan

### 1. Input Validation & Sanitization
- ✅ **Validasi Email**: Regex pattern untuk format email yang valid
- ✅ **Validasi Password**: Minimal 6 karakter
- ✅ **Validasi Nama**: 2-30 karakter, tanpa karakter berbahaya
- ✅ **Sanitasi Pesan**: Menghapus HTML tags dan script tags
- ✅ **Max Length**: Email (100), Password (50), Nama (30), Pesan (500)

### 2. Rate Limiting
- ✅ **Spam Prevention**: Maksimal 1 pesan per 2 detik
- ✅ **Loading State**: Mencegah double-submit saat mengirim pesan

### 3. Authentication Security
- ✅ Firebase Authentication dengan Email/Password
- ✅ Error handling yang detail untuk berbagai kasus
- ✅ Session management (memory persistence di Expo Go)

### 4. Data Protection
- ✅ Firestore Security Rules (perlu dikonfigurasi di Firebase Console)
- ✅ API Key protection (gunakan .env untuk production)

## Firebase Security Rules (Perlu Diterapkan)

Tambahkan rules berikut di Firebase Console → Firestore Database → Rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Messages collection
    match /messages/{messageId} {
      // Allow read untuk user yang sudah login
      allow read: if request.auth != null;
      
      // Allow create hanya jika:
      // 1. User sudah login
      // 2. User field sama dengan auth user
      // 3. Text tidak kosong dan max 500 karakter
      allow create: if request.auth != null 
        && request.resource.data.user == request.auth.token.name
        && request.resource.data.text is string
        && request.resource.data.text.size() > 0
        && request.resource.data.text.size() <= 500;
      
      // Tidak allow update/delete untuk menjaga integritas chat
      allow update, delete: if false;
    }
  }
}
```

## Rekomendasi Keamanan Lanjutan

### 1. Environment Variables
Pindahkan Firebase config ke `.env`:
```
EXPO_PUBLIC_FIREBASE_API_KEY=your-api-key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your-auth-domain
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
```

### 2. Content Moderation
- Pertimbangkan library untuk detect kata-kata tidak pantas
- Implementasi report/block user feature

### 3. User Verification
- Email verification sebelum bisa chat
- Phone number verification untuk keamanan ekstra

### 4. Additional Features
- Logout otomatis setelah idle
- Maximum login attempts
- CAPTCHA untuk registrasi
- End-to-end encryption untuk pesan sensitif

## Testing Security

### Test Cases:
1. ✅ Coba kirim pesan kosong → Ditolak
2. ✅ Coba kirim pesan > 500 karakter → Ditolak
3. ✅ Coba spam pesan cepat → Rate limited
4. ✅ Coba input HTML/script di nama → Disanitasi
5. ✅ Coba register dengan email invalid → Ditolak
6. ✅ Coba password < 6 karakter → Ditolak

## Maintenance

- Regular update dependencies: `npm audit fix`
- Monitor Firebase usage untuk detect anomali
- Review security rules berkala
- Backup database secara teratur
