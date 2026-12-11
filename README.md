# 🪪 Portfolio Lanyard

Website portofolio interaktif berbasis web dengan konsep tampilan kartu identitas (*lanyard*) yang responsif dan dinamis.

## ✨ Fitur Utama
- **Desain Interaktif:** Tampilan visual berbasis konsep *lanyard* / kartu identitas digital.
- **Performa Cepat:** Dibangun menggunakan Vite untuk *hot-reload* dan *bundling* yang optimal.
- **Responsif:** Tampilan menyesuaikan layar desktop maupun perangkat mobile.
- **Code Quality:** Menggunakan Oxlint untuk menjaga konsistensi dan kebersihan kode.

## 🛠️ Teknologi yang Digunakan
- **Build Tool:** [Vite](https://vitejs.dev)
- **Frontend:** JavaScript (ES6+), HTML5, CSS3 *(tambahkan React / Three.js / Tailwind jika dipakai)*
- **Linter:** [Oxlint](https://oxc.rs)

## 📂 Struktur Proyek
```text
portfolio-lanyard/
├── public/          # Aset statis (gambar, ikon, model 3D, font) -> diakses via '/'
├── src/             # Kode sumber utama (komponen, logika, styling)
│   └── main.js      # Entry point JavaScript utama
├── index.html       # Kerangka utama halaman web
├── package.json     # Daftar dependensi dan skrip perintah
└── vite.config.js   # Konfigurasi Vite
```

## 🚀 Cara Menjalankan Proyek (Setup Awal)

1. **Clone repositori**
   ```bash
   git clone https://github.com
   cd portfolio-lanyard
   ```

2. **Instal dependensi**
   ```bash
   npm install
   ```

3. **Jalankan server lokal**
   ```bash
   npm run dev
   ```
   Akses di browser melalui alamat lokal yang muncul (default: `http://localhost:5173`).

---

## 🧠 Dokumentasi & Catatan Pengembang (Self-Reminder)

### 1. Panduan Cepat Saat Ingin Mengubah Konten
- **Mengganti Teks / Data Profil:** Cek komponen atau file data di dalam folder `src/`.
- **Mengganti Foto / Tekstur Lanyard / Aset:** Simpan file gambar atau aset baru di folder `public/` (misal: `public/foto.png`), lalu panggil di kode dengan path `/foto.png`.
- **Mengubah Judul Tab Browser & Favicon:** Edit langsung di dalam file `index.html`.

### 2. Perintah Penting Sehari-hari

| Perintah | Fungsi |
| :--- | :--- |
| `npm run dev` | Menyalakan server lokal untuk mulai ngoding |
| `npm run build` | Mengecek error produksi & membuat folder `dist/` siap deploy |
| `npm run preview` | Melihat hasil akhir *build* produksi secara lokal |
| `npx oxlint` | Mengecek kesalahan sintaks atau kode yang kurang rapi |

### 3. Alur Update ke GitHub (Git Workflow)
Setiap kali selesai melakukan perubahan dan ingin menyimpannya ke GitHub:
```bash
git status                  # Cek file apa saja yang berubah
git add .                   # Tandai semua perubahan
git commit -m "pesan"       # Simpan perubahan (contoh: "update foto profil")
git push origin main        # Kirim ke repositori GitHub
```

### 4. Catatan Troubleshooting (Jika Ada Error)
- **Error saat `npm run dev` setelah lama tidak dibuka:**
  Hapus folder `node_modules` lalu instal ulang:
  ```bash
  rm -rf node_modules
  npm install
  ```
- **Aset tidak muncul setelah di-deploy:**
  Pastikan semua aset statis diletakkan di folder `public/` dan dipanggil tanpa awalan `./public/` (cukup `/nama-file.ext`).
- **Muncul file duplikat seperti `package-lock 2.json`:**
  Segera hapus file duplikat tersebut karena biasanya berasal dari konflik sinkronisasi iCloud/Finder di macOS.

---
Dibuat dan dikelola oleh **Revaldi Ermansyah**
