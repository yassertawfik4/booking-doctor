import {
  FacebookIcon,
  GoogleIcon,
  TrashIcon,
} from "../../../components/icons";

const providers = [
  { id: "google", label: "Google", Icon: GoogleIcon },
  { id: "facebook", label: "Facebook", Icon: FacebookIcon },
];

export default function SocialAccounts({
  linkedProviders,
  isPending,
  onLink,
  onUnlink,
}) {
  return (
    <article className="rounded-3xl border border-line/25 bg-card p-6 shadow-sm sm:p-8">
      <div className="flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-2xl bg-brand/10 text-brand">
          <GoogleIcon className="size-5" />
        </span>
        <div>
          <p className="text-xs font-bold tracking-[0.08em] text-brand uppercase">
            Connected accounts
          </p>
          <h2 className="mt-1 text-xl font-bold text-ink">Social sign-in</h2>
        </div>
      </div>

      <ul className="mt-6 space-y-3">
        {providers.map(({ id, label, Icon }) => {
          const isLinked = linkedProviders.includes(id);
          return (
            <li
              key={id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-line/20 px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-xl bg-surface text-ink">
                  <Icon className="size-5" />
                </span>
                <div>
                  <p className="text-sm font-bold text-ink">{label}</p>
                  <p className="text-[11px] text-muted">
                    {isLinked ? "Linked to your account" : "Not linked"}
                  </p>
                </div>
              </div>
              {isLinked ? (
                <button
                  type="button"
                  onClick={() => onUnlink(id)}
                  disabled={isPending}
                  className="inline-flex items-center gap-1 rounded-lg border border-line/30 bg-card px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                >
                  <TrashIcon className="size-3.5" />
                  Unlink
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onLink(id)}
                  className="rounded-lg bg-brand px-3 py-1.5 text-xs font-bold text-on-brand transition hover:bg-brand-dark"
                >
                  Link
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </article>
  );
}
