# PROJECT OVERVIEW — Arcana Tarot 1909

> Dokumen ringkas teknis, desain, dan mekanisme permainan untuk mengajak developer atau designer lain memberi masukan, ide fitur, dan arah pengembangan selanjutnya.
>
> *Catatan penamaan historis:* Judul resmi aplikasi dan dek ilustrasi klasik yang dipakai adalah **Arcana Tarot 1909** (Rider-Waite-Smith tahun **1909**, *public domain*).

---

## 1. Ringkasan & Visi Proyek

- **Nama Proyek:** Arcana Tarot 1909 (`tarot_rust`)
- **Lokasi Proyek:** `F:\projects\tarot_rust\`
- **Target Platform:** Windows desktop (`.exe` tunggal tanpa installer dan tanpa konsol terminal)
- **Ukuran Binary Saat Ini:** `~3.51 MB` (`3,677,696` byte) — sudah termasuk seluruh **79 gambar WebP** (`78` kartu depan + `1` punggung kartu), katalog metadata JSON, HTML/CSS/JS, dan server HTTP lokal.
- **Prinsip Inti:**
  1. **Zero external Cargo dependencies** (hanya Rust `std` + `build.rs` standar).
  2. **100% offline-first** — cukup klik dua kali `tarot_rust.exe`, tidak butuh koneksi internet atau runtime tambahan.
  3. **Modular & bersih** — setiap tanggung jawab backend dan frontend dipisah ke file/modul kecil.
  4. **Ramah main bareng Discord (Share Screen)** — kartu bernomor jelas, kolom nama teman, pemilih nomor cepat, dan file state/riwayat JSON lokal agar pembaca AI eksternal (atau asisten suara) dapat membaca kartu secara akurat.

---

## 2. Arsitektur Teknis & Struktur Folder

### Alur Kerja Sistem

```text
[tarot_rust.exe (windows_subsystem = "windows")]
   ├── 1. build.rs (compile-time)
   │      └── Generate include_bytes! untuk 79 file .webp + tarot-cards.json + aset web/
   ├── 2. config.rs & storage/store.rs
   │      └── Inisialisasi folder data/ (picked_cards.json, reading_history.jsonl, browser_profile/)
   ├── 3. server/ (std::net::TcpListener di 127.0.0.1:8765, fallback port 0)
   │      ├── Menyajikan aset statis & gambar WebP langsung dari memori binary
   │      └── REST API lokal untuk simpan pilihan aktif & riwayat permanen
   └── 4. launcher/mod.rs
          └── Menjalankan jendela Chrome/Edge mode --app di Monitor 1 (1680×960)
```

### Struktur Direktori

```text
F:\projects\tarot_rust\
├── Cargo.toml                  # Edition 2021, [dependencies] kosong, release opt-level="s", lto=true, strip=true
├── build.rs                    # Memindai tarot-assets/images/*.webp & menghasilkan $OUT_DIR/card_images.rs
├── README.md                   # Panduan build & ringkasan fitur
├── PROJECT_OVERVIEW.md         # Dokumen ini (brief untuk kolaborasi developer/designer)
├── tarot_rust.exe              # Binary rilis siap pakai (~3.51 MB)
├── tarot-assets\               # Aset sumber (82 file, ~3.67 MB)
│   ├── images\                 # 78 kartu depan .webp (300×527 px) + back.webp (Roses & Lilies 300×527 px)
│   ├── tarot-cards.json        # Metadata 78 kartu (makna tegak/terbalik, keywords, yes_no, elemen, astrologi)
│   ├── tarot-cards.csv         # Versi CSV metadata
│   └── back_original.jpg       # Sumber asli punggung kartu Wikimedia Commons (825×1425 px)
├── data\                       # Data runtime (tersimpan lokal permanen)
│   ├── picked_cards.json       # State kartu aktif terakhir (dibaca pembaca AI saat live reading)
│   ├── reading_history.jsonl   # Log riwayat permanen sesi lengkap (maks. 200 sesi)
│   └── browser_profile\        # Profil terpisah agar posisi jendela app konsisten di Monitor 1
├── src\
│   ├── main.rs                 # Titik masuk tanpa jendela konsol Windows
│   ├── config.rs               # Resolusi root proyek, data_dir, profile_dir, port, ukuran jendela, flag --no-browser
│   ├── assets\mod.rs           # Peta aset statis, JSON katalog, dan 79 gambar WebP (image/webp)
│   ├── storage\
│   │   ├── mod.rs
│   │   └── store.rs            # Mutex + tulis atomik Windows-safe untuk state & dedup riwayat by sessionId
│   ├── server\
│   │   ├── mod.rs              # Thread listener & dispatch per koneksi
│   │   ├── http.rs             # Parser HTTP/1.1 ringan + respons teks & biner
│   │   └── routes.rs           # Routing API dan aset statis
│   └── launcher\mod.rs         # Peluncur browser Chrome/Edge --app & child.wait()
└── web\
    ├── index.html
    ├── styles\
    │   ├── base.css            # Palet warna, dock kaca atas, saklar, tombol kocok, poni toast, tab fokus
    │   ├── table.css           # Meja beludru sakral SVG, kipas lengkung 78 kartu, badge nomor, animasi riffle
    │   ├── stage.css           # Panggung bacaan kaca blur tengah (1 kartu hero & 3 kartu triptych flip 3D)
    │   └── drawer.css          # Panel riwayat (+ pencarian) & modal zoom kartu (<dialog>)
    └── js\
        ├── tarot-data.js       # Normalisasi katalog JSON, terjemahan label ID (elemen, suit, ya/tidak)
        ├── api.js              # Wrapper fetch ke API lokal & pemuatan katalog JSON
        ├── toast.js            # Notifikasi "Poni" (Dynamic Island) auto-hide di tepi atas
        ├── shuffle-anim.js     # Animasi kocok belah dek fisik (8 kartu back.webp)
        ├── render.js           # Render kipas lengkung bernomor, altar, panggung kaca blur, riwayat, & modal zoom
        └── app.js              # State sesi, filter dek, tebaran, nama teman, quick-pick nomor, keyboard shortcuts
```

### Endpoint HTTP Lokal (`127.0.0.1:8765`)

| Method | Path | Fungsi |
| :--- | :--- | :--- |
| `GET` | `/` atau `/index.html` | Antarmuka utama aplikasi |
| `GET` | `/styles/*`, `/js/*` | Aset CSS dan ES module JS |
| `GET` | `/data/tarot-cards.json` | Katalog lengkap 78 kartu (cache `3600s`) |
| `GET` | `/images/<file>.webp` | Gambar kartu depan atau `back.webp` (`image/webp`, cache `86400s`) |
| `GET` | `/api/health` | Status server (`{"ok":true}`) |
| `GET` | `/api/state` | Mengambil isi `data/picked_cards.json` |
| `POST` | `/api/pick` | Menyimpan state pilihan aktif secara atomik |
| `POST` | `/api/reset` | Mengosongkan pilihan aktif saat ganti mode / kocok ulang |
| `GET` | `/api/history` | Mengembalikan array JSON riwayat terbaru-di-atas |
| `POST` | `/api/history` | Menambah/memperbarui entri sesi pada `reading_history.jsonl` |
| `POST` | `/api/history/clear` | Mengosongkan seluruh riwayat |

### Catatan Build Toolchain
- Toolchain default PC adalah `stable-x86_64-pc-windows-msvc`, tetapi folder Windows SDK (`C:\Program Files (x86)\Windows Kits\10\`) tidak tersedia sehingga `kernel32.lib` hilang.
- Build rilis dijalankan menggunakan toolchain GNU minimal (`rustc 1.100.1`):
  ```powershell
  cargo +stable-x86_64-pc-windows-gnu build --release
  Copy-Item .\target\release\tarot_rust.exe .\tarot_rust.exe -Force
  ```

---

## 3. Mekanisme Permainan & Alur Penggunaan

1. **Pemilihan Dek:**
   - `78 Kartu` (default): 22 Arkana Mayor + 56 Arkana Minor (Tongkat/Wands, Piala/Cups, Pedang/Swords, Koin/Pentacles).
   - `22 Mayor`: Khusus 22 kartu pelajaran besar kehidupan.
2. **Mode Tebaran:**
   - `1 Kartu`: Pesan Utama (cocok untuk pertanyaan cepat).
   - `3 Kartu`: *Masa Lalu · Masa Kini · Masa Depan*.
3. **Kartu Terbalik (Toggle Switch):**
   - Saat aktif, setiap kartu memiliki peluang **30%** muncul terbalik `180°` (*reversed*) — baik visual artwork maupun makna aktifnya ikut berganti.
4. **Fokus Bacaan (Topik):**
   - `Umum`, `Ulang Tahun`, `Karier`, `Cinta`, `Keuangan`.
5. **Fitur Main Bareng Discord (Share Screen):**
   - **Nomor Kartu `1–78` (atau `1–22`):** Setiap kartu tertutup menampilkan angka berbingkai emas kontras tinggi di pojok kiri atas (di dalam area `37 px` yang tidak pernah tertutup kartu sebelahnya). Saat di-hover/fokus, badge berubah warna emas terang agar mudah terlihat di siaran Discord.
   - **Input `Nama teman...`:** Nama pemain tampil di banner atas panggung bacaan kaca blur, tersimpan ke `picked_cards.json`, dan tercatat permanen sebagai tag emas di `Riwayat` (dengan **kolom pencarian** nama/topik/kartu di dalam panel riwayat).
   - **Kotak `Pilih no. 1–78`:** Host cukup mengetik satu nomor (`17`) atau beberapa nomor sekaligus (`12, 37, 64`) lalu tekan `Enter`.
6. **Sistem Pembacaan Ganda:**
   - **Offline langsung di layar:** Menampilkan gambar asli 1909, orientasi (*Posisi Tegak / Posisi Terbalik 180°*), *Jawaban Cepat (Ya / Tidak / Netral)*, elemen, astrologi, deskripsi inti, dan kata kunci. Klik gambar kartu terbuka untuk zoom penuh di modal `<dialog>`.
   - **Live AI Reader / Companion:** Karena setiap pilihan langsung tersimpan atomik ke `data/picked_cards.json` dan `data/reading_history.jsonl`, pembaca AI eksternal (suara/chat) dapat membaca file tersebut untuk memberikan tafsir naratif mendalam, menghubungkan antar kartu dalam sesi 3 kartu, atau menyimpulkan benang merah lintas sesi per pemain.

---

## 4. Sistem Desain Visual & Interaksi

- **Tema & Palet:** *Midnight Velvet & Antique Gold* — latar belakang kain beludru biru malam bercahaya lilin lembut (`#070a13`, `#131b2c`), aksen emas antik (`#e6c37a`, `#f5d99b`), hijau lembut untuk energi tegak/ya (`#8ed1b2`), dan rose-gold hangat untuk posisi terbalik/tidak (`#e29d8d`).
- **Tipografi:** Serif klasik (*Georgia / Palatino Linotype*) untuk judul, nama kartu, dan narasi; sans-serif bersih (*Segoe UI Variable*) untuk kontrol dock, badge angka, dan input.
- **Elemen Utama UI:**
  - **Dock Kontrol Kaca Atas:** Menggabungkan segmented control `Dek`, `Tebaran`, saklar fisik `Kartu Terbalik`, dan tombol `Riwayat` dengan counter badge.
  - **Tombol `Kocok` Berbasis Aset Kartu Fisik:** Bukan tombol teks biasa, melainkan 3 tumpukan mini kartu `back.webp` yang melebar saat di-hover dan memicu animasi *riffle shuffle* 8 kartu di tengah meja saat diklik.
  - **Meja Beludru Geometri Sakral:** Bingkai garis emas ganda SVG, lingkaran kompas tengah, bulan sabit di kiri/kanan, serta 2 baris kipas kartu melengkung (`39 + 39` pada mode 78 kartu, `11 + 11` pada mode 22 kartu).
  - **Popup Poni (Dynamic Island):** Banner status besar dihilangkan dan diganti poni tipis di tepi atas layar yang meluncur turun saat ada aksi/penyimpanan lalu otomatis masuk kembali ke atas.
  - **Panggung Bacaan Kaca Blur Tengah:** Overlay layar penuh `backdrop-filter: blur(18px)` yang memburamkan meja dan 78 kartu di belakangnya, menampilkan **1 kartu hero besar (`264×464` px)** atau **3 kartu triptych (`186×327` px)** dengan animasi *panel rise* dan flip 3D berurutan (*staggered*).
- **Aksesibilitas & Performa Gerak:** Mengikuti prinsip *Modern Web Guidance* — animasi terbatas pada properti compositor (`transform`, `translate`, `rotate`, `scale`, `opacity`), seluruh gerak 3D/transisi dibungkus `@media (prefers-reduced-motion: no-preference)`, indikator `:focus-visible` kontras tinggi `#f5d99b`, dukungan tombol `Escape` untuk menutup dialog/drawer, dan penggunaan `textContent` untuk mencegah injeksi HTML dari input nama teman.

---

## 5. Temuan & Bug Nyata dari Uji Coba Live (Discord)

Selama sesi main bareng nyata bersama **Cua** dan **Ma'ul** (`7` sesi tersimpan), ditemukan beberapa hal konkret yang perlu diperbaiki:

1. **Bug mutasi `sessionId` pada riwayat lama (Prioritas Tinggi):**
   - Di `web/js/app.js`, ketika user mengganti tab **Fokus Bacaan** atau mengedit **Nama teman** *setelah* kartu sesi penuh tetapi *sebelum* klik **Kocok**, `syncPick(true)` masih mengirim `sessionId` yang sama ke `/api/history`. Akibatnya, backend `store.rs` melakukan deduplikasi dan **menimpa label topik/nama sesi sebelumnya** di `reading_history.jsonl` (contoh: sesi Keuangan Cua berubah label menjadi Cinta).
   - *Arah solusi:* Kunci entri riwayat setelah sesi selesai (*immutable snapshot*), atau buat aksi eksplisit **Sesi Baru** untuk mengganti topik/nama pemain.
2. **Campuran Bahasa (EN/ID) pada Deskripsi Kartu:**
   - Antarmuka, fokus bacaan, dan label sudah berbahasa Indonesia, tetapi field `upright`, `reversed`, `yesNoSummary`, dan `keywords` dari `tarot-cards.json` masih berbahasa Inggris.
3. **Ketergantungan Jendela Chrome `--app`:**
   - Meskipun backend & seluruh aset ada di `tarot_rust.exe`, ikon taskbar dan renderer jendela masih meminjam Chrome/Edge terpasang.
4. **Routing Audio Suara Pembaca AI ke Discord:**
   - Memakai *Stereo Mix* Windows menyebabkan suara teman Discord ikut memantul (*echo*). Saat ini belum ada jalur audio terisolasi atau TTS tertanam di dalam aplikasi.

---

## 6. Area Diskusi & Ide yang Dibutuhkan dari Developer / Designer Lain

Silakan beri masukan atau usulan kreatif di area berikut:

### A. Desain Visual & Pengalaman Pengguna (UI/UX)
- Apakah tata letak kipas 2 baris (`39 + 39`) sudah ideal untuk **resolusi 1080p dan Share Screen Discord terkompresi**, atau ada bentuk tebaran lain yang lebih mudah dibaca (misal: 3 baris `26 + 26 + 26` agar kartu dan angkanya lebih besar)?
- Ide memperkaya **panggung bacaan kaca blur**: indikator visual keterkaitan elemen antar 3 kartu (Api/Tanah/Udara/Air), efek partikel debu emas sangat halus, atau animasi aura berbeda saat kartu *Arkana Mayor* muncul.
- **Tema meja pilihan:** Selain beludru biru malam (*Midnight Velvet*), apakah menarik menyediakan tema *Emerald Salon*, *Burgundy Candlelight*, atau *Parchment Minimal*?
- **Sound Design:** Efek suara ASMR lembut saat mengocok kartu, membuka kartu, dan bel kecil saat Arkana Mayor terbuka (dengan tombol mute jelas).
- **Shareable Card / Export PNG:** Merender hasil bacaan (kartu + nama teman + topik + tanggal) menjadi 1 gambar PNG estetik untuk langsung di-paste ke channel Discord.

### B. Mekanisme Permainan & Fitur Baru
- **Tebaran tambahan:** *Yes/No 1 Kartu*, *Celtic Cross* (10 kartu), *Love Compatibility* (2 nama pemain), *Mind · Body · Spirit*, atau *Year Ahead* (12 kartu ulang tahun).
- **Alur host Discord yang lebih mulus:** Tombol **"Pemain Berikutnya"** (otomatis mengunci riwayat lama, mengosongkan input nama, dan mengocok ulang dek dalam 1 klik).
- **Statistik & Benang Merah Lintas Sesi:** Seperti pola nyata yang muncul saat main bareng Cua (kartu `Nine of Swords` muncul 2× dan 0 kartu elemen Air di 12 kartu), aplikasi bisa menampilkan ringkasan otomatis *dominasi elemen*, *rasio Mayor vs Minor*, dan *kartu yang sering muncul* per nama pemain.
- **Jurnal Catatan Pribadi:** Kolom catatan/refleksi per sesi di dalam `Riwayat` untuk disimpan jangka panjang.
- **Pemilih nomor yang lebih interaktif:** Shortcut keyboard (misal langsung ketik angka tanpa klik input), highlight glow saat teman masih mikir (*preview pointer* / "kandidat kartu") sebelum benar-benar dibuka.

### C. Arsitektur, Lokalisasi & Rilis Publik
- **Immutability state & skema data:** Bagaimana sebaiknya format `reading_history.jsonl` (atau SQLite) dirancang agar aman untuk statistik lintas sesi, catatan jurnal, dan sinkronisasi dengan pembaca AI?
- **Lokalisasi `ID / EN`:** Cara paling rapi memisahkan file terjemahan (`i18n/id.json` & `i18n/en.json`) tanpa membengkakkan ukuran binary.
- **Jendela Native Tanpa Chrome:** Evaluasi pindah dari `launcher/mod.rs` (Chrome `--app`) ke **WebView2** (`wry` + `tao` atau Tauri) agar ikon taskbar & branding benar-benar milik `Arcana Tarot 1909`, vs tetap zero-dependency Rust.
- **Integrasi AI Opsional & Audio Discord:** Pilihan terbaik untuk tafsir otomatis (koneksi ke Ollama/`llama-server` lokal, Gemini/OpenAI API opsional, atau TTS ringan tertanam di aplikasi agar suaranya otomatis ikut masuk Share Screen Discord tanpa echo).
- **Potensi Rilis (GitHub / Itch.io):** Fitur minimum apa yang paling penting supaya layak dipublikasikan sebagai proyek open-source unggulan atau produk desktop?

---

## 7. Atribusi & Lisensi Aset

- **Ilustrasi 78 Kartu Depan & Punggung *Roses & Lilies*:** Rider-Waite-Smith 1909 (Pamela Colman Smith) — **Public Domain**.
- **Metadata Kartu (`tarot-cards.json` / `tarot-cards.csv`):** Taro's Tarot (`https://tarostarot.com/tarot-card-data`) — **CC BY 4.0**.
