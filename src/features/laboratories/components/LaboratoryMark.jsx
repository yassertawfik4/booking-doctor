import { FlaskIcon } from "../../../components/icons";
import { ImageOrFallback } from "../../../components/ui/ImageOrFallback";

/* Graphite-to-gold ramps. The keys are persisted on the laboratory records, so
   they keep their original names; only the ramps changed. Each one stays dark
   enough end-to-end for the white glyph and caption laid over it. */
const TONES = {
  emerald: "from-[#1b1f22] via-[#41464b] to-[#b8892b]",
  teal: "from-[#1f2429] via-[#4b5259] to-[#c99b34]",
  mint: "from-[#2a2620] via-[#5f5648] to-[#c0902c]",
  ocean: "from-[#15181b] via-[#454b52] to-[#a87c22]",
  sage: "from-[#2e2b26] via-[#6a6355] to-[#cfa445]",
  forest: "from-[#101214] via-[#37332b] to-[#96701f]",
};

export default function LaboratoryMark({
  laboratory,
  compact = false,
  className = "",
}) {
  const tone = TONES[laboratory.tone] || TONES.emerald;
  const sizeClass = className
    ? className
    : compact
      ? "size-14 rounded-2xl"
      : "h-44 w-full rounded-[1.35rem]";

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${tone} ${sizeClass}`}
    >
      {laboratory.imageUrl ? (
        <ImageOrFallback
          src={laboratory.imageUrl}
          name={laboratory.name}
          alt={laboratory.name}
          className="absolute inset-0 size-full object-cover"
        />
      ) : null}
      {laboratory.imageUrl ? (
        <span className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10" />
      ) : null}
      <span className="absolute -top-8 -right-8 size-28 rounded-full border-[18px] border-white/10" />
      <span className="absolute -bottom-10 -left-5 size-28 rounded-full bg-white/10 blur-xl" />
      <span
        className={`absolute flex items-center justify-center rounded-2xl border border-white/20 bg-white/15 text-white shadow-xl backdrop-blur-sm ${
          compact ? "inset-2" : "top-1/2 left-1/2 size-20 -translate-x-1/2 -translate-y-1/2"
        }`}
      >
        <FlaskIcon className={compact ? "size-6" : "size-10"} />
      </span>
      {!compact ? (
        <span className="absolute right-4 bottom-3 text-xs font-extrabold tracking-[0.16em] text-white/65">
          {laboratory.shortName}
        </span>
      ) : null}
    </div>
  );
}
