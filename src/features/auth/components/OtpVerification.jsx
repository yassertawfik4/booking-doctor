import { useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  sendVerificationOtp,
  verifyEmailOtp,
  signOut,
} from "../api/authApi";
import {
  ArrowLeftIcon,
  MailIcon,
} from "../../../components/icons";
import { getUserErrorMessage } from "../../../lib/notifications";

const OTP_LENGTH = 6;

export default function OtpVerification() {
  const [email] = useState(() => sessionStorage.getItem("otp-email") || "");
  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(""));
  const [serverError, setServerError] = useState("");
  const [success, setSuccess] = useState(false);
  const inputRefs = useRef([]);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const verifyMutation = useMutation({
    mutationFn: verifyEmailOtp,
    meta: {
      successMessage: "Email verified successfully.",
      errorMessage:
        "That verification code is incorrect or has expired. Please try again.",
    },
    onSuccess: async () => {
      sessionStorage.removeItem("otp-email");
      setSuccess(true);
      setServerError("");
      try {
        await signOut();
      } catch {
        // ignore — sign out is best-effort
      }
    },
    onError: (err) => {
      setServerError(
        getUserErrorMessage(
          err,
          "That verification code is incorrect or has expired. Please try again.",
        ),
      );
      setOtp(Array(OTP_LENGTH).fill(""));
      inputRefs.current[0]?.focus();
    },
  });

  const resendMutation = useMutation({
    mutationFn: sendVerificationOtp,
    meta: {
      successMessage: "A new verification code was sent.",
      errorMessage: "We couldn't resend the code. Please try again.",
    },
    onSuccess: () => {
      setServerError("");
      setResendCooldown(60);
    },
    onError: (err) => {
      setServerError(
        getUserErrorMessage(
          err,
          "We couldn't resend the code. Please try again.",
        ),
      );
    },
  });

  const handleChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);
    setServerError("");

    if (value && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    if (newOtp.every((d) => d !== "")) {
      const code = newOtp.join("");
      verifyMutation.mutate({ email, otp: code });
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, OTP_LENGTH);
    if (!pasted) return;
    const newOtp = Array(OTP_LENGTH).fill("");
    for (let i = 0; i < pasted.length; i++) newOtp[i] = pasted[i];
    setOtp(newOtp);
    const nextEmpty = newOtp.findIndex((d) => d === "");
    const focusIdx = nextEmpty === -1 ? OTP_LENGTH - 1 : nextEmpty;
    inputRefs.current[focusIdx]?.focus();

    if (newOtp.every((d) => d !== "")) {
      verifyMutation.mutate({ email, otp: newOtp.join("") });
    }
  };

  const handleResend = () => {
    if (resendCooldown > 0 || resendMutation.isPending) return;
    setServerError("");
    resendMutation.mutate({ email });
  };

  if (!email) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface px-6 py-12">
        <div className="w-full max-w-md rounded-2xl border border-line/25 bg-card p-8 text-center shadow-sm">
          <span className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-brand/10 text-brand">
            <MailIcon />
          </span>
          <h1 className="text-2xl font-bold text-ink">Verify your email</h1>
          <p className="mt-2 text-sm text-body">
            No email address found. Please sign up first.
          </p>
          <Link
            to="/register"
            className="mt-6 inline-flex items-center justify-center rounded-xl bg-brand px-6 py-3 text-sm font-bold text-on-brand transition hover:bg-brand-dark"
          >
            Sign up
          </Link>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface px-6 py-12">
        <div className="w-full max-w-md rounded-2xl border border-line/25 bg-card p-8 text-center shadow-sm">
          <span className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </span>
          <h1 className="text-2xl font-bold text-ink">Email verified</h1>
          <p className="mt-2 text-sm text-body">
            Your email has been verified. You can now sign in.
          </p>
          <Link
            to="/login"
            className="mt-6 inline-flex items-center justify-center rounded-xl bg-brand px-6 py-3 text-sm font-bold text-on-brand transition hover:bg-brand-dark"
          >
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-6 py-12">
      <div className="w-full max-w-md">
        <Link
          to="/login"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-body transition hover:text-brand"
        >
          <ArrowLeftIcon />
          Back to sign in
        </Link>

        <div className="rounded-2xl border border-line/25 bg-card p-8 shadow-sm">
          <div className="flex flex-col items-center gap-2 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-brand/10 text-brand">
              <MailIcon />
            </span>
            <h1 className="pt-2 text-2xl font-bold text-ink">
              Verify your email
            </h1>
            <p className="text-sm text-body">We sent a 6-digit code to</p>
            <p className="text-sm font-semibold text-ink">{email}</p>
          </div>

          <div className="mt-8 flex justify-center gap-2">
            {otp.map((digit, i) => (
              <input
                key={i}
                ref={(el) => {
                  inputRefs.current[i] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                onPaste={i === 0 ? handlePaste : undefined}
                disabled={verifyMutation.isPending}
                className="size-12 rounded-xl border border-line bg-card text-center text-lg font-bold text-ink outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20 disabled:opacity-50 sm:size-14"
                aria-label={`Digit ${i + 1}`}
              />
            ))}
          </div>

          {serverError ? (
            <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-center text-xs text-red-700">
              {serverError}
            </p>
          ) : null}

          {verifyMutation.isPending ? (
            <p className="mt-4 text-center text-sm text-body">Verifying…</p>
          ) : null}

          <div className="mt-6 text-center">
            <p className="text-sm text-body">Didn&apos;t receive the code?</p>
            <button
              type="button"
              onClick={handleResend}
              disabled={resendCooldown > 0 || resendMutation.isPending}
              className="mt-2 text-sm font-semibold text-brand transition hover:underline disabled:cursor-not-allowed disabled:text-muted disabled:no-underline"
            >
              {resendCooldown > 0
                ? `Resend in ${resendCooldown}s`
                : resendMutation.isPending
                  ? "Sending…"
                  : "Resend code"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
