/**
 * Family Quiz Night — one device, take turns. No buzzer race.
 */
import { shuffle } from './utils.js';
import { loadQuestions, pickSessionQuestions, answersMatch } from './quiz-engine.js';

export const FAMILY_NIGHT_COUNT = 10;
export const FAMILY_NIGHT_TIMER_MS = 20000;
export const FAMILY_NIGHT_BOARD_KEY = 'familyNight';
export const FAMILY_NIGHT_BOARD_SIZE = 10;
export const VISITOR_ID = 'visitor';

export const SUBJECT_LABELS = {
  math: 'Math',
  science: 'Science',
  history: 'Social Studies',
  reading: 'Reading',
  english: 'English',
};

export function subjectLabel(id) {
  return SUBJECT_LABELS[id] || 'Quiz';
}

export function questionWithSubject(q) {
  const sub = subjectLabel(q?.subject);
  const text = q?.question || '';
  return `${sub} — ${text}`;
}

/** Correct = 100 + leftover-time bonus (up to +100). Wrong / timeout = 0. */
export function scoreFamilyAnswer(correct, remainingMs, limitMs = FAMILY_NIGHT_TIMER_MS) {
  if (!correct) return { points: 0, timeBonus: 0 };
  const left = Math.max(0, Math.min(limitMs, Number(remainingMs) || 0));
  const timeBonus = Math.floor((left / limitMs) * 100);
  return { points: 100 + timeBonus, timeBonus };
}

export const GUEST_PLAYERS = {
  parent: { id: 'guest_parent', name: 'Parent 1', avatar: '👨‍👩‍👧', isVisitor: true },
  parent2: { id: 'guest_parent2', name: 'Parent 2', avatar: '🙋', isVisitor: true },
  visitor: { id: VISITOR_ID, name: 'Visitor', avatar: '👋', isVisitor: true },
};

export function createVisitorPlayer() {
  return createGuestPlayer('visitor');
}

export function createGuestPlayer(kind) {
  const g = GUEST_PLAYERS[kind] || GUEST_PLAYERS.visitor;
  return { ...g, score: 0, correct: 0 };
}

export async function buildFamilyNightDeck(grade, subject) {
  const subjects = subject === 'mixed'
    ? ['math', 'science', 'history', 'reading', 'english']
    : [subject];
  const pools = await Promise.all(subjects.map(s => loadQuestions(grade, s)));
  const bank = [];
  pools.forEach((list, i) => {
    const sub = subjects[i];
    for (const q of list || []) {
      if (q && q.question && q.correct != null) {
        bank.push({ ...q, subject: q.subject || sub });
      }
    }
  });
  return pickSessionQuestions(bank, FAMILY_NIGHT_COUNT, []);
}

export function shuffleChoices(question) {
  const opts = Array.isArray(question.options) && question.options.length
    ? [...question.options]
    : [String(question.correct), 'Not sure', 'Something else', 'Skip'];
  return shuffle(opts);
}

export function scoreFamilyNight(players) {
  return [...players].sort((a, b) => {
    if ((b.score || 0) !== (a.score || 0)) return (b.score || 0) - (a.score || 0);
    if ((b.correct || 0) !== (a.correct || 0)) return (b.correct || 0) - (a.correct || 0);
    return (a.timeMs || 0) - (b.timeMs || 0);
  });
}

export function recordFamilyNightScore(state, night, { boardKey = 'familyNightBoard' } = {}) {
  if (!state[boardKey]) state[boardKey] = [];
  const ranked = scoreFamilyNight(night.players || []);
  const winner = ranked[0] || null;
  const entry = {
    id: 'fn_' + Date.now(),
    date: new Date().toISOString(),
    grade: night.grade,
    subject: night.subject,
    winnerName: winner?.name || '—',
    winnerAvatar: winner?.avatar || '🏆',
    winnerScore: winner?.score || 0,
    players: (night.players || []).map(p => ({
      name: p.name,
      avatar: p.avatar,
      score: p.score || 0,
      correct: p.correct || 0,
    })),
  };
  const board = [...state[boardKey], entry];
  board.sort((a, b) => (b.winnerScore || 0) - (a.winnerScore || 0));
  state[boardKey] = board.slice(0, FAMILY_NIGHT_BOARD_SIZE);
  return { entry, board: state[boardKey], rank: state[boardKey].findIndex(e => e.id === entry.id) + 1 };
}

export function getFamilyNightBoard(state, boardKey = 'familyNightBoard') {
  return Array.isArray(state?.[boardKey]) ? state[boardKey] : [];
}

export function resetFamilyNightBoard(state, boardKey = 'familyNightBoard') {
  state[boardKey] = [];
  return state;
}
