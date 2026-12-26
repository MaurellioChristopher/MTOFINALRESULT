import { CekHasilClient } from "@/components/CekHasilClient";
import { ScrollProgressBar } from "@/components/ScrollProgressBar";
import { ScrollReveal } from "@/components/ScrollReveal";
import { PENGUMUMAN_CONFIG } from "@/config/pengumuman";

const AKSEN_DIVISI = {
  maroon: "#731010",
  gold: "#7F5800",
  green: "#1B7F4B",
  muted: "#5C4742",
} as const;

export default function HomePage() {
  const {
    organisasi,
    halaman,
    divisiMto,
    links,
    menggunakanDataContoh,
    catatanDataContoh,
  } = PENGUMUMAN_CONFIG;

  return (
    <div className="flex min-h-dvh flex-col bg-[var(--color-mto-cream)]">
      <header className="sticky top-0 z-30 border-b border-[var(--color-mto-rule)] bg-[var(--color-mto-paper)]">
        <div className="flex h-[68px] w-full items-center justify-between gap-3 px-3 sm:px-6 lg:px-8">
          <a
            href="#beranda"
            className="flex min-h-[44px] min-w-0 items-center gap-2 sm:gap-2.5 text-[var(--color-mto-maroon)]"
          >
            <img
              src={organisasi.logoPath}
              alt={organisasi.logoAlt}
              width={40}
              height={40}
              className="h-8 w-8 sm:h-10 sm:w-10 shrink-0 object-contain"
            />
            <span className="hidden font-display text-[15px] font-bold tracking-[-0.01em] whitespace-nowrap sm:inline lg:hidden">
              {organisasi.singkatan}
            </span>
            <span className="hidden truncate font-display text-[15px] font-bold tracking-[-0.01em] lg:inline">
              {organisasi.nama}
            </span>
            <span
              className="mx-0.5 sm:mx-1.5 h-5 sm:h-6 w-[1px] shrink-0 bg-[var(--color-mto-rule)]"
              aria-hidden="true"
            />
            <img
              src="/logo-fri.png"
              alt="Logo Fakultas Rekayasa Industri, Telkom University"
              width={186}
              height={32}
              className="h-[18px] w-auto sm:h-[22px] lg:h-[25px] shrink-0 object-contain"
            />
          </a>

          <nav
            aria-label="Navigasi utama"
            className="flex shrink-0 items-center gap-1 sm:gap-2"
          >
            <a
              href="#beranda"
              className="hidden sm:inline-flex min-h-[44px] items-center rounded-[4px] px-3.5 font-display text-sm font-semibold text-[var(--color-mto-ink)] transition-colors hover:text-[var(--color-mto-maroon)]"
            >
              Beranda
            </a>
            <a
              href="#informasi"
              className="inline-flex min-h-[44px] items-center rounded-[4px] px-3 sm:px-3.5 font-display text-sm font-semibold text-[var(--color-mto-ink)] transition-colors hover:text-[var(--color-mto-maroon)]"
            >
              Informasi
            </a>
            <a
              href="#cek-hasil"
              className="inline-flex min-h-[44px] items-center rounded-[4px] bg-[var(--color-mto-maroon)] px-4 sm:px-5 font-display text-sm font-semibold text-[var(--color-mto-paper)] transition-colors hover:bg-[var(--color-mto-maroon-dark)] active:bg-[var(--color-mto-maroon-deep)] whitespace-nowrap"
            >
              Cek Hasil
            </a>
          </nav>
        </div>
        <ScrollProgressBar />
      </header>

      <main className="flex-1">
        <section
          id="beranda"
          className="hero-stage scroll-mt-[68px] flex min-h-[calc(100dvh-68px)] flex-col justify-between px-4 pt-10 pb-0 sm:px-8 sm:pt-10 lg:pt-10"
        >
          <img
            src="/hero-mto.jpg"
            alt=""
            width={1920}
            height={1080}
            fetchPriority="high"
            aria-hidden="true"
            className="hero-bg-zoom absolute inset-0 h-full w-full object-cover object-[center_58%]"
          />
          <div className="hero-scrim" aria-hidden="true" />

          <div className="relative z-10 mx-auto my-auto flex max-w-[1120px] flex-col items-center pb-10 text-center sm:my-0 sm:pb-12">
            <div className="hero-enter-logo rounded-full border-[3px] border-[#e8ce97] bg-[var(--color-mto-paper)] p-1.5 shadow-[0_10px_28px_rgba(14,1,1,0.5)]">
              <img
                src={organisasi.logoPath}
                alt={organisasi.logoAlt}
                width={126}
                height={126}
                fetchPriority="high"
                className="h-[88px] w-[88px] sm:h-[110px] sm:w-[110px] lg:h-[126px] lg:w-[126px] object-contain"
              />
            </div>

            <p className="hero-enter-meta hero-text-shadow mt-4 font-display text-[15px] sm:text-lg lg:text-[20px] font-bold tracking-[0.015em] text-[#e8ce97]">
              {organisasi.afiliasi}
            </p>

            <h1 className="hero-enter-title hero-text-shadow mt-2 max-w-[20ch] font-display text-[clamp(2.2rem,5.4vw,4.25rem)] font-extrabold leading-[1.02] tracking-[-0.03em] text-balance text-[#f4e8d2]">
              {halaman.judul}
            </h1>

            <p className="hero-enter-sub hero-text-shadow mt-3 max-w-[48ch] font-display text-[clamp(1rem,2vw,1.25rem)] font-semibold leading-snug text-balance text-[#ede0c8]">
              Surat keputusan resmi penerimaan anggota baru periode{" "}
              {organisasi.periode}.
            </p>
          </div>

          <a
            href="#informasi"
            aria-label="Scroll ke informasi departemen"
            className="hero-side-arrow absolute bottom-[154px] left-2.5 z-10 inline-flex min-h-[44px] min-w-[44px] flex-col items-center justify-center text-[#f4e8d2] transition-colors hover:text-[#e8ce97] focus-visible:outline-[#e8ce97] sm:bottom-[116px] sm:left-5 lg:left-8"
          >
            <svg
              width="24"
              height="44"
              viewBox="0 0 24 44"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="hero-side-arrow-svg drop-shadow-[0_2px_8px_rgba(12,1,1,0.75)]"
            >
              <line x1="12" y1="2" x2="12" y2="39" />
              <path d="m5 32 7 7 7-7" />
            </svg>
          </a>

          <a
            href="#informasi"
            aria-label="Scroll ke informasi departemen"
            className="hero-side-arrow absolute bottom-[154px] right-2.5 z-10 inline-flex min-h-[44px] min-w-[44px] flex-col items-center justify-center text-[#f4e8d2] transition-colors hover:text-[#e8ce97] focus-visible:outline-[#e8ce97] sm:bottom-[116px] sm:right-5 lg:right-8"
          >
            <svg
              width="24"
              height="44"
              viewBox="0 0 24 44"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="hero-side-arrow-svg drop-shadow-[0_2px_8px_rgba(12,1,1,0.75)]"
            >
              <line x1="12" y1="2" x2="12" y2="39" />
              <path d="m5 32 7 7 7-7" />
            </svg>
          </a>

          <div className="hero-enter-bar relative z-10 -mx-4 border-t border-[rgba(224,168,46,0.52)] bg-[rgba(26,3,3,0.92)] sm:-mx-8">
            <div className="grid w-full grid-cols-1 items-center gap-3 px-4 py-4 sm:px-6 md:grid-cols-[1fr_auto_1fr] lg:px-8 xl:px-10">
              <div className="hidden items-center gap-6 md:flex">
                <div>
                  <p className="font-display text-[11px] font-semibold tracking-[0.06em] text-[#e8ce97] uppercase">
                    Periode
                  </p>
                  <p className="font-display text-[15px] font-bold text-[#f4e8d2]">
                    {organisasi.periode}
                  </p>
                </div>
                <span
                  className="h-7 w-[1px] bg-[rgba(232,206,151,0.3)]"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-display text-[11px] font-semibold tracking-[0.06em] text-[#e8ce97] uppercase">
                    Pengumuman
                  </p>
                  <p className="font-display text-[15px] font-bold text-[#f4e8d2]">
                    26 Desember 2026
                  </p>
                </div>
              </div>

              <a
                href="#informasi"
                className="mx-auto inline-flex min-h-[44px] items-center justify-center px-3 font-display text-[13px] sm:text-sm font-semibold text-[#f4e8d2] transition-colors hover:text-[#e8ce97] focus-visible:outline-[#e8ce97]"
              >
                Scroll untuk informasi
              </a>

              <div className="flex items-center justify-center gap-4 text-center md:justify-end md:gap-6 md:text-right">
                <div>
                  <p className="font-display text-[11px] font-semibold tracking-[0.06em] text-[#e8ce97] uppercase">
                    Departemen
                  </p>
                  <p className="font-display text-[13px] sm:text-[15px] font-bold text-[#f4e8d2]">
                    MI · SD · SI · MP
                  </p>
                </div>
                <span
                  className="h-7 w-[1px] bg-[rgba(232,206,151,0.3)]"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-display text-[11px] font-semibold tracking-[0.06em] text-[#e8ce97] uppercase">
                    Instagram
                  </p>
                  <a
                    href={links.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-display text-[13px] sm:text-[15px] font-bold text-[#f4e8d2] underline underline-offset-4 decoration-[rgba(232,206,151,0.5)] transition-colors hover:text-[#e8ce97]"
                  >
                    {links.instagramHandle}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          id="informasi"
          aria-labelledby="judul-informasi"
          className="scroll-mt-[68px] flex min-h-[calc(100dvh-68px)] flex-col justify-center bg-[var(--color-mto-paper)] py-10 sm:py-12 lg:py-10"
        >
          <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10">
            <ScrollReveal>
              <div className="pb-6 border-b border-[var(--color-mto-rule)] lg:pb-7">
                <h2
                  id="judul-informasi"
                  className="font-display text-[clamp(1.75rem,3.6vw,2.85rem)] font-extrabold leading-[1.06] tracking-[-0.02em] text-[var(--color-mto-ink)] whitespace-pre-line"
                >
                  {halaman.judulInformasi}
                </h2>
              </div>
            </ScrollReveal>

            <div className="mt-7 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:mt-8 lg:grid-cols-4 lg:gap-7">
              {divisiMto.map((divisi, idx) => {
                const warna = AKSEN_DIVISI[divisi.aksen];
                return (
                  <ScrollReveal
                    key={divisi.kode}
                    variant="photo"
                    delayMs={idx * 90}
                    className="flex h-full flex-col"
                  >
                    <article className="group flex h-full flex-col border-b border-[var(--color-mto-rule)] pb-6 lg:border-b-0 lg:pb-0">
                      <div className="relative aspect-[3/2] w-full overflow-hidden rounded-[4px] border border-[var(--color-mto-rule)] bg-[var(--color-mto-cream)]">
                        <img
                          src={divisi.gambar}
                          alt={divisi.gambarAlt}
                          width={840}
                          height={560}
                          loading="lazy"
                          className="division-photo-inner h-full w-full object-cover object-top"
                        />
                      </div>

                      <div className="mt-4 flex items-baseline justify-between gap-3">
                        <span
                          className="font-display text-xl sm:text-[22px] font-extrabold tracking-[-0.02em]"
                          style={{ color: warna }}
                        >
                          {divisi.nomor}
                        </span>
                        <span
                          className="font-display text-sm font-bold tracking-[0.06em]"
                          style={{ color: warna }}
                        >
                          {divisi.kode}
                        </span>
                      </div>

                      <div
                        className="mt-2 h-[2.5px] w-10"
                        style={{ backgroundColor: warna }}
                        aria-hidden="true"
                      />

                      <h3 className="mt-3 font-display text-[21px] sm:text-[23px] font-extrabold leading-snug tracking-[-0.015em] text-[var(--color-mto-ink)]">
                        {divisi.nama}
                      </h3>

                      <p className="mt-2 font-letter text-[15px] sm:text-[16px] leading-[1.6] text-[var(--color-mto-ink)]">
                        {divisi.deskripsi}
                      </p>

                      <p className="mt-auto pt-4 font-display text-[13.5px] sm:text-[14px] leading-relaxed text-[var(--color-mto-muted)]">
                        <span className="font-bold text-[var(--color-mto-maroon)]">
                          Program:{" "}
                        </span>
                        {divisi.proker.join(", ")}
                      </p>
                    </article>
                  </ScrollReveal>
                );
              })}
            </div>

            <ScrollReveal delayMs={160}>
              <div className="mt-7 flex flex-col items-start justify-between gap-4 border-t border-[var(--color-mto-rule)] pt-5 sm:flex-row sm:items-center lg:mt-8 lg:pt-6">
                <p className="font-letter text-[15px] sm:text-base text-[var(--color-mto-ink)]">
                  {halaman.keteranganLangkah}
                </p>

                <a
                  href="#cek-hasil"
                  className="font-display inline-flex min-h-[48px] shrink-0 items-center justify-center rounded-[4px] bg-[var(--color-mto-maroon)] px-7 py-3 text-[15px] font-semibold text-[var(--color-mto-paper)] transition-colors hover:bg-[var(--color-mto-maroon-dark)] active:bg-[var(--color-mto-maroon-deep)]"
                >
                  Lanjut ke cek hasil
                </a>
              </div>
            </ScrollReveal>
          </div>
        </section>

        <section
          id="cek-hasil"
          aria-labelledby="judul-cek-hasil"
          className="cek-stage scroll-mt-[68px] flex min-h-[calc(100dvh-68px)] flex-col justify-center py-8 sm:py-10 lg:py-8"
        >
          <img
            src="/bg-cek-hasil.jpg?v=2"
            alt=""
            width={1920}
            height={1080}
            loading="lazy"
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover object-[center_42%]"
          />
          <div className="cek-scrim" aria-hidden="true" />

          <div className="relative z-10 mx-auto w-full max-w-[920px] px-4 sm:px-8 lg:px-6">
            <ScrollReveal variant="up">
              <div className="mb-5 text-center sm:mb-6">
                <h2
                  id="judul-cek-hasil"
                  className="hero-text-shadow font-display text-[clamp(1.75rem,4vw,2.45rem)] font-extrabold leading-[1.08] tracking-[-0.025em] text-balance text-[#f4e8d2]"
                >
                  {halaman.judulCekHasil}
                </h2>
                <p className="hero-text-shadow mx-auto mt-1.5 max-w-[50ch] font-display text-[14.5px] sm:text-[16px] font-medium leading-snug text-balance text-[#ede0c8]">
                  {halaman.subjudul}
                </p>
              </div>
            </ScrollReveal>

            <ScrollReveal variant="scale" delayMs={120}>
              <CekHasilClient />
            </ScrollReveal>

            {menggunakanDataContoh ? (
              <p className="mt-6 rounded-[4px] border border-[var(--color-mto-rule)] bg-[var(--color-mto-paper-tint)] px-4 py-3 text-center text-xs leading-relaxed text-[var(--color-mto-muted)]">
                <span className="font-semibold text-[var(--color-mto-gold-ink)]">
                  Catatan pengujian:
                </span>{" "}
                {catatanDataContoh}
              </p>
            ) : null}
          </div>
        </section>
      </main>

      <footer className="mt-auto border-t border-[var(--color-mto-rule)] bg-[var(--color-mto-paper-tint)]">
        <div className="flex w-full flex-col items-center gap-1.5 px-4 py-6 text-center text-xs leading-relaxed text-[var(--color-mto-muted)] sm:flex-row sm:justify-between sm:px-6 sm:text-left lg:px-8 xl:px-10">
          <p className="font-display font-semibold text-[var(--color-mto-ink)]">
            {organisasi.nama} ({organisasi.singkatan}) {organisasi.periode}
          </p>
          <p>
            Instagram:{" "}
            <a
              href={links.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[var(--color-mto-maroon)] underline underline-offset-2 transition-colors hover:text-[var(--color-mto-maroon-deep)]"
            >
              {links.instagramHandle}
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
