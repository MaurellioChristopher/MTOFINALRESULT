import { NextResponse } from "next/server";
import dataPesertaMentah from "@data/peserta.json";
import { PENGUMUMAN_CONFIG } from "@/config/pengumuman";
import {
  cariBerdasarkanEmail,
  normalisasiEmail,
  saringDenganNim,
  validasiFormatEmail,
} from "@/lib/pencarian";
import { ambilIpPengunjung, cekRateLimit } from "@/lib/rateLimit";
import { getSupabaseAdmin } from "@/lib/supabase";
import type { DataPeserta, HasilCekApi } from "@/lib/types";

const daftarPesertaLokal = dataPesertaMentah as DataPeserta[];

export const dynamic = "force-dynamic";

async function ambilKandidatPeserta(email: string): Promise<DataPeserta[]> {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return cariBerdasarkanEmail(daftarPesertaLokal, email);
  }

  const tampilkanDivisi = PENGUMUMAN_CONFIG.hasilLolos.tampilkanDivisi;

  if (tampilkanDivisi) {
    const { data, error } = await supabase
      .from("peserta")
      .select("nama, email, status, divisi, nim")
      .eq("email", email);

    if (error) {
      throw new Error(`Supabase query failed: ${error.message}`);
    }

    return (data ?? []).map((row) => ({
      nama: String(row.nama ?? ""),
      email: String(row.email ?? ""),
      status: row.status === "lolos" ? "lolos" : "tidak",
      ...(row.divisi ? { divisi: String(row.divisi) } : {}),
      ...(row.nim ? { nim: String(row.nim) } : {}),
    }));
  }

  const { data, error } = await supabase
    .from("peserta")
    .select("nama, email, status, nim")
    .eq("email", email);

  if (error) {
    throw new Error(`Supabase query failed: ${error.message}`);
  }

  return (data ?? []).map((row) => ({
    nama: String(row.nama ?? ""),
    email: String(row.email ?? ""),
    status: row.status === "lolos" ? "lolos" : "tidak",
    ...(row.nim ? { nim: String(row.nim) } : {}),
  }));
}

export async function POST(request: Request) {
  const ip = ambilIpPengunjung(request);
  const batas = cekRateLimit(
    ip,
    PENGUMUMAN_CONFIG.rateLimit.maksPercobaan,
    PENGUMUMAN_CONFIG.rateLimit.jendelaDetik
  );

  if (!batas.diizinkan) {
    const body: HasilCekApi = {
      hasil: "error",
      pesan: `Percobaan pencarian terlalu sering. Tunggu ${batas.tungguDetik} detik sebelum mencoba kembali.`,
    };
    return NextResponse.json(body, {
      status: 429,
      headers: {
        "Retry-After": String(batas.tungguDetik),
        "Cache-Control": "no-store",
      },
    });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    const body: HasilCekApi = {
      hasil: "error",
      pesan: "Permintaan tidak dapat dibaca. Muat ulang halaman lalu coba lagi.",
    };
    return NextResponse.json(body, {
      status: 400,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const rawEmail =
    typeof payload === "object" && payload !== null && "email" in payload
      ? String((payload as { email?: unknown }).email ?? "")
      : "";
  const rawNim =
    typeof payload === "object" && payload !== null && "nim" in payload
      ? String((payload as { nim?: unknown }).nim ?? "")
      : "";

  const email = normalisasiEmail(rawEmail);

  if (!validasiFormatEmail(email)) {
    const body: HasilCekApi = {
      hasil: "error",
      pesan: "Format email belum tepat. Contoh: nama@domain.ac.id.",
    };
    return NextResponse.json(body, {
      status: 400,
      headers: { "Cache-Control": "no-store" },
    });
  }

  let kandidat: DataPeserta[];
  try {
    kandidat = await ambilKandidatPeserta(email);
  } catch (err) {
    console.error("Gagal membaca data peserta:", err);
    const body: HasilCekApi = {
      hasil: "error",
      pesan: "Gagal membaca data seleksi saat ini. Coba lagi beberapa saat.",
    };
    return NextResponse.json(body, {
      status: 500,
      headers: { "Cache-Control": "no-store" },
    });
  }

  if (kandidat.length === 0) {
    const body: HasilCekApi = {
      hasil: "tidak_ditemukan",
      email,
    };
    return NextResponse.json(body, {
      headers: { "Cache-Control": "no-store" },
    });
  }

  let terpilih: DataPeserta | null = kandidat[0];

  if (kandidat.length > 1) {
    if (!rawNim.trim()) {
      const body: HasilCekApi = {
        hasil: "perlu_pembeda",
        email,
        pesan: PENGUMUMAN_CONFIG.dataGanda.deskripsi,
      };
      return NextResponse.json(body, {
        headers: { "Cache-Control": "no-store" },
      });
    }

    terpilih = saringDenganNim(kandidat, rawNim);
    if (!terpilih) {
      const body: HasilCekApi = {
        hasil: "perlu_pembeda",
        email,
        pesan: PENGUMUMAN_CONFIG.dataGanda.pesanNimSalah,
        pembedaSalah: true,
      };
      return NextResponse.json(body, {
        headers: { "Cache-Control": "no-store" },
      });
    }
  }

  if (terpilih.status === "lolos") {
    const body: HasilCekApi = {
      hasil: "lolos",
      nama: terpilih.nama,
      email: terpilih.email,
      ...(PENGUMUMAN_CONFIG.hasilLolos.tampilkanDivisi && terpilih.divisi
        ? { divisi: terpilih.divisi }
        : {}),
    };
    return NextResponse.json(body, {
      headers: { "Cache-Control": "no-store" },
    });
  }

  const body: HasilCekApi = {
    hasil: "tidak",
    nama: terpilih.nama,
    email: terpilih.email,
  };
  return NextResponse.json(body, {
    headers: { "Cache-Control": "no-store" },
  });
}
