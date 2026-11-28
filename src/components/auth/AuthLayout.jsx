"use client";

import { motion } from "framer-motion";
import Logo from "../common/Logo";

const HERO_IMAGE = "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=1200&q=80";

export default function AuthLayout({ eyebrow, headline, description, title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-ivory lg:grid lg:grid-cols-[1.15fr_1fr]">
      {/* Editorial panel: hidden on mobile, split-screen on lg+ */}
      <aside className="relative hidden overflow-hidden bg-espresso lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-60"
          style={{ backgroundImage: `url(${HERO_IMAGE})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-espresso/95 via-espresso/80 to-espresso/40" />
        <div className="pointer-events-none absolute inset-8 rounded-luxe border border-champagne/25" />

        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative"
        >
          <Logo light />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.15, ease: "easeOut" }}
          className="relative max-w-xl"
        >
          <p className="text-[11px] uppercase tracking-[0.32em] text-champagne">{eyebrow}</p>
          <div className="mt-5 h-px w-16 bg-champagne" />
          <h1 className="mt-6 font-serif text-5xl leading-[1.1] text-white xl:text-6xl">{headline}</h1>
          <p className="mt-6 max-w-md text-[15px] leading-relaxed text-white/70">{description}</p>
        </motion.div>

        <p className="relative text-xs tracking-wide text-white/50">
          Personalized tailoring &middot; Seamless stitching management
        </p>
      </aside>

      {/* Form panel */}
      <main className="flex min-h-screen flex-col">
        <div className="flex flex-1 items-center justify-center px-5 py-12 sm:px-10">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="w-full max-w-md"
          >
            <div className="mb-10 flex justify-center lg:hidden">
              <Logo />
            </div>

            <div className="rounded-luxe border border-line bg-white p-7 shadow-soft sm:p-10">
              <h2 className="font-serif text-3xl text-espresso">{title}</h2>
              <p className="mt-2 text-sm text-muted">{subtitle}</p>
              <div className="mt-8">{children}</div>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
