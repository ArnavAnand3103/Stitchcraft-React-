"use client";

import { motion } from "framer-motion";

export default function ProfileCard({ user }) {
  const fields = [
    { label: "Email", value: user.email, breakAll: true },
    { label: "Phone", value: user.phone },
    { label: "Full Name", value: user.name },
  ];

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4 }}
      className="rounded-luxe border border-line bg-white p-6 shadow-soft sm:p-8"
    >
      <h2 className="text-[11px] uppercase tracking-[0.16em] text-muted">Profile</h2>
      <dl className="mt-6 grid gap-6 sm:grid-cols-3">
        {fields.map((f) => (
          <div key={f.label} className="border-t border-line pt-4 sm:border-t-0 sm:pt-0">
            <dt className="text-xs uppercase tracking-[0.14em] text-muted">{f.label}</dt>
            <dd className={`mt-2 text-[15px] font-medium text-espresso ${f.breakAll ? "break-all" : ""}`}>
              {f.value}
            </dd>
          </div>
        ))}
      </dl>
    </motion.section>
  );
}
