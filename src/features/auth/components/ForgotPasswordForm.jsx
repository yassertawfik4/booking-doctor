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
    <div className="flex min-h-screen items-center justify-center bg-[#f7f9fb] px-6 py-12">
      <div className="w-full max-w-md p-8 sm:p-10">
        <div className="flex flex-col items-center gap-2 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-[#006b56]/10 text-[#006b56]">
            <LockIcon />
          </span>
          <h1 className="pt-2 text-3xl font-bold text-[#191c1e]">
            Forgot Password?
          </h1>
          <p className="text-sm text-[#3b4a44]">
            {
              "No worries, enter your email and we'll send you a link to reset your password."
            }
          </p>
        </div>

        {submitted ? (
          <div className="mt-8 flex flex-col items-center gap-4 text-center">
            <p className="text-sm text-[#3b4a44]">
              If an account exists for that email, a reset link is on its way.
            </p>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#006b56] hover:underline"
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
              <label className="text-sm font-medium text-[#3b4a44]">
                Email Address
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-[1.0625rem] flex items-center text-[#6b7a74]">
                  <MailIcon />
                </span>
                <input
                  type="email"
                  placeholder="name@example.com"
                  aria-invalid={errors.email ? "true" : "false"}
                  className={`w-full rounded-xl border bg-white py-[0.9375rem] pl-11 pr-4 text-sm text-[#191c1e] outline-none placeholder:text-[#6b7a74] focus:ring-2 ${
                    errors.email
                      ? "border-red-400 focus:ring-red-100"
                      : "border-[#bacac3] focus:border-[#34dfb7] focus:ring-[#34dfb7]/20"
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
              className="w-full cursor-pointer rounded-xl bg-[#34dfb7] py-[1.0625rem] text-base font-semibold text-white shadow-[0rem_0.25rem_0.4375rem_rgba(52,223,183,0.39)] transition hover:bg-[#2bc7a2] disabled:opacity-60"
            >
              {isSubmitting ? "Sending..." : "Send Reset Link"}
            </button>

            <Link
              to="/login"
              className="inline-flex items-center justify-center gap-2 text-sm font-medium text-[#006b56] hover:underline"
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
