# Arcana Tarot Rust (Offline `.exe` · 78 Kartu RWS 1909)

[![Release](https://img.shields.io/github/v/release/Iyanss12/arcana-tarot-rust?label=Release&color=2ea44f)](https://github.com/Iyanss12/arcana-tarot-rust/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Platform](https://img.shields.io/badge/Platform-Windows%20x64-0078D6.svg)](https://github.com/Iyanss12/arcana-tarot-rust/releases)
[![Rust](https://img.shields.io/badge/Rust-Zero%20External%20Crates-orange.svg)](Cargo.toml)

Aplikasi Kartu Tarot mandiri berbasis Rust tanpa dependensi eksternal. Seluruh 78 gambar kartu depan Rider-Waite-Smith (1909), punggung kartu klasik *Roses & Lilies*, metadata `tarot-cards.json`, dan seluruh file antarmuka (`web/`) dibundel langsung ke dalam `tarot_rust.exe` melalui `build.rs` sehingga berjalan 100% offline cukup dengan klik dua kali.

> **Unduh Langsung:** Tersedia binary siap pakai **`tarot_rust.exe`** (`v1` stabil) dan **`tarot_rust_lab.exe`** (`lab-v2` multi-deck) di [**Releases (Latest)**](https://github.com/Iyanss12/arcana-tarot-rust/releases/latest).

## Tampilan Aplikasi

<p align="center">
  <img src="assets/preview.png" width="90%" alt="Arcana Tarot Rust Preview">
</p>

## Contoh Aset Kartu (RWS 1909)

| Punggung Kartu (*Roses & Lilies*) | 00 · The Fool | 01 · The Magician | 02 · The High Priestess |
| :---: | :---: | :---: | :---: |
| ![Back](tarot-assets/images/back.webp) | ![The Fool](tarot-assets/images/00-TheFool.webp) | ![The Magician](tarot-assets/images/01-TheMagician.webp) | ![The High Priestess](tarot-assets/images/02-TheHighPriestess.webp) |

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

---

## Dokumentasi Terkait
- [Gambaran Proyek (`PROJECT_OVERVIEW.md`)](PROJECT_OVERVIEW.md)
- [Panduan Kontribusi (`CONTRIBUTING.md`)](CONTRIBUTING.md)
- [Kebijakan Keamanan (`SECURITY.md`)](SECURITY.md)
- [Riwayat Perubahan (`CHANGELOG.md`)](CHANGELOG.md)
- [Lisensi MIT (`LICENSE`)](LICENSE)

> Catatan: Target GNU dipakai karena folder Windows SDK (`C:\Program Files (x86)\Windows Kits\10\`) belum terpasang untuk target MSVC di PC ini.

## Atribusi

- **Ilustrasi kartu depan & punggung klasik *Roses & Lilies***: Rider-Waite-Smith 1909 (Pamela Colman Smith) — Public Domain.
- **Metadata kartu (`tarot-cards.json` / `.csv`)**: Taro's Tarot (`https://tarostarot.com/tarot-card-data`) — CC BY 4.0.
