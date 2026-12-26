"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AmplopMemuat } from "@/components/AmplopMemuat";
import { IntroSinematik, type BabakIntro } from "@/components/IntroSinematik";
import { SuratHasil } from "@/components/SuratHasil";
import { PENGUMUMAN_CONFIG } from "@/config/pengumuman";
import {
  playResolveCue,
  startIntroScore,
  stopIntroAudio,
} from "@/lib/introAudio";
import type { HasilCekApi } from "@/lib/types";

type TahapHalaman =
  | { jenis: "awal" }
  | { jenis: "memuat" }
  | { jenis: "lolos"; nama: string; email: string; divisi?: string }
  | { jenis: "tidak"; nama: string; email: string }
  | { jenis: "tidak_ditemukan"; email: string }
  | {
      jenis: "perlu_pembeda";
      email: string;
      pesan: string;
      pembedaSalah?: boolean;
    };

const POLA_EMAIL_CEPAT = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DURASI_RINGKAS_MS = 220;
const MS_PERTANYAAN = 2400;
const MS_PRANK_404 = 2000;
const MS_APRESIASI = 3000;
const MS_PENERIMA_TAHAN = 2200;
const MS_BELAH_CURTAIN = 1050;

function MailIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="pointer-events-none text-[var(--color-mto-muted)]"
    >
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

function WhatsAppOutlineIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  );
}

function cekGerakDikurangi(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function CekHasilClient() {
  const { halaman, introSinematik, tidakDitemukan, dataGanda, links } =
    PENGUMUMAN_CONFIG;

  const [email, setEmail] = useState("");
  const [nim, setNim] = useState("");
  const [errorInput, setErrorInput] = useState<string | null>(null);
  const [errorNim, setErrorNim] = useState<string | null>(null);
  const [sedangKirim, setSedangKirim] = useState(false);
  const [tahap, setTahap] = useState<TahapHalaman>({ jenis: "awal" });

  const [introAktif, setIntroAktif] = useState(false);
  const [babakIntro, setBabakIntro] = useState<BabakIntro>("pertanyaan");
  const [namaPenerima, setNamaPenerima] = useState<string | null>(null);
  const [menungguServerIntro, setMenungguServerIntro] = useState(false);
  const [suratTerungkap, setSuratTerungkap] = useState(true);

  const emailInputRef = useRef<HTMLInputElement>(null);
  const nimInputRef = useRef<HTMLInputElement>(null);
  const hasilHeadingRef = useRef<HTMLHeadingElement>(null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const hasilRef = useRef<{
    hasil: TahapHalaman | null;
    errorForm: string | null;
  } | null>(null);
  const babakPertanyaanSelesaiRef = useRef(false);
  const lewatiDitekanRef = useRef(false);
  const sesiIdRef = useRef(0);

  const bersihkanTimers = useCallback(() => {
    for (const id of timersRef.current) clearTimeout(id);
    timersRef.current = [];
  }, []);

  const jadwalkan = useCallback((fn: () => void, ms: number) => {
    const id = setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    return () => {
      bersihkanTimers();
      stopIntroAudio();
    };
  }, [bersihkanTimers]);

  useEffect(() => {
    if (introAktif) return;
    if (
      tahap.jenis === "lolos" ||
      tahap.jenis === "tidak" ||
      tahap.jenis === "tidak_ditemukan"
    ) {
      hasilHeadingRef.current?.focus({ preventScroll: true });
    } else if (tahap.jenis === "perlu_pembeda") {
      nimInputRef.current?.focus({ preventScroll: true });
    }
  }, [introAktif, tahap.jenis]);

  const terapkanHasilLangsung = useCallback(
    (hasil: TahapHalaman | null, errorForm: string | null) => {
      setIntroAktif(false);
      setMenungguServerIntro(false);
      setSedangKirim(false);
      setSuratTerungkap(true);
      if (hasil) {
        if (
          hasil.jenis === "perlu_pembeda" &&
          hasil.pembedaSalah
        ) {
          setErrorNim(hasil.pesan);
        } else {
          setErrorNim(null);
        }
        setTahap(hasil);
      } else {
        setErrorInput(errorForm);
        setTahap({ jenis: "awal" });
      }
    },
    []
  );

  const mulaiBelahKeSurat = useCallback(
    (sesiSaatIni: number) => {
      if (sesiIdRef.current !== sesiSaatIni) return;
      const siap = hasilRef.current;
      if (!siap || !siap.hasil || siap.errorForm) return;
      if (siap.hasil.jenis !== "lolos" && siap.hasil.jenis !== "tidak") {
        terapkanHasilLangsung(siap.hasil, siap.errorForm);
        return;
      }

      setErrorNim(null);
      setSuratTerungkap(false);
      setTahap(siap.hasil);
      const statusKeputusan = siap.hasil.jenis;
      requestAnimationFrame(() => {
        if (sesiIdRef.current !== sesiSaatIni) return;
        setBabakIntro("belah");
        playResolveCue(statusKeputusan);
      });

      jadwalkan(() => {
        if (sesiIdRef.current !== sesiSaatIni) return;
        setSuratTerungkap(true);
      }, 420);

      jadwalkan(() => {
        if (sesiIdRef.current !== sesiSaatIni) return;
        setIntroAktif(false);
        setSedangKirim(false);
        setMenungguServerIntro(false);
      }, MS_BELAH_CURTAIN);
    },
    [jadwalkan, terapkanHasilLangsung]
  );

  const lanjutkanKePrankLaluPenerima = useCallback(
    (sesiSaatIni: number) => {
      if (sesiIdRef.current !== sesiSaatIni) return;
      const siap = hasilRef.current;
      if (!siap) {
        setBabakIntro("penerima");
        setNamaPenerima(null);
        setMenungguServerIntro(true);
        return;
      }
      if (!siap.hasil || siap.errorForm) {
        bersihkanTimers();
        terapkanHasilLangsung(null, siap.errorForm);
        return;
      }
      if (siap.hasil.jenis !== "lolos" && siap.hasil.jenis !== "tidak") {
        bersihkanTimers();
        terapkanHasilLangsung(siap.hasil, null);
        return;
      }

      const namaAsli = siap.hasil.nama;
      setMenungguServerIntro(false);
      // Pre-mount real SuratHasil behind the solid curtain so images decode before the split.
      setTahap(siap.hasil);
      setSuratTerungkap(false);
      setNamaPenerima(namaAsli);
      setBabakIntro("prank");

      jadwalkan(() => {
        if (sesiIdRef.current !== sesiSaatIni) return;
        setBabakIntro("apresiasi");
      }, MS_PRANK_404);

      jadwalkan(() => {
        if (sesiIdRef.current !== sesiSaatIni) return;
        setBabakIntro("penerima");
      }, MS_PRANK_404 + MS_APRESIASI);

      jadwalkan(() => {
        mulaiBelahKeSurat(sesiSaatIni);
      }, MS_PRANK_404 + MS_APRESIASI + MS_PENERIMA_TAHAN);
    },
    [bersihkanTimers, jadwalkan, mulaiBelahKeSurat, terapkanHasilLangsung]
  );

  const handleLewatiIntro = useCallback(() => {
    const siap = hasilRef.current;
    lewatiDitekanRef.current = true;
    bersihkanTimers();
    stopIntroAudio();
    if (!siap) {
      setBabakIntro("penerima");
      setNamaPenerima(null);
      setMenungguServerIntro(true);
      babakPertanyaanSelesaiRef.current = true;
      return;
    }
    terapkanHasilLangsung(siap.hasil, siap.errorForm);
  }, [bersihkanTimers, terapkanHasilLangsung]);

  async function kirimPencarian(
    emailKirim: string,
    nimKirim?: string,
    pakaiIntro = false
  ) {
    bersihkanTimers();
    const sesiSaatIni = ++sesiIdRef.current;
    hasilRef.current = null;
    babakPertanyaanSelesaiRef.current = false;
    lewatiDitekanRef.current = false;

    const emailBersih = emailKirim.trim().toLowerCase();
    const gunakanCurtain =
      pakaiIntro && introSinematik.aktif && !cekGerakDikurangi();
    const waktuMulai = Date.now();

    setSedangKirim(true);
    setMenungguServerIntro(false);
    setNamaPenerima(null);
    setSuratTerungkap(false);

    if (gunakanCurtain) {
      startIntroScore();
      setBabakIntro("pertanyaan");
      setIntroAktif(true);
      jadwalkan(() => {
        if (sesiIdRef.current !== sesiSaatIni) return;
        babakPertanyaanSelesaiRef.current = true;
        lanjutkanKePrankLaluPenerima(sesiSaatIni);
      }, MS_PERTANYAAN);
    } else {
      setIntroAktif(false);
      setTahap({ jenis: "memuat" });
    }

    let hasilBerikutnya: TahapHalaman | null = null;
    let pesanGagalForm: string | null = null;

    try {
      const response = await fetch("/api/cek-hasil", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: emailBersih,
          ...(nimKirim ? { nim: nimKirim.trim() } : {}),
        }),
      });

      const data = (await response.json()) as HasilCekApi;

      if (!response.ok || data.hasil === "error") {
        pesanGagalForm =
          data.hasil === "error"
            ? data.pesan
            : "Terjadi kendala saat membuka pengumuman. Coba lagi beberapa saat.";
      } else if (data.hasil === "lolos") {
        hasilBerikutnya = {
          jenis: "lolos",
          nama: data.nama,
          email: data.email,
          divisi: data.divisi,
        };
      } else if (data.hasil === "tidak") {
        hasilBerikutnya = {
          jenis: "tidak",
          nama: data.nama,
          email: data.email,
        };
      } else if (data.hasil === "tidak_ditemukan") {
        hasilBerikutnya = {
          jenis: "tidak_ditemukan",
          email: data.email,
        };
      } else if (data.hasil === "perlu_pembeda") {
        hasilBerikutnya = {
          jenis: "perlu_pembeda",
          email: data.email,
          pesan: data.pesan,
          pembedaSalah: data.pembedaSalah,
        };
      }
    } catch {
      pesanGagalForm =
        "Koneksi terputus saat menghubungi server. Periksa jaringan lalu coba lagi.";
    }

    if (sesiIdRef.current !== sesiSaatIni) return;

    hasilRef.current = {
      hasil: hasilBerikutnya,
      errorForm: pesanGagalForm,
    };

    if (gunakanCurtain) {
      if (
        !hasilBerikutnya ||
        pesanGagalForm ||
        hasilBerikutnya.jenis === "tidak_ditemukan" ||
        hasilBerikutnya.jenis === "perlu_pembeda"
      ) {
        bersihkanTimers();
        stopIntroAudio();
        terapkanHasilLangsung(hasilBerikutnya, pesanGagalForm);
        return;
      }

      if (lewatiDitekanRef.current) {
        bersihkanTimers();
        terapkanHasilLangsung(hasilBerikutnya, pesanGagalForm);
        return;
      }

      if (babakPertanyaanSelesaiRef.current) {
        lanjutkanKePrankLaluPenerima(sesiSaatIni);
      }
      return;
    }

    const sudahBerjalan = Date.now() - waktuMulai;
    const sisaTunggu = Math.max(0, DURASI_RINGKAS_MS - sudahBerjalan);
    jadwalkan(() => {
      if (sesiIdRef.current !== sesiSaatIni) return;
      terapkanHasilLangsung(hasilBerikutnya, pesanGagalForm);
    }, sisaTunggu);
  }

  function handleSubmitEmail(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nilai = email.trim();

    if (!nilai) {
      setErrorInput("Isi alamat email pendaftaran terlebih dahulu.");
      emailInputRef.current?.focus();
      return;
    }

    if (!POLA_EMAIL_CEPAT.test(nilai)) {
      setErrorInput("Format email belum tepat. Contoh: nama@domain.ac.id.");
      emailInputRef.current?.focus();
      return;
    }

    setErrorInput(null);
    setErrorNim(null);
    setNim("");
    void kirimPencarian(nilai, undefined, true);
  }

  function handleSubmitNim(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (tahap.jenis !== "perlu_pembeda") return;

    const nimBersih = nim.trim();
    if (!nimBersih) {
      setErrorNim("Isi NIM untuk membedakan catatan email yang sama.");
      nimInputRef.current?.focus();
      return;
    }

    setErrorNim(null);
    void kirimPencarian(tahap.email, nimBersih, true);
  }

  function handleCekLagi() {
    sesiIdRef.current += 1;
    bersihkanTimers();
    stopIntroAudio();
    hasilRef.current = null;
    babakPertanyaanSelesaiRef.current = false;
    lewatiDitekanRef.current = false;
    setIntroAktif(false);
    setSedangKirim(false);
    setMenungguServerIntro(false);
    setNamaPenerima(null);
    setSuratTerungkap(true);
    setTahap({ jenis: "awal" });
    setNim("");
    setErrorInput(null);
    setErrorNim(null);
    requestAnimationFrame(() => {
      emailInputRef.current?.focus();
    });
  }

  const portalIntro = introAktif ? (
    <IntroSinematik
      babak={babakIntro}
      namaPenerima={namaPenerima}
      menungguServer={menungguServerIntro}
      onLewati={handleLewatiIntro}
    />
  ) : null;

  if (tahap.jenis === "memuat") {
    return (
      <>
        <AmplopMemuat />
        {portalIntro}
      </>
    );
  }

  if (tahap.jenis === "lolos" || tahap.jenis === "tidak") {
    return (
      <>
        <SuratHasil
          status={tahap.jenis}
          nama={tahap.nama}
          email={tahap.email}
          divisi={tahap.jenis === "lolos" ? tahap.divisi : undefined}
          onCekLagi={handleCekLagi}
          headingRef={hasilHeadingRef}
          terungkap={suratTerungkap}
        />
        {portalIntro}
      </>
    );
  }

  if (tahap.jenis === "tidak_ditemukan") {
    return (
      <div className="letter-arrive">
        <div
          className="paper-sheet rounded-[6px] px-5 py-7 sm:px-9 sm:py-9"
          role="region"
          aria-labelledby="judul-tidak-ditemukan"
        >
          <div className="kop-rule mb-5" aria-hidden="true" />
          <h3
            id="judul-tidak-ditemukan"
            ref={hasilHeadingRef}
            tabIndex={-1}
            className="font-display text-2xl font-bold leading-snug text-balance text-[var(--color-mto-ink)] focus:outline-none"
          >
            {tidakDitemukan.judul}
          </h3>
          <p className="mt-2 font-letter text-sm text-[var(--color-mto-muted)] break-all">
            Email yang dicari:{" "}
            <span className="font-semibold text-[var(--color-mto-ink)]">
              {tahap.email}
            </span>
          </p>
          <p className="mt-4 font-letter text-[16px] leading-relaxed text-[var(--color-mto-ink)]">
            {tidakDitemukan.deskripsi}
          </p>
          <p className="mt-3 font-letter text-[15px] leading-relaxed text-[var(--color-mto-muted)]">
            {tidakDitemukan.catatan}
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href={links.waPanitia}
              target="_blank"
              rel="noopener noreferrer"
              className="font-display inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2.5 rounded-[4px] bg-[var(--color-mto-maroon)] px-5 py-3 text-[15px] font-semibold text-[var(--color-mto-paper)] transition-colors hover:bg-[var(--color-mto-maroon-dark)] active:bg-[var(--color-mto-maroon-deep)]"
            >
              <WhatsAppOutlineIcon />
              <span>{tidakDitemukan.tombolPanitia}</span>
            </a>
            <button
              type="button"
              onClick={handleCekLagi}
              className="font-display inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center rounded-[4px] border border-[var(--color-mto-border)] bg-transparent px-5 py-3 text-[15px] font-semibold text-[var(--color-mto-ink)] transition-colors hover:bg-[var(--color-mto-paper-tint)] active:bg-[#efe6d6]"
            >
              {halaman.tombolCekLagi}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (tahap.jenis === "perlu_pembeda") {
    return (
      <div className="letter-arrive">
        <div
          className="paper-sheet rounded-[6px] px-5 py-7 sm:px-9 sm:py-9"
          role="region"
          aria-labelledby="judul-perlu-pembeda"
        >
          <div className="kop-rule mb-5" aria-hidden="true" />
          <h3
            id="judul-perlu-pembeda"
            className="font-display text-2xl font-bold leading-snug text-balance text-[var(--color-mto-ink)]"
          >
            {dataGanda.judul}
          </h3>
          <p className="mt-2 font-letter text-sm text-[var(--color-mto-muted)] break-all">
            Email:{" "}
            <span className="font-semibold text-[var(--color-mto-ink)]">
              {tahap.email}
            </span>
          </p>
          <p className="mt-3 font-letter text-[15px] leading-relaxed text-[var(--color-mto-ink)]">
            {dataGanda.deskripsi}
          </p>

          <form onSubmit={handleSubmitNim} noValidate className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="nim-peserta"
                className="block font-display text-sm font-semibold text-[var(--color-mto-ink)]"
              >
                {dataGanda.labelNim}
              </label>
              <input
                ref={nimInputRef}
                id="nim-peserta"
                name="nim"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                value={nim}
                onChange={(e) => {
                  setNim(e.target.value);
                  if (errorNim) setErrorNim(null);
                }}
                placeholder={dataGanda.placeholderNim}
                aria-invalid={errorNim ? true : undefined}
                aria-describedby={errorNim ? "error-nim" : undefined}
                className={`mt-1.5 block min-h-[48px] w-full rounded-[4px] border bg-white px-4 py-3 text-[16px] text-[var(--color-mto-ink)] placeholder:text-[#78655e] transition-colors scroll-mb-24 ${
                  errorNim
                    ? "border-[var(--color-stamp-tidak)]"
                    : "border-[var(--color-mto-border)] focus:border-[var(--color-mto-maroon)]"
                }`}
              />
              {errorNim ? (
                <p
                  id="error-nim"
                  role="alert"
                  className="mt-2 text-sm font-medium text-[var(--color-stamp-tidak)]"
                >
                  {errorNim}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="submit"
                disabled={sedangKirim}
                className="font-display inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center rounded-[4px] bg-[var(--color-mto-maroon)] px-6 py-3 text-[15px] font-semibold text-[var(--color-mto-paper)] transition-colors hover:bg-[var(--color-mto-maroon-dark)] active:bg-[var(--color-mto-maroon-deep)] disabled:opacity-70"
              >
                {dataGanda.tombolLanjut}
              </button>
              <button
                type="button"
                onClick={handleCekLagi}
                className="font-display inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center rounded-[4px] border border-[var(--color-mto-border)] bg-transparent px-5 py-3 text-[15px] font-semibold text-[var(--color-mto-ink)] transition-colors hover:bg-[var(--color-mto-paper-tint)]"
              >
                {halaman.tombolCekLagi}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <>
      <div
        className="paper-sheet rounded-[6px] px-5 py-6 sm:px-9 sm:py-8 lg:px-10 lg:py-9"
        aria-label="Formulir cek hasil seleksi"
      >
        <div className="kop-rule mb-5 sm:mb-6" aria-hidden="true" />

        <form onSubmit={handleSubmitEmail} noValidate className="space-y-3">
          <div>
            <label
              htmlFor="email-peserta"
              className="block font-display text-[15px] font-semibold text-[var(--color-mto-ink)]"
            >
              {halaman.labelEmail}
            </label>
            <p
              id="bantuan-email"
              className="mt-1 text-sm leading-snug text-[var(--color-mto-muted)]"
            >
              {halaman.bantuanEmail}
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
            <div className="relative min-w-0 flex-1">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2">
                <MailIcon />
              </span>
              <input
                ref={emailInputRef}
                id="email-peserta"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errorInput) setErrorInput(null);
                }}
                placeholder={halaman.placeholderEmail}
                aria-invalid={errorInput ? true : undefined}
                aria-describedby={
                  errorInput ? "bantuan-email error-email" : "bantuan-email"
                }
                className={`block min-h-[50px] w-full rounded-[4px] border bg-white pl-11 pr-4 py-3 text-[16px] text-[var(--color-mto-ink)] placeholder:text-[#78655e] transition-colors scroll-mb-28 ${
                  errorInput
                    ? "border-[var(--color-stamp-tidak)]"
                    : "border-[var(--color-mto-border)] hover:border-[var(--color-mto-ink)] focus:border-[var(--color-mto-maroon)]"
                }`}
              />
            </div>

            <button
              type="submit"
              disabled={sedangKirim}
              className="font-display inline-flex min-h-[50px] w-full shrink-0 items-center justify-center rounded-[4px] bg-[var(--color-mto-maroon)] px-6 py-3 text-[16px] font-semibold text-[var(--color-mto-paper)] transition-colors hover:bg-[var(--color-mto-maroon-dark)] active:bg-[var(--color-mto-maroon-deep)] disabled:opacity-70 sm:w-auto sm:min-w-[144px]"
            >
              {sedangKirim ? halaman.tombolMemuat : halaman.tombolLihatHasil}
            </button>
          </div>

          {errorInput ? (
            <p
              id="error-email"
              role="alert"
              className="text-sm font-medium text-[var(--color-stamp-tidak)]"
            >
              {errorInput}
            </p>
          ) : null}
        </form>
      </div>
      {portalIntro}
    </>
  );
}
