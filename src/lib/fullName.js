/**
 * Registration is limited to names an admin has allowlisted, and every entry
 * is a four-part full name. Both the signup form and the admin screen collect
 * the parts in four separate inputs so the shape is structural rather than
 * something a person has to get right in one free-text box.
 *
 * Shared here so the two screens cannot drift on field names or ordering —
 * the joined value has to match on both sides for a signup to succeed.
 */

export const REQUIRED_NAME_WORDS = 4;

export const NAME_PARTS = [
  { field: "firstName", label: "First name", placeholder: "Ahmed" },
  { field: "fatherName", label: "Father's name", placeholder: "Ali" },
  {
    field: "grandfatherName",
    label: "Grandfather's name",
    placeholder: "Hassan",
  },
  { field: "familyName", label: "Family name", placeholder: "Omar" },
];

/** The four parts, in order, as the single `name` the API expects. */
export function joinFullName(values) {
  return NAME_PARTS.map(({ field }) => String(values[field] ?? "").trim())
    .filter(Boolean)
    .join(" ");
}

/**
 * Split a stored name back into the four inputs for editing. Entries are
 * always four words (the backend enforces it), but pad defensively so a
 * hand-edited row cannot blank out the form.
 */
export function splitFullName(name) {
  const words = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  return NAME_PARTS.reduce(
    (parts, { field }, index) => ({ ...parts, [field]: words[index] ?? "" }),
    {},
  );
}
