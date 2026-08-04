import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import DashboardLayout from "../components/DashboardLayout";
import { getAdminStats } from "../api/adminCoreApi";
import { listAdminAppointments } from "../api/adminAppointmentsApi";
import StatCard from "../components/StatCard";
import {
  AppointmentIcon,
  ArrowRightIcon,
  BadgeCheckIcon,
  ClockIcon,
  FlaskIcon,
  StethoscopeIcon,
  UserIcon,
} from "../../../components/icons";
import {
  formatBookingDate,
  formatRelative,
  formatTime,
  mapAppointmentStatus,
} from "../../../lib/format";
import PageError from "../components/PageError";
import Loader from "../../../components/ui/Loader";

const STATUS_STYLES = {
  Upcoming: "bg-brand/10 text-brand",
  Completed: "bg-emerald-100 text-emerald-700",
  Cancelled: "bg-red-50 text-red-600",
};

export default function DashboardHome() {
  const statsQuery = useQuery({
    queryKey: ["admin", "stats"],
    queryFn: getAdminStats,
    staleTime: 60_000,
  });

  const upcomingQuery = useQuery({
    queryKey: ["admin", "appointments", { status: "PENDING", pageSize: 6 }],
    queryFn: () =>
      listAdminAppointments({ status: "PENDING", pageSize: 6 }),
    staleTime: 30_000,
  });

  const stats = statsQuery.data;
  const upcoming = upcomingQuery.data?.appointments ?? [];

  return (
    <DashboardLayout
      title="Overview"
      subtitle="Live snapshot of your platform"
    >
      {statsQuery.isError ? <PageError error={statsQuery.error} /> : null}

      {!stats && statsQuery.isLoading ? (
        <Loader />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <StatCard
            label="Total users"
            value={stats?.users?.total ?? 0}
            hint={`${stats?.users?.active ?? 0} active`}
            icon={UserIcon}
            tone="brand"
          />
          <StatCard
            label="Doctors"
            value={stats?.doctors?.total ?? 0}
            hint={`${stats?.doctors?.byStatus?.ACTIVE ?? 0} active`}
            icon={StethoscopeIcon}
            tone="emerald"
          />
          <StatCard
            label="Laboratories"
            value={stats?.laboratories?.total ?? 0}
            hint={`${stats?.laboratories?.byStatus?.ACTIVE ?? 0} active`}
            icon={FlaskIcon}
            tone="sky"
          />
          <StatCard
            label="Categories"
            value={stats?.categories?.total ?? 0}
            hint={`${stats?.categories?.byStatus?.ACTIVE ?? 0} active`}
            icon={BadgeCheckIcon}
            tone="brand"
          />
          <StatCard
            label="Reviews"
            value={stats?.reviews?.total ?? 0}
            hint="Across all doctors"
            icon={AppointmentIcon}
            tone="amber"
          />
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-line/25 bg-card p-5 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.08em] text-brand">
                Queue
              </p>
              <h2 className="mt-1 text-lg font-bold text-ink">
                Pending appointments
              </h2>
            </div>
            <Link
              to="/admin/appointments?status=PENDING"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
            >
              See all
              <ArrowRightIcon className="size-3.5" />
            </Link>
          </div>

          {upcomingQuery.isLoading ? (
            <Loader />
          ) : upcomingQuery.isError ? (
            <PageError error={upcomingQuery.error} />
          ) : upcoming.length === 0 ? (
            <p className="mt-6 text-sm text-body">
              No pending appointments. The queue is clear.
            </p>
          ) : (
            <ul className="mt-4 space-y-2">
              {upcoming.map((a) => {
                const d = formatBookingDate(a.scheduledAt);
                const display = mapAppointmentStatus(a.status);
                return (
                  <li
                    key={a.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-line/20 px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-ink">
                        {a.doctor?.name}
                      </p>
                      <p className="text-[11px] text-muted">
                        {a.doctor?.category?.name} • {d.weekday}, {d.month}{" "}
                        {d.shortDate} • {formatTime(a.scheduledAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={
                          "rounded-full px-2 py-0.5 text-[10px] font-bold " +
                          (STATUS_STYLES[display] || "")
                        }
                      >
                        {display}
                      </span>
                      <Link
                        to={`/admin/appointments`}
                        className="text-[11px] font-semibold text-brand hover:underline"
                      >
                        Review
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-line/25 bg-card p-5 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-brand">
            Status
          </p>
          <h2 className="mt-1 text-lg font-bold text-ink">Appointments</h2>
          <dl className="mt-4 space-y-2 text-sm">
            {Object.entries(stats?.appointments?.byStatus || {}).map(
              ([k, v]) => (
                <div
                  key={k}
                  className="flex items-center justify-between rounded-lg bg-surface px-3 py-2"
                >
                  <dt className="text-body">{k}</dt>
                  <dd className="font-bold text-ink">{v}</dd>
                </div>
              ),
            )}
            {Object.keys(stats?.appointments?.byStatus || {}).length === 0 ? (
              <p className="text-xs text-muted">No appointments yet.</p>
            ) : null}
          </dl>

          <p className="mt-5 text-xs font-bold uppercase tracking-[0.08em] text-brand">
            Notifications
          </p>
          <dl className="mt-2 space-y-2 text-sm">
            {Object.entries(stats?.notifications?.byStatus || {}).map(
              ([k, v]) => (
                <div
                  key={k}
                  className="flex items-center justify-between rounded-lg bg-surface px-3 py-2"
                >
                  <dt className="text-body">{k}</dt>
                  <dd className="font-bold text-ink">{v}</dd>
                </div>
              ),
            )}
          </dl>

          <p className="mt-5 flex items-center gap-1 text-[11px] text-muted">
            <ClockIcon className="size-3.5" />
            Updated {formatRelative(new Date().toISOString())}
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}
