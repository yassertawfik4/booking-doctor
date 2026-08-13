import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import DashboardLayout from "../components/DashboardLayout";
import AdminAppointmentsTable from "../components/AdminAppointmentsTable";
import AdminLaboratoryBookingsTable from "../components/AdminLaboratoryBookingsTable";
import ConfirmDialog from "../components/ConfirmDialog";
import DoctorSearchFilter from "../components/DoctorSearchFilter";
import EmptyState from "../components/EmptyState";
import PageError from "../components/PageError";
import Pagination from "../components/Pagination";
import RefreshButton from "../components/RefreshButton";
import Loader from "../../../components/ui/Loader";
import { Select, TextInput } from "../components/FormFields";
import {
  cancelAdminAppointment,
  completeAdminAppointment,
  confirmAdminAppointment,
  listAdminAppointments,
} from "../api/adminAppointmentsApi";
import { listAdminDoctors } from "../api/adminDoctorsApi";
import { listAdminUsers } from "../api/adminUsersApi";
import { getUserErrorMessage } from "../../../lib/notifications";
import { FlaskIcon, StethoscopeIcon } from "../../../components/icons";
import {
  cancelAdminLaboratoryBooking,
  completeAdminLaboratoryBooking,
  listAdminLaboratoryBookings,
} from "../api/adminLaboratoryBookingsApi";
const STATUS_FILTERS = ["ALL", "PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"];
const LAB_STATUS_FILTERS = ["ALL", "CONFIRMED", "COMPLETED", "CANCELLED"];

export default function AdminAppointments() {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const [page, setPage] = useState(1);
  const [appointmentType, setAppointmentType] = useState("doctors");
  const initialStatus = searchParams.get("status") || "ALL";
  const [status, setStatus] = useState(initialStatus);
  const [doctorId, setDoctorId] = useState("");
  const [laboratorySearch, setLaboratorySearch] = useState("");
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
    enabled: appointmentType === "doctors",
  });

  const laboratoryBookingsQuery = useQuery({
    queryKey: [
      "admin",
      "laboratory-bookings",
      { status, search: laboratorySearch, page },
    ],
    queryFn: () =>
      listAdminLaboratoryBookings({
        status: status === "ALL" ? undefined : status,
        search: laboratorySearch || undefined,
        page,
        pageSize: 20,
      }),
    placeholderData: (previous) => previous,
    enabled: appointmentType === "laboratories",
  });

  const doctorsQuery = useQuery({
    queryKey: ["admin", "doctors", "options"],
    queryFn: () => listAdminDoctors({ pageSize: 100, status: "ACTIVE" }),
    staleTime: 60_000,
    enabled: appointmentType === "doctors",
  });

  const usersQuery = useQuery({
    queryKey: ["admin", "users", "appointment-patients"],
    queryFn: () => listAdminUsers({ pageSize: 100 }),
    staleTime: 60_000,
    enabled: appointmentType === "doctors",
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

  const completeLaboratoryMutation = useMutation({
    mutationFn: completeAdminLaboratoryBooking,
    meta: {
      successMessage: "Laboratory visit marked as completed.",
      errorMessage: "We couldn't complete this laboratory visit.",
    },
    onSuccess: () => {
      setConfirm(null);
      queryClient.invalidateQueries({
        queryKey: ["admin", "laboratory-bookings"],
      });
    },
  });

  const cancelLaboratoryMutation = useMutation({
    mutationFn: cancelAdminLaboratoryBooking,
    meta: {
      successMessage: "Laboratory visit cancelled.",
      errorMessage: "We couldn't cancel this laboratory visit.",
    },
    onSuccess: () => {
      setConfirm(null);
      queryClient.invalidateQueries({
        queryKey: ["admin", "laboratory-bookings"],
      });
    },
  });

  const appointments = appointmentsQuery.data?.appointments ?? [];
  const total = appointmentsQuery.data?.total ?? 0;
  const laboratoryBookings = laboratoryBookingsQuery.data?.bookings ?? [];
  const laboratoryTotal = laboratoryBookingsQuery.data?.total ?? 0;
  const activeTotal =
    appointmentType === "doctors" ? total : laboratoryTotal;
  const totalPages = Math.max(1, Math.ceil(activeTotal / 20));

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
      subtitle={`${activeTotal} total`}
    >
      <div className="mb-5 inline-grid w-full grid-cols-2 rounded-2xl border border-line/25 bg-card p-1.5 shadow-sm sm:w-auto">
        <button
          type="button"
          onClick={() => {
            setAppointmentType("doctors");
            setStatus("ALL");
            setPage(1);
          }}
          className={`flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition ${
            appointmentType === "doctors"
              ? "bg-brand text-on-brand shadow-sm"
              : "text-body hover:bg-surface hover:text-brand"
          }`}
        >
          <StethoscopeIcon /> Doctor appointments
        </button>
        <button
          type="button"
          onClick={() => {
            setAppointmentType("laboratories");
            setStatus("ALL");
            setPage(1);
          }}
          className={`flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition ${
            appointmentType === "laboratories"
              ? "bg-brand text-on-brand shadow-sm"
              : "text-body hover:bg-surface hover:text-brand"
          }`}
        >
          <FlaskIcon /> Laboratory visits
        </button>
      </div>

      <div className="mb-4 flex items-center gap-2">
        <div className="min-w-0 flex-1 sm:w-[70%] sm:flex-none">
          {appointmentType === "doctors" ? (
          <DoctorSearchFilter
            doctors={doctorsQuery.data?.doctors}
            value={doctorId}
            onChange={(nextDoctorId) => {
              setDoctorId(nextDoctorId);
              setPage(1);
            }}
            ariaLabel="Search appointment doctors by name"
          />
          ) : (
            <TextInput
              aria-label="Search laboratory visits"
              value={laboratorySearch}
              onChange={(event) => {
                setLaboratorySearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search patient, phone, laboratory, or service…"
            />
          )}
        </div>
        <div className="w-32 shrink-0 sm:w-44 sm:min-w-0 sm:shrink">
          <Select
            aria-label="Filter appointments by status"
            value={status}
            onChange={(e) => setStatusAndUrl(e.target.value)}
          >
            {(appointmentType === "doctors"
              ? STATUS_FILTERS
              : LAB_STATUS_FILTERS
            ).map((statusOption) => (
              <option key={statusOption} value={statusOption}>
                {statusOption === "ALL" ? "All statuses" : statusOption}
              </option>
            ))}
          </Select>
        </div>
        <RefreshButton
          onClick={() =>
            appointmentType === "doctors"
              ? appointmentsQuery.refetch()
              : laboratoryBookingsQuery.refetch()
          }
        />
      </div>

      {(appointmentType === "doctors"
        ? appointmentsQuery.isError
        : laboratoryBookingsQuery.isError) ? (
        <PageError
          error={
            appointmentType === "doctors"
              ? appointmentsQuery.error
              : laboratoryBookingsQuery.error
          }
        />
      ) : null}

      {(appointmentType === "doctors"
        ? appointmentsQuery.isLoading
        : laboratoryBookingsQuery.isLoading) ? (
        <Loader />
      ) : appointmentType === "doctors" && appointments.length === 0 ? (
        <EmptyState
          title="No appointments"
          description="Try a different filter or date range."
        />
      ) : appointmentType === "laboratories" && laboratoryBookings.length === 0 ? (
        <EmptyState
          title="No laboratory visits"
          description="New laboratory reservations will appear here with patient contact details."
        />
      ) : appointmentType === "doctors" ? (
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
      ) : (
        <AdminLaboratoryBookingsTable
          bookings={laboratoryBookings}
          onComplete={(booking) =>
            setConfirm({ kind: "lab-complete", booking })
          }
          onCancel={(booking) =>
            setConfirm({ kind: "lab-cancel", booking })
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
      <ConfirmDialog
        open={confirm?.kind === "lab-complete"}
        title="Complete laboratory visit"
        message={`Mark ${confirm?.booking?.user?.name || "this patient's"} visit to ${confirm?.booking?.laboratory?.name || "the laboratory"} as completed?`}
        confirmLabel="Mark complete"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          const id = confirm?.booking?.id;
          if (id) completeLaboratoryMutation.mutate(id);
        }}
        busy={completeLaboratoryMutation.isPending}
        tone="brand"
      />
      <ConfirmDialog
        open={confirm?.kind === "lab-cancel"}
        title="Cancel laboratory visit"
        message={`Cancel ${confirm?.booking?.user?.name || "this patient's"} laboratory reservation?`}
        confirmLabel="Cancel visit"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          const id = confirm?.booking?.id;
          if (id) cancelLaboratoryMutation.mutate(id);
        }}
        busy={cancelLaboratoryMutation.isPending}
      />
    </DashboardLayout>
  );
}
