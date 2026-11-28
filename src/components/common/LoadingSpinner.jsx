"use client";

import { Loader2 } from "lucide-react";

const SIZES = { sm: "h-4 w-4", md: "h-6 w-6", lg: "h-10 w-10" };
const COLORS = { white: "text-white", espresso: "text-espresso", champagne: "text-champagne" };

export default function LoadingSpinner({ size = "md", color = "champagne" }) {
  return (
    <Loader2
      aria-label="Loading"
      className={`${SIZES[size]} ${COLORS[color]} animate-spin`}
    />
  );
}
