"use client";

import { Toaster } from "react-hot-toast";

export default function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 4000,
        style: {
          background: "#FFFFFF",
          color: "#29221F",
          border: "1px solid #EAE5DE",
          borderRadius: "1rem",
          fontFamily: "Inter, system-ui, sans-serif",
          fontSize: "14px",
          boxShadow: "0 8px 24px -8px rgba(41,34,31,0.12)",
        },
        success: { iconTheme: { primary: "#B89A68", secondary: "#FFFFFF" } },
        error: { iconTheme: { primary: "#29221F", secondary: "#FFFFFF" } },
      }}
    />
  );
}
