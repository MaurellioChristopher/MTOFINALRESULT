"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { PENGUMUMAN_CONFIG } from "@/config/pengumuman";

export type BabakIntro =
  | "pertanyaan"
  | "prank"
  | "apresiasi"
  | "penerima"
  | "belah";

interface IntroSinematikProps {
  babak: BabakIntro;
  namaPenerima: string | null;
  menungguServer: boolean;
  onLewati: () => void;
}

export function IntroSinematik({
  babak,
  namaPenerima,
  menungguServer,
  onLewati,
}: IntroSinematikProps) {
  const { organisasi, introSinematik } = PENGUMUMAN_CONFIG;
  const [siapPortal, setSiapPortal] = useState(false);

  useEffect(() => {
    setSiapPortal(true);
  }, []);

  useEffect(() => {
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onLewati();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onLewati]);

  if (!siapPortal) return null;

  const sedangPrank = babak === "prank";
  const sedangBelah = babak === "belah";
  const statusSr =
    babak === "pertanyaan"
      ? `${introSinematik.barisPertama} ${introSinematik.barisKedua}`
      : sedangPrank
        ? `${introSinematik.kodePrank} ${introSinematik.judulPrank}. ${introSinematik.subjudulPrank}`
        : babak === "apresiasi"
          ? `${introSinematik.judulApresiasi} ${introSinematik.subjudulApresiasi}: ${introSinematik.tahapSeleksi}`
          : namaPenerima
            ? `${introSinematik.labelPenerima} ${namaPenerima}`
            : "Membuka surat keputusan";

  return createPortal(
    <div
      className={`decree-curtain fixed inset-0 z-50 ${
        sedangBelah ? "decree-curtain-split" : ""
      } ${sedangPrank ? "decree-curtain-prank" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="Pembukaan surat keputusan seleksi"
    >
      <span className="sr-only" aria-live="polite">
        {statusSr}
      </span>

      <div className="decree-panel decree-panel-top" aria-hidden="true" />
      <div className="decree-panel decree-panel-bottom" aria-hidden="true" />
      <div className="decree-seam" aria-hidden="true" />

      {sedangPrank ? (
        <div
          key="p"
          className="prank-white-screen fixed inset-0 z-20 flex flex-col items-center justify-center bg-white px-6 text-[#111111]"
        >
          <div className="flex flex-col items-center justify-center gap-2 text-center sm:flex-row sm:gap-0 sm:text-left">
            <h2 className="prank-system-font text-[clamp(4.25rem,12vw,7.5rem)] font-bold leading-none tracking-[-0.04em] text-[#111111] sm:mr-8 sm:border-r sm:border-[rgba(0,0,0,0.25)] sm:pr-8">
              {introSinematik.kodePrank}
            </h2>
            <p className="prank-system-font text-[clamp(1.25rem,2.8vw,2.1rem)] font-normal leading-snug text-[#111111]">
              {introSinematik.judulPrank}
            </p>
          </div>

          <p className="prank-system-font mt-8 text-[clamp(1.15rem,2.4vw,1.7rem)] font-medium text-[#444444] sm:mt-10">
            {introSinematik.subjudulPrank}
          </p>
        </div>
      ) : (
        <div
          className={`decree-chrome relative z-10 flex h-full flex-col justify-between px-6 py-5 sm:px-10 sm:py-7 ${
            sedangBelah ? "decree-chrome-exit" : ""
          }`}
        >
          <div className="flex items-center justify-start">
            <span className="font-display text-xs sm:text-[13px] font-semibold tracking-[0.04em] text-[#e8ce97]">
              {organisasi.singkatan} {organisasi.periode}
            </span>
          </div>

          <div className="flex flex-1 items-center justify-center py-8 text-center">
            {babak === "pertanyaan" ? (
              <div key="q" className="decree-beat mx-auto max-w-[920px]">
                <h2 className="font-display text-[clamp(2.35rem,8vw,5.4rem)] font-bold leading-[1.02] tracking-[-0.03em] text-[#f4e8d2]">
                  <span className="mask-line block overflow-hidden pb-1">
                    <span className="mask-line-inner mask-delay-1 block">
                      {introSinematik.barisPertama}
                    </span>
                  </span>
                  <span className="mask-line block overflow-hidden pb-2">
                    <span className="mask-line-inner mask-delay-2 block">
                      {introSinematik.barisKedua}
                    </span>
                  </span>
                </h2>
              </div>
            ) : null}

            {babak === "apresiasi" ? (
              <div
                key="a"
                className="decree-beat decree-recipient mx-auto max-w-[820px]"
              >
                <h2 className="font-display text-[clamp(2rem,6vw,4rem)] font-bold leading-[1.08] tracking-[-0.025em] text-balance text-[#f4e8d2]">
                  <span className="mask-line block overflow-hidden pb-1.5">
                    <span className="mask-line-inner mask-delay-fast block">
                      {introSinematik.judulApresiasi}
                    </span>
                  </span>
                </h2>
                <p className="mt-3 font-letter text-lg sm:text-[22px] italic text-[#e8dac2]">
                  {introSinematik.subjudulApresiasi}
                </p>
                <div
                  className="decree-recipient-rule mx-auto my-6"
                  aria-hidden="true"
                />
                <p className="font-display text-sm sm:text-base font-bold tracking-[0.06em] text-[#e8ce97]">
                  {introSinematik.tahapSeleksi}
                </p>
              </div>
            ) : null}

            {babak === "penerima" || babak === "belah" ? (
              <div
                key="r"
                className="decree-beat decree-recipient mx-auto max-w-[920px]"
              >
                {namaPenerima ? (
                  <>
                    <p className="font-letter text-lg sm:text-xl italic text-[#e8ce97]">
                      {introSinematik.labelPenerima}
                    </p>
                    <h2 className="mt-2 font-display text-[clamp(2rem,6.5vw,4.5rem)] font-bold leading-[1.05] tracking-[-0.025em] text-balance text-[#f4e8d2] break-words">
                      <span className="mask-line block overflow-hidden pb-2">
                        <span className="mask-line-inner mask-delay-fast block">
                          {namaPenerima}
                        </span>
                      </span>
                    </h2>
                    <div
                      className="decree-recipient-rule mx-auto mt-5"
                      aria-hidden="true"
                    />
                  </>
                ) : (
                  <p className="font-display text-base sm:text-lg font-medium text-[#e8ce97]">
                    {menungguServer
                      ? "Memeriksa pendaftaran..."
                      : "Menyiapkan surat keputusan..."}
                  </p>
                )}
              </div>
            ) : null}
          </div>

          <div className="flex items-center justify-center min-h-[28px]">
            <span className="font-letter text-xs sm:text-[13px] text-[rgba(244,232,210,0.68)] text-center">
              {organisasi.afiliasi}
            </span>
          </div>
        </div>
      )}
    </div>,
    document.body
  );
}
