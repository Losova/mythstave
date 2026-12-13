import { emptyCustomDecks, normalizeCustomDecks } from "./decks.js";

export const SAVED_PULLS_KEY = "mythology-rolodex:saved-pulls:v1";
export const CUSTOM_DECKS_KEY = "mythology-rolodex:custom-decks:v1";

function hasStorage() {
  try {
    return !!window.localStorage;
  } catch {
    return false;
  }
}

export function readCustomDecks() {
  if (!hasStorage()) {
    return emptyCustomDecks();
  }

  try {
    const raw = window.localStorage.getItem(CUSTOM_DECKS_KEY);
    return normalizeCustomDecks(JSON.parse(raw || "{}"));
  } catch {
    return emptyCustomDecks();
  }
}

export function writeCustomDecks(decks) {
  if (!hasStorage()) {
    return false;
  }
  try {
    window.localStorage.setItem(CUSTOM_DECKS_KEY, JSON.stringify(decks));
    return true;
  } catch {
    return false;
  }
}

export function readSavedPulls() {
  if (!hasStorage()) {
    return [];
  }

  try {
    const parsed = JSON.parse(
      window.localStorage.getItem(SAVED_PULLS_KEY) || "[]",
    );
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(
      (pull) =>
        pull?.id &&
        pull?.signature &&
        pull?.prompt &&
        pull?.cards?.pantheon &&
        pull?.cards?.figure &&
        pull?.cards?.period &&
        pull?.cards?.style,
    );
  } catch {
    return [];
  }
}

export function writeSavedPulls(pulls) {
  if (!hasStorage()) {
    return false;
  }
  try {
    window.localStorage.setItem(SAVED_PULLS_KEY, JSON.stringify(pulls));
    return true;
  } catch {
    return false;
  }
}

export function formatSavedAt(savedAt) {
  const date = new Date(savedAt);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}
