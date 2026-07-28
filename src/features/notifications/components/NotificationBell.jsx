import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BellIcon,
  CheckIcon,
  CloseIcon,
  InfoIcon,
} from "../../../components/icons";
import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../api/notificationsApi";
import { useAuth } from "../../auth/hooks/useAuth.js";
import { formatRelative } from "../../../lib/format";

const MEDICAL_RECORD_CREATED_KIND = "medical.record.created";

function notificationIcon(metadata) {
  const kind = metadata?.kind;
  if (typeof kind === "string" && kind.startsWith("appointment")) {
    return <InfoIcon className="size-4 text-brand" />;
  }
  if (kind === "review.posted" || kind === MEDICAL_RECORD_CREATED_KIND) {
    return <CheckIcon className="size-4 text-emerald-600" />;
  }
  return <BellIcon className="size-4 text-brand" />;
}

export default function NotificationBell() {
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const containerRef = useRef(null);
  const seenNotificationIdsRef = useRef(new Set());
  const hasLoadedNotificationsRef = useRef(false);

  const notificationsQuery = useQuery({
    queryKey: ["notifications", { pageSize: 10 }],
    queryFn: () => listNotifications({ pageSize: 10 }),
    enabled: isAuthenticated,
    refetchInterval: 15_000,
  });

  const unreadCount = notificationsQuery.data?.unreadCount ?? 0;
  const notifications = notificationsQuery.data?.notifications ?? [];

  useEffect(() => {
    if (!notificationsQuery.data) return;

    const currentNotifications = notificationsQuery.data.notifications ?? [];
    if (!hasLoadedNotificationsRef.current) {
      seenNotificationIdsRef.current = new Set(
        currentNotifications.map((notification) => notification.id),
      );
      hasLoadedNotificationsRef.current = true;
      return;
    }

    const newRecordNotification = currentNotifications.find(
      (notification) =>
        !seenNotificationIdsRef.current.has(notification.id) &&
        notification.metadata?.kind === MEDICAL_RECORD_CREATED_KIND,
    );

    seenNotificationIdsRef.current = new Set(
      currentNotifications.map((notification) => notification.id),
    );

    if (newRecordNotification) setToast(newRecordNotification);
  }, [notificationsQuery.data]);

  useEffect(() => {
    if (!toast) return undefined;
    const timeoutId = window.setTimeout(() => setToast(null), 6_000);
    return () => window.clearTimeout(timeoutId);
  }, [toast]);

  useEffect(() => {
    if (!open) return;
    const handleClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  const markOneMutation = useMutation({
    mutationFn: ({ id, read }) => markNotificationRead(id, read),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  const markAllMutation = useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  if (!isAuthenticated) return null;

  return (
    <div className="relative" ref={containerRef}>
      {toast ? (
        <div
          role="status"
          className="fixed top-5 right-5 z-[70] flex w-[min(22rem,calc(100vw-2.5rem))] items-start gap-3 rounded-2xl border border-emerald-200 bg-card p-4 shadow-xl shadow-emerald-950/10"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckIcon />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-ink">{toast.title}</p>
            <p className="mt-0.5 text-xs leading-5 text-body">{toast.body}</p>
          </div>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setToast(null)}
            className="text-muted transition hover:text-ink"
          >
            <CloseIcon />
          </button>
        </div>
      ) : null}
      <button
        type="button"
        aria-label="Notifications"
        onClick={() => setOpen((o) => !o)}
        className="relative flex size-10 items-center justify-center rounded-full border border-line/30 bg-card text-body transition hover:border-brand/40 hover:text-brand"
      >
        <BellIcon />
        {unreadCount > 0 ? (
          <span className="absolute -top-1 -right-1 flex min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-line/25 bg-card shadow-2xl">
          <div className="flex items-center justify-between border-b border-line/20 px-4 py-3">
            <h3 className="text-sm font-bold text-ink">Notifications</h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => markAllMutation.mutate()}
                disabled={unreadCount === 0 || markAllMutation.isPending}
                className="text-[11px] font-semibold text-brand transition hover:underline disabled:cursor-not-allowed disabled:text-muted disabled:no-underline"
              >
                Mark all read
              </button>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setOpen(false)}
                className="text-muted transition hover:text-ink"
              >
                <CloseIcon />
              </button>
            </div>
          </div>

          <ul className="max-h-96 divide-y divide-line/15 overflow-y-auto">
            {notificationsQuery.isLoading ? (
              <li className="px-4 py-6 text-center text-xs text-muted">
                Loading…
              </li>
            ) : notifications.length === 0 ? (
              <li className="px-4 py-6 text-center text-xs text-muted">
                No notifications yet.
              </li>
            ) : (
              notifications.map((n) => (
                <li
                  key={n.id}
                  className={
                    "flex items-start gap-2 px-4 py-3 transition hover:bg-surface " +
                    (n.readAt ? "" : "bg-brand/[0.04]")
                  }
                >
                  <div className="mt-0.5">{notificationIcon(n.metadata)}</div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">
                      {n.title}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-xs text-body">
                      {n.body}
                    </p>
                    <p className="mt-1 text-[10px] text-muted">
                      {formatRelative(n.createdAt)}
                    </p>
                  </div>
                  {!n.readAt ? (
                    <button
                      type="button"
                      onClick={() =>
                        markOneMutation.mutate({ id: n.id, read: true })
                      }
                      aria-label="Mark as read"
                      className="mt-1 text-muted transition hover:text-brand"
                    >
                      <CheckIcon />
                    </button>
                  ) : null}
                </li>
              ))
            )}
          </ul>

          <div className="border-t border-line/20 px-4 py-2 text-center">
            <Link
              to="/bookings"
              onClick={() => setOpen(false)}
              className="text-xs font-semibold text-brand transition hover:underline"
            >
              View my bookings
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
