import type { Availability, Classification, Gender, Religion, SessionStatus, SessionType } from "@/types";

/** Shared option lists and labels, so forms, filters and badges never drift apart. */
export interface Option<T extends string> {
  value: T;
  label: string;
}

export const GENDER_OPTIONS: Option<Gender>[] = [
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
];

export const RELIGION_OPTIONS: Option<Religion>[] = [
  { value: "christian", label: "Christian" },
  { value: "muslim", label: "Muslim" },
];

export const CLASSIFICATION_LABELS: Record<Classification, string> = {
  bereaved: "Bereaved",
  "non-bereaved": "Non-bereaved",
};

export const CLASSIFICATION_OPTIONS: Option<Classification>[] = [
  { value: "non-bereaved", label: CLASSIFICATION_LABELS["non-bereaved"] },
  { value: "bereaved", label: CLASSIFICATION_LABELS.bereaved },
];

export const SESSION_STATUSES: SessionStatus[] = ["pending", "active", "completed", "declined"];
export const SESSION_STATUS_LABELS: Record<SessionStatus, string> = {
  pending: "Pending",
  active: "Active",
  completed: "Completed",
  declined: "Declined",
};

export const SESSION_TYPES: SessionType[] = ["chat", "voice", "video"];
export const SESSION_TYPE_LABELS: Record<SessionType, string> = { chat: "Chat", voice: "Voice", video: "Video" };

export const AVAILABILITY_LABELS: Record<Availability, string> = {
  available: "Available",
  limited: "Limited slots",
  away: "Away",
};

export const SESSION_TIME_SLOTS = ["09:00", "10:30", "12:00", "14:00", "15:30", "17:00", "18:30"] as const;

export const MIN_MEMBER_AGE = 16;
export const TABLE_PAGE_SIZE = 10;
