# Undian Kartu Tarot (Rust Offline `.exe` · 78 Kartu RWS 1909)

Aplikasi Kartu Tarot mandiri berbasis Rust tanpa dependensi eksternal. Seluruh 78 gambar kartu depan Rider-Waite-Smith (1909), punggung kartu klasik *Roses & Lilies*, metadata `tarot-cards.json`, dan seluruh file antarmuka (`web/`) dibundel langsung ke dalam `tarot_rust.exe` melalui `build.rs` sehingga berjalan 100% offline cukup dengan klik dua kali.

## Struktur Folder

```text
F:\projects\tarot_rust\
├── Cargo.toml
├── build.rs                # Generator include_bytes! untuk seluruh 79 .webp
├── README.md
├── tarot_rust.exe          # Binary rilis siap klik (~3.47 MB, tanpa konsol)
├── tarot-assets\           # Aset sumber (78 .webp depan + back.webp + JSON/CSV)
├── data\                   # Penyimpanan lokal otomatis
│   ├── picked_cards.json   # Pilihan kartu aktif saat ini
│   ├── reading_history.jsonl # Riwayat bacaan tersimpan (maks. 200 sesi)
│   └── browser_profile\    # Profil jendela app browser terpisah
├── src\
│   ├── main.rs             # Titik masuk aplikasi
│   ├── config.rs           # Resolusi path, port, dan ukuran jendela
│   ├── assets\mod.rs       # Bundling statis web/, JSON, dan 79 gambar WebP
│   ├── storage\            # Persistensi file state & riwayat
│   │   ├── mod.rs
│   │   └── store.rs
│   ├── server\             # Server HTTP lokal (std::net)
│   │   ├── mod.rs
│   │   ├── http.rs         # Mendukung teks & biner (image/webp)
│   │   └── routes.rs
│   └── launcher\mod.rs     # Peluncur jendela aplikasi (Chrome/Edge app mode)
└── web\
    ├── index.html
    ├── styles\
    │   ├── base.css        # Variabel warna, dock kaca atas, poni toast, tab fokus
    │   ├── table.css       # Meja beludru sakral, kipas lengkung 78 kartu, animasi kocok
    │   ├── stage.css       # Panggung kaca blur tengah (hero 1 kartu & triptych 3 kartu)
    │   └── drawer.css      # Panel riwayat & modal zoom kartu (<dialog>)
    └── js\
        ├── tarot-data.js   # Normalisasi katalog 78 kartu, terjemahan label ID
        ├── api.js          # Komunikasi API & pemuatan katalog JSON lokal
        ├── toast.js        # Notifikasi poni meluncur dari atas (auto-hide)
        ├── shuffle-anim.js # Animasi kocok belah dek kartu fisik (back.webp)
        ├── render.js       # Render dek lengkung, altar, panggung blur, riwayat, & modal
        └── app.js          # Alur undian, filter 78/22, state, dan kontrol
```

## Fitur Utama

- **78 Kartu Penuh / 22 Arkana Mayor**: Beralih cepat antara dek penuh 78 kartu (2 baris kipas tumpang-tindih) atau 22 Arkana Mayor saja.
- **Mode 1 Kartu & 3 Kartu**: Pesan Utama atau Masa Lalu / Masa Kini / Masa Depan.
- **Kartu Terbalik (Opsional)**: Peluang 30% kartu muncul terbalik dengan rotasi visual 180°.
- **Klik untuk Perbesar**: Klik kartu yang terbuka untuk melihat ilustrasi penuh `300×527`, makna tegak & terbalik, ringkasan Ya/Tidak, astrologi, dan seluruh kata kunci.
- **Riwayat Permanen**: Sesi lengkap otomatis tersimpan ke `data/reading_history.jsonl` dengan thumbnail kartu.

## Cara Build Ulang

```powershell
cargo +stable-x86_64-pc-windows-gnu build --release
Copy-Item .\target\release\tarot_rust.exe .\tarot_rust.exe -Force
```

> Catatan: Target GNU dipakai karena folder Windows SDK (`C:\Program Files (x86)\Windows Kits\10\`) belum terpasang untuk target MSVC di PC ini.

## Atribusi

- **Ilustrasi kartu depan & punggung klasik *Roses & Lilies***: Rider-Waite-Smith 1909 (Pamela Colman Smith) — Public Domain.
- **Metadata kartu (`tarot-cards.json` / `.csv`)**: Taro's Tarot (`https://tarostarot.com/tarot-card-data`) — CC BY 4.0.
