import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { loginSchema } from "../schemas/loginSchema";
import {
  sendVerificationOtp,
  signIn,
  startSocialOAuth,
} from "../api/authApi";
import { useAuth } from "../hooks/useAuth.js";
import {
  getUserErrorMessage,
  notifyErrorMessage,
} from "../../../lib/notifications";
import AuthTabs from "./AuthTabs";
import {
  MailIcon,
  LockIcon,
  EyeIcon,
  EyeOffIcon,
  GoogleIcon,
  FacebookIcon,
  StarBadgeIcon,
  DoctorsBadgeIcon,
  CalendarBadgeIcon,
  ShieldBadgeIcon,
} from "../../../components/icons";
import hero from "../../../assets/login/hero.png";

const stats = [
  { Icon: StarBadgeIcon, lines: ["4.9 Average", "Rating"] },
  { Icon: DoctorsBadgeIcon, lines: ["5000+ Verified", "Doctors"] },
  { Icon: CalendarBadgeIcon, lines: ["Instant Booking"] },
  { Icon: ShieldBadgeIcon, lines: ["Secure & Private"] },
];

const LoginForm = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState("");
  const { setUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || "/doctors";

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const mutation = useMutation({
    mutationFn: signIn,
    meta: {
      showErrorToast: false,
      successMessage: "Welcome back.",
    },
    onSuccess: (data) => {
      setUser(data?.user ?? null);
      navigate(redirectTo, { replace: true });
    },
    onError: async (err, variables) => {
      const needsEmailVerification =
        err?.code === "EMAIL_NOT_VERIFIED" ||
        err?.code === "email_not_verified" ||
        /email.*not.*verified/i.test(err?.message || "");

      if (needsEmailVerification) {
        sessionStorage.setItem("otp-email", variables.email);
        try {
          await sendVerificationOtp({ email: variables.email });
        } catch {
          // The verification page has a resend action if delivery fails here.
        }
        navigate("/verify-email", { replace: true });
        return;
      }

      const message =
        err?.statusCode === 401
          ? "The email or password you entered is incorrect."
          : getUserErrorMessage(
              err,
              "Unable to sign in. Check your details and try again.",
            );
      setServerError(message);
      notifyErrorMessage(message);
    },
  });

  const socialMutation = useMutation({
    mutationFn: startSocialOAuth,
    meta: {
      errorMessage:
        "We couldn't continue with this social account. Please try again.",
    },
  });

  const onSubmit = (values) => {
    setServerError("");
    mutation.mutate(values);
  };

  return (
    <div className="flex min-h-screen items-stretch">
      <div className="flex flex-1 flex-col items-center justify-center bg-surface px-6 py-12 lg:p-24">
        <div className="flex w-full max-w-md flex-col gap-8">
          <AuthTabs active="login" />

          <div className="flex flex-col gap-2">
            <h1 className="text-4xl font-bold text-ink">Welcome Back</h1>
            <p className="text-sm text-body">
              Sign in to continue booking appointments with trusted doctors.
            </p>
          </div>

          <form
            className="flex flex-col gap-6"
            onSubmit={handleSubmit(onSubmit)}
            noValidate
          >
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-body">
                  Email Address
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-[1.0625rem] flex items-center text-muted">
                    <MailIcon />
                  </span>
                  <input
                    type="email"
                    placeholder="name@example.com"
                    aria-invalid={errors.email ? "true" : "false"}
                    className={`w-full rounded-xl border bg-card py-[0.9375rem] pl-11 pr-4 text-sm text-ink outline-none placeholder:text-muted focus:ring-2 ${
                      errors.email
                        ? "border-red-400 focus:ring-red-100"
                        : "border-line focus:border-brand-accent focus:ring-brand-accent/20"
                    }`}
                    {...register("email")}
                  />
                </div>
                {errors.email && (
                  <p className="text-xs text-red-500">{errors.email.message}</p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-body">
                  Password
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-[1.0625rem] flex items-center text-muted">
                    <LockIcon />
                  </span>
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    aria-invalid={errors.password ? "true" : "false"}
                    className={`w-full rounded-xl border bg-card py-[0.9375rem] pl-11 pr-11 text-sm text-ink outline-none placeholder:text-muted focus:ring-2 ${
                      errors.password
                        ? "border-red-400 focus:ring-red-100"
                        : "border-line focus:border-brand-accent focus:ring-brand-accent/20"
                    }`}
                    {...register("password")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-[1.0625rem] flex cursor-pointer items-center text-muted hover:text-body"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-xs text-red-500">
                    {errors.password.message}
                  </p>
                )}
              </div>
            </div>

            {serverError ? (
              <p
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
              >
                {serverError}
              </p>
            ) : null}

            <div className="flex items-center justify-end">
              <Link
                to="/forgot-password"
                className="text-sm font-medium text-brand hover:underline"
              >
                Forgot Password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={mutation.isPending}
              className="w-full cursor-pointer rounded-xl bg-brand-accent py-[1.0625rem] text-base font-semibold text-on-accent shadow-[0rem_0.25rem_0.4375rem_rgba(192,144,44,0.39)] transition hover:bg-brand-accent-dark disabled:cursor-not-allowed disabled:opacity-60"
            >
              {mutation.isPending ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="relative flex items-center py-4">
            <div className="h-px flex-1 border-t border-line" />
            <span className="bg-surface px-4 text-sm text-body">OR</span>
            <div className="h-px flex-1 border-t border-line" />
          </div>

          <div className="flex gap-4">
            <button
              type="button"
              onClick={() =>
                socialMutation.mutate({
                  provider: "google",
                  callbackURL: "/doctors",
                })
              }
              className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-line bg-card py-[0.8125rem] text-base text-ink transition hover:bg-surface"
            >
              <GoogleIcon />
              Google
            </button>
            <button
              type="button"
              onClick={() =>
                socialMutation.mutate({
                  provider: "facebook",
                  callbackURL: "/doctors",
                })
              }
              className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-line bg-card py-[0.8125rem] text-base text-ink transition hover:bg-surface"
            >
              <FacebookIcon />
              Facebook
            </button>
          </div>

          <p className="text-center text-sm text-body">
            {"Don't have an account? "}
            <Link
              to="/register"
              className="font-medium text-brand hover:underline"
            >
              Create Account
            </Link>
          </p>
        </div>
      </div>

      <div className="relative hidden flex-1 overflow-hidden bg-line lg:block">
        <img
          src={hero}
          alt=""
          className="absolute inset-0 size-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(122deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.4) 50%, rgba(0,0,0,0) 100%)",
          }}
        />
        <div className="absolute -top-24 -right-24 size-64 rounded-full bg-brand-accent/20 blur-3xl" />
        <div className="absolute top-1/2 -left-12 size-48 -translate-y-1/2 rounded-full bg-brand/10 blur-3xl" />

        <div className="relative flex h-full flex-col justify-end items-center p-16 xl:p-24">
          <div className="flex flex-col gap-6">
            <h2 className="text-3xl font-bold text-white">
              Find the Right Doctor in Minutes
            </h2>
            <p className="text-base text-white/90">
              Search thousands of verified doctors, compare ratings, choose
              available appointments, and book instantly.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-12">
            {stats.map(({ Icon, lines }, i) => (
              <div
                key={i}
                className="flex items-center gap-3 rounded-xl border border-white/30 bg-card/70 p-[1.0625rem] shadow-[0rem_0.5rem_2rem_rgba(0,0,0,0.1)] backdrop-blur-[0.375rem]"
              >
                <div className="h-10 w-9 shrink-0">
                  <Icon />
                </div>
                <div className="text-base leading-6 font-normal text-ink">
                  {lines.map((line, j) => (
                    <p key={j}>{line}</p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
