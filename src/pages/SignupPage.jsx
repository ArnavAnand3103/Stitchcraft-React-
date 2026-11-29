"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import toast from "react-hot-toast";
import { AlertCircle } from "lucide-react";
import AuthLayout from "@/components/auth/AuthLayout";
import PasswordStrength from "@/components/auth/PasswordStrength";
import FormField from "@/components/common/FormField";
import Input from "@/components/common/Input";
import PasswordInput from "@/components/common/PasswordInput";
import Button from "@/components/common/Button";
import { useAuth } from "@/components/providers/AuthProvider";
import { authService } from "@/services/authService";
import { getErrorMessage } from "@/services/api";
import { isEmail, isPhone, isStrongPassword } from "@/utils/validators";

const ACCOUNT_TYPES = [
  { value: "customer", label: "Customer", desc: "Save measurements and book stitches" },
  { value: "tailor", label: "Tailor", desc: "Requires admin approval" },
];

const INITIAL = {
  name: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
  accountType: "customer",
};

function validate(v) {
  const e = {};
  if (!v.name.trim()) e.name = "Full name is required";
  else if (v.name.trim().length < 2) e.name = "Enter at least 2 characters";

  if (!v.email.trim()) e.email = "Email address is required";
  else if (!isEmail(v.email.trim())) e.email = "Enter a valid email address";

  if (!v.phone.trim()) e.phone = "Phone number is required";
  else if (!isPhone(v.phone.trim())) e.phone = "Enter a valid phone number";

  if (!v.password) e.password = "Password is required";
  else if (!isStrongPassword(v.password)) e.password = "Use 8+ characters with a letter and a number";

  if (!v.confirmPassword) e.confirmPassword = "Please confirm your password";
  else if (v.confirmPassword !== v.password) e.confirmPassword = "Passwords do not match";

  return e;
}

export default function SignupPage() {
  const { setUser } = useAuth();
  const router = useRouter();

  const [values, setValues] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((er) => ({ ...er, [name]: undefined }));
    setServerError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(values);
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSubmitting(true);
    try {
      const { confirmPassword, ...rest } = values;
      const res = await authService.signup({
        ...rest,
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        phone: values.phone.trim(),
      });

      if (res.pending) {
        toast.success(res.message);
        router.push("/login");
        return;
      }

      if (res.token) {
        localStorage.setItem("stitchcraft_token", res.token);
      }
      setUser(res.user);
      toast.success(`Welcome to StitchCraft, ${res.user.name.split(" ")[0]}`);
      router.push("/dashboard");
    } catch (err) {
      const msg = getErrorMessage(err);
      setServerError(msg);
      toast.error(msg);
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Join the Atelier"
      headline={
        <>
          Your Style.
          <br />
          Your Measurements.
          <br />
          <span className="italic text-champagne">Your Perfect Fit.</span>
        </>
      }
      description="Create your profile once and let every garment be cut precisely to you, with measurements that follow you from fitting to fitting."
      title="Create Your Account"
      subtitle="Join StitchCraft and experience personalized tailoring."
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

        <FormField label="Account Type" htmlFor="accountType">
          <div className="grid grid-cols-2 gap-3">
            {ACCOUNT_TYPES.map((opt) => {
              const active = values.accountType === opt.value;
              return (
                <label
                  key={opt.value}
                  className={`cursor-pointer rounded-luxe border p-4 transition-all duration-200 ${
                    active ? "border-champagne bg-champagne/5 shadow-soft" : "border-line bg-white hover:border-champagne/50"
                  }`}
                >
                  <input
                    type="radio"
                    name="accountType"
                    value={opt.value}
                    checked={active}
                    onChange={handleChange}
                    className="sr-only"
                  />
                  <span className="block text-sm font-medium text-espresso">{opt.label}</span>
                  <span className="mt-1 block text-xs leading-snug text-muted">{opt.desc}</span>
                </label>
              );
            })}
          </div>
        </FormField>

        <FormField label="Full Name" htmlFor="name" error={errors.name}>
          <Input id="name" name="name" autoComplete="name" placeholder="Your full name" value={values.name} onChange={handleChange} error={errors.name} />
        </FormField>

        <FormField label="Email Address" htmlFor="email" error={errors.email}>
          <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" value={values.email} onChange={handleChange} error={errors.email} />
        </FormField>

        <FormField label="Phone Number" htmlFor="phone" error={errors.phone}>
          <Input id="phone" name="phone" type="tel" autoComplete="tel" placeholder="+91 98765 43210" value={values.phone} onChange={handleChange} error={errors.phone} />
        </FormField>

        <FormField label="Password" htmlFor="password" error={errors.password}>
          <div className="space-y-3">
            <PasswordInput id="password" name="password" autoComplete="new-password" placeholder="Create a password" value={values.password} onChange={handleChange} error={errors.password} />
            <PasswordStrength password={values.password} />
          </div>
        </FormField>

        <FormField label="Confirm Password" htmlFor="confirmPassword" error={errors.confirmPassword}>
          <PasswordInput id="confirmPassword" name="confirmPassword" autoComplete="new-password" placeholder="Re-enter your password" value={values.confirmPassword} onChange={handleChange} error={errors.confirmPassword} />
        </FormField>

        <Button type="submit" fullWidth loading={submitting}>
          {submitting ? "Creating account" : "Create Account"}
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-espresso transition-colors hover:text-champagne">
          Sign In
        </Link>
      </p>
    </AuthLayout>
  );
}
