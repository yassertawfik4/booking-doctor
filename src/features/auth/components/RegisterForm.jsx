import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "react-router-dom";
import { registerSchema } from "../schemas/registerSchema";
import AuthTabs from "./AuthTabs";
import {
  UserIcon,
  MailIcon,
  PhoneIcon,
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

const RegisterForm = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      mobile: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = (data) => {
    console.log(data);
  };

  return (
    <div className="flex min-h-screen items-stretch">
      <div className="flex flex-1 flex-col items-center justify-center bg-[#f7f9fb] px-6 py-12 lg:p-24">
        <div className="flex w-full max-w-md flex-col gap-8">
          <AuthTabs active="register" />

          <div className="flex flex-col gap-2">
            <h1 className="text-4xl font-bold text-[#191c1e]">
              Create Account
            </h1>
            <p className="text-sm text-[#3b4a44]">
              Sign up to start booking appointments with trusted doctors.
            </p>
          </div>

          <form
            className="flex flex-col gap-6"
            onSubmit={handleSubmit(onSubmit)}
          >
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-[#3b4a44]">
                  Full Name
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-[1.0625rem] flex items-center text-[#6b7a74]">
                    <UserIcon />
                  </span>
                  <input
                    type="text"
                    placeholder="Ahmed Mohamed"
                    aria-invalid={errors.name ? "true" : "false"}
                    className={`w-full rounded-xl border bg-white py-[0.9375rem] pl-11 pr-4 text-sm text-[#191c1e] outline-none placeholder:text-[#6b7a74] focus:ring-2 ${
                      errors.name
                        ? "border-red-400 focus:ring-red-100"
                        : "border-[#bacac3] focus:border-[#34dfb7] focus:ring-[#34dfb7]/20"
                    }`}
                    {...register("name")}
                  />
                </div>
                {errors.name && (
                  <p className="text-xs text-red-500">{errors.name.message}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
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
                    <p className="text-xs text-red-500">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-[#3b4a44]">
                    Mobile Number
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute inset-y-0 left-[1.0625rem] flex items-center text-[#6b7a74]">
                      <PhoneIcon />
                    </span>
                    <input
                      type="tel"
                      placeholder="+20 10 1234 5678"
                      aria-invalid={errors.mobile ? "true" : "false"}
                      className={`w-full rounded-xl border bg-white py-[0.9375rem] pl-11 pr-4 text-sm text-[#191c1e] outline-none placeholder:text-[#6b7a74] focus:ring-2 ${
                        errors.mobile
                          ? "border-red-400 focus:ring-red-100"
                          : "border-[#bacac3] focus:border-[#34dfb7] focus:ring-[#34dfb7]/20"
                      }`}
                      {...register("mobile")}
                    />
                  </div>
                  {errors.mobile && (
                    <p className="text-xs text-red-500">
                      {errors.mobile.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-[#3b4a44]">
                    Password
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute inset-y-0 left-[1.0625rem] flex items-center text-[#6b7a74]">
                      <LockIcon />
                    </span>
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      aria-invalid={errors.password ? "true" : "false"}
                      className={`w-full rounded-xl border bg-white py-[0.9375rem] pl-11 pr-11 text-sm text-[#191c1e] outline-none placeholder:text-[#6b7a74] focus:ring-2 ${
                        errors.password
                          ? "border-red-400 focus:ring-red-100"
                          : "border-[#bacac3] focus:border-[#34dfb7] focus:ring-[#34dfb7]/20"
                      }`}
                      {...register("password")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute inset-y-0 right-[1.0625rem] flex cursor-pointer items-center text-[#6b7a74] hover:text-[#3b4a44]"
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

                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-[#3b4a44]">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute inset-y-0 left-[1.0625rem] flex items-center text-[#6b7a74]">
                      <LockIcon />
                    </span>
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="••••••••"
                      aria-invalid={errors.confirmPassword ? "true" : "false"}
                      className={`w-full rounded-xl border bg-white py-[0.9375rem] pl-11 pr-11 text-sm text-[#191c1e] outline-none placeholder:text-[#6b7a74] focus:ring-2 ${
                        errors.confirmPassword
                          ? "border-red-400 focus:ring-red-100"
                          : "border-[#bacac3] focus:border-[#34dfb7] focus:ring-[#34dfb7]/20"
                      }`}
                      {...register("confirmPassword")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      className="absolute inset-y-0 right-[1.0625rem] flex cursor-pointer items-center text-[#6b7a74] hover:text-[#3b4a44]"
                      tabIndex={-1}
                    >
                      {showConfirmPassword ? <EyeOffIcon /> : <EyeIcon />}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="text-xs text-red-500">
                      {errors.confirmPassword.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full cursor-pointer rounded-xl bg-[#34dfb7] py-[1.0625rem] text-base font-semibold text-white shadow-[0rem_0.25rem_0.4375rem_rgba(52,223,183,0.39)] transition hover:bg-[#2bc7a2] disabled:opacity-60"
            >
              {isSubmitting ? "Loading..." : "Create Account"}
            </button>
          </form>

          <div className="relative flex items-center py-4">
            <div className="h-px flex-1 border-t border-[#bacac3]" />
            <span className="bg-[#f7f9fb] px-4 text-sm text-[#3b4a44]">OR</span>
            <div className="h-px flex-1 border-t border-[#bacac3]" />
          </div>

          <div className="flex gap-4">
            <button
              type="button"
              className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#bacac3] bg-white py-[0.8125rem] text-base text-[#191c1e] transition hover:bg-gray-50"
            >
              <GoogleIcon />
              Google
            </button>
            <button
              type="button"
              className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#bacac3] bg-white py-[0.8125rem] text-base text-[#191c1e] transition hover:bg-gray-50"
            >
              <FacebookIcon />
              Facebook
            </button>
          </div>

          <p className="text-center text-sm text-[#3b4a44]">
            {"Already have an account? "}
            <Link
              to="/login"
              className="font-medium text-[#006b56] hover:underline"
            >
              Sign In
            </Link>
          </p>
        </div>
      </div>

      <div className="relative hidden flex-1 overflow-hidden bg-[#d8dadc] lg:block">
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
        <div className="absolute -top-24 -right-24 size-64 rounded-full bg-[#34dfb7]/20 blur-3xl" />
        <div className="absolute top-1/2 -left-12 size-48 -translate-y-1/2 rounded-full bg-[#006b56]/10 blur-3xl" />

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
                className="flex items-center gap-3 rounded-xl border border-white/30 bg-white/70 p-[1.0625rem] shadow-[0rem_0.5rem_2rem_rgba(0,0,0,0.1)] backdrop-blur-[0.375rem]"
              >
                <div className="h-10 w-9 shrink-0">
                  <Icon />
                </div>
                <div className="text-base leading-6 font-normal text-[#191c1e]">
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

export default RegisterForm;
