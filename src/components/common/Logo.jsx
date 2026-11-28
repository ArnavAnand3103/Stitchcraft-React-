import Link from "next/link";
import { Scissors } from "lucide-react";

export default function Logo({ light = false, className = "" }) {
  return (
    <Link href="/" className={`inline-flex items-center gap-2.5 ${className}`}>
      <span
        className={`grid h-9 w-9 place-items-center rounded-full border ${
          light ? "border-champagne/60" : "border-champagne"
        }`}
      >
        <Scissors size={15} className="text-champagne" />
      </span>
      <span className={`font-serif text-xl tracking-wide ${light ? "text-white" : "text-espresso"}`}>
        StitchCraft
      </span>
    </Link>
  );
}
