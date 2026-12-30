"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Menu, X } from "lucide-react";
import clsx from "clsx";
import { navLinks } from "@/data/nav";
import PillButton from "@/components/ui/PillButton";
import { copy, useLanguage, type Language } from "@/components/LanguageProvider";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { language, setLanguage } = useLanguage();

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 bg-cream/85 backdrop-blur-md">
        <nav className="flex h-16 items-center justify-between gap-2 px-3 min-[380px]:px-5 sm:h-20 sm:gap-4 sm:px-8 lg:px-12">
          <Link
            href="/"
            onClick={() => setOpen(false)}
            className="flex shrink-0 items-center gap-1.5 whitespace-nowrap font-display text-base min-[380px]:gap-2 min-[380px]:text-lg font-extrabold tracking-tight text-ink sm:text-xl"
            data-cursor="hello"
          >
            <Image
              src="/brand-mark.png"
              alt=""
              width={500}
              height={500}
              className="h-7 w-7 shrink-0 min-[380px]:h-8 min-[380px]:w-8 sm:h-9 sm:w-9"
              priority
            />
            ODDLYRINALDI
          </Link>

          <ul className="hidden shrink-0 items-center gap-6 min-[1320px]:flex 2xl:gap-9">
            {navLinks.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className={clsx(
                      "whitespace-nowrap text-sm font-medium transition-colors hover:text-ink",
                      isActive ? "text-ink" : "text-ink/80"
                    )}
                    data-cursor="view"
                  >
                    {language === "id" ? ["Template", "Website Kustom", "Tentang", "Jurnal", "Bantuan"][navLinks.findIndex((item) => item.href === link.href)] : link.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <div className="hidden sm:block">
              <PillButton href="/templates" onClick={() => setOpen(false)} className="whitespace-nowrap py-2.5">
                {copy[language].browse}
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </PillButton>
            </div>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls={open ? "site-menu" : undefined}
              className="flex h-9 w-9 shrink-0 items-center justify-center sm:h-11 sm:w-11 rounded-full border border-ink/20 bg-cream text-ink"
              data-cursor="view"
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            <div role="group" aria-label={copy[language].language} className="flex shrink-0 rounded-full border border-ink/15 p-1 text-[11px] font-semibold">
              {(["en", "id"] as const).map((option: Language) => <button key={option} type="button" aria-pressed={language === option} onClick={() => setLanguage(option)} className={`rounded-full px-2.5 py-1 transition-colors ${language === option ? "bg-ink text-cream" : "text-ink/60 hover:text-orange"}`}>{option === "en" ? "EN" : "ID"}</button>)}
            </div>
          </div>
        </nav>
      </header>

      {/*
        Rendered as a sibling of <header>, not a descendant — a backdrop-blur
        ancestor establishes a new containing block for fixed-position
        children, which would otherwise shrink this fullscreen overlay down
        to the header's own small box instead of the viewport.
      */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ clipPath: "circle(0% at 100% 0%)" }}
            animate={{ clipPath: "circle(150% at 100% 0%)" }}
            exit={{ clipPath: "circle(0% at 100% 0%)" }}
            transition={{ duration: 0.45, ease: [0.65, 0, 0.35, 1] }}
            id="site-menu"
            className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-cream px-8 pt-24 pb-8 sm:pt-28"
          >
            <ul className="mt-auto flex flex-col gap-4">
              {navLinks.map((link, i) => (
                <motion.li
                  key={link.href}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + i * 0.06 }}
                >
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="font-display text-[clamp(2rem,8vw,3rem)] font-extrabold text-ink transition-colors duration-200 hover:text-orange"
                  >
                    {language === "id" ? ["Template", "Website Kustom", "Tentang", "Jurnal", "Bantuan"][navLinks.findIndex((item) => item.href === link.href)] : link.label}
                  </Link>
                </motion.li>
              ))}
            </ul>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mt-10 mb-auto w-fit shrink-0"
            >
              <PillButton href="/templates" onClick={() => setOpen(false)}>
                {copy[language].browse}
                <ArrowRight className="h-4 w-4" />
              </PillButton>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
