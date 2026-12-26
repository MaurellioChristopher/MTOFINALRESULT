export interface InfoDivisi {
  kode: string;
  nomor: string;
  nama: string;
  deskripsi: string;
  proker: string[];
  gambar: string;
  gambarAlt: string;
  aksen: "maroon" | "gold" | "green" | "muted";
}

export interface ConfigPengumuman {
  organisasi: {
    nama: string;
    singkatan: string;
    afiliasi: string;
    periode: string;
    logoPath: string;
    logoAlt: string;
  };
  halaman: {
    judul: string;
    subjudul: string;
    judulInformasi: string;
    subjudulInformasi: string;
    paragrafInformasi: string[];
    keteranganLangkah: string;
    langkahAlur: { nomor: string; label: string }[];
    judulCekHasil: string;
    labelEmail: string;
    placeholderEmail: string;
    bantuanEmail: string;
    tombolHero: string;
    tombolHeroInfo: string;
    tombolLihatHasil: string;
    tombolMemuat: string;
    teksMemuat: string;
    tombolCekLagi: string;
  };
  introSinematik: {
    aktif: boolean;
    barisPertama: string;
    barisKedua: string;
    kodePrank: string;
    judulPrank: string;
    subjudulPrank: string;
    judulApresiasi: string;
    subjudulApresiasi: string;
    tahapSeleksi: string;
    labelPenerima: string;
    tombolLewati: string;
  };
  surat: {
    perihal: string;
    kotaTanggal: string;
    penandatanganKeterangan: string;
    penandatanganJabatan: string;
    penandatanganNama: string;
    penandatanganTtdPath: string;
    penandatanganTtdAlt: string;
  };
  hasilLolos: {
    tampilkanDivisi: boolean;
    stempel: string;
    salam: string;
    paragrafUtama: string;
    judulLangkah: string;
    langkahSelanjutnya: string[];
    tombolGrup: string;
  };
  hasilTidakLolos: {
    stempel: string;
    salam: string;
    paragrafUtama: string;
    paragrafKedua: string;
    teksAjakanIg: string;
    labelIg: string;
    judulSemangat: string;
    pesanSemangat: string;
    penutupSemangat: string;
    pengirimSemangat: string;
  };
  tidakDitemukan: {
    judul: string;
    deskripsi: string;
    catatan: string;
    tombolPanitia: string;
  };
  dataGanda: {
    judul: string;
    deskripsi: string;
    labelNim: string;
    placeholderNim: string;
    tombolLanjut: string;
    pesanNimSalah: string;
  };
  rateLimit: {
    maksPercobaan: number;
    jendelaDetik: number;
  };
  links: {
    grupWhatsapp: string;
    instagram: string;
    instagramHandle: string;
    waPanitia: string;
  };
  divisiMto: InfoDivisi[];
  // Ubah ke false setelah data/peserta.json diisi data asli.
  menggunakanDataContoh: boolean;
  catatanDataContoh: string;
}

export const PENGUMUMAN_CONFIG: ConfigPengumuman = {
  organisasi: {
    nama: "Managerial Trainer Organization",
    singkatan: "MTO",
    afiliasi: "Fakultas Rekayasa Industri, Telkom University",
    periode: "2026/2027",
    logoPath: "/logo-mto.png",
    logoAlt: "Logo Managerial Trainer Organization",
  },
  halaman: {
    judul: "Pengumuman Hasil Seleksi MTO 2026/2027",
    subjudul:
      "Masukkan alamat email yang kamu pakai saat mendaftar untuk membuka surat keputusan.",
    judulInformasi: "GET TO KNOW\n4 DEPARTMENTS OF MTO",
    subjudulInformasi: "",
    paragrafInformasi: [],
    keteranganLangkah:
      "Tiga tahap singkat: siapkan email pendaftaran, buka surat keputusan, lalu ikuti arahan selanjutnya.",
    langkahAlur: [
      { nomor: "01", label: "Siapkan Email" },
      { nomor: "02", label: "Buka Surat" },
      { nomor: "03", label: "Arahan Lanjut" },
    ],
    judulCekHasil: "Cek Hasil Seleksi",
    labelEmail: "Email pendaftaran",
    placeholderEmail: "nama@domain.ac.id",
    bantuanEmail: "Gunakan email yang sama dengan formulir pendaftaran.",
    tombolHero: "Cek Hasil Seleksi",
    tombolHeroInfo: "Baca informasi",
    tombolLihatHasil: "Lihat hasil",
    tombolMemuat: "Membuka surat...",
    teksMemuat: "Membuka surat keputusan...",
    tombolCekLagi: "Cek email lain",
  },
  introSinematik: {
    aktif: true,
    barisPertama: "Are you ready",
    barisKedua: "for the result?",
    kodePrank: "404",
    judulPrank: "This page could not be found.",
    subjudulPrank: "Bercanda hehe 😋",
    judulApresiasi: "Terima kasih sudah berjuang",
    subjudulApresiasi: "dan melewati berbagai tahap seleksi",
    tahapSeleksi: "LGD, WAWANCARA + PRESENTASI",
    labelPenerima: "Kepada,",
    tombolLewati: "Lewati",
  },
  surat: {
    perihal: "Keputusan Hasil Seleksi Anggota Baru Periode 2026/2027",
    kotaTanggal: "Bandung, 26 Desember 2026",
    penandatanganKeterangan: "Yang meresmikan dan menyetujui,",
    penandatanganJabatan: "Ketua Umum MTO",
    penandatanganNama: "Maurellio Christopher Yonathan",
    penandatanganTtdPath: "/ttd-ketum.png",
    penandatanganTtdAlt: "Stempel MTO dan tanda tangan Ketua Umum MTO",
  },
  hasilLolos: {
    // Ubah ke true bila divisi sudah siap diumumkan ke peserta.
    tampilkanDivisi: false,
    stempel: "LOLOS",
    salam: "Selamat bergabung,",
    paragrafUtama:
      "Berdasarkan rangkaian seleksi periode 2026/2027, panitia menyatakan kamu diterima sebagai bagian dari Managerial Trainer Organization.",
    judulLangkah: "Langkah berikutnya",
    langkahSelanjutnya: [
      "Masuk ke grup WhatsApp anggota baru lewat tombol di bawah untuk menerima jadwal welcoming session dan arahan perdana.",
      "Simpan atau tangkap layar surat ini sebagai bukti penerimaan saat konfirmasi kehadiran.",
      "Gunakan nama asli saat memperkenalkan diri di dalam grup.",
    ],
    tombolGrup: "Gabung grup WhatsApp",
  },
  hasilTidakLolos: {
    stempel: "TIDAK LOLOS",
    salam: "Terima kasih telah mendaftar,",
    paragrafUtama:
      "Setelah meninjau seluruh tahapan seleksi periode 2026/2027, panitia belum dapat menerima kamu bergabung pada kepengurusan kali ini.",
    paragrafKedua:
      "Kami menghargai waktu dan usaha yang kamu berikan selama proses seleksi. Jika masih berminat di periode mendatang, pendaftaran MTO akan dibuka kembali tahun depan.",
    teksAjakanIg: "Informasi kegiatan dan rekrutmen berikutnya kami bagikan melalui Instagram.",
    labelIg: "Kunjungi @mto.fri di Instagram",
    judulSemangat: "Tetap semangat",
    pesanSemangat:
      "Satu hasil seleksi bukan ukuran dari kemampuan maupun usaha yang sudah kamu berikan. Terus asah pengalaman di ruang belajar lain, dan kami senang bila bisa bertemu lagi di kesempatan berikutnya.",
    penutupSemangat: "Salam hangat,",
    pengirimSemangat: "Panitia Seleksi MTO 2026/2027",
  },
  tidakDitemukan: {
    judul: "Email tidak ditemukan",
    deskripsi:
      "Kami belum menemukan alamat email tersebut di daftar peserta seleksi periode 2026/2027. Ini bukan berarti kamu tidak lolos.",
    catatan:
      "Periksa kembali ejaan email, termasuk kemungkinan memakai email pribadi atau email kampus yang berbeda saat mendaftar. Jika sudah benar tetapi tetap tidak muncul, hubungi panitia.",
    tombolPanitia: "Hubungi panitia via WhatsApp",
  },
  dataGanda: {
    judul: "Perlu verifikasi tambahan",
    deskripsi:
      "Ditemukan lebih dari satu catatan untuk alamat email ini. Masukkan NIM untuk menampilkan surat yang sesuai.",
    labelNim: "NIM",
    placeholderNim: "Contoh: 1201240001",
    tombolLanjut: "Verifikasi dan lihat hasil",
    pesanNimSalah:
      "NIM tidak cocok dengan data pada email tersebut. Periksa kembali lalu coba lagi.",
  },
  rateLimit: {
    maksPercobaan: 10,
    jendelaDetik: 60,
  },
  links: {
    grupWhatsapp:
      "https://chat.whatsapp.com/BuKAVePFJGZ9sC2Sycig0U?s=cl&p=i&iam=2",
    instagram: "https://instagram.com/mto.fri",
    instagramHandle: "@mto.fri",
    // Ganti nomor dengan WhatsApp narahubung panitia (format 628...).
    waPanitia:
      "https://wa.me/6280000000000?text=Halo%20Panitia%20MTO%2C%20saya%20ingin%20menanyakan%20email%20pendaftaran%20saya%20yang%20belum%20ditemukan%20di%20halaman%20pengumuman%202026%2F2027.",
  },
  divisiMto: [
    {
      nomor: "01",
      kode: "MI",
      nama: "Managerial Internal",
      deskripsi:
        "Memantau kinerja dan keaktifan anggota setiap departemen, menampung aspirasi bulanan secara rahasia, mengelola database anggota, serta membangun keakraban internal.",
      proker: [
        "Ngumbar",
        "MTO of the Month",
        "Appraisals",
        "Level Up Day",
        "MTOUTBOND",
        "Makrab MTO",
        "KPI",
      ],
      gambar: "/divisi/mi.jpg",
      gambarAlt: "Foto tim departemen Managerial Internal MTO",
      aksen: "maroon",
    },
    {
      nomor: "02",
      kode: "SD",
      nama: "Self Development",
      deskripsi:
        "Mengembangkan kemampuan anggota MTO dengan fokus ke pihak eksternal melalui program kerja nyata sebagai praktik langsung dari pelatihan internal.",
      proker: [
        "MTO Night Carnival",
        "MTO Visit Company",
        "MTO Visit Community",
        "Gathering with Alumni",
        "MTO-COMPAS",
      ],
      gambar: "/divisi/sd.jpg",
      gambarAlt: "Foto tim departemen Self Development MTO",
      aksen: "gold",
    },
    {
      nomor: "03",
      kode: "SI",
      nama: "Self Improvement",
      deskripsi:
        "Meningkatkan dan menyalurkan kemampuan anggota internal lewat pelatihan berbasis soft skills, workshop, survei kebutuhan keterampilan, dan evaluasi hasil pelatihan.",
      proker: ["Open Discussion", "Training Internal"],
      gambar: "/divisi/si.jpg",
      gambarAlt: "Foto tim departemen Self Improvement MTO",
      aksen: "green",
    },
    {
      nomor: "04",
      kode: "MP",
      nama: "Media Publication",
      deskripsi:
        "Mengelola komunikasi publik, konten edukatif, desain grafis, dokumentasi kegiatan, media sosial, serta citra organisasi di berbagai platform.",
      proker: [
        "Content Materi",
        "Foto Kepengurusan",
        "Varsity & Lanyard",
        "MT Cast",
        "Collaboration",
      ],
      gambar: "/divisi/mp.jpg",
      gambarAlt: "Foto tim departemen Media Publication MTO",
      aksen: "muted",
    },
  ],
  menggunakanDataContoh: false,
  catatanDataContoh:
    "Saat ini halaman memakai data contoh untuk pengujian. Ganti data/peserta.json sebelum tautan dibagikan ke peserta.",
};
