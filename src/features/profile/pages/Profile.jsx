import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/hooks/useAuth.js";
import {
  changePassword as changePasswordRequest,
  linkSocial as linkSocialRequest,
  unlinkSocial as unlinkSocialRequest,
} from "../../auth/api/authApi";
import AccountDetails from "../components/AccountDetails";
import ChangePasswordForm from "../components/ChangePasswordForm";
import ProfileSidebar from "../components/ProfileSidebar";
import SocialAccounts from "../components/SocialAccounts";
import { getUserErrorMessage } from "../../../lib/notifications";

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
    meta: {
      successMessage: "Password updated successfully.",
      errorMessage: "We couldn't update your password. Please try again.",
    },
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
        getUserErrorMessage(
          error,
          "We couldn't update your password. Please try again.",
        ),
      );
    },
  });

  const unlinkMutation = useMutation({
    mutationFn: unlinkSocialRequest,
    meta: {
      successMessage: "Social account disconnected.",
      errorMessage: "We couldn't disconnect this account. Please try again.",
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
      refresh?.();
    },
  });

  const linkMutation = useMutation({
    mutationFn: linkSocialRequest,
    meta: {
      errorMessage: "We couldn't connect this account. Please try again.",
    },
    onSuccess: (data) => {
      window.location.href = data.url;
    },
  });

  const handleLinkProvider = (provider) => {
    linkMutation.mutate({ provider, callbackURL: "/profile" });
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
      <main id="main-content" className="flex min-h-[60vh] items-center justify-center bg-page px-6">
        <div className="rounded-2xl border border-line/30 bg-card p-8 text-center text-sm text-body">
          Loading your profile…
        </div>
      </main>
    );
  }

  return (
    <main id="main-content" className="min-h-[calc(100vh-5rem)] bg-page">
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
