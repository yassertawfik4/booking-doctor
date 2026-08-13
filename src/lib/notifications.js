import toast from "react-hot-toast";

const DEFAULT_ERROR_MESSAGE =
  "Something went wrong. Please try again.";

const ERROR_MESSAGES_BY_CODE = {
  account_deactivated:
    "Your account is not active. Please contact support if you need help.",
  email_already_exists:
    "An account with this email already exists. Try signing in instead.",
  email_not_verified:
    "Please verify your email before signing in.",
  invalid_credentials:
    "The email or password you entered is incorrect.",
  invalid_otp:
    "That verification code is incorrect or has expired. Please try again.",
  name_not_allowed:
    "This name is not allowed to sign up. Please contact the admin.",
  name_word_count:
    "Enter the full four-part name — exactly 4 words.",
  network_error:
    "We couldn't connect. Check your internet connection and try again.",
  slot_already_booked:
    "This appointment time was just booked. Please choose another time.",
  slot_not_available:
    "This appointment time is no longer available. Please choose another time.",
  user_exists:
    "An account with this email already exists. Try signing in instead.",
};

function normalizeCode(code) {
  return typeof code === "string"
    ? code.trim().toLowerCase().replaceAll("-", "_")
    : "";
}

export function getUserErrorMessage(error, fallback = DEFAULT_ERROR_MESSAGE) {
  const code = normalizeCode(error?.code);
  if (ERROR_MESSAGES_BY_CODE[code]) {
    return ERROR_MESSAGES_BY_CODE[code];
  }

  const rawStatus = error?.statusCode ?? error?.status;
  const status = rawStatus === undefined ? null : Number(rawStatus);

  if (code === "network_error" || status === 0) {
    return ERROR_MESSAGES_BY_CODE.network_error;
  }
  if (status === 401) {
    return "Your session has expired. Please sign in again.";
  }
  if (status === 403) {
    return "You don't have permission to perform this action.";
  }
  if (status === 404) {
    return "We couldn't find what you requested.";
  }
  if (status === 409) {
    return fallback;
  }
  if (status === 429) {
    return "Too many attempts. Please wait a moment and try again.";
  }
  if (status >= 500) {
    return "The service is temporarily unavailable. Please try again shortly.";
  }

  return fallback;
}

export function notifySuccess(message, options) {
  if (!message) return;
  toast.success(message, options);
}

export function notifyInfo(message, options) {
  if (!message) return;
  toast(message, options);
}

export function notifyErrorMessage(message, options) {
  if (!message) return;
  toast.error(message, options);
}

export function notifyError(error, fallback, options) {
  toast.error(getUserErrorMessage(error, fallback), options);
}
