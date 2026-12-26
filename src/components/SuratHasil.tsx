import { PENGUMUMAN_CONFIG } from "@/config/pengumuman";

interface SuratHasilProps {
  status: "lolos" | "tidak";
  nama: string;
  email: string;
  divisi?: string;
  onCekLagi: () => void;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  terungkap?: boolean;
}

function WhatsAppMark() {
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

function InstagramMark() {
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
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export function SuratHasil({
  status,
  nama,
  email,
  divisi,
  onCekLagi,
  headingRef,
  terungkap = true,
}: SuratHasilProps) {
  const { organisasi, surat, hasilLolos, hasilTidakLolos, links, halaman } =
    PENGUMUMAN_CONFIG;
  const isLolos = status === "lolos";

  return (
    <div className={terungkap ? "letter-arrive" : ""}>
      <article
        className="paper-sheet rounded-[6px] px-5 py-5 sm:px-8 sm:py-6 lg:px-10 lg:py-7"
        aria-labelledby="judul-surat-keputusan"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src={organisasi.logoPath}
              alt={organisasi.logoAlt}
              width={50}
              height={50}
              className="h-11 w-11 sm:h-12 sm:w-12 shrink-0 object-contain"
            />
            <div className="min-w-0">
              <p className="font-display text-[15px] sm:text-base font-bold leading-snug text-[var(--color-mto-maroon)]">
                {organisasi.nama}
              </p>
              <p className="text-xs sm:text-[13px] leading-snug text-[var(--color-mto-muted)]">
                {organisasi.afiliasi}
              </p>
            </div>
          </div>

          <span
            className={`decision-stamp ${
              terungkap ? "stamp-press" : "opacity-0"
            } ${
              isLolos
                ? "decision-stamp-lolos text-[22px] sm:text-[28px] lg:text-[32px]"
                : "decision-stamp-tidak text-lg sm:text-2xl lg:text-[26px]"
            }`}
            role="img"
            aria-label={`Keputusan seleksi: ${
              isLolos ? hasilLolos.stempel : hasilTidakLolos.stempel
            }`}
          >
            {isLolos ? hasilLolos.stempel : hasilTidakLolos.stempel}
          </span>
        </div>

        <div className="kop-rule kop-rule-draw mt-5 mb-4 sm:my-4" aria-hidden="true" />

        <dl className="font-letter grid grid-cols-1 gap-y-0.5 sm:grid-cols-[auto_1fr] sm:gap-x-3 text-[13.5px] text-[var(--color-mto-muted)] border-b border-[var(--color-mto-rule)] pb-3">
          <dt className="font-semibold text-[var(--color-mto-ink)]">Perihal</dt>
          <dd>{surat.perihal}</dd>
        </dl>

        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-[1.35fr_0.85fr] lg:items-center lg:gap-8">
          <div className="min-w-0">
            <p className="font-letter text-sm text-[var(--color-mto-muted)]">
              {isLolos ? hasilLolos.salam : hasilTidakLolos.salam}
            </p>
            <h2
              id="judul-surat-keputusan"
              ref={headingRef}
              tabIndex={-1}
              className="mt-0.5 font-display text-[clamp(1.4rem,3.6vw,1.8rem)] font-bold leading-tight text-balance text-[var(--color-mto-ink)] break-words focus:outline-none"
            >
              {nama}
            </h2>
            <p className="mt-0.5 font-letter text-xs sm:text-sm text-[var(--color-mto-muted)] break-all">
              {email}
            </p>

            {isLolos ? (
              <div className="mt-4 space-y-3.5 font-letter text-[15px] leading-relaxed text-[var(--color-mto-ink)]">
                <p>{hasilLolos.paragrafUtama}</p>

                {hasilLolos.tampilkanDivisi && divisi ? (
                  <div className="flex flex-col gap-0.5 border-y border-[var(--color-mto-rule)] bg-[var(--color-mto-paper-tint)] px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between">
                    <span className="font-display text-xs font-medium text-[var(--color-mto-muted)]">
                      Divisi penempatan
                    </span>
                    <span className="font-display text-base font-bold text-[var(--color-mto-maroon)]">
                      {divisi}
                    </span>
                  </div>
                ) : null}

                <div>
                  <h3 className="font-display text-sm font-bold text-[var(--color-mto-ink)]">
                    {hasilLolos.judulLangkah}
                  </h3>
                  <ol className="mt-1.5 space-y-1.5 pl-5 list-decimal text-[13.5px] leading-relaxed text-[var(--color-mto-ink)] marker:font-display marker:font-semibold marker:text-[var(--color-mto-maroon)]">
                    {hasilLolos.langkahSelanjutnya.map((langkah, idx) => (
                      <li key={idx}>{langkah}</li>
                    ))}
                  </ol>
                </div>

                <div className="pt-1">
                  <a
                    href={links.grupWhatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-display inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center gap-2.5 rounded-[4px] bg-[var(--color-btn-wa)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-btn-wa-hover)] active:bg-[#0d3f25]"
                  >
                    <WhatsAppMark />
                    <span>{hasilLolos.tombolGrup}</span>
                  </a>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-3 font-letter text-[15px] leading-relaxed text-[var(--color-mto-ink)]">
                <p>{hasilTidakLolos.paragrafUtama}</p>
                <p>{hasilTidakLolos.paragrafKedua}</p>

                <div className="pt-1">
                  <p className="text-[13.5px] text-[var(--color-mto-muted)]">
                    {hasilTidakLolos.teksAjakanIg}
                  </p>
                  <a
                    href={links.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2.5 font-display inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center gap-2.5 rounded-[4px] border border-[var(--color-mto-maroon)] bg-transparent px-5 py-2.5 text-sm font-semibold text-[var(--color-mto-maroon)] transition-colors hover:bg-[var(--color-mto-maroon)] hover:text-[var(--color-mto-paper)] active:bg-[var(--color-mto-maroon-dark)] active:text-[var(--color-mto-paper)]"
                  >
                    <InstagramMark />
                    <span>{hasilTidakLolos.labelIg}</span>
                  </a>
                </div>
              </div>
            )}
          </div>

          {isLolos ? (
            <div className="signature-arrive border-t border-[var(--color-mto-rule)] pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-7 font-letter text-[13px] text-[var(--color-mto-muted)]">
              <div className="mx-auto flex flex-col items-center text-center">
                <p>{surat.kotaTanggal}</p>
                <p className="mt-1">{surat.penandatanganKeterangan}</p>
                <p className="mt-0.5 font-display font-bold text-[var(--color-mto-ink)]">
                  {surat.penandatanganJabatan}
                </p>

                <img
                  src={surat.penandatanganTtdPath}
                  alt={surat.penandatanganTtdAlt}
                  width={177}
                  height={130}
                  className="my-2.5 h-[112px] w-auto sm:h-[124px] object-contain mix-blend-multiply"
                />

                <p className="font-display font-bold text-[14px] text-[var(--color-mto-ink)] underline underline-offset-4 decoration-[var(--color-mto-border)]">
                  {surat.penandatanganNama}
                </p>
              </div>
            </div>
          ) : (
            <aside
              aria-label="Pesan semangat dari panitia"
              className="signature-arrive border-t border-[var(--color-mto-rule)] pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-7"
            >
              <div className="mx-auto flex flex-col items-center text-center lg:items-start lg:text-left">
                <p className="font-display text-lg font-bold text-[var(--color-mto-maroon)]">
                  {hasilTidakLolos.judulSemangat}
                </p>
                <div
                  className="my-2.5 h-[2px] w-10 bg-[var(--color-mto-gold)]"
                  aria-hidden="true"
                />
                <p className="font-letter text-[14.5px] leading-relaxed text-[var(--color-mto-ink)]">
                  {hasilTidakLolos.pesanSemangat}
                </p>
                <p className="mt-4 font-letter text-[13px] text-[var(--color-mto-muted)]">
                  {hasilTidakLolos.penutupSemangat}
                </p>
                <p className="font-display text-[13.5px] font-bold text-[var(--color-mto-ink)]">
                  {hasilTidakLolos.pengirimSemangat}
                </p>
              </div>
            </aside>
          )}
        </div>
      </article>

      <div className="mt-4 flex justify-center">
        <button
          type="button"
          onClick={onCekLagi}
          className="font-display inline-flex min-h-[44px] items-center justify-center rounded-[4px] border border-[rgba(244,232,210,0.45)] bg-[rgba(34,4,4,0.65)] px-5 py-2 text-sm font-semibold text-[#f4e8d2] transition-colors hover:bg-[rgba(34,4,4,0.88)] hover:text-white"
        >
          {halaman.tombolCekLagi}
        </button>
      </div>
    </div>
  );
}
