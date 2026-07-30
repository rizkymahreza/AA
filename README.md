# FLURE - Aplikasi Perjodohan & Obrolan Anonim

FLURE adalah aplikasi sosial anonim berbasis obrolan bertahap dan linimasa postingan.

## Cara Mengkonfigurasi Akses Admin (Panel Admin /admin)

Secara default, setiap akun pengguna baru yang terdaftar memiliki peran `role: "user"`. Untuk dapat mengakses **Panel Admin FLURE** (`/admin`), Anda perlu mengubah peran akun Anda menjadi `"admin"` melalui Firebase Console.

### Langkah-langkah Memilih/Mengubah Akun Admin:

1. Buka [Firebase Console](https://console.firebase.google.com/).
2. Pilih proyek Firebase yang terhubung dengan aplikasi FLURE ini.
3. Masuk ke menu **Firestore Database**.
4. Buka koleksi `users`.
5. Cari dokumen pengguna yang ingin dijadikan Admin (berdasarkan ID Pengguna / `uid`).
6. Tambahkan atau ubah field berikut pada dokumen pengguna tersebut:
   - **Field name**: `role`
   - **Type**: `string`
   - **Value**: `admin`
7. Simpan perubahan.
8. Kembali ke aplikasi FLURE, masuk/login menggunakan akun tersebut, lalu akses halaman `/admin`. Anda juga dapat menekan tombol **"Panel Admin"** yang secara otomatis muncul di menu profil/pengaturan akun admin.
