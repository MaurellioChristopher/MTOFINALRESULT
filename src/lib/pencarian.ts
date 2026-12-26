import type { DataPeserta } from "@/lib/types";

const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalisasiEmail(nilai: string): string {
  return nilai.trim().toLowerCase();
}

export function validasiFormatEmail(email: string): boolean {
  return email.length > 3 && email.length <= 254 && POLA_EMAIL.test(email);
}

export function normalisasiNim(nilai: string): string {
  return nilai.trim().replace(/\s+/g, "").toLowerCase();
}

export function cariBerdasarkanEmail(
  daftar: DataPeserta[],
  emailInput: string
): DataPeserta[] {
  const target = normalisasiEmail(emailInput);
  return daftar.filter((peserta) => normalisasiEmail(peserta.email) === target);
}

export function saringDenganNim(
  kandidat: DataPeserta[],
  nimInput: string
): DataPeserta | null {
  const targetNim = normalisasiNim(nimInput);
  if (!targetNim) return null;

  const cocok = kandidat.find(
    (peserta) => peserta.nim && normalisasiNim(peserta.nim) === targetNim
  );
  return cocok ?? null;
}
