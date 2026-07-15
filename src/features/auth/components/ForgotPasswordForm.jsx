import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "react-router-dom";
import { forgotPasswordSchema } from "../schemas/forgotPasswordSchema";
import { MailIcon, LockIcon, ArrowLeftIcon } from "../../../components/icons";

const ForgotPasswordForm = () => {
  const [submitted, setSubmitted] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = (data) => {
    console.log(data);
    setSubmitted(true);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-6 py-12">
      <div className="w-full max-w-md p-8 sm:p-10">
        <div className="flex flex-col items-center gap-2 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-brand/10 text-brand">
            <LockIcon />
          </span>
          <h1 className="pt-2 text-3xl font-bold text-ink">
            Forgot Password?
          </h1>
          <p className="text-sm text-body">
            {
              "No worries, enter your email and we'll send you a link to reset your password."
            }
          </p>
        </div>

        {submitted ? (
          <div className="mt-8 flex flex-col items-center gap-4 text-center">
            <p className="text-sm text-body">
              If an account exists for that email, a reset link is on its way.
            </p>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 text-sm font-medium text-brand hover:underline"
            >
              <ArrowLeftIcon />
              Back to Sign In
            </Link>
          </div>
        ) : (
          <form
            className="mt-8 flex flex-col gap-6"
            onSubmit={handleSubmit(onSubmit)}
          >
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

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full cursor-pointer rounded-xl bg-brand-accent py-[1.0625rem] text-base font-semibold text-white shadow-[0rem_0.25rem_0.4375rem_rgba(52,223,183,0.39)] transition hover:bg-brand-accent-dark disabled:opacity-60"
            >
              {isSubmitting ? "Sending..." : "Send Reset Link"}
            </button>

            <Link
              to="/login"
              className="inline-flex items-center justify-center gap-2 text-sm font-medium text-brand hover:underline"
            >
              <ArrowLeftIcon />
              Back to Sign In
            </Link>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPasswordForm;
