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
  deleteAdminLaboratoryReview,
  deleteAdminReview,
  listAdminLaboratoryReviews,
  listAdminReviews,
} from "../api/adminReviewsApi";
import { listAdminDoctors } from "../api/adminDoctorsApi";
import { listAdminLaboratories } from "../api/adminLaboratoriesApi";
import { formatRelative } from "../../../lib/format";

export default function AdminReviews() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [reviewType, setReviewType] = useState("doctors");
  const [providerId, setProviderId] = useState("");
  const [confirm, setConfirm] = useState(null);
  const showingLaboratoryReviews = reviewType === "laboratories";

  const reviewsQuery = useQuery({
    queryKey: ["admin", reviewType, "reviews", { providerId, page }],
    queryFn: () => {
      const params = {
        page,
        pageSize: 20,
        ...(providerId
          ? showingLaboratoryReviews
            ? { laboratoryId: providerId }
            : { doctorId: providerId }
          : {}),
      };
      return showingLaboratoryReviews
        ? listAdminLaboratoryReviews(params)
        : listAdminReviews(params);
    },
    placeholderData: (prev) => prev,
  });

  const doctorsQuery = useQuery({
    queryKey: ["admin", "doctors", "options"],
    queryFn: () => listAdminDoctors({ pageSize: 100 }),
    enabled: !showingLaboratoryReviews,
    staleTime: 60_000,
  });
  const laboratoriesQuery = useQuery({
    queryKey: ["admin", "laboratories", "options"],
    queryFn: () => listAdminLaboratories({ pageSize: 100 }),
    enabled: showingLaboratoryReviews,
    staleTime: 60_000,
  });

  const deleteMutation = useMutation({
    mutationFn: ({ id, type }) =>
      type === "laboratories"
        ? deleteAdminLaboratoryReview(id)
        : deleteAdminReview(id),
    meta: {
      successMessage: "Review deleted.",
      errorMessage: "We couldn't delete the review. Please try again.",
    },
    onSuccess: () => {
      setConfirm(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "doctors", "reviews"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "laboratories", "reviews"] });
      queryClient.invalidateQueries({ queryKey: ["laboratory"] });
      queryClient.invalidateQueries({ queryKey: ["laboratories"] });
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
        <div
          className="inline-flex w-fit rounded-xl border border-line/30 bg-surface p-1"
          role="tablist"
          aria-label="Review type"
        >
          {[
            ["doctors", "Doctors"],
            ["laboratories", "Laboratories"],
          ].map(([type, label]) => (
            <button
              key={type}
              type="button"
              role="tab"
              aria-selected={reviewType === type}
              onClick={() => {
                setReviewType(type);
                setProviderId("");
                setPage(1);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${reviewType === type ? "bg-card text-brand shadow-sm" : "text-muted hover:text-ink"}`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="w-full sm:w-72">
          <Select
            value={providerId}
            onChange={(e) => {
              setProviderId(e.target.value);
              setPage(1);
            }}
          >
            <option value="">
              {showingLaboratoryReviews ? "All laboratories" : "All doctors"}
            </option>
            {(showingLaboratoryReviews
              ? laboratoriesQuery.data?.laboratories
              : doctorsQuery.data?.doctors
            )?.map((provider) => (
              <option key={provider.id} value={provider.id}>
                {provider.name}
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
                    {(showingLaboratoryReviews
                      ? r.laboratory?.name
                      : r.doctor?.name) || "Unknown provider"} • {formatRelative(r.createdAt)}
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
          if (id) deleteMutation.mutate({ id, type: reviewType });
        }}
        busy={deleteMutation.isPending}
      />
    </DashboardLayout>
  );
}
