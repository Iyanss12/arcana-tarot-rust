const LENORMAND_RAW = [
  [1, 'Rider', 'Penunggang Kuda', '9♥', 'Positif', ['Kabar baru', 'Datang cepat', 'Gerak'], 'Pesan, tamu, atau perkembangan baru segera datang.', 'M12 36 Q24 14 40 24 T68 24 M38 22 L46 38 M26 42 L54 42'],
  [2, 'Clover', 'Semanggi', '6♦', 'Positif', ['Hoki singkat', 'Peluang', 'Ringan'], 'Keberuntungan kecil dan kesempatan tepat waktu.', 'M40 42 L40 58 M40 36 C28 18 16 32 34 38 M40 36 C52 18 64 32 46 38 M40 36 C28 52 18 42 34 38 M40 36 C52 52 62 42 46 38'],
  [3, 'Ship', 'Kapal', '10♠', 'Netral', ['Perjalanan', 'Perdagangan', 'Jarak'], 'Perpindahan, rencana jauh, atau pertumbuhan usaha.', 'M18 40 L62 40 L54 52 L26 52 Z M40 40 L40 16 L58 34 L40 34'],
  [4, 'House', 'Rumah', 'K♥', 'Positif', ['Keluarga', 'Stabil', 'Fondasi'], 'Rasa aman, lingkungan rumah, dan kestabilan jangka panjang.', 'M18 32 L40 14 L62 32 M24 30 L24 54 L56 54 L56 30 M36 54 L36 41 L44 41 L44 54'],
  [5, 'Tree', 'Pohon', '7♥', 'Netral', ['Kesehatan', 'Akar', 'Bertumbuh'], 'Pertumbuhan pelan, vitalitas, dan akar yang mendalam.', 'M40 56 L40 36 M32 56 L48 56 M40 16 C22 18 20 38 40 38 C60 38 58 18 40 16 Z'],
  [6, 'Clouds', 'Awan', 'K♣', 'Negatif', ['Bingung', 'Kabut', 'Ragu'], 'Ketidakjelasan sementara yang menuntut kesabaran.', 'M22 44 C14 44 14 32 24 32 C26 20 44 18 48 28 C58 26 66 34 60 44 Z'],
  [7, 'Snake', 'Ular', 'Q♣', 'Negatif', ['Berliku', 'Waspada', 'Godaan'], 'Jalan memutar, kecerdikan, atau situasi yang perlu kehati-hatian.', 'M20 50 C20 36 60 40 56 26 C52 14 26 20 30 30'],
  [8, 'Coffin', 'Peti Mati', '9♦', 'Negatif', ['Akhir', 'Istirahat', 'Tutup buku'], 'Berakhirnya satu fase agar perubahan bersih bisa dimulai.', 'M28 16 L52 16 L58 30 L50 56 L30 56 L22 30 Z M40 24 L40 48 M32 32 L48 32'],
  [9, 'Bouquet', 'Buket Bunga', 'Q♠', 'Positif', ['Apresiasi', 'Hadiah', 'Pesona'], 'Kegembiraan, undangan baik, dan penghargaan tulus.', 'M40 56 L40 34 M28 24 C28 14 40 18 40 28 C40 18 52 14 52 24 C52 34 40 34 40 34 C40 34 28 34 28 24 Z'],
  [10, 'Scythe', 'Sabit', 'J♦', 'Negatif', ['Putus cepat', 'Tegas', 'Mendadak'], 'Keputusan tajam, pemotongan cepat, atau hasil panen tiba-tiba.', 'M22 22 Q46 10 58 28 L42 32 Q38 22 22 22 Z M42 30 L32 56'],
  [11, 'Whip', 'Cambuk', 'J♣', 'Negatif', ['Debat', 'Berulang', 'Tegangan'], 'Konflik kecil berulang, diskusi panas, atau latihan disiplin.', 'M22 52 L56 18 M28 18 L58 48'],
  [12, 'Birds', 'Burung', '7♦', 'Netral', ['Obrolan', 'Cemas ringan', 'Komunikasi'], 'Percakapan singkat, kabar berantai, atau dua arah pikiran.', 'M18 32 Q28 20 38 32 Q48 20 58 32 M26 42 Q38 34 52 44'],
  [13, 'Child', 'Anak Kecil', 'J♠', 'Positif', ['Awal baru', 'Polos', 'Kecil'], 'Permulaan segar yang masih mungil dan penuh rasa ingin tahu.', 'M40 18 A8 8 0 1 0 40 34 A8 8 0 1 0 40 18 Z M26 54 Q40 34 54 54'],
  [14, 'Fox', 'Rubah', '9♣', 'Negatif', ['Cerdik', 'Kerja', 'Taktik'], 'Kewaspadaan strategi, urusan kerja, dan membaca celah.', 'M22 22 L32 32 L40 20 L48 32 L58 22 L54 42 L40 54 L26 42 Z'],
  [15, 'Bear', 'Beruang', '10♣', 'Positif', ['Otoritas', 'Keuangan', 'Pelindung'], 'Kekuatan finansial, figur berpengaruh, dan perlindungan.', 'M24 26 A6 6 0 1 1 32 20 M48 20 A6 6 0 1 1 56 26 M26 36 A14 14 0 1 0 54 36 A14 14 0 1 0 26 36 Z'],
  [16, 'Stars', 'Bintang', '6♥', 'Positif', ['Harapan', 'Visi jelas', 'Inspirasi'], 'Arah masa depan terang, panduan, dan reputasi baik.', 'M40 14 L46 30 L62 32 L49 42 L53 56 L40 48 L27 56 L31 42 L18 32 L34 30 Z'],
  [17, 'Stork', 'Bangau', 'Q♥', 'Positif', ['Perubahan', 'Pindah', 'Evolusi'], 'Peralihan menuju fase yang lebih ringan dan bertumbuh.', 'M22 26 Q40 14 58 26 Q44 36 40 54 Q36 36 22 26 Z'],
  [18, 'Dog', 'Anjing', '10♥', 'Positif', ['Setia', 'Sahabat', 'Dukungan'], 'Kesetiaan, teman tepercaya, dan dukungan yang tulus.', 'M26 24 L40 18 L54 24 L56 44 L40 54 L24 44 Z M34 32 A2 2 0 1 0 34 36 M46 32 A2 2 0 1 0 46 36'],
  [19, 'Tower', 'Menara', '6♠', 'Netral', ['Batas', 'Institusi', 'Mandiri'], 'Struktur resmi, kemandirian tinggi, atau jarak yang disadari.', 'M30 56 L30 22 L50 22 L50 56 M26 22 L54 22 L50 14 L30 14 Z M37 32 L43 32 M37 44 L43 44'],
  [20, 'Garden', 'Taman', '8♠', 'Positif', ['Sosial', 'Publik', 'Jaringan'], 'Pertemuan komunitas, citra publik, dan acara bersama.', 'M40 54 L40 36 M22 44 Q40 24 58 44 M26 28 A6 6 0 1 0 38 28 M42 28 A6 6 0 1 0 54 28'],
  [21, 'Mountain', 'Gunung', '8♣', 'Negatif', ['Hambatan', 'Tertunda', 'Berat'], 'Rintangan besar yang membutuhkan strategi memutar atau jeda.', 'M14 54 L36 18 L48 38 L56 26 L68 54 Z'],
  [22, 'Crossroads', 'Persimpangan', 'Q♦', 'Netral', ['Pilihan', 'Dua arah', 'Keputusan'], 'Persimpangan jalan penting yang menuntut keputusan sadar.', 'M40 56 L40 34 M40 34 L20 18 M40 34 L60 18 M20 26 L20 18 L28 18 M52 18 L60 18 L60 26'],
  [23, 'Mice', 'Tikus', '7♣', 'Negatif', ['Gerogoti', 'Cemas', 'Kurang'], 'Pengurasan perlahan pada energi, waktu, atau anggaran.', 'M22 44 A16 12 0 1 0 54 44 L62 48 M34 32 A4 4 0 1 1 34 24'],
  [24, 'Heart', 'Hati', 'J♥', 'Positif', ['Cinta', 'Hangat', 'Tulus'], 'Kasih sayang, ketulusan emosional, dan hal yang dicintai.', 'M40 52 C18 38 14 22 26 18 C34 15 40 24 40 24 C40 24 46 15 54 18 C66 22 62 38 40 52 Z'],
  [25, 'Ring', 'Cincin', 'A♣', 'Positif', ['Komitmen', 'Kontrak', 'Siklus'], 'Kesepakatan resmi, ikatan hubungan, atau janji berulang.', 'M40 20 A16 16 0 1 0 40 52 A16 16 0 1 0 40 20 Z M34 14 L46 14 L40 20 Z'],
  [26, 'Book', 'Buku', '10♦', 'Netral', ['Rahasia', 'Ilmu', 'Tertutup'], 'Pengetahuan belum terungkap, studi, atau proyek rahasia.', 'M22 18 L58 18 L58 54 L22 54 Z M30 18 L30 54 M36 28 L52 28 M36 36 L50 36'],
  [27, 'Letter', 'Surat', '7♠', 'Netral', ['Dokumen', 'Pesan', 'Resmi'], 'Pesan tertulis, kontrak, email penting, atau kabar resmi.', 'M16 22 L64 22 L64 52 L16 52 Z M16 22 L40 40 L64 22'],
  [28, 'Man', 'Pria', 'A♥', 'Netral', ['Maskulin', 'Diri', 'Figur'], 'Energi maskulin, fokus utama diri, atau sosok pria penting.', 'M36 20 A8 8 0 1 0 36 36 A8 8 0 1 0 36 20 Z M44 20 L58 12 M50 12 L58 12 L58 20 M24 56 Q36 38 48 56'],
  [29, 'Woman', 'Wanita', 'A♠', 'Netral', ['Feminin', 'Intuisi', 'Figur'], 'Energi feminin, kepekaan hati, atau sosok wanita penting.', 'M40 16 A9 9 0 1 0 40 34 A9 9 0 1 0 40 16 Z M40 34 L40 56 M31 46 L49 46'],
  [30, 'Lily', 'Lili', 'K♠', 'Positif', ['Tenang', 'Matang', 'Damai'], 'Kedamaian jangka panjang, kebijaksanaan, dan kehormatan.', 'M40 56 L40 28 M40 28 C24 22 24 14 40 16 C56 14 56 22 40 28 M40 34 L26 42 M40 34 L54 42'],
  [31, 'Sun', 'Matahari', 'A♦', 'Positif', ['Sukses', 'Terang', 'Energi'], 'Kejelasan penuh, kemenangan besar, dan semangat melimpah.', 'M40 26 A10 10 0 1 0 40 46 A10 10 0 1 0 40 26 Z M40 12 L40 19 M40 53 L40 60 M16 36 L23 36 M57 36 L64 36 M23 19 L28 24 M52 48 L57 53 M57 19 L52 24 M28 48 L23 53'],
  [32, 'Moon', 'Bulan', '8♥', 'Positif', ['Emosi', 'Intuisi', 'Kreatif'], 'Perasaan dalam, pengakuan publik, dan daya tarik artistik.', 'M46 16 A19 19 0 1 0 46 54 A14 14 0 1 1 46 16 Z'],
  [33, 'Key', 'Kunci', '8♦', 'Positif', ['Solusi', 'Terbuka', 'Pasti'], 'Jawaban utama yang membuka pintu dan kepastian penting.', 'M30 28 A10 10 0 1 0 30 48 A10 10 0 1 0 30 28 Z M40 38 L62 38 M54 38 L54 48 M60 38 L60 45'],
  [34, 'Fish', 'Ikan', 'K♦', 'Positif', ['Arus uang', 'Bisnis', 'Mengalir'], 'Aliran rezeki, transaksi bisnis, dan kebebasan bernilai.', 'M18 36 Q38 14 58 36 Q38 58 18 36 Z M58 36 L68 26 L68 46 Z M30 34 A2 2 0 1 0 30 38'],
  [35, 'Anchor', 'Jangkar', '9♠', 'Positif', ['Mantap', 'Karier', 'Bertahan'], 'Kestabilan kerja, keteguhan tujuan, dan rasa aman kuat.', 'M40 16 A4 4 0 1 0 40 24 A4 4 0 1 0 40 16 Z M40 24 L40 54 M30 30 L50 30 M20 42 Q40 62 60 42'],
  [36, 'Cross', 'Salib', '6♣', 'Negatif', ['Beban', 'Takdir', 'Ujian'], 'Tanggung jawab berat atau pelajaran penting yang menguatkan.', 'M40 14 L40 56 M24 30 L56 30'],
];

function svgToDataUrl(svg) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function buildLenormandCardDataUrl(card) {
  const accent =
    card.polarity === 'Positif'
      ? '#7ed0ae'
      : card.polarity === 'Negatif'
        ? '#e29d8d'
        : '#e6c37a';

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 527" width="300" height="527">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1b2238"/>
          <stop offset="55%" stop-color="#121728"/>
          <stop offset="100%" stop-color="#0d101c"/>
        </linearGradient>
      </defs>
      <rect width="300" height="527" rx="16" fill="url(#bg)"/>
      <rect x="12" y="12" width="276" height="503" rx="11" fill="none" stroke="${accent}" stroke-width="2" stroke-opacity="0.72"/>
      <rect x="22" y="22" width="256" height="483" rx="8" fill="none" stroke="#e6c37a" stroke-width="1" stroke-opacity="0.32" stroke-dasharray="5 5"/>
      <text x="36" y="60" fill="#f5d99b" font-family="Georgia, serif" font-size="28" font-weight="700">${card.number}</text>
      <text x="264" y="60" text-anchor="end" fill="${accent}" font-family="Segoe UI, sans-serif" font-size="24" font-weight="700">${card.inset}</text>
      <circle cx="150" cy="242" r="102" fill="#e6c37a" fill-opacity="0.06" stroke="${accent}" stroke-width="1.4" stroke-opacity="0.4"/>
      <g transform="translate(50 156) scale(2.5)">
        <path d="${card.glyph}" fill="none" stroke="#f5d99b" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <line x1="48" y1="392" x2="252" y2="392" stroke="#e6c37a" stroke-opacity="0.38" stroke-width="1.2"/>
      <text x="150" y="428" text-anchor="middle" fill="#f5d99b" font-family="Georgia, serif" font-size="26" font-weight="600">${card.nameId}</text>
      <text x="150" y="456" text-anchor="middle" fill="#b7b3a8" font-family="Segoe UI, sans-serif" font-size="16" letter-spacing="1.2">${card.name.toUpperCase()}</text>
      <rect x="98" y="472" width="104" height="24" rx="12" fill="${accent}" fill-opacity="0.16" stroke="${accent}" stroke-opacity="0.5"/>
      <text x="150" y="489" text-anchor="middle" fill="${accent}" font-family="Segoe UI, sans-serif" font-size="12" font-weight="700">${card.polarity.toUpperCase()}</text>
    </svg>
  `.trim();

  return svgToDataUrl(svg);
}

export function getLenormandCatalog() {
  return LENORMAND_RAW.map(([number, name, nameId, inset, polarity, keywords, meaning, glyph]) => {
    const card = {
      id: `len-${String(number).padStart(2, '0')}-${name.toLowerCase().replace(/\s+/g, '-')}`,
      deckFamily: 'lenormand',
      name: `${nameId} (${name})`,
      nameId,
      nameEn: name,
      number,
      inset,
      polarity,
      arcana: 'lenormand',
      arcanaLabel: `Petit Lenormand #${number}`,
      suit: null,
      suitLabel: `Sisipan ${inset}`,
      element: polarity,
      keywords,
      upright: meaning,
      reversed: meaning,
      yesNoUpright: polarity === 'Positif' ? 'yes' : polarity === 'Negatif' ? 'no' : 'maybe',
      yesNoReversed: polarity === 'Positif' ? 'yes' : polarity === 'Negatif' ? 'no' : 'maybe',
      yesNoSummary: `${polarity} · Baca berpasangan dengan kartu di sebelahnya`,
      astrologyLabel: `Polaritas ${polarity}`,
      glyph,
      imageFile: `${String(number).padStart(2, '0')}-${name.toLowerCase()}.webp`,
      imageUrl: '',
    };
    card.imageUrl = buildLenormandCardDataUrl(card);
    return card;
  });
}
