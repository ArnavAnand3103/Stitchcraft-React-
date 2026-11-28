"use client";

import { motion } from "framer-motion";

export default function WelcomeSection({ name }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <p className="text-[11px] uppercase tracking-[0.32em] text-champagne">Your Atelier</p>
      <h1 className="mt-3 font-serif text-4xl text-espresso sm:text-5xl">Welcome, {name}</h1>
      <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
        Your personal tailoring space. Measurements and stitch bookings will appear here as they become available.
      </p>
    </motion.section>
  );
}
