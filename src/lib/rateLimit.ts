interface CatatanBatas {
  hitungan: number;
  resetPada: number;
}

export interface HasilRateLimit {
  diizinkan: boolean;
  sisa: number;
  tungguDetik: number;
}

// In-memory limiter berlaku per instance server.
// Untuk trafik multi-instance tinggi di Vercel, pindahkan penyimpanan ke Redis/Upstash.
const penyimpanan = new Map<string, CatatanBatas>();

function bersihkanKedaluwarsa(sekarang: number) {
  if (penyimpanan.size < 500) return;
  for (const [kunci, nilai] of penyimpanan.entries()) {
    if (nilai.resetPada <= sekarang) {
      penyimpanan.delete(kunci);
    }
  }
}

export function cekRateLimit(
  kunci: string,
  maksPercobaan: number,
  jendelaDetik: number
): HasilRateLimit {
  const sekarang = Date.now();
  const jendelaMs = jendelaDetik * 1000;
  bersihkanKedaluwarsa(sekarang);

  const catatan = penyimpanan.get(kunci);

  if (!catatan || catatan.resetPada <= sekarang) {
    penyimpanan.set(kunci, {
      hitungan: 1,
      resetPada: sekarang + jendelaMs,
    });
    return {
      diizinkan: true,
      sisa: Math.max(0, maksPercobaan - 1),
      tungguDetik: jendelaDetik,
    };
  }

  if (catatan.hitungan >= maksPercobaan) {
    const tungguDetik = Math.max(1, Math.ceil((catatan.resetPada - sekarang) / 1000));
    return {
      diizinkan: false,
      sisa: 0,
      tungguDetik,
    };
  }

  catatan.hitungan += 1;
  penyimpanan.set(kunci, catatan);

  return {
    diizinkan: true,
    sisa: Math.max(0, maksPercobaan - catatan.hitungan),
    tungguDetik: Math.max(1, Math.ceil((catatan.resetPada - sekarang) / 1000)),
  };
}

export function ambilIpPengunjung(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim() || "tidak-diketahui";
  }
  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "lokal";
}
