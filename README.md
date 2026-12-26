# Website Pengumuman Seleksi MTO 2026/2027

Halaman pengumuman hasil seleksi **Managerial Trainer Organization (MTO)** periode 2026/2027 berbasis Next.js (App Router), TypeScript, dan Tailwind CSS.

Pencarian peserta dilakukan di sisi server lewat `POST /api/cek-hasil`. Isi `data/peserta.json` tidak pernah dikirim ke browser.

## Cara menjalankan di komputer lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`.

Untuk pengecekan produksi:

```bash
npm run lint
npm run build
npm start
```

## Cara mengganti data peserta

Edit file `data/peserta.json`. Setiap peserta adalah satu objek dengan format berikut:

```json
[
  {
    "nama": "Nama Lengkap Peserta",
    "email": "peserta@student.telkomuniversity.ac.id",
    "status": "lolos",
    "divisi": "Training & Development",
    "nim": "1201260001"
  },
  {
    "nama": "Nama Lengkap Lainnya",
    "email": "lainnya@student.telkomuniversity.ac.id",
    "status": "tidak",
    "nim": "1201260002"
  }
]
```

Keterangan kolom:

- `nama` (wajib): nama lengkap yang ditampilkan di surat keputusan.
- `email` (wajib): email pendaftaran. Pencocokan mengabaikan huruf besar/kecil dan spasi di awal atau akhir, serta hanya menerima kecocokan persis.
- `status` (wajib): isi `"lolos"` atau `"tidak"`.
- `divisi` (opsional): ditampilkan khusus untuk peserta berstatus `"lolos"`.
- `nim` (opsional): dipakai sebagai pembeda apabila ada lebih dari satu catatan dengan email yang sama.

Setelah mengganti data contoh dengan data peserta asli, buka `src/config/pengumuman.ts` lalu ubah:

```ts
menggunakanDataContoh: false,
```

## Data contoh untuk pengujian

Saat ini `data/peserta.json` berisi lima catatan contoh:

- `contoh.lolos@mto.example` : LOLOS dengan divisi (`Training & Development`)
- `contoh.umum@mto.example` : LOLOS tanpa divisi
- `contoh.tidak@mto.example` : TIDAK LOLOS
- `contoh.ganda@mto.example` : email ganda, NIM `1201260011` (LOLOS) dan `1201260012` (TIDAK LOLOS)
- Email lain yang tidak ada di daftar : status email tidak ditemukan

## File konfigurasi utama

Semua teks pengumuman, nomor surat, tanggal, batas percobaan pencarian, dan tautan eksternal berada di `src/config/pengumuman.ts`:

- `links.grupWhatsapp` : tautan grup WhatsApp khusus peserta yang lolos
- `links.instagram` : tautan Instagram (`https://instagram.com/mto.fri`)
- `links.waPanitia` : nomor WhatsApp narahubung panitia
- `surat.kotaTanggal` : kota dan tanggal pengumuman
- `rateLimit.maksPercobaan` dan `rateLimit.jendelaDetik` : batas percobaan per pengunjung

Untuk mengganti logo, timpa file `public/logo-mto.png` atau ubah nilai `organisasi.logoPath` di `src/config/pengumuman.ts`.

## Catatan batas percobaan (rate limiting)

Pembatasan percobaan saat ini memakai memori di proses server (`src/lib/rateLimit.ts`), dengan default 10 percobaan per 60 detik per alamat IP. Di lingkungan serverless multi-instance seperti Vercel, batas ini bekerja per instance. Untuk trafik sangat besar saat jam pembukaan pengumuman, penyimpanan ini dapat diganti dengan Redis/Upstash.

## Deploy ke Vercel

1. Unggah proyek ke repositori Git (GitHub, GitLab, atau Bitbucket).
2. Buka Vercel, pilih **Add New Project**, lalu impor repositori tersebut.
3. Biarkan pengaturan build default Next.js (`npm run build`), kemudian klik **Deploy**.
4. Setiap kali `data/peserta.json` atau `src/config/pengumuman.ts` diperbarui dan di-push ke branch utama, Vercel akan membangun ulang secara otomatis.
