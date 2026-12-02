export const ACCOUNT_REVEAL_RETURN_FOCUS_KEY = "account-reveal-return-focus";

const PARTICIPATION_SUBMIT_ID_PREFIX = "participation-submit-";
const WISH_TITLE_ID_PREFIX = "wish-title-";

export function participationSubmitId(itemId: string): string {
  return `${PARTICIPATION_SUBMIT_ID_PREFIX}${itemId}`;
}

export function wishTitleId(itemId: string): string {
  return `${WISH_TITLE_ID_PREFIX}${itemId}`;
}

function wishTitleIdForSubmit(triggerId: string): string | null {
  if (!triggerId.startsWith(PARTICIPATION_SUBMIT_ID_PREFIX)) {
    return null;
  }

  const itemId = triggerId.slice(PARTICIPATION_SUBMIT_ID_PREFIX.length);
  return itemId ? wishTitleId(itemId) : null;
}

export function rememberAccountRevealTrigger(id: string): void {
  try {
    sessionStorage.setItem(ACCOUNT_REVEAL_RETURN_FOCUS_KEY, id);
  } catch {
    // sessionStorage can be blocked. Closing still works without a return target.
  }
}

export function takeAccountRevealTriggerId(): string | null {
  try {
    const id = sessionStorage.getItem(ACCOUNT_REVEAL_RETURN_FOCUS_KEY);
    sessionStorage.removeItem(ACCOUNT_REVEAL_RETURN_FOCUS_KEY);
    return id;
  } catch {
    return null;
  }
}

type AccountRevealTrigger = {
  focus: () => void;
  closest: (selector: string) => unknown;
};

export function openDetailsAndFocus(trigger: AccountRevealTrigger | null): void {
  if (!trigger) {
    return;
  }

  const details = trigger.closest("details");

  if (isDetailsElement(details)) {
    details.open = true;
  }

  trigger.focus();
}

export function restoreAccountRevealTriggerFocus(): void {
  if (typeof document === "undefined") {
    return;
  }

  const id = takeAccountRevealTriggerId();
  if (!id) {
    return;
  }

  const trigger = document.getElementById(id);
  if (trigger) {
    openDetailsAndFocus(trigger);
    return;
  }

  const headingId = wishTitleIdForSubmit(id);
  if (!headingId) {
    return;
  }

  document.getElementById(headingId)?.focus();
}

function isDetailsElement(value: unknown): value is { open: boolean } {
  return (
    typeof value === "object" &&
    value !== null &&
    "open" in value &&
    typeof value.open === "boolean"
  );
}
