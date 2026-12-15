// Client-safe constants and rules shared by public forms and the admin panel.
// No database imports here.

export const CATEGORY_OPTIONS = [
  { value: "OPEN", label: "Open", minAge: 0 },
  { value: "AGE_35_PLUS", label: "35+", minAge: 35 },
  { value: "AGE_40_PLUS", label: "40+", minAge: 40 },
] as const;

export type CategoryValue = (typeof CATEGORY_OPTIONS)[number]["value"];

export const CATEGORY_LABEL: Record<string, string> = Object.fromEntries(
  CATEGORY_OPTIONS.map((c) => [c.value, c.label]),
);

export const MIN_ROSTER = 11;
export const MAX_ROSTER = 18;
export const MAX_JERSEY = 99;
export const MATCH_MINUTES_MAX = 130;

export const POSITIONS = [
  { value: "GK", label: "Goalkeeper" },
  { value: "DF", label: "Defender" },
  { value: "MF", label: "Midfielder" },
  { value: "FW", label: "Forward" },
] as const;

export const MATCH_STATUSES = [
  { value: "SCHEDULED", label: "Scheduled" },
  { value: "LIVE", label: "Live" },
  { value: "FINISHED", label: "Full time" },
] as const;

export const GOAL_TYPES = [
  { value: "NORMAL", label: "Goal" },
  { value: "PENALTY", label: "Penalty" },
  { value: "OWN_GOAL", label: "Own goal" },
] as const;

export function isCategoryValue(v: string): v is CategoryValue {
  return CATEGORY_OPTIONS.some((c) => c.value === v);
}
