import { api } from "../../../lib/api";

const PREFIX = "/api/auth";

export async function signIn({ email, password }) {
  const { data } = await api.post(`${PREFIX}/sign-in/email`, {
    email,
    password,
  });
  return data;
}

export async function signUp({ name, email, mobile, password }) {
  const { data } = await api.post(`${PREFIX}/sign-up/email`, {
    name,
    email,
    password,
    ...(mobile?.trim() ? { phoneNumber: mobile.trim() } : {}),
  });
  return data;
}

export async function signOut() {
  const { data } = await api.post(`${PREFIX}/sign-out`);
  return data;
}

export async function forgetPassword({ email }) {
  const { data } = await api.post(`${PREFIX}/forget-password`, { email });
  return data;
}

export async function resetPassword({ token, newPassword }) {
  const { data } = await api.post(`${PREFIX}/reset-password`, {
    token,
    newPassword,
  });
  return data;
}

export async function changePassword({
  currentPassword,
  newPassword,
  revokeOtherSessions,
}) {
  const { data } = await api.post(`${PREFIX}/change-password`, {
    currentPassword,
    newPassword,
    revokeOtherSessions,
  });
  return data;
}

export async function linkSocial({ provider, callbackURL = "/profile" }) {
  const absoluteCallback = callbackURL.startsWith("http")
    ? callbackURL
    : `${window.location.origin}${callbackURL}`;
  const { data } = await api.post(`${PREFIX}/link-social`, {
    provider,
    callbackURL: absoluteCallback,
  });
  if (!data?.url) {
    throw new Error("OAuth redirect URL is missing");
  }
  return data;
}

export async function unlinkSocial(provider) {
  const { data } = await api.delete(
    `${PREFIX}/social-accounts/${encodeURIComponent(provider)}`,
  );
  return data;
}

export async function sendVerificationOtp({ email }) {
  const { data } = await api.post(`${PREFIX}/email-otp/send-verification-otp`, {
    email,
    type: "email-verification",
  });
  return data;
}

export async function verifyEmailOtp({ email, otp }) {
  const { data } = await api.post(`${PREFIX}/email-otp/verify-email`, {
    email,
    otp,
  });
  return data;
}

export async function startSocialOAuth({
  provider,
  callbackURL = "/",
}) {
  const absoluteCallback = callbackURL.startsWith("http")
    ? callbackURL
    : `${window.location.origin}${callbackURL}`;

  const { data } = await api.post(`${PREFIX}/sign-in/social`, {
    provider,
    callbackURL: absoluteCallback,
  });

  if (!data?.url) {
    throw new Error("OAuth redirect URL is missing");
  }
  window.location.href = data.url;
}
