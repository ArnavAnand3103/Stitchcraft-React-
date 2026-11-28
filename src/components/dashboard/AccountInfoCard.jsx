"use client";

import { motion } from "framer-motion";

export default function AccountInfoCard({ label, value, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 + index * 0.08 }}
      className="group rounded-luxe border border-line bg-white p-6 shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-champagne/50 hover:shadow-lg"
    >
      <p className="text-[11px] uppercase tracking-[0.16em] text-muted">{label}</p>
      <p className="mt-3 font-serif text-2xl text-espresso">{value}</p>
    </motion.div>
  );
}
