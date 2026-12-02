"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import toast from "react-hot-toast";
import { AlertCircle } from "lucide-react";
import AuthLayout from "@/components/auth/AuthLayout";
import FormField from "@/components/common/FormField";
import Input from "@/components/common/Input";
import PasswordInput from "@/components/common/PasswordInput";
import Button from "@/components/common/Button";
import { useAuth } from "@/components/providers/AuthProvider";
import { getErrorMessage } from "@/services/api";
import { isEmail } from "@/utils/validators";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();

  const [values, setValues] = useState({ email: "", password: "", rememberMe: true });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setValues((v) => ({ ...v, [name]: type === "checkbox" ? checked : value }));
    setErrors((er) => ({ ...er, [name]: undefined }));
    setServerError("");
  };

  const validate = () => {
    const e = {};
    if (!values.email.trim()) e.email = "Email is required";
    else if (!isEmail(values.email.trim())) e.email = "Enter a valid email address";
    if (!values.password) e.password = "Password is required";
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSubmitting(true);
    try {
      const user = await login({
        email: values.email.trim().toLowerCase(),
        password: values.password,
        rememberMe: values.rememberMe,
      });
      toast.success(`Welcome back, ${user.name.split(" ")[0]}`);
      if (user.role === "admin") {
        router.push("/admin/dashboard");
      } else if (user.role === "tailor") {
        router.push("/tailor");
      } else {
        router.push("/dashboard");
      }
    } catch (err) {
      setServerError(getErrorMessage(err));
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Bespoke Tailoring Platform"
      headline={
        <>
          Crafted to Fit.
          <br />
          <span className="italic text-champagne">Designed for You.</span>
        </>
      }
      description="Personalized measurements, precise stitching and a refined booking experience, all in one place."
      title="Welcome Back"
      subtitle="Sign in to continue your tailoring journey."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <AnimatePresence>
          {serverError && (
            <motion.div
              key="server-error"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div role="alert" className="flex items-start gap-2.5 rounded-luxe border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                {serverError}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <FormField label="Email Address" htmlFor="email" error={errors.email}>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={values.email}
            onChange={handleChange}
            error={errors.email}
          />
        </FormField>

        <FormField label="Password" htmlFor="password" error={errors.password}>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={values.password}
            onChange={handleChange}
            error={errors.password}
          />
        </FormField>

        <div className="flex items-center justify-between text-sm">
          <label className="flex cursor-pointer select-none items-center gap-2 text-muted">
            <input
              type="checkbox"
              name="rememberMe"
              checked={values.rememberMe}
              onChange={handleChange}
              className="h-4 w-4 rounded border-line accent-[#29221F]"
            />
            Remember me
          </label>
          <Link href="/forgot-password" className="text-espresso underline-offset-4 transition-colors hover:text-champagne hover:underline">
            Forgot password?
          </Link>
        </div>

        <Button type="submit" fullWidth loading={submitting}>
          {submitting ? "Signing in" : "Sign In"}
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-muted">
        Don&apos;t have an account?{" "}
        <Link href="/signup" className="font-medium text-espresso transition-colors hover:text-champagne">
          Create Account
        </Link>
      </p>
    </AuthLayout>
  );
}
