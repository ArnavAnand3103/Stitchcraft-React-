"use client";

import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { LogOut } from "lucide-react";
import Logo from "../common/Logo";
import { useAuth } from "../providers/AuthProvider";
import { getErrorMessage } from "@/services/api";

export default function Navbar() {
  const { logout } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    try {
      await logout();
      toast.success("You have been signed out");
      router.push("/login");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:h-20 sm:px-8">
        <Logo />
        <button
          type="button"
          onClick={handleSignOut}
          aria-label="Sign out"
          className="group inline-flex h-10 items-center gap-2 rounded-luxe border border-line bg-white px-3.5 text-sm font-medium text-espresso transition-all duration-300 hover:border-champagne hover:shadow-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-champagne/40 sm:px-4"
        >
          <LogOut size={16} className="text-champagne transition-transform duration-300 group-hover:-translate-x-0.5" />
          <span className="hidden sm:inline">Sign Out</span>
        </button>
      </div>
    </header>
  );
}
