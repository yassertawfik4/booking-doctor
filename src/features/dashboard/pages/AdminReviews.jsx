import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import DashboardLayout from "../components/DashboardLayout";
import ConfirmDialog from "../components/ConfirmDialog";
import EmptyState from "../components/EmptyState";
import PageError from "../components/PageError";
import Pagination from "../components/Pagination";
import RefreshButton from "../components/RefreshButton";
import Loader from "../../../components/ui/Loader";
import { Select } from "../components/FormFields";
import { StarFillIcon, TrashIcon } from "../../../components/icons";
import {
  deleteAdminReview,
  listAdminReviews,
} from "../api/adminReviewsApi";
import { listAdminDoctors } from "../api/adminDoctorsApi";
import { formatRelative } from "../../../lib/format";

export default function AdminReviews() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [doctorId, setDoctorId] = useState("");
  const [confirm, setConfirm] = useState(null);

  const reviewsQuery = useQuery({
    queryKey: ["admin", "reviews", { doctorId, page }],
    queryFn: () =>
      listAdminReviews({
        doctorId: doctorId || undefined,
        page,
        pageSize: 20,
      }),
    placeholderData: (prev) => prev,
  });

  const doctorsQuery = useQuery({
    queryKey: ["admin", "doctors", "options"],
    queryFn: () => listAdminDoctors({ pageSize: 100 }),
    staleTime: 60_000,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteAdminReview,
    meta: {
      successMessage: "Review deleted.",
      errorMessage: "We couldn't delete the review. Please try again.",
    },
    onSuccess: () => {
      setConfirm(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "reviews"] });
    },
  });

  const reviews = reviewsQuery.data?.reviews ?? [];
  const total = reviewsQuery.data?.total ?? 0;
  const avg = reviewsQuery.data?.averageRating ?? null;
  const totalPages = Math.max(1, Math.ceil(total / 20));

  return (
    <DashboardLayout
      title="Reviews"
      subtitle={
        avg !== null && avg !== undefined
          ? `${total} total • average ${Number(avg).toFixed(2)}`
          : `${total} total`
      }
      action={<RefreshButton onClick={() => reviewsQuery.refetch()} />}
    >
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="w-full sm:w-72">
          <Select
            value={doctorId}
            onChange={(e) => {
              setDoctorId(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All doctors</option>
            {doctorsQuery.data?.doctors?.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {reviewsQuery.isError ? <PageError error={reviewsQuery.error} /> : null}

      {reviewsQuery.isLoading ? (
        <Loader />
      ) : reviews.length === 0 ? (
        <EmptyState title="No reviews" description="No reviews match this filter." />
      ) : (
        <ul className="space-y-3">
          {reviews.map((r) => (
            <li
              key={r.id}
              className="rounded-2xl border border-line/25 bg-card p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-ink">{r.authorName}</p>
                  <p className="text-[11px] text-muted">
                    {r.doctor?.name} • {formatRelative(r.createdAt)}
                  </p>
                  <div className="mt-2 flex items-center gap-0.5 text-brand">
                    {Array.from({ length: 5 }, (_, i) => (
                      <span key={i} className={i < r.rating ? "text-brand" : "text-line"}>
                        <StarFillIcon className="size-4" />
                      </span>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirm({ kind: "delete", review: r })}
                  className="rounded-lg p-1.5 text-body transition hover:bg-red-50 hover:text-red-600"
                  title="Delete"
                >
                  <TrashIcon />
                </button>
              </div>
              {r.comment ? (
                <p className="mt-3 text-sm leading-6 text-body">{r.comment}</p>
              ) : null}
            </li>
          ))}
        </ul>
      )}

      <Pagination
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
      />

      <ConfirmDialog
        open={confirm?.kind === "delete"}
        title="Delete review"
        message={`Delete the ${confirm?.review?.rating}-star review by ${confirm?.review?.authorName}?`}
        confirmLabel="Delete"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          const id = confirm?.review?.id;
          if (id) deleteMutation.mutate(id);
        }}
        busy={deleteMutation.isPending}
      />
    </DashboardLayout>
  );
}
