import { forwardRef } from "react";

const Input = forwardRef(function Input({ className = "", error, ...props }, ref) {
  return (
    <input
      ref={ref}
      aria-invalid={!!error}
      className={`h-12 w-full rounded-luxe border bg-white px-4 text-[15px] text-espresso transition-all duration-200 placeholder:text-muted/60 focus:border-champagne focus:outline-none focus:ring-2 focus:ring-champagne/30 ${error ? "border-red-400" : "border-line"} ${className}`}
      {...props}
    />
  );
});

export default Input;
