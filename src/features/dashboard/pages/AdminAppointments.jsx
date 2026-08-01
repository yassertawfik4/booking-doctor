import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import DashboardLayout from "../components/DashboardLayout";
import AdminAppointmentsTable from "../components/AdminAppointmentsTable";
import ConfirmDialog from "../components/ConfirmDialog";
import DoctorSearchFilter from "../components/DoctorSearchFilter";
import EmptyState from "../components/EmptyState";
import PageError from "../components/PageError";
import Pagination from "../components/Pagination";
import RefreshButton from "../components/RefreshButton";
import Loader from "../../../components/ui/Loader";
import { Select } from "../components/FormFields";
import {
  cancelAdminAppointment,
  completeAdminAppointment,
  confirmAdminAppointment,
  listAdminAppointments,
} from "../api/adminAppointmentsApi";
import { listAdminDoctors } from "../api/adminDoctorsApi";
import { listAdminUsers } from "../api/adminUsersApi";
import { getUserErrorMessage } from "../../../lib/notifications";
const STATUS_FILTERS = ["ALL", "PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"];

export default function AdminAppointments() {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const [page, setPage] = useState(1);
  const initialStatus = searchParams.get("status") || "ALL";
  const [status, setStatus] = useState(initialStatus);
  const [doctorId, setDoctorId] = useState("");
  const [confirm, setConfirm] = useState(null);
  const [currentTime, setCurrentTime] = useState(() => Date.now());

  useEffect(() => {
    const intervalId = window.setInterval(() => setCurrentTime(Date.now()), 60_000);
    return () => window.clearInterval(intervalId);
  }, []);

  const appointmentsQuery = useQuery({
    queryKey: ["admin", "appointments", { status, doctorId, page }],
    queryFn: () =>
      listAdminAppointments({
        status: status === "ALL" ? undefined : status,
        doctorId: doctorId || undefined,
        page,
        pageSize: 20,
      }),
    placeholderData: (prev) => prev,
  });

  const doctorsQuery = useQuery({
    queryKey: ["admin", "doctors", "options"],
    queryFn: () => listAdminDoctors({ pageSize: 100, status: "ACTIVE" }),
    staleTime: 60_000,
  });

  const usersQuery = useQuery({
    queryKey: ["admin", "users", "appointment-patients"],
    queryFn: () => listAdminUsers({ pageSize: 100 }),
    staleTime: 60_000,
  });

  const confirmMutation = useMutation({
    mutationFn: confirmAdminAppointment,
    meta: {
      successMessage: "Appointment confirmed.",
      errorMessage: "We couldn't confirm the appointment. Please try again.",
    },
    onSuccess: () => {
      setConfirm(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "appointments"] });
      queryClient.invalidateQueries({ queryKey: ["doctor"] });
    },
  });
  const cancelMutation = useMutation({
    mutationFn: cancelAdminAppointment,
    meta: {
      successMessage: "Appointment cancelled.",
      errorMessage: "We couldn't cancel the appointment. Please try again.",
    },
    onSuccess: () => {
      setConfirm(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "appointments"] });
      queryClient.invalidateQueries({ queryKey: ["doctor"] });
    },
  });
  const completeMutation = useMutation({
    mutationFn: completeAdminAppointment,
    meta: {
      successMessage: "Appointment marked as completed.",
      errorMessage:
        "We couldn't complete the appointment. Check its status and try again.",
    },
    onSuccess: () => {
      setConfirm(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "appointments"] });
    },
    onError: (err) => {
      setConfirm((current) =>
        current?.kind === "complete"
          ? {
              ...current,
              error: getUserErrorMessage(
                err,
                "This appointment cannot be completed yet.",
              ),
            }
          : current,
      );
    },
  });

  const appointments = appointmentsQuery.data?.appointments ?? [];
  const total = appointmentsQuery.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / 20));

  const doctorLookup = useMemo(() => {
    const map = new Map();
    for (const d of doctorsQuery.data?.doctors ?? []) map.set(d.id, d);
    return map;
  }, [doctorsQuery.data]);

  const patientLookup = useMemo(() => {
    const map = new Map();
    for (const user of usersQuery.data?.users ?? []) map.set(user.id, user);
    return map;
  }, [usersQuery.data]);

  const setStatusAndUrl = (s) => {
    setStatus(s);
    setPage(1);
    if (s === "ALL") {
      searchParams.delete("status");
    } else {
      searchParams.set("status", s);
    }
    setSearchParams(searchParams, { replace: true });
  };

  return (
    <DashboardLayout
      title="Appointments"
      subtitle={`${total} total`}
    >
      <div className="mb-4 flex items-center gap-2">
        <div className="min-w-0 flex-1 sm:w-[70%] sm:flex-none">
          <DoctorSearchFilter
            doctors={doctorsQuery.data?.doctors}
            value={doctorId}
            onChange={(nextDoctorId) => {
              setDoctorId(nextDoctorId);
              setPage(1);
            }}
            ariaLabel="Search appointment doctors by name"
          />
        </div>
        <div className="w-32 shrink-0 sm:w-44 sm:min-w-0 sm:shrink">
          <Select
            aria-label="Filter appointments by status"
            value={status}
            onChange={(e) => setStatusAndUrl(e.target.value)}
          >
            {STATUS_FILTERS.map((statusOption) => (
              <option key={statusOption} value={statusOption}>
                {statusOption === "ALL" ? "All statuses" : statusOption}
              </option>
            ))}
          </Select>
        </div>
        <RefreshButton onClick={() => appointmentsQuery.refetch()} />
      </div>

      {appointmentsQuery.isError ? (
        <PageError error={appointmentsQuery.error} />
      ) : null}

      {appointmentsQuery.isLoading ? (
        <Loader />
      ) : appointments.length === 0 ? (
        <EmptyState
          title="No appointments"
          description="Try a different filter or date range."
        />
      ) : (
        <AdminAppointmentsTable
          appointments={appointments}
          doctorLookup={doctorLookup}
          patientLookup={patientLookup}
          currentTime={currentTime}
          onConfirm={(appointment) =>
            setConfirm({ kind: "confirm", appointment })
          }
          onComplete={(appointment) =>
            setConfirm({ kind: "complete", appointment })
          }
          onCancel={(appointment) =>
            setConfirm({ kind: "cancel", appointment })
          }
        />
      )}

      <Pagination
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
      />

      <ConfirmDialog
        open={confirm?.kind === "confirm"}
        title="Confirm appointment"
        message={`Confirm the appointment for ${confirm?.appointment?.doctor?.name}?`}
        confirmLabel="Confirm"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          const id = confirm?.appointment?.id;
          if (id) confirmMutation.mutate(id);
        }}
        busy={confirmMutation.isPending}
        tone="brand"
      />
      <ConfirmDialog
        open={confirm?.kind === "complete"}
        title="Mark as completed"
        message={`Mark the appointment for ${confirm?.appointment?.doctor?.name} as completed?`}
        confirmLabel="Mark complete"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          const id = confirm?.appointment?.id;
          if (id) completeMutation.mutate(id);
        }}
        busy={completeMutation.isPending}
        tone="brand"
        error={confirm?.error}
      />
      <ConfirmDialog
        open={confirm?.kind === "cancel"}
        title="Cancel appointment"
        message={`Cancel the appointment for ${confirm?.appointment?.doctor?.name}? The slot will be released.`}
        confirmLabel="Cancel appointment"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          const id = confirm?.appointment?.id;
          if (id) cancelMutation.mutate(id);
        }}
        busy={cancelMutation.isPending}
      />
    </DashboardLayout>
  );
}
