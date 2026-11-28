"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, ArrowLeft, CheckCircle2 } from "lucide-react";
import AuthLayout from "@/components/auth/AuthLayout";
import FormField from "@/components/common/FormField";
import Input from "@/components/common/Input";
import Button from "@/components/common/Button";
import { authService } from "@/services/authService";
import { getErrorMessage } from "@/services/api";
import { isEmail } from "@/utils/validators";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return setError("Email address is required");
    if (!isEmail(email.trim())) return setError("Enter a valid email address");

    setError("");
    setServerError("");
    setSubmitting(true);
    try {
      await authService.forgotPassword(email.trim().toLowerCase());
      setSent(true);
    } catch (err) {
      setServerError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Account Security"
      headline={
        <>
          Every Great Fit
          <br />
          <span className="italic text-champagne">Begins With Trust.</span>
        </>
      }
      description="We take your privacy seriously. Reset links are time-limited and can be used only once."
      title="Reset Password"
      subtitle="Enter the email linked to your account and we will send you a secure reset link."
    >
      <AnimatePresence mode="wait">
        {sent ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6 text-center"
          >
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-champagne/15">
              <CheckCircle2 size={28} className="text-champagne" />
            </div>
            <div>
              <h3 className="font-serif text-xl text-espresso">Check Your Inbox</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                If an account exists for <span className="font-medium text-espresso">{email}</span>, you will receive password reset instructions.
              </p>
            </div>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 text-sm font-medium text-espresso transition-colors hover:text-champagne"
            >
              <ArrowLeft size={16} />
              Return to Sign In
            </Link>
          </motion.div>
        ) : (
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

            <FormField label="Email Address" htmlFor="email" error={error}>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                  setServerError("");
                }}
                error={error}
              />
            </FormField>

            <Button type="submit" fullWidth loading={submitting}>
              {submitting ? "Sending link" : "Send Reset Link"}
            </Button>

            <div className="pt-2 text-center">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-espresso"
              >
                <ArrowLeft size={14} />
                Back to Sign In
              </Link>
            </div>
          </form>
        )}
      </AnimatePresence>
    </AuthLayout>
  );
}
