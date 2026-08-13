import {
  BabyIcon,
  BoneIcon,
  BrainIcon,
  EarIcon,
  EyeSpecialtyIcon,
  FlaskIcon,
  HeartPulseIcon,
  KidneyIcon,
  LungsIcon,
  PillIcon,
  SkinIcon,
  StethoscopeIcon,
  SyringeIcon,
  ToothIcon,
} from "../../../components/icons";

/**
 * The API returns categories as `{ id, name }` only — there is no icon field.
 * Each entry below maps keywords found in a category name to an icon, so newly
 * added categories light up without a code change as long as their name
 * contains one of these words. Order matters: the first match wins.
 */
const ICON_KEYWORDS = [
  {
    keywords: ["cardio", "heart", "vascular"],
    render: (className) => <HeartPulseIcon className={className} />,
  },
  {
    keywords: ["neuro", "psychi", "mental", "brain"],
    render: (className) => <BrainIcon className={className} />,
  },
  {
    keywords: ["ortho", "bone", "spine", "joint", "rheumat"],
    render: (className) => <BoneIcon className={className} />,
  },
  {
    keywords: ["ophthal", "eye", "optom", "vision"],
    render: (className) => <EyeSpecialtyIcon className={className} />,
  },
  {
    keywords: ["dent", "tooth", "teeth", "oral"],
    render: (className) => <ToothIcon className={className} />,
  },
  {
    keywords: ["pediatric", "paediatric", "child", "neonat"],
    render: (className) => <BabyIcon className={className} />,
  },
  {
    keywords: ["derma", "skin", "cosmet"],
    render: (className) => <SkinIcon className={className} />,
  },
  {
    keywords: ["ent", "ear", "nose", "throat", "audio"],
    render: (className) => <EarIcon className={className} />,
  },
  {
    keywords: ["pulmon", "lung", "respir", "chest"],
    render: (className) => <LungsIcon className={className} />,
  },
  {
    keywords: ["nephro", "kidney", "urolog"],
    render: (className) => <KidneyIcon className={className} />,
  },
  {
    keywords: ["lab", "patholog", "radiolog"],
    render: (className) => <FlaskIcon className={className} />,
  },
  {
    keywords: ["pharma", "medicine", "internal"],
    render: (className) => <PillIcon className={className} />,
  },
  {
    keywords: ["surg", "vaccin", "immun", "anesthes"],
    render: (className) => <SyringeIcon className={className} />,
  },
];

/** Fallback for any category whose name matches none of the keywords. */
const renderDefaultIcon = (className) => (
  <StethoscopeIcon className={className} />
);

export default function CategoryIcon({ name, className = "" }) {
  const normalized = String(name || "").toLowerCase();
  const match = normalized
    ? ICON_KEYWORDS.find((entry) =>
        entry.keywords.some((keyword) => normalized.includes(keyword)),
      )
    : null;

  return (match?.render ?? renderDefaultIcon)(className);
}
