# Arcana Tarot 1909 — LAB v2

Aplikasi desktop Tarot **100% offline** dengan backend **Rust murni (zero external Cargo dependencies)** dan antarmuka bergaya ruang baca klasik abad ke-15.

> Repositori ini memiliki 2 branch:
> - **`v1`** — Versi stabil klasik (RWS 78 kartu, port `8765`)
> - **`lab-v2`** *(branch ini)* — Prototipe lanjutan (multi-deck, 5 skin eksternal WebP, UI mystic, pop-up 3D reveal, penyimpanan RAM, port `8766`)

---

## Fitur Utama (`lab-v2`)

### 1. Multi-Deck & Lensa Baca (`web/js/profiles.js`)
- **Pilihan Dek**:
  - `rws-78` — Rider-Waite-Smith 1909 (78 kartu, kipas 2 baris)
  - `rws-22` — Major Arcana (22 kartu, kipas 1 baris)
  - `lenormand-36` — Petit Lenormand (36 kartu, toggle *Terbalik* otomatis nonaktif)
- **Lensa Baca**: `Reflektif`, `Strategis`, `Shadow Work`, `Prediktif`
- **Tebaran Dinamis**:
  - RWS: `1 Kartu`, `Ya / Tidak`, `A vs B` (2 kartu), `3 Kartu`, `Evaluasi 5 Kartu`
  - Lenormand: `1 Kartu`, `3 Kartu Berpasangan (1 ↔ 2 ↔ 3)`, `Kotak 3×3`

### 2. Antarmuka Mystic & Interaksi
- Tipografi serif klasik (`Palatino Linotype`, `Constantia`), ornamen `✦`, tombol kuningan/kulit berukir, segel lilin (`wax-seal`), kain altar astrolab, cahaya lilin bernapas hangat, dan tekstur grain perkamen (`web/styles/mystic.css`).
- Partikel debu emas `<canvas>` dengan burst sesuai elemen kartu (`Api`, `Air`, `Udara`, `Tanah`), plus tombol **`Jeda Efek`** dan dukungan `prefers-reduced-motion` (`web/js/particles.js`).
- **Pop-up Pembukaan Kartu Dramatis** (`web/js/reveal-popup.js`): `<dialog>` native dengan animasi balik kartu 3D, badge segel lilin, dan pita **Jejak Bacaan Sesi Ini** untuk melihat kartu yang sudah terbuka atau membalik kartu tertutup berikutnya langsung dari dalam pop-up.
- **Audio Organik Prosedural** (`web/js/audio.js`): Web Audio API tanpa file audio eksternal (gesekan kertas tua, *snap* karton, *riffle* 6 hentakan, resonansi lonceng perunggu/harpa).
- **Hold-to-Shuffle**, accordion hover dengan tooltip nomor, input nama teman, kotak pilih nomor cepat dengan validasi, serta shortcut **`F`** (Mode Fokus) dan **`M`** (Bisu/Suara).

### 3. Analisis Makro Otomatis & Grimoire
- **Panel Scan Makro** (`web/js/analysis.js`): rasio `Mayor vs Minor`, `Tegak vs Terbalik`, hitungan elemen + sorotan elemen hilang, dan **Dignitas Elemen** antar kartu berdekatan (`Saling Menguatkan` / `Tegang` / `Netral`).
- **Drawer Grimoire** (`web/js/grimoire.js`): koleksi 78 kartu RWS yang terbuka otomatis berdasarkan riwayat sesi.

### 4. Tema, Filter & 5 Skin Eksternal (`data/skins/`)
- **4 Tema Meja**: `Beludru Malam`, `Zamrud Klasik`, `Crimson Okultis`, `Perkamen Terang`
- **4 Filter Kartu**: `1909 Asli`, `Sepia Antik`, `Noir Perak`, `Foil Shimmer`
- **Skin Eksternal Terpasang** (dimuat lewat `GET /api/skins` & `GET /skins/<skin>/<file>` dengan validasi anti path-traversal di `src/storage/skins.rs`):

| Skin ID | Kartu | Back | Keterangan |
|---|---|---|---|
| `lenormand-klasik` | 36 | — | Otomatis dipakai untuk dek `lenormand-36` (SVG prosedural tetap jadi fallback) |
| `soimoi` | 78 | Ya | Soimoi Tarot oleh Mike Koz (CC BY 4.0) |
| `marseille` | 78 | — | Tarot de Marseille (Public Domain, urutan VIII/XI & court disesuaikan ke RWS) |
| `vieville` | 78 | Ya | Tarot de Viéville c.1650 (Public Domain, urutan Major disesuaikan ke RWS) |
| `oswald-wirth` | 22 | — | Oswald Wirth 1889 (Public Domain, Major Arcana) |

### 5. Penyimpanan Riwayat di RAM
- State kartu terpilih dan riwayat sesi aktif disimpan murni **in-memory di RAM** (`src/storage/store.rs`, `Mutex<MemoryState>`) tanpa tulis/baca ke disk/SSD selama sesi berjalan, serta otomatis bersih saat aplikasi ditutup.
- Endpoint lokal (`127.0.0.1:8766`):
  - `GET /api/health`
  - `GET /api/state` & `POST /api/pick` & `POST /api/reset`
  - `GET /api/history` & `POST /api/history` & `POST /api/history/clear`
  - `GET /api/skins` & `GET /skins/<skin>/<file>`

---

## Struktur Proyek

```text
.
├── Cargo.toml                 # Zero external dependencies
├── build.rs                   # Embeds RWS 1909 WebP assets into the binary
├── RANCANGAN_AI_DAN_FITUR.txt # Catatan diskusi arsitektur AI lokal & roadmap
├── src/
│   ├── main.rs                # Entry point & server startup
│   ├── config.rs              # Port 8766 & relative path resolver
│   ├── assets/mod.rs          # Embedded HTML/CSS/JS/WebP serving
│   ├── launcher/mod.rs        # Chrome/Edge app-window launcher
│   ├── server/                # Minimal HTTP/1.1 server & routes
│   └── storage/               # RAM TarotStore & safe external skins loader
├── web/
│   ├── index.html
│   ├── styles/                # base, themes, table, stage, drawer, grimoire, mystic
│   └── js/                    # profiles, lenormand, skins, audio, particles, reveal-popup, ...
├── tarot-assets/              # RWS 1909 WebP + tarot-cards.json/csv
└── data/skins/                # 5 external WebP card skins (read-only)
```

---

## Build dari Source (Windows)

```powershell
cargo +stable-x86_64-pc-windows-gnu build --release
copy target\release\tarot_rust_lab.exe .\tarot_rust_lab.exe
.\tarot_rust_lab.exe
```

*(Flag `--no-browser` tersedia bila hanya ingin menjalankan server lokal di `http://127.0.0.1:8766` tanpa membuka jendela browser.)*

---

## Kredit & Lisensi Aset
- **Data kartu tarot**: Taro's Tarot (CC BY 4.0)
- **Gambar klasik**: Rider-Waite-Smith 1909, Tarot de Marseille, Tarot de Viéville (c.1650), dan Oswald Wirth (1889) — **Public Domain**
- **Soimoi Tarot**: Mike Koz (`https://koz.tv/`), dilisensikan di bawah **CC BY 4.0**
