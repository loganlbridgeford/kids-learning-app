export const REVIEW_AFTER = 20;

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
    return { record: current, ask: false };
  }
  return {
    record: { answered: current.answered, asked: true },
    ask: true,
  };
}

export async function requestNativeReview(requestReview) {
  if (typeof requestReview !== 'function') return 'skipped';
  try {
    await requestReview();
    return 'native';
  } catch {
    return 'skipped';
  }
}
