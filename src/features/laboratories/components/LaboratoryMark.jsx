import { FlaskIcon } from "../../../components/icons";
import { ImageOrFallback } from "../../../components/ui/ImageOrFallback";

const TONES = {
  emerald: "from-[#004f40] via-brand to-[#3be2ba]",
  teal: "from-[#063b43] via-[#087c78] to-[#5de0c0]",
  mint: "from-[#145c50] via-[#3a9d88] to-[#a6f0d8]",
  ocean: "from-[#0b5364] via-[#16849a] to-[#79d9d3]",
  sage: "from-[#3e5c50] via-[#6d9b83] to-[#c6e7d6]",
  forest: "from-[#173e32] via-[#39745f] to-[#8fd5b6]",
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
