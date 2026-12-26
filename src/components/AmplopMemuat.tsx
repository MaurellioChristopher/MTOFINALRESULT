import { PENGUMUMAN_CONFIG } from "@/config/pengumuman";

export function AmplopMemuat() {
  const { organisasi, surat } = PENGUMUMAN_CONFIG;

  return (
    <section
      className="paper-sheet rounded-[6px] px-5 py-8 sm:px-9 sm:py-10"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="flex items-center gap-3">
        <img
          src={organisasi.logoPath}
          alt=""
          width={44}
          height={44}
          className="h-11 w-11 shrink-0 object-contain"
        />
        <div className="min-w-0">
          <p className="font-display text-[15px] font-bold leading-snug text-[var(--color-mto-maroon)]">
            {organisasi.nama}
          </p>
          <p className="text-xs leading-snug text-[var(--color-mto-muted)]">
            {surat.perihal}
          </p>
        </div>
      </div>

      <div className="kop-rule my-5" aria-hidden="true" />

      <p className="font-display text-base font-semibold text-[var(--color-mto-ink)]">
        Memeriksa data pendaftaran...
      </p>
      <p className="mt-1 font-letter text-sm text-[var(--color-mto-muted)]">
        Mohon tunggu sebentar selagi server menyiapkan dokumenmu.
      </p>

      <div
        className="mt-6 h-[2px] w-full overflow-hidden bg-[var(--color-mto-rule)]"
        aria-hidden="true"
      >
        <div className="letter-wait-bar h-full w-1/3 bg-[var(--color-mto-maroon)]" />
      </div>
    </section>
  );
}
