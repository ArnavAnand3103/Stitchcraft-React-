"use client";

import { motion } from "framer-motion";
import LoadingSpinner from "./LoadingSpinner";

const VARIANTS = {
  primary: "bg-espresso text-white shadow-soft hover:bg-[#3b312c]",
  secondary: "bg-champagne text-espresso hover:bg-[#a88b5c]",
  outline: "border border-line bg-white text-espresso hover:border-champagne",
  ghost: "text-espresso hover:bg-line/60",
};

export default function Button({
  children,
  variant = "primary",
  loading = false,
  fullWidth = false,
  className = "",
  type = "button",
  disabled,
  ...props
}) {
  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      type={type}
      disabled={loading || disabled}
      className={`inline-flex h-12 items-center justify-center gap-2 rounded-luxe px-6 text-sm font-medium tracking-wide transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-champagne focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant]} ${fullWidth ? "w-full" : ""} ${className}`}
      {...props}
    >
      {loading && <LoadingSpinner size="sm" color={variant === "primary" ? "white" : "espresso"} />}
      {children}
    </motion.button>
  );
}
