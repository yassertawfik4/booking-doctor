import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/hooks/useAuth.js";
import {
  changePassword as changePasswordRequest,
  unlinkSocial as unlinkSocialRequest,
} from "../../auth/api/authApi";
import { API_BASE } from "../../../lib/api";
import AccountDetails from "../components/AccountDetails";
import ChangePasswordForm from "../components/ChangePasswordForm";
import ProfileSidebar from "../components/ProfileSidebar";
import SocialAccounts from "../components/SocialAccounts";

function Profile() {
  const { user, signOut, refresh } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const linkedProviders = useMemo(
    () => user?.linkedSocialProviders?.map((provider) => provider.provider) ?? [],
    [user],
  );

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    revoke: true,
  });
  const [passwordError, setPasswordError] = useState("");
  const [passwordUpdated, setPasswordUpdated] = useState(false);

  const changePasswordMutation = useMutation({
    mutationFn: changePasswordRequest,
    onSuccess: () => {
      setPasswordError("");
      setPasswordUpdated(true);
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        revoke: true,
      });
    },
    onError: (error) => {
      setPasswordError(
        error?.message ||
          "Failed to change your password. Please try again.",
      );
    },
  });

  const unlinkMutation = useMutation({
    mutationFn: unlinkSocialRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
      refresh?.();
    },
  });

  const handleLinkProvider = (provider) => {
    const url = `${API_BASE}/api/auth/link-social`;
    const callbackURL = `${window.location.origin}/profile`;
    fetch(url, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ provider, callbackURL }),
    })
      .then((response) =>
        response.ok ? response.json() : Promise.reject(response),
      )
      .then((data) => {
        if (data?.url) {
          window.location.href = data.url;
        }
      })
      .catch(() => {});
  };

  const handleUnlink = (provider) => {
    if (
      !window.confirm(
        `Unlink your ${provider} account? You can re-link it later.`,
      )
    ) {
      return;
    }
    unlinkMutation.mutate(provider);
  };

  const handleChangePassword = (event) => {
    event.preventDefault();
    setPasswordError("");
    setPasswordUpdated(false);
    if (passwordForm.newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters.");
      return;
    }
    changePasswordMutation.mutate({
      currentPassword: passwordForm.currentPassword,
      newPassword: passwordForm.newPassword,
      revokeOtherSessions: passwordForm.revoke,
    });
  };

  if (!user) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-page px-6">
        <div className="rounded-2xl border border-line/30 bg-card p-8 text-center text-sm text-body">
          Loading your profile…
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[calc(100vh-5rem)] bg-page">
      <section className="border-b border-line/20 bg-surface">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 lg:grid-cols-[18rem_1fr] lg:py-16">
          <ProfileSidebar user={user} onSignOut={signOut} />

          <div className="grid gap-6">
            <AccountDetails user={user} onNavigate={navigate} />
            <SocialAccounts
              linkedProviders={linkedProviders}
              isPending={unlinkMutation.isPending}
              onLink={handleLinkProvider}
              onUnlink={handleUnlink}
            />
            <ChangePasswordForm
              form={passwordForm}
              error={passwordError}
              success={passwordUpdated}
              isPending={changePasswordMutation.isPending}
              onChange={setPasswordForm}
              onSubmit={handleChangePassword}
            />
          </div>
        </div>
      </section>
    </main>
  );
}

export default Profile;
