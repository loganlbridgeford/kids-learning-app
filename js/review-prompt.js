export const REVIEW_AFTER = 20;

export const REVIEW_MESSAGE = 'Thank you for playing, hope you are enjoying. Please take some time to review so we can better your experience.';

export const REVIEW_WRITE_URL = 'https://apps.apple.com/app/id6805269586?action=write-review';

export function normalizeReviewRecord(raw) {
  const answered = raw && Number.isInteger(raw.answered) && raw.answered > 0
    ? raw.answered
    : 0;
  return {
    answered,
    asked: !!(raw && raw.asked === true),
  };
}

export function recordAnsweredQuestion(record) {
  const current = normalizeReviewRecord(record);
  if (current.asked) return current;
  return { answered: current.answered + 1, asked: false };
}

export function reviewAtBreak(record, gateOpen) {
  const current = normalizeReviewRecord(record);
  if (current.asked || current.answered < REVIEW_AFTER || gateOpen) {
    return { record: current, show: false };
  }
  return {
    record: { answered: current.answered, asked: true },
    show: true,
  };
}

export function markReviewAsked(record) {
  const current = normalizeReviewRecord(record);
  return { answered: current.answered, asked: true };
}

function openStorePage(bridge) {
  if (!bridge || typeof bridge.openUrl !== 'function') return 'unavailable';
  try {
    bridge.openUrl(REVIEW_WRITE_URL);
  } catch {
    return 'unavailable';
  }
  return 'store';
}

export async function requestStoreReview(bridge) {
  if (bridge && typeof bridge.requestReview === 'function') {
    try {
      await bridge.requestReview();
      return 'native';
    } catch {
      return openStorePage(bridge);
    }
  }
  return openStorePage(bridge);
}
