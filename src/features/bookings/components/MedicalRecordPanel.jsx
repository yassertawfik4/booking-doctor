import {
  BadgeCheckIcon,
  InfoIcon,
  LinkIcon,
  ShieldCheckIcon,
} from "../../../components/icons";
import { formatDateLong, formatTime } from "../../../lib/format";
import { getUserErrorMessage } from "../../../lib/notifications";
import { api, resolveImageUrl } from "../../../lib/api";
import { useState } from "react";
import Modal from "../../dashboard/components/Modal";

function FileIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
      <path d="M14 2v6h6M8 13h8M8 17h5" />
    </svg>
  );
}

function ExternalLinkIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    </svg>
  );
}

function attachmentName(url, index) {
  try {
    const pathname = new URL(url).pathname;
    const name = decodeURIComponent(pathname.split("/").filter(Boolean).at(-1));
    return name || `Medical attachment ${index + 1}`;
  } catch {
    return `Medical attachment ${index + 1}`;
  }
}

function isImageAttachment(url) {
  return /\.(?:avif|gif|jpe?g|png|webp)(?:[?#].*)?$/i.test(url);
}

function imageDownloadName(url, index) {
  const extension = url.match(/\.([a-z0-9]+)(?:[?#].*)?$/i)?.[1] || "webp";
  return `medical-attachment-${index + 1}.${extension}`;
}

function EmptyRecord({ status }) {
  const content =
    status === "COMPLETED"
      ? {
          title: "Your care record is being prepared",
          body: "The appointment is complete, but the care team has not added the medical record yet. It will appear here automatically once published.",
        }
      : status === "CANCELLED"
        ? {
            title: "No medical record for this booking",
            body: "This appointment was cancelled, so no post-visit medical record was created.",
          }
        : {
            title: "Available after your appointment",
            body: "Clinical notes and attachments will appear here after the visit is completed and the care team adds your record.",
          };

  return (
    <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-line/60 bg-surface/55 px-6 py-10 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-brand/10 text-brand dark:text-brand-accent">
        <InfoIcon className="size-6" />
      </span>
      <h3 className="mt-5 text-xl font-bold text-ink">{content.title}</h3>
      <p className="mt-2 max-w-lg text-sm leading-6 text-body">
        {content.body}
      </p>
    </div>
  );
}

export default function MedicalRecordPanel({ appointment, recordQuery }) {
  const record = recordQuery.data;
  const [preview, setPreview] = useState(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");

  const closePreview = () => {
    setPreview(null);
    setDownloadError("");
  };
  const downloadImage = async () => {
    if (!preview || isDownloading) return;

    setIsDownloading(true);
    setDownloadError("");
    try {
      const { data: image } = await api.get(preview.url, {
        responseType: "blob",
      });
      const objectUrl = URL.createObjectURL(image);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = imageDownloadName(preview.url, preview.index);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 0);
    } catch {
      setDownloadError("We couldn't download this image. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <section aria-labelledby="medical-record-title">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold tracking-[0.12em] text-brand uppercase">
            Post-visit care
          </p>
          <h2 id="medical-record-title" className="mt-1.5 text-2xl font-bold text-ink">
            Medical record
          </h2>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full bg-brand/5 px-3 py-1.5 text-xs font-semibold text-muted">
          <ShieldCheckIcon />
          Private to you and your care team
        </span>
      </div>

      {recordQuery.isLoading ? (
        <div className="animate-pulse rounded-2xl border border-line/30 bg-card p-6">
          <div className="h-5 w-40 rounded bg-line/25" />
          <div className="mt-8 space-y-3">
            <div className="h-3 w-full rounded bg-line/20" />
            <div className="h-3 w-11/12 rounded bg-line/20" />
            <div className="h-3 w-3/4 rounded bg-line/20" />
          </div>
        </div>
      ) : recordQuery.isError && !recordQuery.error?.isNotFound() ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-700 dark:border-red-400/20 dark:bg-red-400/10 dark:text-red-200">
          <p className="text-sm font-bold">We couldn&apos;t load the medical record</p>
          <p className="mt-1 text-xs leading-5">
            {getUserErrorMessage(
              recordQuery.error,
              "Please refresh the page and try again.",
            )}
          </p>
        </div>
      ) : !record ? (
        <EmptyRecord status={appointment.status} />
      ) : (
        <article className="overflow-hidden rounded-2xl border border-line/30 bg-card shadow-[0_12px_30px_-24px_rgba(47,52,56,0.45)]">
          <header className="flex flex-col gap-4 border-b border-line/25 bg-surface/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-xl bg-brand/10 text-brand dark:text-brand-accent">
                <BadgeCheckIcon />
              </span>
              <div>
                <p className="text-sm font-bold text-ink">Care record available</p>
                <p className="mt-0.5 text-xs text-muted">
                  Added by your care team
                </p>
              </div>
            </div>
            <p className="text-xs font-semibold text-body">
              {formatDateLong(record.updatedAt)} · {formatTime(record.updatedAt)}
            </p>
          </header>

          <div className="p-5 sm:p-6">
            <div className="rounded-xl border border-line/20 bg-surface/50 p-4 sm:p-5">
              <p className="text-[11px] font-bold tracking-[0.12em] text-muted uppercase">
                Clinical notes
              </p>
              {record.notes ? (
                <div className="mt-3 whitespace-pre-wrap text-sm leading-6 text-body">
                  {record.notes}
                </div>
              ) : (
                <p className="mt-3 text-sm italic text-muted">
                  No clinical notes were included.
                </p>
              )}
            </div>

            <div className="my-5 h-px bg-line/25" />

            <div>
              <div className="flex items-center justify-between gap-4">
                <p className="text-[11px] font-bold tracking-[0.12em] text-muted uppercase">
                  Attachments
                </p>
                <span className="text-xs text-muted">
                  {record.attachmentUrls?.length || 0} file
                  {record.attachmentUrls?.length === 1 ? "" : "s"}
                </span>
              </div>

              {record.attachmentUrls?.length ? (
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {record.attachmentUrls.map((url, index) => {
                    const isImage = isImageAttachment(url);
                    const content = (
                      <>
                        {isImage ? (
                          <img
                            src={resolveImageUrl(url)}
                            alt="Medical record attachment"
                            className="size-10 shrink-0 rounded-xl border border-line/20 bg-card object-cover"
                          />
                        ) : (
                          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-card text-brand shadow-sm dark:text-brand-accent">
                            <FileIcon />
                          </span>
                        )}
                        <span className="min-w-0 flex-1 text-left">
                          <span className="block truncate text-sm font-bold text-ink">
                            {attachmentName(url, index)}
                          </span>
                          <span className="mt-0.5 flex items-center gap-1 text-[11px] text-muted">
                            <LinkIcon className="size-3" />
                            {isImage ? "View image" : "Open attachment"}
                          </span>
                        </span>
                        <span className="shrink-0 text-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand">
                          <ExternalLinkIcon />
                        </span>
                      </>
                    );

                    const className = "group flex min-w-0 items-center gap-3 rounded-xl border border-line/30 bg-surface/55 p-3.5 transition hover:border-brand/35 hover:bg-brand/5";
                    return isImage ? (
                      <button
                        key={`${url}-${index}`}
                        type="button"
                        onClick={() => setPreview({ url, index })}
                        className={className}
                      >
                        {content}
                      </button>
                    ) : (
                      <a
                        key={`${url}-${index}`}
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className={className}
                      >
                        {content}
                      </a>
                    );
                  })}
                </div>
              ) : (
                <p className="mt-3 rounded-xl border border-dashed border-line/40 bg-surface/35 px-4 py-3 text-sm text-muted">
                  No attachments were included with this record.
                </p>
              )}
            </div>
          </div>
        </article>
      )}
      <Modal
        open={Boolean(preview)}
        onClose={closePreview}
        title="Medical attachment"
        size="xl"
        closeLabel="Cancel"
        footer={
          preview ? (
            <button
              type="button"
              onClick={downloadImage}
              disabled={isDownloading}
              className="rounded-xl bg-brand px-4 py-2 text-sm font-bold text-on-brand transition hover:bg-brand-dark"
            >
              {isDownloading ? "Preparing download…" : "Download image"}
            </button>
          ) : null
        }
      >
        {preview ? (
          <img
            src={resolveImageUrl(preview.url)}
            alt={`Medical attachment ${preview.index + 1}`}
            className="max-h-[62vh] w-full rounded-xl bg-surface object-contain"
          />
        ) : null}
        {downloadError ? (
          <p className="mt-3 text-sm text-red-600">{downloadError}</p>
        ) : null}
      </Modal>
    </section>
  );
}
