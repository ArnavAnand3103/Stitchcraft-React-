"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import toast from "react-hot-toast";
import { ArrowLeft } from "lucide-react";
import AuthLayout from "@/components/auth/AuthLayout";
import PasswordStrength from "@/components/auth/PasswordStrength";
import FormField from "@/components/common/FormField";
import PasswordInput from "@/components/common/PasswordInput";
import Button from "@/components/common/Button";
import { authService } from "@/services/authService";
import { getErrorMessage } from "@/services/api";
import { isStrongPassword } from "@/utils/validators";

export default function ResetPasswordPage() {
  const params = useParams();
  const token = params?.token;
  const router = useRouter();

  const [values, setValues] = useState({ password: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((er) => ({ ...er, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!values.password) errs.password = "Password is required";
    else if (!isStrongPassword(values.password)) errs.password = "Use 8+ characters with a letter and a number";
    if (!values.confirmPassword) errs.confirmPassword = "Please confirm your password";
    else if (values.confirmPassword !== values.password) errs.confirmPassword = "Passwords do not match";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSubmitting(true);
    try {
      const res = await authService.resetPassword({ token, password: values.password });
      toast.success(res.message);
      router.push("/login");
    } catch (err) {
      toast.error(getErrorMessage(err));
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Account Security"
      headline={
        <>
          A Fresh Start.
          <br />
          <span className="italic text-champagne">Stitched Anew.</span>
        </>
      }
      description="Choose a new password to secure your StitchCraft account."
      title="Set New Password"
      subtitle="Enter and confirm your new password below."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <FormField label="New Password" htmlFor="password" error={errors.password}>
          <div className="space-y-3">
            <PasswordInput
              id="password"
              name="password"
              autoComplete="new-password"
              placeholder="Create a new password"
              value={values.password}
              onChange={handleChange}
              error={errors.password}
            />
            <PasswordStrength password={values.password} />
          </div>
        </FormField>

        <FormField label="Confirm Password" htmlFor="confirmPassword" error={errors.confirmPassword}>
          <PasswordInput
            id="confirmPassword"
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Re-enter your password"
            value={values.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
          />
        </FormField>

        <Button type="submit" fullWidth loading={submitting}>
          {submitting ? "Updating password" : "Update Password"}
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
    </AuthLayout>
  );
}
