// Learning Quest – Main application logic
import {
  loadState,
  saveState,
  createProfile,
  recordHighScore,
  collectTestBoard,
  learnerTestBoard,
  bestPersonalTestScore,
  getRecentQuestionIds,
  rememberQuestions,
  rememberMissedQuestions,
  getMissedFor,
  countMissedFor,
  recordSession,
  getParentSnapshot,
  setLastPlayed,
  getLastPlayed,
  recordBibleBest,
  bestBibleTestScore,
  formatTime,
  shuffle,
  resetProfileProgress,
  updateProfileGrade,
  applyAboveGradeScoreBonus,
  aboveGradeStarBonus,
  LEADERBOARD_SIZE,
  APP_VERSION,
  migrateProfileRankFields,
  ensureDailyQuest,
  markDailyLearnComplete,
  markDailyPracticeComplete,
  takeDailyPracticeBonus,
  localDateKey,
} from './utils.js?v=5.3.1';
import {
  applyStarGain,
  simulatePrestige,
  getRankEventsForClimbChange,
  getCrestRank,
  getNextCrest,
  progressToNext,
  hasUnlock,
  getLearnStarBonus,
  getTestTimerMs,
  CREST_RANKS,
  HALL_OF_FAME,
  PRESTIGE_THRESHOLD,
  AVATARS_SET_2,
  THEMES,
  FRAMES,
  ACCESSORIES,
  CERTIFICATES,
  UNLOCKS,
  sanitizeCosmeticPrefs,
  rankDisplayName,
  frameCssClass,
  accessoryEmoji,
  highestUnlockedFightStage,
  streakBoostPerCorrect,
} from './ranks.js?v=5.3.1';
import {
  buildFamilyNightDeck,
  shuffleChoices,
  scoreFamilyNight,
  createVisitorPlayer,
  createGuestPlayer,
  FAMILY_NIGHT_COUNT,
  FAMILY_NIGHT_TIMER_MS,
  questionWithSubject,
  scoreFamilyAnswer,
  recordFamilyNightScore,
  getFamilyNightBoard,
  resetFamilyNightBoard,
  subjectLabel,
} from './family-night.js?v=5.3.1';
import {
  QuizEngine,
  loadQuestions,
  loadBibleQuestions,
  pickSessionQuestions,
  LEARN_QUESTION_COUNT,
  TEST_QUESTION_COUNT,
  SESSION_QUESTION_COUNT,
  RECENT_MEMORY_SIZE,
  answersMatch,
} from './quiz-engine.js?v=5.3.1';
import { textForSpeech, choiceSpeechLabel, speakBibleReference, browserSpeechStartMode } from './speech-utils.js?v=5.3.1';
import {
  createAccess,
  bridgeForWindow,
  quizPresentation,
  familyPresentation,
  quizChargeKey,
  familyChargeKey,
} from './access.js?v=5.3.1';
import {
  markReviewAsked,
  recordAnsweredQuestion,
  requestStoreReview,
  reviewAtBreak,
  REVIEW_MESSAGE,
} from './review-prompt.js?v=5.3.1';
import {
  playFightCelebration,
  highestStageFromEvents,
  rankUpEventsOrdered,
  rankForId,
} from './fight-celebration.js?v=5.3.1';

let state = loadState();
let currentGrade = null;
let currentSubject = null;
let currentCategory = null;
let currentMode = null;
let quizEngine = null;
let timerInterval = null;
/** Last session answers for end-of-quiz miss review */
let lastSessionMissed = [];
let bibleFactSpeech = '';
/** True when the current quiz was started via Practice my misses */
let isMissPracticeSession = false;
/** Queued rank/fight celebrations after results modal dismiss */
let pendingRankCelebration = null;
/** Parent gate for Test Lab (session) */
const LAB_GATE_KEY = 'learningQuest_labParentOk';
const DEV_MODE_KEY = 'learningQuest_dev';
/** Tap version 5× then type this. Not shown to kids. */
const DEV_UNLOCK_CODE = 'lq-lab';
let expandedProfileId = null;
let versionTapCount = 0;
let versionTapTimer = null;
/** Per-question test timer (ms), includes Master rank perk when unlocked */
let currentTestTimerMs = 20000;
const UNLOCKS_BY_ID = Object.fromEntries(
  UNLOCKS.map(u => [u.id, `${u.minStars}★`])
);
let familyNight = null;
let familyNightSerial = 0;
let parentGateIntent = null;

// Temporary values while creating a profile
let selectedGrade = 'prek';
let selectedAvatar = '🦁';

const GRADE_LABELS = {
  prek: 'Kindergarten',
  grade1: '1st Grade',
  grade2: '2nd Grade',
  grade3: '3rd Grade',
  grade4: '4th Grade',
  grade5: '5th Grade',
  grade6: '6th Grade'
};

const SUBJECTS = [
  { id: 'math',    name: 'Math',    icon: 'fa-calculator',  color: 'emerald' },
  { id: 'science', name: 'Science', icon: 'fa-flask',       color: 'sky' },
  { id: 'history', name: 'Social Studies', icon: 'fa-landmark',    color: 'amber' },
  { id: 'reading', name: 'Reading', icon: 'fa-book-open',   color: 'violet' },
  { id: 'english', name: 'English', icon: 'fa-language',    color: 'pink' }
];

const BIBLE_LEVELS = [
  { id: 'kids', name: 'Kids', icon: 'fa-star', color: 'emerald', blurb: 'Famous stories, short and clear.' },
  { id: 'easy', name: 'Easy', icon: 'fa-book-open', color: 'sky', blurb: 'Who did what, and which book.' },
  { id: 'medium', name: 'Medium', icon: 'fa-book', color: 'amber', blurb: 'Names, places, and what the passage says.' },
  { id: 'hard', name: 'Hard', icon: 'fa-graduation-cap', color: 'violet', blurb: 'Deeper study. One answer, from the text.' },
];

const BIBLE_LEVEL_LABEL = Object.fromEntries(BIBLE_LEVELS.map(level => [level.id, level.name]));

function isBibleGrade(grade) {
  return grade === 'bible';
}

const MATH_CATEGORIES = [
  { id: 'addition', name: 'Addition', blurb: 'Putting amounts together.' },
  { id: 'subtraction', name: 'Subtraction', blurb: 'Taking away and finding what is left.' },
  { id: 'multiplication', name: 'Multiplication', blurb: 'Equal groups and times facts.' },
  { id: 'division', name: 'Division', blurb: 'Sharing into equal groups.' },
  { id: 'number', name: 'Number sense', blurb: 'Place value, order, and comparisons.' },
];
const EARLY_SOCIAL = [
  { id: 'community', name: 'Community', blurb: 'Helpers, families, and getting along.' },
  { id: 'holidays', name: 'Holidays and symbols', blurb: 'Celebrations and what they mean.' },
  { id: 'maps', name: 'Maps', blurb: 'Where places are.' },
];
const LATER_SOCIAL = [
  { id: 'civics', name: 'Civics', blurb: 'Rules, government, and being a citizen.' },
  { id: 'us', name: 'U.S. history', blurb: 'People and events in the United States.' },
  { id: 'world', name: 'World history', blurb: 'People and places beyond the United States.' },
  { id: 'geography', name: 'Geography', blurb: 'Continents, oceans, and maps.' },
];
const ENGLISH_CATEGORIES = [
  { id: 'words', name: 'Words', blurb: 'Meanings, rhymes, and word parts.' },
  { id: 'spelling', name: 'Spelling', blurb: 'Which spelling is the real word.' },
  { id: 'sentences', name: 'Sentences', blurb: 'Complete thoughts, capitals, and end marks.' },
  { id: 'parts', name: 'Parts of speech', blurb: 'Nouns, verbs, and the words around them.' },
];
const SCIENCE_CATEGORIES = [
  { id: 'living', name: 'Living things', blurb: 'Plants, animals, and the human body.' },
  { id: 'earth', name: 'Earth and space', blurb: 'Weather, rocks, and the sky.' },
  { id: 'matter', name: 'Matter and energy', blurb: 'Light, sound, forces, and materials.' },
];
const BIBLE_CATEGORIES = [
  { id: 'books', name: 'Books', blurb: 'Which book, and what kind of book it is.' },
  { id: 'characters', name: 'Characters', blurb: 'People and what they did.' },
  { id: 'parables', name: 'Parables', blurb: 'Stories Jesus told.' },
  { id: 'kings', name: 'Kings', blurb: 'Rulers the Bible names.' },
  { id: 'timeline', name: 'Timeline', blurb: 'What happened, and in what order.' },
  { id: 'prophets', name: 'Prophets', blurb: 'Messengers and what they said.' },
  { id: 'jesus', name: 'Jesus', blurb: 'His life, words, and miracles.' },
  { id: 'general', name: 'Places and numbers', blurb: 'Places, counts, and famous lines.' },
];

function categoryFloor(grade) {
  if (grade === 'bible') return 10;
  if (grade === 'prek' || grade === 'grade1' || grade === 'grade2') return 20;
  return 50;
}

function categoryCatalog(grade, subject) {
  if (isBibleGrade(grade)) return BIBLE_CATEGORIES;
  if (subject === 'reading') return null;
  if (subject === 'math') {
    if (grade === 'prek' || grade === 'grade1' || grade === 'grade2') return null;
    return MATH_CATEGORIES;
  }
  if (subject === 'science') {
    if (grade === 'prek' || grade === 'grade1') return null;
    return SCIENCE_CATEGORIES;
  }
  if (subject === 'history') {
    if (grade === 'prek' || grade === 'grade1') return EARLY_SOCIAL;
    return LATER_SOCIAL;
  }
  if (subject === 'english') return ENGLISH_CATEGORIES;
  return null;
}

function itemCategory(item) {
  return item?.category || item?.topic || '';
}

function categoryDisplayName() {
  if (!currentCategory || currentCategory === 'all') return '';
  const catalog = isBibleGrade(currentGrade) ? BIBLE_CATEGORIES : categoryCatalog(currentGrade, currentSubject);
  return catalog?.find(cat => cat.id === currentCategory)?.name || '';
}

const AVATARS = [
  '🦁','🐯','🐻','🐼','🐨','🦊','🐺','🐶','🐱','🐭','🐹','🐰','🦝','🐮','🐷',
  '🐸','🐵','🐔','🐧','🐦','🐤','🦆','🦅','🦉','🦇','🐴','🦄','🐝','🦋','🐛',
  '🐞','🦀','🐙','🦑','🐠','🐟','🐬','🐳','🦈','🦭','🦦','🦥','🦘','🦒','🦓',
  '🐘','🦏','🦛','🐪','🐫','🐐','🐑','🦙','🦌','🦬','🦃','🦚','🦜','🦢','🦩',
  '🐢','🐍','🦎','🦖','🦕','🐊','🐅','🐆','🦍','🦧','🦣','🐕','🐩','🐈','🐓',
  '🌟','⭐','🌙','☀️','🌈','⚡','🔥','💧','🌊','🌸','🌺','🌻','🌹','🌷','🌼',
  '🌲','🌳','🌴','🌵','🍀','🍁','🍂','🍃','🌍','🌎','🌏','🪐','☄️','❄️','⛄',
  '🍎','🍐','🍊','🍋','🍌','🍉','🍇','🍓','🫐','🍒','🍑','🥭','🍍','🥥','🥝',
  '🍅','🥑','🌶️','🌽','🥕','🥐','🥯','🍞','🧀','🥚','🍳','🥞','🧇','🥓','🍔',
  '🍟','🍕','🌭','🥪','🌮','🌯','🥙','🧆','🍝','🍜','🍣','🍱','🍩','🍪','🎂',
  '🧁','🍫','🍬','🍭','🍮','🍯','🍦','🍧','🍨','🥧','🍿','🧃','🥤','🧋','⚽',
  '🏀','🏈','⚾','🎾','🏐','🏉','🥏','🎱','🏓','🏸','🥅','🏒','🥊','🥋','⛳',
  '🏹','🎣','🎽','🛹','🛼','🛷','⛸️','🥌','🎿','🏂','🪂','🏆','🥇','🎯','🚗',
  '🚕','🚌','🏎️','🚓','🚑','🚒','🛻','🚚','🚜','🛵','🏍️','✈️','🚀','🛸','🚁',
  '🛶','⛵','🚢','🚂','🚄','🚅','🚆','🎈','🎁','🎀','🎊','🎉','🎖️','🏅','🎮',
  '🕹️','🎲','🧩','🧸','🪀','🪁','🎨','🎭','🎪','🎬','🎤','🎧','🎼','🎹','🥁',
  '🎷','🎺','🎸','🪕','🎻','💎','🔮','🪄','👑','🎩','🧢','👒','🎓','👓','😀',
  '😃','😄','😁','😆','😅','🤣','😂','🙂','😊','😇','🥰','😍','🤩','😘','😋',
  '😛','😜','🤪','😝','🤑','🤗','🤭','🤫','🤔','😎','🤓','🧐','🤠','🥳','🥸',
  '😈','👻','👽','🤖','🎃','😺','😸','😹','😻','🦸','🦹','🧙','🧚','🧛','🧜',
  '🧝','🧞','🥷','💂','👮','👷','🕵️','🧑‍🚀','🧑‍🎤','🧑‍🎨','🧑‍🔬','🧑‍💻','🧑‍🏫','🧑‍🚒',
];

function nextFamilyNightId() {
  familyNightSerial += 1;
  return `night-${familyNightSerial}`;
}

const injectedUnlockBridge = window.__lqUnlockBridge;
const access = createAccess({
  storage: localStorage,
  today: localDateKey,
  bridge: injectedUnlockBridge && typeof injectedUnlockBridge === 'object'
    ? injectedUnlockBridge
    : bridgeForWindow(window),
  onPaywall() {
    if (quizEngine && quizEngine.phase === 'showing') quizEngine.holdForAccess();
    if (familyNight) {
      familyNight.waitingForAccess = true;
      familyNight.holdQuestion = true;
      clearInterval(timerInterval);
    }
    openParentGate({ kind: 'paywall' });
  },
});

// ---------- INITIALIZATION ----------
document.addEventListener('DOMContentLoaded', () => {
  const ver = document.getElementById('app-version-label');
  if (ver) ver.textContent = `v${APP_VERSION}`;
  applyLargeTextSetting();
  const activeAtBoot = getActiveProfile();
  if (activeAtBoot?.isMaster && !isDevMode()) {
    const firstKid = visibleProfiles()[0];
    state.activeProfileId = firstKid ? firstKid.id : null;
    saveState(state);
  }
  applyActiveCosmetics();
  renderProfileBar();
  showScreen('home');
  renderHome();
  access.refresh().then(() => {
    paintAccessBanner('access-banner-home');
    paintAccessBanner('access-banner-subjects');
  });
  setupVersionTapEasterEgg();
  // Warm local voices + probe Grok Voice proxy (non-blocking).
  // iOS often returns an empty list until voiceschanged; keep asking.
  if (window.speechSynthesis) {
    const warmVoices = () => window.speechSynthesis.getVoices();
    warmVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', warmVoices);
    window.speechSynthesis.onvoiceschanged = warmVoices;
  }
  probeGrokVoice().then(ok => {
    if (ok) console.log('%c[Learning Quest] Grok Voice ready (ara)', 'color:#059669;font-weight:bold');
  });
  console.log(`%c[Learning Quest] Ready – v${APP_VERSION}`, 'color:#4F46E5;font-weight:bold');
});

function setupVersionTapEasterEgg() {
  const ver = document.getElementById('app-version-label');
  if (!ver) return;
  ver.addEventListener('click', () => {
    versionTapCount += 1;
    clearTimeout(versionTapTimer);
    versionTapTimer = setTimeout(() => { versionTapCount = 0; }, 2500);
    if (versionTapCount >= 5) {
      versionTapCount = 0;
      promptDeveloperUnlock();
    }
  });
}

function isDevMode() {
  try {
    return localStorage.getItem(DEV_MODE_KEY) === '1';
  } catch {
    return false;
  }
}

function setDevMode(on) {
  try {
    if (on) localStorage.setItem(DEV_MODE_KEY, '1');
    else localStorage.removeItem(DEV_MODE_KEY);
  } catch { /* ignore */ }
}

function visibleProfiles() {
  return (state.profiles || []).filter(p => !p.isMaster || isDevMode());
}

function getMasterTester() {
  return state.profiles.find(p => p.isMaster) || null;
}

function ensureMasterTester() {
  let p = getMasterTester();
  if (p) return p;
  p = createProfile('Master Tester', '🧪', 'grade3');
  p.isMaster = true;
  migrateProfileRankFields(p);
  state.profiles.push(p);
  return p;
}

async function promptDeveloperUnlock() {
  const typed = await appPrompt(
    'Type the developer code to show Master Tester. Kids will not see this profile.',
    'Developer only'
  );
  if (typed == null) return;
  if (String(typed).trim().toLowerCase() !== DEV_UNLOCK_CODE) {
    await appAlert('That code is not right.', 'Developer only');
    return;
  }
  await enableDeveloperLab();
}

async function enableDeveloperLab() {
  setDevMode(true);
  const lab = ensureMasterTester();
  state.activeProfileId = lab.id;
  saveState(state);
  renderProfileBar();
  applyActiveCosmetics();
  await openTestLab(true);
}

window.hideDeveloperLab = async function() {
  const kids = visibleProfiles().filter(p => !p.isMaster);
  setDevMode(false);
  if (getActiveProfile()?.isMaster) {
    state.activeProfileId = kids[0]?.id || null;
  }
  saveState(state);
  closeTestLab();
  renderProfileBar();
  applyActiveCosmetics();
  renderHome();
  await appAlert('Master Tester is hidden. Tap the version number five times and enter the code to bring it back.', 'Developer lab');
};

function getLabProfile() {
  if (!isDevMode()) return null;
  return getMasterTester();
}

function isLabParentOk() {
  try {
    return sessionStorage.getItem(LAB_GATE_KEY) === '1';
  } catch {
    return false;
  }
}

function setLabParentOk() {
  try {
    sessionStorage.setItem(LAB_GATE_KEY, '1');
  } catch { /* ignore */ }
}

function getAvatarsForProfile(profile) {
  const base = [...AVATARS];
  if (profile && hasUnlock(profile, 'avatars_set_2')) {
    return [...base, ...AVATARS_SET_2];
  }
  return base;
}

function avatarFrameClass(profile) {
  if (!profile) return '';
  const id = profile.frameId;
  if (!id || id === 'none') return '';
  if (!isFrameWearable(profile, id)) return '';
  return frameCssClass(id);
}

function isFrameWearable(profile, frameId) {
  const frame = FRAMES.find(f => f.id === frameId);
  if (!frame) return false;
  if (!frame.unlockId) return true;
  return hasUnlock(profile, frame.unlockId);
}

function accessoryBadgeHtml(profile) {
  if (!profile?.accessoryId || profile.accessoryId === 'none') return '';
  const acc = ACCESSORIES.find(a => a.id === profile.accessoryId);
  if (!acc || (acc.unlockId && !hasUnlock(profile, acc.unlockId))) return '';
  const emoji = acc.emoji || accessoryEmoji(acc.id);
  if (!emoji) return '';
  return `<span class="avatar-acc-badge avatar-sash-badge" aria-hidden="true">${emoji}</span>`;
}

function avatarCosmeticClasses(profile) {
  return avatarFrameClass(profile);
}

function renderAvatarChip(profile, { active = false, onClick = '' } = {}) {
  const frameCls = avatarFrameClass(profile);
  const sash = accessoryBadgeHtml(profile);
  const platinum = (profile.prestigeCount || 0) >= 1
    ? `<div class="platinum-star-badge" aria-label="Prestige ${profile.prestigeCount}">⭐×${profile.prestigeCount}</div>`
    : '';
  return `
    <div class="avatar-chip-wrap ${active ? 'avatar-chip-active' : ''}">
      <button type="button" ${onClick}
              class="avatar-wrap ${frameCls}"
              title="${profile.name}${active ? ' (active)' : ''}">
        ${platinum}
        <div class="avatar-frame-inner avatar-circle profile-switch-hit" style="background: linear-gradient(135deg, #4F46E5, #7C3AED);">
          ${profile.avatar}
        </div>
        ${sash}
      </button>
    </div>`;
}

const THEME_CLASS = {
  campus: 'theme-campus',
  forest: 'theme-forest',
  ocean: 'theme-ocean',
  space: 'theme-space',
};
const THEME_UNLOCK = {
  campus: 'theme_campus',
  forest: 'theme_forest',
  ocean: 'theme_ocean',
  space: 'theme_space',
};

function applyActiveCosmetics() {
  const active = getActiveProfile();
  Object.values(THEME_CLASS).forEach(c => document.body.classList.remove(c));
  document.body.removeAttribute('data-theme');
  let appliedTheme = 'default';
  if (active) {
    sanitizeCosmeticPrefs(active);
    const tid = active.themeId;
    const unlockId = THEME_UNLOCK[tid];
    if (tid && THEME_CLASS[tid] && unlockId && hasUnlock(active, unlockId)) {
      document.body.classList.add(THEME_CLASS[tid]);
      document.body.setAttribute('data-theme', tid);
      appliedTheme = tid;
    } else {
      document.body.setAttribute('data-theme', 'classic');
    }
  } else {
    document.body.setAttribute('data-theme', 'classic');
  }
  void document.body.offsetHeight;
  console.info('[theme] applied:', appliedTheme);
  updateTestLabButton();
}

function updateTestLabButton() {
  const btn = document.getElementById('open-test-lab-btn');
  const active = getActiveProfile();
  if (btn) {
    btn.classList.toggle('hidden', !isDevMode());
  }
}

function renderCrestProgressMini(profile) {
  const el = document.getElementById('crest-progress-mini');
  const fill = document.getElementById('header-stars-fill');
  const pill = document.getElementById('header-stars-pill');
  if (el) el.classList.add('hidden');
  if (!profile) {
    if (fill) fill.style.width = '0%';
    return;
  }
  const prog = progressToNext(profile.totalStars || 0);
  const pct = Math.max(0, Math.min(100, prog.pct || 0));
  if (fill) fill.style.width = `${pct}%`;
  if (pill) {
    const nextName = prog.next?.name || 'next rank';
    pill.title = `${profile.totalStars || 0} stars · ${pct}% to ${nextName}`;
  }
}

const RANK_EMOJI = {
  spark: '✨',
  rising_scholar: '📚',
  achiever: '🎯',
  honor_roll: '🏅',
  deans_list: '📜',
  valedictorian: '🎓',
  master: '🌟',
  legendary: '👑',
  hall_of_fame: '🏆',
};

async function processRankEvents(events, profile) {
  if (!events?.length || !profile) return;
  const fancy = hasUnlock(profile, 'celebrate_fancy');
  if (fancy) document.body.classList.add('celebrate-fancy');

  const fightStage = highestStageFromEvents(events);
  const soundOn = state.settings?.soundEnabled === true;
  if (fightStage) {
    await playFightCelebration(fightStage, profile, { soundEnabled: soundOn });
  }

  const rankIds = rankUpEventsOrdered(events);
  const seen = new Set();
  for (const rankId of rankIds) {
    if (seen.has(rankId)) continue;
    seen.add(rankId);
    const rank = rankForId(rankId);
    if (!rank) continue;
    await showRankUpModal(rank);
    const cert = CERTIFICATES.find(c => c.rankId === rankId);
    if (cert && hasUnlock(profile, cert.unlockId) && !hasSeenCert(profile, cert.id)) {
      markCertSeen(profile, cert.id);
      if (cert.id === 'deans_list') profile.seenCertDeans = true;
      saveState(state);
      await showQuestCertModal(profile, cert);
    }
  }
  for (const ev of events) {
    if (ev === 'prestige') {
      await showPrestigeModal(profile);
      const hall = CERTIFICATES.find(c => c.id === 'hall_of_fame');
      if (hall && !hasSeenCert(profile, hall.id)) {
        markCertSeen(profile, hall.id);
        saveState(state);
        await showQuestCertModal(profile, hall);
      }
    }
  }
  if (fancy) document.body.classList.remove('celebrate-fancy');
  renderProfileBar();
  applyActiveCosmetics();
}

function queueRankCelebration(events, profile) {
  if (events?.length && profile) {
    pendingRankCelebration = { events: [...events], profileId: profile.id };
  } else {
    pendingRankCelebration = null;
  }
}

async function flushPendingRankCelebrations() {
  if (!pendingRankCelebration) return;
  const { events, profileId } = pendingRankCelebration;
  pendingRankCelebration = null;
  const profile = state.profiles.find(p => p.id === profileId);
  if (profile && events?.length) {
    await processRankEvents(events, profile);
  }
}

function showRankUpModal(rank) {
  return new Promise(resolve => {
    const modal = document.getElementById('rank-up-modal');
    if (!modal) { resolve(); return; }
    document.getElementById('rank-up-emoji').textContent = RANK_EMOJI[rank.id] || '🎓';
    document.getElementById('rank-up-title').textContent = `You reached ${rank.name}!`;
    document.getElementById('rank-up-message').textContent =
      `New school crest rank unlocked at ${rank.minStars} stars. Keep climbing!`;
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    window._rankUpResolve = resolve;
    playQuizSound('complete');
  });
}

window.closeRankUpModal = function() {
  const modal = document.getElementById('rank-up-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
  if (window._rankUpResolve) {
    window._rankUpResolve();
    window._rankUpResolve = null;
  }
};

function showPrestigeModal(profile) {
  return new Promise(resolve => {
    const modal = document.getElementById('prestige-modal');
    if (!modal) { resolve(); return; }
    const n = profile.prestigeCount || 1;
    document.getElementById('prestige-platinum-label').textContent = `⭐ ×${n}`;
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    window._prestigeResolve = resolve;
    playQuizSound('complete');
  });
}

window.closePrestigeModal = function() {
  const modal = document.getElementById('prestige-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
  if (window._prestigeResolve) {
    window._prestigeResolve();
    window._prestigeResolve = null;
  }
};

function showDeansCertModal(profile) {
  return new Promise(resolve => {
    const modal = document.getElementById('deans-cert-modal');
    if (!modal) { resolve(); return; }
    document.getElementById('deans-cert-name').textContent = profile.name || 'Learner';
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    window._deansResolve = resolve;
  });
}

window.closeDeansCertModal = function() {
  const modal = document.getElementById('deans-cert-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
  if (window._deansResolve) {
    window._deansResolve();
    window._deansResolve = null;
  }
};

function hasSeenCert(profile, certId) {
  if (!profile) return false;
  if (Array.isArray(profile.seenCertIds) && profile.seenCertIds.includes(certId)) return true;
  if (certId === 'deans_list' && profile.seenCertDeans) return true;
  return false;
}

function markCertSeen(profile, certId) {
  if (!profile) return;
  if (!Array.isArray(profile.seenCertIds)) profile.seenCertIds = [];
  if (!profile.seenCertIds.includes(certId)) profile.seenCertIds.push(certId);
}

function showQuestCertModal(profile, cert) {
  return new Promise(resolve => {
    const modal = document.getElementById('quest-cert-modal');
    if (!modal || !cert) { resolve(); return; }
    const emoji = document.getElementById('quest-cert-emoji');
    const title = document.getElementById('quest-cert-title');
    const name = document.getElementById('quest-cert-name');
    const blurb = document.getElementById('quest-cert-blurb');
    const meta = document.getElementById('quest-cert-meta');
    const dateEl = document.getElementById('quest-cert-date');
    if (emoji) emoji.textContent = cert.emoji || '📜';
    if (title) title.textContent = cert.title;
    if (name) name.textContent = profile?.name || 'Learner';
    if (blurb) blurb.textContent = cert.blurb || '';
    if (meta) {
      const need = cert.minStars || 0;
      meta.textContent = need
        ? `Earned at ${need} climb stars`
        : cert.title;
    }
    if (dateEl) {
      dateEl.textContent = new Date().toLocaleDateString(undefined, {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
      });
    }
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    window._questCertResolve = resolve;
  });
}

function isNativeIos() {
  try {
    if (window.Capacitor?.isNativePlatform?.()) return true;
  } catch { /* ignore */ }
  return /iPad|iPhone|iPod/.test(navigator.userAgent || '');
}

function renderCertificatePng() {
  const w = 1400;
  const h = 1000;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fffaf0';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 18;
  ctx.strokeRect(36, 36, w - 72, h - 72);
  ctx.strokeStyle = '#1e3a8a';
  ctx.lineWidth = 4;
  ctx.strokeRect(58, 58, w - 116, h - 116);

  const title = document.getElementById('quest-cert-title')?.textContent || 'Certificate';
  const name = document.getElementById('quest-cert-name')?.textContent || 'Learner';
  const blurb = document.getElementById('quest-cert-blurb')?.textContent || '';
  const meta = document.getElementById('quest-cert-meta')?.textContent || '';
  const date = document.getElementById('quest-cert-date')?.textContent || '';
  const emoji = document.getElementById('quest-cert-emoji')?.textContent || '📜';

  ctx.fillStyle = '#1e3a8a';
  ctx.textAlign = 'center';
  ctx.font = '600 28px system-ui, sans-serif';
  ctx.fillText('Knights Learning Quest', w / 2, 160);
  ctx.font = '48px system-ui, sans-serif';
  ctx.fillText(emoji, w / 2, 240);
  ctx.font = 'italic 26px "Times New Roman", Times, serif';
  ctx.fillText('Certificate of Achievement', w / 2, 300);
  ctx.font = 'bold 64px Fredoka, system-ui, sans-serif';
  ctx.fillText(title, w / 2, 400);
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillStyle = '#475569';
  ctx.fillText('Presented to', w / 2, 470);
  ctx.fillStyle = '#1e3a8a';
  ctx.font = 'bold 52px Fredoka, system-ui, sans-serif';
  ctx.fillText(name, w / 2, 545);
  ctx.fillStyle = '#334155';
  ctx.font = '24px system-ui, sans-serif';
  wrapCanvasText(ctx, blurb, w / 2, 620, w - 220, 34);
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText(meta, w / 2, 820);
  ctx.fillText(date, w / 2, 860);

  return new Promise(resolve => canvas.toBlob(blob => resolve(blob), 'image/png'));
}

function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, yy);
}

window.printQuestCertificate = async function() {
  if (isNativeIos()) {
    try {
      const blob = await renderCertificatePng();
      if (blob) {
        const file = new File([blob], 'Learning-Quest-certificate.png', { type: 'image/png' });
        if (navigator.share && navigator.canShare?.({ files: [file] })) {
          await navigator.share({ files: [file], title: 'Knights Learning Quest certificate' });
          return;
        }
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'Learning-Quest-certificate.png';
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        return;
      }
    } catch (err) {
      console.warn('Certificate share failed', err);
    }
    await appAlert(
      'On iPhone, take a screenshot of this certificate (Side button + Volume Up), then print or share it from Photos.',
      'Print certificate'
    );
    return;
  }
  document.body.classList.add('printing-cert');
  const done = () => {
    document.body.classList.remove('printing-cert');
    window.removeEventListener('afterprint', done);
  };
  window.addEventListener('afterprint', done);
  window.print();
  setTimeout(done, 1500);
};

window.closeQuestCertModal = function() {
  const modal = document.getElementById('quest-cert-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
  if (window._questCertResolve) {
    window._questCertResolve();
    window._questCertResolve = null;
  }
};

window.openLockerModal = function() {
  const profile = getActiveProfile();
  const modal = document.getElementById('locker-modal');
  if (!modal) return;
  if (!profile) {
    appAlert('Add a learner first, then open the locker.', 'Locker');
    return;
  }
  sanitizeCosmeticPrefs(profile);
  const preview = document.getElementById('locker-preview');
  if (preview) {
    preview.innerHTML = `
      <div class="locker-preview-avatar">${renderAvatarChip(profile, { active: true })}</div>
      <div class="locker-preview-copy">
        <div class="font-bold text-slate-800">${escapeHtml(profile.name)}</div>
        <div class="text-xs text-slate-500">Trying on this look</div>
      </div>`;
  }
  const framesEl = document.getElementById('locker-frames');
  const accEl = document.getElementById('locker-accessories');
  const certsEl = document.getElementById('locker-certs');
  if (framesEl) {
    framesEl.innerHTML = FRAMES.map(f => {
      const ok = !f.unlockId || hasUnlock(profile, f.unlockId);
      const on = profile.frameId === f.id;
      const stars = f.unlockId ? (UNLOCKS_BY_ID[f.unlockId] || '') : '';
      return `<button type="button" class="locker-item ${on ? 'is-on' : ''} ${ok ? '' : 'is-locked'}"
        ${ok ? `onclick="wearLockerItem('frame','${f.id}')"` : 'disabled'}
        >${f.emoji || '○'}<div>${f.label}</div>${ok ? '' : `<div class="text-[10px] text-slate-400">${stars}</div>`}</button>`;
    }).join('');
  }
  if (accEl) {
    accEl.innerHTML = ACCESSORIES.map(a => {
      const ok = !a.unlockId || hasUnlock(profile, a.unlockId);
      const on = profile.accessoryId === a.id;
      const stars = a.unlockId ? (UNLOCKS_BY_ID[a.unlockId] || '') : '';
      return `<button type="button" class="locker-item ${on ? 'is-on' : ''} ${ok ? '' : 'is-locked'}"
        ${ok ? `onclick="wearLockerItem('accessory','${a.id}')"` : 'disabled'}
        >${a.emoji || '○'}<div>${a.label}</div>${ok ? '' : `<div class="text-[10px] text-slate-400">${stars}</div>`}</button>`;
    }).join('');
  }
  if (certsEl) {
    const earned = CERTIFICATES.filter(c => hasUnlock(profile, c.unlockId));
    certsEl.innerHTML = earned.length
      ? earned.map(c => `<button type="button" class="w-full text-left px-3 py-2 rounded-xl bg-amber-50 border border-amber-100 text-sm font-semibold" onclick="showQuestCertModalFromLocker('${c.id}')">${c.emoji} ${c.title}</button>`).join('')
      : '<p class="text-sm text-slate-400">Earn ranks to unlock certificates you can print.</p>';
  }
  modal.classList.remove('hidden');
  modal.classList.add('flex');
};

window.closeLockerModal = function() {
  const modal = document.getElementById('locker-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
};

window.wearLockerItem = function(kind, id) {
  const profile = getActiveProfile();
  if (!profile) return;
  if (kind === 'frame') profile.frameId = id;
  if (kind === 'accessory') profile.accessoryId = id;
  sanitizeCosmeticPrefs(profile);
  saveState(state);
  renderProfileBar();
  applyActiveCosmetics();
  openLockerModal();
};

window.showQuestCertModalFromLocker = function(certId) {
  const profile = getActiveProfile();
  const cert = CERTIFICATES.find(c => c.id === certId);
  if (profile && cert) showQuestCertModal(profile, cert);
};

window.openChapterMap = function() {
  const profile = getActiveProfile();
  const modal = document.getElementById('chapter-map-modal');
  const map = document.getElementById('chapter-map');
  if (!modal || !map) return;
  if (!profile) {
    appAlert('Add a learner first to see quest chapters.', 'Chapters');
    return;
  }
  const openThrough = highestUnlockedFightStage(profile);
  const labels = ['Spark', 'Rising', 'Achiever', 'Honor', 'Dean', 'Val', 'Master', 'Legend', 'Fame'];
  map.innerHTML = labels.map((name, i) => {
    const stage = i + 1;
    const open = stage <= openThrough;
    return `<button type="button" class="chapter-node ${open ? 'is-open' : 'is-locked'}"
      ${open ? `onclick="rewatchFightChapter(${stage})"` : 'disabled'}
      >${open ? stage : '🔒'}<div class="text-[10px] font-semibold mt-1">${name}</div></button>`;
  }).join('');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
};

window.closeChapterMap = function() {
  const modal = document.getElementById('chapter-map-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
};

let top10Grade = null;
let top10Subject = null; // null = All
let top10Scope = 'device';

function formatBoardDate(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  } catch {
    return '';
  }
}

function subjectDisplayName(id) {
  return SUBJECTS.find(s => s.id === id)?.name || id || '';
}

function renderHomeBestScore(active) {
  const el = document.getElementById('home-best-score');
  if (!el) return;
  if (!active) {
    el.classList.add('hidden');
    el.textContent = '';
    return;
  }
  const best = bestPersonalTestScore(active);
  el.classList.remove('hidden');
  if (!best) {
    el.textContent = 'No Test score yet';
    return;
  }
  const subj = subjectDisplayName(best.subject);
  const gradeNote = best.contentGrade && best.contentGrade !== active.grade
    ? ` · ${GRADE_LABELS[best.contentGrade] || best.contentGrade}`
    : '';
  el.textContent = `Best Test: ${best.score} · ${subj}${gradeNote}`;
}

window.openTop10Modal = function() {
  const profile = getActiveProfile();
  const modal = document.getElementById('top10-modal');
  if (!modal) return;
  if (!profile) {
    appAlert('Add a learner first, then open Top 10.', 'Top 10');
    return;
  }
  top10Grade = profile.grade || 'prek';
  top10Subject = null;
  top10Scope = 'device';
  renderTop10Modal();
  modal.classList.remove('hidden');
  modal.classList.add('flex');
};

window.closeTop10Modal = function() {
  const modal = document.getElementById('top10-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
};

window.setTop10Grade = function(grade) {
  top10Grade = grade;
  renderTop10Modal();
};

window.setTop10Subject = function(subject) {
  top10Subject = subject || null;
  renderTop10Modal();
};

window.setTop10Scope = function(scope) {
  top10Scope = scope === 'learner' ? 'learner' : 'device';
  renderTop10Modal();
};

function renderTop10Modal() {
  const active = getActiveProfile();
  const gradeEl = document.getElementById('top10-grade-pills');
  const subjectEl = document.getElementById('top10-subject-pills');
  const listEl = document.getElementById('top10-list');
  const deviceTab = document.getElementById('top10-tab-device');
  const learnerTab = document.getElementById('top10-tab-learner');
  if (deviceTab) deviceTab.classList.toggle('is-on', top10Scope === 'device');
  if (learnerTab) learnerTab.classList.toggle('is-on', top10Scope === 'learner');

  if (gradeEl) {
    gradeEl.innerHTML = Object.entries(GRADE_LABELS).map(([key, label]) => `
      <button type="button" class="top10-pill ${key === top10Grade ? 'is-on' : ''}"
              onclick="setTop10Grade('${key}')">${label}</button>
    `).join('');
  }

  if (subjectEl) {
    const chips = [{ id: '', name: 'All' }, ...SUBJECTS.map(s => ({ id: s.id, name: s.name }))];
    subjectEl.innerHTML = chips.map(s => `
      <button type="button" class="top10-pill ${(s.id || null) === top10Subject ? 'is-on' : ''}"
              onclick="setTop10Subject('${s.id}')">${s.name}</button>
    `).join('');
  }

  if (!listEl) return;
  const rows = top10Scope === 'learner'
    ? learnerTestBoard(state, active, { grade: top10Grade, subject: top10Subject })
    : collectTestBoard(state, { grade: top10Grade, subject: top10Subject });

  if (!rows.length) {
    listEl.innerHTML = `<p class="text-sm text-slate-500 text-center py-3">Finish a Test to post a score. Scores stay on this device.</p>`;
    return;
  }

  listEl.innerHTML = rows.map((row, i) => {
    const isYou = active && row.profileId === active.id;
    const subj = subjectDisplayName(row.subject);
    const when = formatBoardDate(row.date);
    return `
      <div class="flex items-center gap-3 rounded-2xl px-3 py-2.5 ${isYou ? 'bg-indigo-50 ring-2 ring-indigo-300' : 'bg-slate-50'}">
        <div class="w-8 text-center font-bold tabular-nums ${i < 3 ? 'text-amber-500' : 'text-slate-400'}">${i + 1}</div>
        <div class="w-9 h-9 rounded-full flex items-center justify-center text-lg"
             style="background: linear-gradient(135deg, #4F46E5, #7C3AED);">
          ${row.avatar || '⭐'}
        </div>
        <div class="flex-1 min-w-0">
          <div class="font-semibold text-slate-800 truncate">
            ${escapeHtml(row.name || 'Learner')}${isYou ? ' <span class="text-indigo-600 text-xs">(you)</span>' : ''}
          </div>
          <div class="text-xs text-slate-500">${escapeHtml(subj)}${when ? ` · ${when}` : ''}</div>
        </div>
        <div class="font-bold text-indigo-600 tabular-nums">${row.score}</div>
      </div>
    `;
  }).join('');
}

window.rewatchFightChapter = async function(stage) {
  const profile = getActiveProfile();
  if (!profile) return;
  closeChapterMap();
  await playFightCelebration(stage, profile, {
    soundEnabled: state.settings?.soundEnabled === true,
  });
};

window.openRankLadderModal = function() {
  const active = getActiveProfile();
  const list = document.getElementById('rank-ladder-list');
  const modal = document.getElementById('rank-ladder-modal');
  if (!list || !modal) return;
  const peak = active?.highestStarsEver ?? active?.totalStars ?? 0;
  const current = getCrestRank(active?.totalStars ?? 0);
  const rows = [...CREST_RANKS.filter(r => r.minStars < PRESTIGE_THRESHOLD), HALL_OF_FAME];
  list.innerHTML = rows.map(r => {
    const earned = peak >= r.minStars;
    const isCurrent = r.id === current.id && r.id !== HALL_OF_FAME.id;
    return `
      <div class="rank-ladder-row flex items-center gap-2 rounded-xl px-3 py-2 ${earned ? 'is-earned' : 'opacity-60'} ${isCurrent ? 'is-current ring-2 ring-indigo-300 bg-indigo-50' : 'bg-slate-50'}">
        <span class="rank-ladder-check w-5">${earned ? '✓' : '○'}</span>
        <span class="flex-1 font-semibold text-slate-800">${r.name}</span>
        <span class="text-xs text-slate-500 tabular-nums">${r.minStars >= PRESTIGE_THRESHOLD ? 'Prestige' : r.minStars + ' ★'}</span>
      </div>`;
  }).join('');
  if (active?.prestigeCount > 0) {
    list.innerHTML += `<div class="text-center text-sm font-semibold text-slate-500 pt-2">Platinum prestige: ×${active.prestigeCount}</div>`;
  }
  modal.classList.remove('hidden');
  modal.classList.add('flex');
};

window.closeRankLadderModal = function() {
  const modal = document.getElementById('rank-ladder-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
};

function renderStylePickerHtml(profile) {
  if (!profile) return '';
  const themeOpts = THEMES.map(t => {
    const ok = !t.unlockId || hasUnlock(profile, t.unlockId);
    const sel = profile.themeId === t.id ? 'selected' : '';
    return `<option value="${t.id}" ${sel} ${ok ? '' : 'disabled'}>${t.label}${ok ? '' : ' 🔒'}</option>`;
  }).join('');
  const frameOpts = FRAMES.map(f => {
    const ok = !f.unlockId || hasUnlock(profile, f.unlockId);
    const sel = profile.frameId === f.id ? 'selected' : '';
    return `<option value="${f.id}" ${sel} ${ok ? '' : 'disabled'}>${f.label}${ok ? '' : ' 🔒'}</option>`;
  }).join('');
  const accOpts = ACCESSORIES.map(a => {
    const ok = !a.unlockId || hasUnlock(profile, a.unlockId);
    const sel = profile.accessoryId === a.id ? 'selected' : '';
    return `<option value="${a.id}" ${sel} ${ok ? '' : 'disabled'}>${a.label}${ok ? '' : ' 🔒'}</option>`;
  }).join('');
  return `
    <div class="pt-2 border-t border-slate-200">
      <div class="text-[11px] font-semibold tracking-wide text-slate-500 mb-2">STYLE (unlocked rewards)</div>
      <p class="text-[10px] text-slate-400 mb-2 leading-snug">Theme applies when this learner is active. Style saves automatically when you change it.</p>
      <input type="hidden" id="style-knight-${profile.id}" value="knight_a" />
      <label class="block text-[10px] text-slate-500 mb-0.5">Theme</label>
      <select id="style-theme-${profile.id}" class="w-full mb-2 px-2 py-1.5 rounded-lg border border-slate-200 text-xs" onchange="previewProfileStyle('${profile.id}')">${themeOpts}</select>
      <label class="block text-[10px] text-slate-500 mb-0.5">Avatar frame</label>
      <select id="style-frame-${profile.id}" class="w-full mb-2 px-2 py-1.5 rounded-lg border border-slate-200 text-xs" onchange="previewProfileStyle('${profile.id}')">${frameOpts}</select>
      <label class="block text-[10px] text-slate-500 mb-0.5">Accessory</label>
      <select id="style-accessory-${profile.id}" class="w-full mb-2 px-2 py-1.5 rounded-lg border border-slate-200 text-xs" onchange="previewProfileStyle('${profile.id}')">${accOpts}</select>
      <button type="button" onclick="saveProfileStyle('${profile.id}')"
              class="w-full px-3 py-2 rounded-xl bg-violet-100 hover:bg-violet-200 text-violet-800 text-xs font-semibold">
        Save style
      </button>
    </div>`;
}

window.previewProfileStyle = function(id) {
  const profile = state.profiles.find(p => p.id === id);
  if (!profile) return;
  profile.themeId = document.getElementById(`style-theme-${id}`)?.value || 'default';
  profile.frameId = document.getElementById(`style-frame-${id}`)?.value || 'none';
  profile.accessoryId = document.getElementById(`style-accessory-${id}`)?.value || 'none';
  profile.knightStyleId = document.getElementById(`style-knight-${id}`)?.value || 'knight_a';
  sanitizeCosmeticPrefs(profile);
  saveState(state);
  refreshChrome();
};

window.saveProfileStyle = async function(id) {
  const profile = state.profiles.find(p => p.id === id);
  if (!profile) return;
  profile.themeId = document.getElementById(`style-theme-${id}`)?.value || 'default';
  profile.frameId = document.getElementById(`style-frame-${id}`)?.value || 'none';
  profile.accessoryId = document.getElementById(`style-accessory-${id}`)?.value || 'none';
  profile.knightStyleId = document.getElementById(`style-knight-${id}`)?.value || 'knight_a';
  sanitizeCosmeticPrefs(profile);
  saveState(state);
  refreshChrome();
  openManageModal();
  await appAlert('Style saved!', 'Saved');
};

window.labPreviewFightStage = async function() {
  const active = getLabProfile() || getActiveProfile();
  if (!active) {
    await appAlert('Select a profile first.', 'Test Lab');
    return;
  }
  const stage = Number(document.getElementById('lab-fight-stage')?.value);
  if (!stage || stage < 1 || stage > 9) return;
  closeTestLab();
  await playFightCelebration(stage, active, {
    labPreview: true,
    soundEnabled: state.settings?.soundEnabled === true,
  });
  openTestLab(true);
};

// ---------- TEST LAB ----------
window.addMasterTesterProfile = async function() {
  if (!isDevMode()) return;
  ensureMasterTester();
  saveState(state);
  renderProfileBar();
  applyActiveCosmetics();
};

window.openTestLab = async function(skipGate) {
  if (!isDevMode()) return;
  if (skipGate !== true && !isLabParentOk()) {
    openParentGate({ kind: 'lab' });
    return;
  }
  const lab = ensureMasterTester();
  if (state.activeProfileId !== lab.id) {
    state.activeProfileId = lab.id;
    saveState(state);
    renderProfileBar();
    applyActiveCosmetics();
  }
  populateLabJumpRanks();
  const starsIn = document.getElementById('lab-set-stars');
  const prestIn = document.getElementById('lab-set-prestige');
  if (starsIn) starsIn.value = String(lab.totalStars || 0);
  if (prestIn) prestIn.value = String(lab.prestigeCount || 0);
  const modal = document.getElementById('test-lab-modal');
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }
};

function noteAnsweredQuestion() {
  const prev = state.reviewPrompt;
  const next = recordAnsweredQuestion(prev);
  state.reviewPrompt = next;
  if (prev && next.answered === prev.answered && next.asked === !!prev.asked) return;
  saveState(state);
}

function reviewGateIsOpen() {
  return ['lab-parent-gate-modal', 'unlock-paywall-modal'].some((id) => {
    const el = document.getElementById(id);
    return !!el && !el.classList.contains('hidden');
  });
}

function openReviewPrompt() {
  const message = document.getElementById('review-prompt-message');
  if (message) message.textContent = REVIEW_MESSAGE;
  const modal = document.getElementById('review-prompt-modal');
  if (!modal) return;
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeReviewPrompt() {
  const modal = document.getElementById('review-prompt-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function offerReviewAtBreak() {
  const decision = reviewAtBreak(state.reviewPrompt, reviewGateIsOpen());
  if (!decision.show) {
    state.reviewPrompt = decision.record;
    return;
  }
  if (!document.getElementById('review-prompt-modal')) return;
  state.reviewPrompt = decision.record;
  saveState(state);
  openReviewPrompt();
}

function rememberReviewAsked() {
  state.reviewPrompt = markReviewAsked(state.reviewPrompt);
  saveState(state);
  closeReviewPrompt();
}

function reviewBridge() {
  const injected = window.__lqReviewBridge;
  if (injected && typeof injected === 'object') return injected;
  const cap = window.Capacitor;
  const native = !!(cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform() === true);
  if (!native || typeof cap.registerPlugin !== 'function') {
    return { openUrl: openReviewUrl };
  }
  const plugin = cap.registerPlugin('InAppReview');
  return {
    requestReview() {
      return plugin.requestReview();
    },
    openUrl: openReviewUrl,
  };
}

function openReviewUrl(url) {
  const opened = window.open(url, '_blank', 'noopener,noreferrer');
  if (opened) return;
  window.location.assign(url);
}

window.dismissAppReview = function() {
  rememberReviewAsked();
};

window.leaveAppReview = async function() {
  rememberReviewAsked();
  await requestStoreReview(reviewBridge());
};

function hideParentGate() {
  const modal = document.getElementById('lab-parent-gate-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

function openParentGate(intent) {
  parentGateIntent = intent;
  const input = document.getElementById('lab-parent-gate-input');
  if (input) input.value = '';
  const modal = document.getElementById('lab-parent-gate-modal');
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }
}

window.closeLabParentGate = function() {
  const intent = parentGateIntent;
  parentGateIntent = null;
  hideParentGate();
  if (intent?.kind !== 'paywall') return;
  if (access.bannerModel() == null) {
    resumeUnlockedQuestion();
    return;
  }
  dismissLockedPaywall();
};

window.submitLabParentGate = async function() {
  const input = document.getElementById('lab-parent-gate-input');
  if (Number(input?.value) !== 13) {
    await appAlert('That is not correct. Ask a grown-up for help.', 'Parent check');
    return;
  }
  const intent = parentGateIntent;
  parentGateIntent = null;
  hideParentGate();
  switch (intent?.kind) {
    case 'paywall':
      await openUnlockPaywall();
      return;
    case 'lab':
      setLabParentOk();
      openTestLab(true);
      return;
    case undefined:
      return;
    default: {
      const never = intent;
      throw new Error(`unknown parent gate intent ${never.kind}`);
    }
  }
};

function hideUnlockPaywall() {
  const modal = document.getElementById('unlock-paywall-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

async function openUnlockPaywall() {
  const model = await access.paywallModel();
  const tomorrow = document.getElementById('unlock-tomorrow');
  const priceEl = document.getElementById('unlock-price');
  const note = document.getElementById('unlock-unavailable');
  const buy = document.getElementById('unlock-buy');
  if (tomorrow) tomorrow.textContent = model.tomorrowMessage;
  const price = typeof model.displayPrice === 'string' && model.displayPrice !== '' ? model.displayPrice : '';
  if (priceEl) {
    priceEl.textContent = price;
    priceEl.classList.toggle('hidden', price === '');
  }
  if (note) {
    note.textContent = model.unavailableNote || '';
    note.classList.toggle('hidden', !model.unavailableNote);
  }
  if (buy) {
    buy.disabled = price === '';
    buy.textContent = 'Unlock All';
  }
  const modal = document.getElementById('unlock-paywall-modal');
  if (!modal) return;
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

window.closeUnlockPaywall = function() {
  hideUnlockPaywall();
  if (access.bannerModel() == null) {
    resumeUnlockedQuestion();
    return;
  }
  dismissLockedPaywall();
};

window.onUnlockBuy = async function() {
  await announceUnlockAttempt(await access.purchase());
};

window.onUnlockRestore = async function() {
  await announceUnlockAttempt(await access.restore());
};

window.restorePurchasesFromSettings = async function() {
  await announceUnlockAttempt(await access.restore());
};

function resumeUnlockedQuestion() {
  paintAccessBanner('access-banner-home');
  paintAccessBanner('access-banner-subjects');
  access.finishPending(true);
  if (quizEngine && quizEngine.phase === 'held') quizEngine.releaseHold();
}

async function announceUnlockAttempt(attempt) {
  switch (attempt.kind) {
    case 'open':
      hideUnlockPaywall();
      resumeUnlockedQuestion();
      return;
    case 'cancelled':
      return;
    case 'pending':
      await appAlert('A grown-up still needs to approve it.', 'Unlock');
      return;
    case 'unchanged':
      await appAlert('No unlock was found for this Apple ID.', 'Unlock');
      return;
    case 'unavailable':
      await appAlert('The unlock is not available right now.', 'Unlock');
      return;
    default: {
      const never = attempt;
      throw new Error(`unknown unlock attempt ${never.kind}`);
    }
  }
}

function dismissLockedPaywall() {
  access.finishPending(false);
  if (familyNight) {
    familyNight.waitingForAccess = false;
    clearInterval(timerInterval);
    showFamilyNightHandoff();
  }
  abandonHeldQuiz();
}

function abandonHeldQuiz() {
  if (quizEngine && quizEngine.phase === 'held') {
    clearInterval(timerInterval);
    stopSpeech();
    quizEngine.abort();
    quizEngine = null;
    lastSessionMissed = [];
  }
  if (currentScreenId === 'quiz') goHome();
}

function paintAccessBanner(elementId) {
  const el = document.getElementById(elementId);
  if (!el) return;
  const banner = access.bannerModel();
  if (!banner) {
    el.classList.add('hidden');
    el.textContent = '';
    return;
  }
  el.textContent = banner.text;
  el.classList.remove('hidden');
  el.onclick = () => openParentGate({ kind: 'paywall' });
}

window.closeTestLab = function() {
  const modal = document.getElementById('test-lab-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
};

function populateLabJumpRanks() {
  const sel = document.getElementById('lab-jump-rank');
  if (!sel) return;
  const opts = CREST_RANKS.filter(r => r.minStars < PRESTIGE_THRESHOLD).map(r =>
    `<option value="${r.minStars}">${r.name} (${r.minStars})</option>`
  );
  opts.push(`<option value="999">Near prestige (999)</option>`);
  opts.push(`<option value="${PRESTIGE_THRESHOLD}">Simulate Hall of Fame (1k)</option>`);
  sel.innerHTML = opts.join('');
}

function labRefreshAfterEdit() {
  const lab = getLabProfile();
  if (lab) {
    migrateProfileRankFields(lab);
    sanitizeCosmeticPrefs(lab);
  }
  saveState(state);
  refreshChrome();
  populateLabJumpRanks();
  const starsIn = document.getElementById('lab-set-stars');
  const prestIn = document.getElementById('lab-set-prestige');
  if (starsIn && lab) starsIn.value = String(lab.totalStars || 0);
  if (prestIn && lab) prestIn.value = String(lab.prestigeCount || 0);
}

window.labJumpToRank = async function() {
  const active = getLabProfile();
  if (!active) return;
  const oldClimb = active.totalStars || 0;
  const val = Number(document.getElementById('lab-jump-rank')?.value);
  let events = [];
  if (val >= PRESTIGE_THRESHOLD) {
    ({ events } = simulatePrestige(active));
  } else {
    const newClimb = Math.max(0, val);
    events = getRankEventsForClimbChange(oldClimb, newClimb);
    active.totalStars = newClimb;
    active.highestStarsEver = Math.max(active.highestStarsEver || 0, newClimb);
  }
  labRefreshAfterEdit();
  if (events.length) await processRankEvents(events, active);
};

window.labSetStars = async function() {
  const active = getLabProfile();
  if (!active) return;
  const oldClimb = active.totalStars || 0;
  let val = Number(document.getElementById('lab-set-stars')?.value);
  val = Math.max(0, Math.min(999, val || 0));
  const events = getRankEventsForClimbChange(oldClimb, val);
  active.totalStars = val;
  active.highestStarsEver = Math.max(active.highestStarsEver || 0, val);
  labRefreshAfterEdit();
  if (events.length) await processRankEvents(events, active);
};

window.labSetPrestige = function() {
  const active = getLabProfile();
  if (!active) return;
  let val = Number(document.getElementById('lab-set-prestige')?.value);
  val = Math.max(0, Math.min(20, val || 0));
  active.prestigeCount = val;
  labRefreshAfterEdit();
};

window.labSimulatePrestige = async function() {
  const active = getLabProfile();
  if (!active) return;
  const { events } = simulatePrestige(active);
  labRefreshAfterEdit();
  if (events.length) await processRankEvents(events, active);
};

window.labUnlockAll = function() {
  const active = getLabProfile();
  if (!active) return;
  active.highestStarsEver = Math.max(active.highestStarsEver || 0, PRESTIGE_THRESHOLD);
  labRefreshAfterEdit();
};

window.labResetClimb = function() {
  const active = getLabProfile();
  if (!active) return;
  active.totalStars = 0;
  labRefreshAfterEdit();
};

window.labFullReset = async function() {
  const ok = await appConfirm('Full lab reset? Clears climb, prestige, unlock peak, and style prefs.', 'Test Lab');
  if (!ok) return;
  const active = getLabProfile();
  if (!active) return;
  active.totalStars = 0;
  active.prestigeCount = 0;
  active.highestStarsEver = 0;
  active.unlockedIds = [];
  active.themeId = 'default';
  active.frameId = 'none';
  active.accessoryId = 'none';
  active.seenCertDeans = false;
  labRefreshAfterEdit();
};

function applyLargeTextSetting() {
  if (!state.settings) state.settings = { soundEnabled: false, largeText: false };
  document.body.classList.toggle('large-text', !!state.settings.largeText);
}

function syncSettingsUI() {
  const soundEl = document.getElementById('setting-sound');
  const largeEl = document.getElementById('setting-large-text');
  if (soundEl) soundEl.checked = !!state.settings?.soundEnabled;
  if (largeEl) largeEl.checked = !!state.settings?.largeText;
}

window.toggleSoundEnabled = function(enabled) {
  if (!state.settings) state.settings = {};
  state.settings.soundEnabled = !!enabled;
  saveState(state);
};

window.toggleLargeText = function(enabled) {
  if (!state.settings) state.settings = {};
  state.settings.largeText = !!enabled;
  saveState(state);
  applyLargeTextSetting();
};

function playQuizSound(type) {
  if (!state.settings?.soundEnabled) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    const freqs = { correct: 880, wrong: 330, complete: 660 };
    osc.frequency.value = freqs[type] || 440;
    gain.gain.value = 0.07;
    const dur = type === 'complete' ? 0.25 : 0.12;
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.stop(ctx.currentTime + dur);
  } catch (_) {
    /* fail soft if AudioContext blocked */
  }
}
window.playQuizSound = playQuizSound;

function flashCelebrate(el) {
  if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  el.classList.add('celebrate-pop');
  setTimeout(() => el.classList.remove('celebrate-pop'), 600);
}

/** Grok Voice TTS proxy (scripts/tts-proxy.py) — keeps XAI_API_KEY off the page.
 *  Home-computer web only. Never probe from the App Store / Capacitor build. */
const GROK_TTS_PROXY = 'http://127.0.0.1:8787';
const GROK_VOICE_ID = 'ara';
let grokAudioEl = null;
let grokAudioUrl = null;
let grokAvailable = null; // null = unknown, true/false after probe

function grokVoiceAllowed() {
  if (window.Capacitor?.isNativePlatform?.()) return false;
  if (location.protocol === 'capacitor:' || location.protocol === 'ionic:') return false;
  const host = location.hostname;
  return location.port === '8080' && (host === '127.0.0.1' || host === 'localhost');
}
let speechAbort = false;
/** Bumped whenever a new read-aloud starts or speech is stopped. */
let speechGen = 0;
/** True after a speak() that ran inside a tap. Later interrupts may speak off-tap. */
let speechUnlocked = false;
/** Keep the utterance alive. iOS drops speech if the JS object is garbage-collected. */
let retainedUtterance = null;
/** Options on screen for Read all answers */
let currentQuizOptions = [];

const SPEECH_BUTTONS = '#read-question-btn, #read-answers-btn, .read-answer-btn';
/** Wait after cancel() so iOS does not cancel the utterance we queue next. */
const SPEECH_CANCEL_DELAY_MS = 100;

function releaseSpeechButtons() {
  document.querySelectorAll(SPEECH_BUTTONS).forEach(btn => {
    btn.disabled = false;
    btn.classList.remove('opacity-60');
  });
}

function stopGrokPlayback() {
  if (grokAudioEl) {
    try {
      grokAudioEl.pause();
      grokAudioEl.removeAttribute('src');
      grokAudioEl.load();
    } catch (_) { /* ignore */ }
  }
  if (grokAudioUrl) {
    URL.revokeObjectURL(grokAudioUrl);
    grokAudioUrl = null;
  }
}

/** Read-aloud should play when the ringer is muted. Media volume still applies. */
function usePlaybackAudioSession() {
  try {
    const session = navigator.audioSession;
    if (!session || session.type === 'playback') return;
    session.type = 'playback';
  } catch (_) { /* iOS before 16.4 has no Audio Session API */ }
}

function stopSpeech() {
  speechGen += 1;
  speechAbort = true;
  stopGrokPlayback();
  const synth = window.speechSynthesis;
  // cancel() on an idle synth makes the next iOS speak() a no-op.
  if (synth && (synth.speaking || synth.pending)) synth.cancel();
  retainedUtterance = null;
  releaseSpeechButtons();
}

/** New tap. Does not cancel the synth — that has to stay out of the speak() turn. */
function beginSpeechRequest() {
  speechGen += 1;
  speechAbort = false;
  stopGrokPlayback();
  usePlaybackAudioSession();
  return speechGen;
}

async function probeGrokVoice() {
  if (!grokVoiceAllowed()) {
    grokAvailable = false;
    return false;
  }
  try {
    const res = await fetch(`${GROK_TTS_PROXY}/health`, { method: 'GET' });
    if (!res.ok) {
      grokAvailable = false;
      return false;
    }
    const data = await res.json();
    grokAvailable = !!data.grok;
    return grokAvailable;
  } catch (_) {
    grokAvailable = false;
    return false;
  }
}

async function speakWithGrokVoice(text) {
  const res = await fetch(`${GROK_TTS_PROXY}/tts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text,
      voice_id: GROK_VOICE_ID,
      speed: 0.9,
    }),
  });
  if (!res.ok) throw new Error(`Grok TTS ${res.status}`);
  const blob = await res.blob();
  if (grokAudioUrl) URL.revokeObjectURL(grokAudioUrl);
  grokAudioUrl = URL.createObjectURL(blob);
  if (!grokAudioEl) grokAudioEl = new Audio();
  grokAudioEl.src = grokAudioUrl;
  await grokAudioEl.play();
}

/** Prefer natural-sounding local voices when Grok proxy is offline */
function pickNaturalVoice() {
  if (!window.speechSynthesis) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  if (!voices.length) return null;
  const score = (v) => {
    const n = `${v.name} ${v.lang}`.toLowerCase();
    let s = 0;
    if (v.lang?.toLowerCase().startsWith('en')) s += 10;
    if (v.localService) s += 6;
    if (/samantha|karen|moira|ava|serena|natural|premium|enhanced|neural|google us|microsoft aria|siri/.test(n)) s += 8;
    if (/female|woman|girl/.test(n)) s += 2;
    if (/compact|novelty|bad|robot/.test(n)) s -= 5;
    return s;
  };
  return [...voices].sort((a, b) => score(b) - score(a))[0] || null;
}

function speakWithBrowserVoice(text) {
  const synth = window.speechSynthesis;
  if (!synth) return Promise.reject(new Error('no speechSynthesis'));

  const gen = speechGen;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-US';
  utterance.rate = 0.88;
  utterance.pitch = 1.05;
  utterance.volume = 1;
  const voice = pickNaturalVoice();
  if (voice) utterance.voice = voice;

  return new Promise((resolve, reject) => {
    let settled = false;
    let safety = 0;
    let keepAlive = 0;
    const finish = (err, release) => {
      if (settled) return;
      settled = true;
      clearTimeout(safety);
      clearInterval(keepAlive);
      // Drop the reference only after this utterance has ended. Releasing it
      // early lets iOS garbage-collect speech that is still playing.
      if (release && retainedUtterance === utterance) retainedUtterance = null;
      if (err) reject(err);
      else resolve();
    };

    utterance.onend = () => finish(undefined, true);
    utterance.onerror = (e) => {
      const code = e?.error || 'speech error';
      // Replaced by the next tap, or stopped because the question changed.
      if (code === 'canceled' || code === 'interrupted') finish(undefined, true);
      else finish(new Error(code), true);
    };

    const start = () => {
      if (gen !== speechGen) {
        finish();
        return;
      }
      usePlaybackAudioSession();
      retainedUtterance = utterance;
      // iOS often leaves the synth paused, and speak() then never starts.
      if (synth.paused) synth.resume();
      synth.speak(utterance);
      if (synth.paused) synth.resume();
      keepAlive = setInterval(() => {
        if (settled || gen !== speechGen) {
          clearInterval(keepAlive);
          return;
        }
        if (synth.paused) synth.resume();
      }, 5000);
      setTimeout(() => {
        if (!settled && gen === speechGen && synth.paused) synth.resume();
      }, 50);
    };

    const mode = browserSpeechStartMode({
      speaking: synth.speaking,
      pending: synth.pending,
      unlocked: speechUnlocked,
    });
    if (mode === 'after-cancel') {
      synth.cancel();
      setTimeout(start, SPEECH_CANCEL_DELAY_MS);
    } else {
      start();
      speechUnlocked = true;
    }

    // onend is unreliable on iOS. Unlock the button even if the event never fires.
    safety = setTimeout(() => finish(), Math.min(180000, 8000 + text.length * 120));
  });
}

async function speakText(rawText, { mathContext = false, bibleContext = false } = {}) {
  const spoken = textForSpeech(rawText, {
    mathContext: mathContext || currentSubject === 'math',
    bibleContext: bibleContext || isBibleGrade(currentGrade),
  });
  if (!spoken) return;

  // Device builds must call speak() before the first await. iOS drops the
  // utterance if the tap's call stack has already returned.
  if (!grokVoiceAllowed()) {
    grokAvailable = false;
  } else {
    if (grokAvailable === null) await probeGrokVoice();
    if (grokAvailable) {
      await speakWithGrokVoice(spoken);
      return;
    }
  }
  if (!window.speechSynthesis) {
    throw new Error('no TTS');
  }
  await speakWithBrowserVoice(spoken);
}

async function withSpeechUi(activeBtn, gen, fn) {
  releaseSpeechButtons();
  if (activeBtn) {
    activeBtn.disabled = true;
    activeBtn.classList.add('opacity-60');
  }
  try {
    await fn();
  } finally {
    if (gen === speechGen && activeBtn) {
      activeBtn.disabled = false;
      activeBtn.classList.remove('opacity-60');
    }
  }
}

async function reportSpeechFailure(err, title) {
  console.warn('Read-aloud failed', err);
  await appAlert(
    'Could not read that aloud. Try again, or check device sound.',
    title
  );
}

window.readCurrentQuestion = async function() {
  const text = document.getElementById('quiz-question')?.textContent?.trim();
  if (!text) return;
  const gen = beginSpeechRequest();
  const btn = document.getElementById('read-question-btn');
  await withSpeechUi(btn, gen, async () => {
    try {
      await speakText(text, { mathContext: currentSubject === 'math' });
    } catch (err) {
      if (gen !== speechGen) return;
      await reportSpeechFailure(err, 'Read question');
    }
  });
};

window.readAnswerOption = async function(optionText) {
  if (!optionText) return;
  const gen = beginSpeechRequest();
  try {
    await speakText(String(optionText), { mathContext: currentSubject === 'math' });
  } catch (err) {
    if (gen !== speechGen) return;
    await reportSpeechFailure(err, 'Read answer');
  }
};

window.readAllAnswers = async function() {
  if (!currentQuizOptions.length) return;
  const gen = beginSpeechRequest();
  const btn = document.getElementById('read-answers-btn');
  await withSpeechUi(btn, gen, async () => {
    for (let i = 0; i < currentQuizOptions.length; i++) {
      if (gen !== speechGen || speechAbort) break;
      const opt = currentQuizOptions[i];
      const line = choiceSpeechLabel(i, String(opt));
      try {
        await speakText(line, { mathContext: currentSubject === 'math' });
      } catch (err) {
        if (gen !== speechGen) return;
        await reportSpeechFailure(err, 'Read answers');
        break;
      }
      if (gen !== speechGen || speechAbort) break;
      await new Promise(r => setTimeout(r, 350));
    }
  });
};

// ---------- IN-APP DIALOG (replaces browser alert/confirm) ----------
function showDialog({ title = 'Notice', message = '', confirmLabel = 'OK', cancelLabel = null, prompt = false, placeholder = '' }) {
  return new Promise(resolve => {
    const root = document.getElementById('app-dialog');
    const titleEl = document.getElementById('app-dialog-title');
    const msgEl = document.getElementById('app-dialog-message');
    const okBtn = document.getElementById('app-dialog-ok');
    const cancelBtn = document.getElementById('app-dialog-cancel');
    const closeBtn = document.getElementById('app-dialog-close');
    const inputEl = document.getElementById('app-dialog-input');
    if (!root || !okBtn) {
      if (prompt) resolve(window.prompt(message) ?? null);
      else resolve(cancelLabel ? window.confirm(message) : (window.alert(message), true));
      return;
    }

    titleEl.textContent = title;
    msgEl.textContent = message;
    okBtn.textContent = confirmLabel;
    if (inputEl) {
      if (prompt) {
        inputEl.classList.remove('hidden');
        inputEl.value = '';
        inputEl.placeholder = placeholder || '';
      } else {
        inputEl.classList.add('hidden');
        inputEl.value = '';
      }
    }

    const cleanup = (value) => {
      root.classList.add('hidden');
      root.classList.remove('flex');
      okBtn.onclick = null;
      cancelBtn.onclick = null;
      if (closeBtn) closeBtn.onclick = null;
      if (inputEl) inputEl.onkeydown = null;
      resolve(value);
    };

    if (cancelLabel || prompt) {
      cancelBtn.classList.remove('hidden');
      cancelBtn.textContent = cancelLabel || 'Cancel';
      cancelBtn.onclick = () => cleanup(prompt ? null : false);
    } else {
      cancelBtn.classList.add('hidden');
      cancelBtn.onclick = null;
    }
    okBtn.onclick = () => cleanup(prompt ? (inputEl?.value ?? '') : true);
    if (closeBtn) closeBtn.onclick = () => cleanup(prompt ? null : (cancelLabel ? false : true));
    if (prompt && inputEl) {
      inputEl.onkeydown = (ev) => {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          cleanup(inputEl.value);
        }
      };
    }

    root.classList.remove('hidden');
    root.classList.add('flex');
    if (prompt && inputEl) inputEl.focus();
    else okBtn.focus();
  });
}

function appAlert(message, title = 'Notice') {
  return showDialog({ title, message, confirmLabel: 'OK' });
}

function appConfirm(message, title = 'Please confirm') {
  return showDialog({ title, message, confirmLabel: 'Yes', cancelLabel: 'Cancel' });
}

function appPrompt(message, title = 'Enter') {
  return showDialog({ title, message, confirmLabel: 'Unlock', cancelLabel: 'Cancel', prompt: true });
}

// ---------- PROFILE SYSTEM ----------
function getActiveProfile() {
  return state.profiles.find(p => p.id === state.activeProfileId) || null;
}

/** Re-paint header, theme, and home chrome after a profile mutation. Safe while Manage is open. */
function refreshChrome() {
  applyActiveCosmetics();
  renderProfileBar();
  renderHome();
}

function renderProfileBar() {
  const container = document.getElementById('profile-bar');
  if (!container) return;

  if (visibleProfiles().length === 0) {
    container.innerHTML = `
      <button onclick="openCreateModal()" 
              class="flex items-center gap-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-4 py-2 rounded-2xl font-semibold text-sm transition">
        <i class="fa-solid fa-user-plus"></i>
        <span>Add first learner</span>
      </button>
    `;
    renderCrestProgressMini(null);
    return;
  }

  const active = getActiveProfile();
  if (active) migrateProfileRankFields(active);

  container.innerHTML = `
    <div class="header-profile-row">
      <div class="header-avatar-row">
        ${visibleProfiles().map(p => renderAvatarChip(p, {
          active: p.id === state.activeProfileId,
          onClick: `onclick="switchProfile('${p.id}')"`,
        })).join('')}
      </div>
      <div class="header-learner min-w-0">
        <div class="header-learner-name truncate">${active ? `${active.avatar} ${active.name}` : '—'}</div>
        <div class="header-learner-meta truncate">${active ? `${GRADE_LABELS[active.grade] || ''} · ${rankDisplayName(active)}` : ''}</div>
      </div>
      <button type="button" onclick="openManageModal()"
              class="manage-open-btn"
              title="Manage profiles">
        <i class="fa-solid fa-sliders"></i><span class="manage-open-label"> Manage</span>
      </button>
    </div>
  `;

  const starsEl = document.getElementById('total-stars');
  if (starsEl && active) {
    starsEl.textContent = active.totalStars || 0;
  }
  renderCrestProgressMini(active);
  updateTestLabButton();
}

window.switchProfile = async function(id) {
  if (familyNight) {
    const left = await abortFamilyNight();
    if (!left) return;
  }
  if (quizEngine && quizEngine.phase !== 'done') {
    const left = await abortLiveQuiz();
    if (!left) return;
  }
  state.activeProfileId = id;
  saveState(state);
  currentGrade = null;
  currentSubject = null;
  currentMode = null;
  goHome();
};

// ---------- CREATE / MANAGE PROFILE MODALS ----------
window.openCreateModal = function() {
  selectedGrade = 'prek';
  selectedAvatar = AVATARS[0];

  const gradeContainer = document.getElementById('grade-buttons');
  if (gradeContainer) {
    gradeContainer.innerHTML = Object.entries(GRADE_LABELS).map(([key, label]) => `
      <button onclick="selectGradeForProfile('${key}')" 
              id="grade-btn-${key}"
              class="grade-select-btn px-3 py-2.5 rounded-xl text-sm font-semibold border transition
                     ${key === selectedGrade ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'}">
        ${label}
      </button>
    `).join('');
  }

  const preview = document.getElementById('create-avatar-preview');
  if (preview) preview.textContent = selectedAvatar;

  const nameInput = document.getElementById('new-profile-name');
  if (nameInput) nameInput.value = '';

  const modal = document.getElementById('create-profile-modal');
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }
};

window.closeCreateModal = function() {
  const modal = document.getElementById('create-profile-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
};

window.selectGradeForProfile = function(key) {
  selectedGrade = key;
  document.querySelectorAll('.grade-select-btn').forEach(btn => {
    btn.className = btn.className.replace(/bg-indigo-600 text-white border-indigo-600/g, 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300');
  });
  const activeBtn = document.getElementById(`grade-btn-${key}`);
  if (activeBtn) {
    activeBtn.className = activeBtn.className.replace(/bg-white text-slate-700 border-slate-200 hover:border-indigo-300/g, 'bg-indigo-600 text-white border-indigo-600');
  }
};

/** Shared avatar button grid HTML */
function renderAvatarGrid(activeAvatar, onClickFn, profileId = null, avatarList = null) {
  const list = avatarList || AVATARS;
  // Escape for onclick: emojis are fine in single-quoted JS strings
  return list.map(a => {
    const selected = a === activeAvatar;
    const click = profileId
      ? `${onClickFn}('${profileId}', '${a}')`
      : `${onClickFn}('${a}')`;
    return `
      <button type="button" onclick="${click}"
              class="avatar-select-btn w-11 h-11 rounded-full text-xl flex items-center justify-center border-2 transition
                     ${selected ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-300' : 'border-slate-200 hover:border-indigo-300'}">
        ${a}
      </button>`;
  }).join('');
}

window.selectAvatar = function(avatar) {
  selectedAvatar = avatar;
  const preview = document.getElementById('create-avatar-preview');
  if (preview) preview.textContent = avatar;
  const avatarContainer = document.getElementById('avatar-buttons');
  if (avatarContainer) {
    avatarContainer.innerHTML = renderAvatarGrid(selectedAvatar, 'selectAvatar');
  }
};

let avatarPickerMode = 'create';
let avatarPickerProfileId = null;
let avatarPickerDraft = '🦁';

window.openAvatarPicker = function(mode, profileId = null) {
  avatarPickerMode = mode === 'manage' ? 'manage' : 'create';
  avatarPickerProfileId = profileId;
  const profile = profileId ? state.profiles.find(p => p.id === profileId) : null;
  avatarPickerDraft = avatarPickerMode === 'manage'
    ? (profile?.avatar || '🦁')
    : selectedAvatar;
  const grid = document.getElementById('avatar-picker-grid');
  const list = getAvatarsForProfile(profile || getActiveProfile());
  if (grid) {
    grid.innerHTML = list.map(a => {
      const on = a === avatarPickerDraft;
      return `<button type="button" onclick="draftAvatarPick('${a}')"
        class="w-11 h-11 rounded-full text-xl flex items-center justify-center border-2
               ${on ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-300' : 'border-slate-200'}">${a}</button>`;
    }).join('');
  }
  const modal = document.getElementById('avatar-picker-modal');
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }
};

window.draftAvatarPick = function(avatar) {
  avatarPickerDraft = avatar;
  const grid = document.getElementById('avatar-picker-grid');
  if (!grid) return;
  grid.querySelectorAll('button').forEach(btn => {
    const on = btn.textContent === avatar;
    btn.className = `w-11 h-11 rounded-full text-xl flex items-center justify-center border-2 ${
      on ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-300' : 'border-slate-200'
    }`;
  });
};

window.closeAvatarPicker = function() {
  const modal = document.getElementById('avatar-picker-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
};

window.confirmAvatarPicker = async function() {
  if (avatarPickerMode === 'create') {
    selectAvatar(avatarPickerDraft);
    closeAvatarPicker();
    return;
  }
  const profile = state.profiles.find(p => p.id === avatarPickerProfileId);
  if (!profile) {
    closeAvatarPicker();
    return;
  }
  profile.avatar = avatarPickerDraft;
  saveState(state);
  refreshChrome();
  closeAvatarPicker();
  openManageModal();
};

/** Pick a new avatar while managing an existing profile (before Save). */
window.pickProfileAvatar = function(profileId, avatar) {
  const wrap = document.getElementById(`avatar-grid-${profileId}`);
  const profile = state.profiles.find(p => p.id === profileId);
  if (wrap) {
    wrap.dataset.selectedAvatar = avatar;
    wrap.innerHTML = renderAvatarGrid(avatar, 'pickProfileAvatar', profileId, getAvatarsForProfile(profile));
  }
};

window.saveProfileAvatar = async function(id) {
  const profile = state.profiles.find(p => p.id === id);
  if (!profile) return;
  const wrap = document.getElementById(`avatar-grid-${id}`);
  const avatar = wrap?.dataset?.selectedAvatar || profile.avatar;
  if (avatar === profile.avatar) {
    await appAlert(`${profile.name} already has that avatar.`, 'Avatar');
    return;
  }
  profile.avatar = avatar;
  saveState(state);
  refreshChrome();
  openManageModal();
  await appAlert(`Updated ${profile.name}'s avatar!`, 'Saved');
};

window.submitNewProfile = async function() {
  const nameInput = document.getElementById('new-profile-name');
  const name = nameInput ? nameInput.value.trim() : '';
  if (!name) {
    await appAlert('Please enter a name for the learner.', 'Name needed');
    return;
  }

  const profile = createProfile(name, selectedAvatar, selectedGrade);
  state.profiles.push(profile);
  state.activeProfileId = profile.id;
  saveState(state);
  refreshChrome();
  closeCreateModal();
};

window.openManageModal = function() {
  const list = document.getElementById('profile-list');
  if (!list) return;

  const shown = visibleProfiles();
  if (shown.length === 0) {
    list.innerHTML = `<p class="text-slate-500 text-sm text-center py-4">No learners yet.</p>`;
  } else {
    list.innerHTML = shown.map(p => {
      const isActive = p.id === state.activeProfileId;
      const gradeOptions = Object.entries(GRADE_LABELS).map(([key, label]) => `
        <option value="${key}" ${p.grade === key ? 'selected' : ''}>${label}</option>
      `).join('');
      migrateProfileRankFields(p);
      const crest = rankDisplayName(p);
      const platinum = (p.prestigeCount || 0) > 0 ? ` · ⭐×${p.prestigeCount}` : '';
      const masterTag = p.isMaster ? ' <span class="text-violet-600 text-xs">🧪 Lab</span>' : '';
      const open = expandedProfileId === p.id;
      return `
      <div class="rounded-2xl ${isActive ? 'bg-indigo-50 ring-2 ring-indigo-300' : 'bg-slate-50'}">
        <button type="button" onclick="toggleManageProfile('${p.id}')"
                class="w-full flex items-center gap-3 px-4 py-3 text-left min-h-[52px]">
          <div class="avatar-chip-wrap ${isActive ? 'avatar-chip-active' : ''}">
            <div class="avatar-wrap ${avatarFrameClass(p)}" style="width:2.5rem;height:2.5rem;">
              ${(p.prestigeCount || 0) > 0 ? `<div class="platinum-star-badge">⭐×${p.prestigeCount}</div>` : ''}
              <div class="avatar-frame-inner avatar-circle text-xl shrink-0" style="width:2.5rem;height:2.5rem;background:linear-gradient(135deg,#4F46E5,#7C3AED);">
                ${p.avatar}
              </div>
              ${accessoryBadgeHtml(p)}
            </div>
          </div>
          <div class="min-w-0 flex-1">
            <div class="font-semibold text-slate-800 truncate">
              ${p.name}${masterTag}${isActive ? ' <span class="text-indigo-600 text-xs font-bold">(active now)</span>' : ''}
            </div>
            <div class="text-xs text-slate-500">${p.totalStars || 0} climb stars · ${crest}${platinum}</div>
            <div class="text-[10px] text-slate-400">${GRADE_LABELS[p.grade] || 'Grade not set'}</div>
          </div>
          <i class="fa-solid fa-chevron-${open ? 'up' : 'down'} text-slate-400 text-sm shrink-0"></i>
        </button>
        ${open ? `
        <div class="px-4 pb-3 space-y-3 border-t border-slate-200/70">
        ${!isActive ? `
          <button type="button" onclick="switchProfile('${p.id}'); closeManageModal();"
                  class="w-full text-xs font-semibold text-indigo-600 hover:bg-indigo-100 px-2 py-2 rounded-xl">
            Switch to this learner
          </button>` : ''}
        <div>
          <label class="block text-[11px] font-semibold tracking-wide text-slate-500 mb-1">NAME</label>
          <div class="flex gap-2">
            <input id="name-input-${p.id}" type="text" value="${escapeHtml(p.name)}"
                   class="flex-1 min-w-0 px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
            <button type="button" onclick="saveProfileName('${p.id}')"
                    class="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shrink-0">
              Save name
            </button>
          </div>
        </div>
        <div>
          <label class="block text-[11px] font-semibold tracking-wide text-slate-500 mb-1">AVATAR</label>
          <button type="button" onclick="openAvatarPicker('manage','${p.id}')"
                  class="avatar-open-btn w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border-2 border-slate-200 bg-white">
            <span class="text-2xl leading-none">${p.avatar}</span>
            <span class="text-xs font-semibold text-slate-700">Change avatar</span>
          </button>
          <div id="avatar-grid-${p.id}" data-selected-avatar="${p.avatar}" class="hidden"></div>
        </div>

        ${renderStylePickerHtml(p)}

        <div>
          <label class="block text-[11px] font-semibold tracking-wide text-slate-500 mb-1">GRADE LEVEL</label>
          <select id="grade-select-${p.id}"
                  onchange="saveProfileGrade('${p.id}')"
                  class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-400">
            ${gradeOptions}
          </select>
        </div>

        <div class="flex flex-wrap gap-2">
          <button type="button" onclick="toggleParentSnapshot('${p.id}')"
                  class="w-full px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold">
            <i class="fa-solid fa-chart-simple mr-1"></i> For parents
          </button>
          <div id="parent-snapshot-${p.id}" class="hidden w-full rounded-xl bg-white border border-slate-200 p-3 text-sm text-slate-700 space-y-1">
            ${renderParentSnapshotHtml(p)}
          </div>
          <button type="button" onclick="saveProfileGrade('${p.id}')"
                  class="flex-1 min-w-[7rem] px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold">
            <i class="fa-solid fa-graduation-cap mr-1"></i> Save grade
          </button>
          <button type="button" onclick="resetProfile('${p.id}')"
                  class="flex-1 min-w-[7rem] px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-semibold">
            <i class="fa-solid fa-rotate-left mr-1"></i> Reset stars
          </button>
          <button type="button" onclick="deleteProfile('${p.id}')"
                  class="px-3 py-2 rounded-xl text-red-600 hover:bg-red-50 border border-red-100 text-xs font-semibold">
            Delete
          </button>
        </div>
        </div>` : ''}
      </div>`;
    }).join('');
  }

  const modal = document.getElementById('manage-profiles-modal');
  if (modal) {
    syncSettingsUI();
    updateTestLabButton();
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }
};

window.toggleManageProfile = function(id) {
  expandedProfileId = expandedProfileId === id ? null : id;
  openManageModal();
};

window.closeManageModal = function() {
  const modal = document.getElementById('manage-profiles-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
};

function renderParentSnapshotHtml(profile) {
  const snap = getParentSnapshot(profile);
  snap.crestRank = rankDisplayName(profile);
  const last = snap.lastPlayed;
  let lastPlayedText = '—';
  if (last?.grade && last?.subject) {
    const subj = SUBJECTS.find(s => s.id === last.subject);
    const modeLabel = last.mode === 'test' ? 'Test' : 'Learning';
    const when = last.at ? new Date(last.at).toLocaleDateString() : '';
    lastPlayedText = `${GRADE_LABELS[last.grade] || last.grade} · ${subj?.name || last.subject} · ${modeLabel}${when ? ` · ${when}` : ''}`;
  }
  const avgText = snap.avgAccuracyLast7Days != null ? `${snap.avgAccuracyLast7Days}%` : '—';

  return `
    <div class="text-base font-bold text-slate-800 mb-2">${snap.name}'s progress</div>
    <div><span class="font-semibold">Crest rank:</span> ${snap.crestRank || 'Explorer'}</div>
    <div><span class="font-semibold">Climb stars:</span> ${snap.totalStars}${snap.prestigeCount ? ` · Platinum ×${snap.prestigeCount}` : ''}</div>
    <div><span class="font-semibold">Peak stars (unlocks):</span> ${snap.highestStarsEver ?? snap.totalStars}</div>
    <div><span class="font-semibold">Sessions (7 days):</span> ${snap.sessionsLast7Days}</div>
    <div><span class="font-semibold">Average accuracy (7 days):</span> ${avgText}</div>
    <div><span class="font-semibold">Last played:</span> ${lastPlayedText}</div>
    <div><span class="font-semibold">Above-grade plays (7 days):</span> ${snap.aboveGradeSessionsLast7Days}</div>
    <div><span class="font-semibold">Saved misses to practice:</span> ${snap.missedCount}</div>
    <p class="text-xs text-slate-400 pt-1">All data stays on this device.</p>
  `;
}

window.toggleParentSnapshot = function(id) {
  const panel = document.getElementById(`parent-snapshot-${id}`);
  if (panel) panel.classList.toggle('hidden');
};

window.deleteProfile = async function(id) {
  const profile = state.profiles.find(p => p.id === id);
  if (!profile) return;

  const ok = await appConfirm(
    `Delete "${profile.name}"?\n\nThis cannot be undone.`,
    'Delete learner'
  );
  if (!ok) return;

  state.profiles = state.profiles.filter(p => p.id !== id);
  if (state.lastPlayed) delete state.lastPlayed[id];

  if (state.activeProfileId === id) {
    state.activeProfileId = state.profiles.length > 0 ? state.profiles[0].id : null;
  }

  saveState(state);
  refreshChrome();
  openManageModal();
};

/** Promote / change grade for a new school year (keeps stars unless you reset). */
window.saveProfileName = async function(id) {
  const profile = state.profiles.find(p => p.id === id);
  if (!profile) return;
  const input = document.getElementById(`name-input-${id}`);
  const name = (input?.value || '').trim();
  if (!name) {
    await appAlert('Please type a name.', 'Name');
    if (input) input.value = profile.name;
    return;
  }
  if (name === profile.name) {
    await appAlert(`${profile.name} already has that name.`, 'Name');
    return;
  }
  profile.name = name;
  saveState(state);
  refreshChrome();
  openManageModal();
  await appAlert(`Name updated to ${name}.`, 'Saved');
};

window.saveProfileGrade = async function(id) {
  const profile = state.profiles.find(p => p.id === id);
  if (!profile) return;

  const select = document.getElementById(`grade-select-${id}`);
  if (!select) return;
  const newGrade = select.value;
  if (newGrade === profile.grade) {
    await appAlert(`${profile.name} is already set to ${GRADE_LABELS[newGrade]}.`, 'Grade');
    return;
  }

  const oldLabel = GRADE_LABELS[profile.grade] || profile.grade;
  const newLabel = GRADE_LABELS[newGrade] || newGrade;
  const ok = await appConfirm(
    `Update ${profile.name}'s grade from ${oldLabel} to ${newLabel}?\n\nStars and scores are kept. Use “Reset stars” if you also want a fresh start.`,
    'Change grade'
  );
  if (!ok) {
    select.value = profile.grade;
    return;
  }

  updateProfileGrade(profile, newGrade);
  saveState(state);
  refreshChrome();
  openManageModal();
};

/**
 * Clear stars, personal high scores, streaks, badges, and recent-question memory.
 * Keeps name, avatar, and grade.
 */
window.resetProfile = async function(id) {
  const profile = state.profiles.find(p => p.id === id);
  if (!profile) return;

  const ok = await appConfirm(
    `Reset ${profile.name}'s climb progress?\n\n` +
    `This clears:\n• Climb stars (current ladder)\n• Personal high scores\n• Streaks & badges\n• Recently seen questions\n• Missed-question list\n\n` +
    `Keeps: prestige (platinum ×N), earned cosmetics/unlocks, name, avatar, and grade.\n` +
    `Global Top 10 scores already earned stay on the board.`,
    'Reset progress'
  );
  if (!ok) return;

  resetProfileProgress(profile, { clearPrestige: false });
  if (state.lastPlayed) delete state.lastPlayed[id];
  saveState(state);
  refreshChrome();
  openManageModal();

  const clearPrest = await appConfirm(
    `Also reset prestige and cosmetic unlock peak for ${profile.name}?\n\nThis clears platinum stars and re-locks themes/frames earned from ranks.`,
    'Reset prestige too?'
  );
  if (clearPrest) {
    profile.prestigeCount = 0;
    profile.highestStarsEver = 0;
    profile.unlockedIds = [];
    profile.themeId = 'default';
    profile.frameId = 'none';
    profile.accessoryId = 'none';
    profile.seenCertDeans = false;
    saveState(state);
    refreshChrome();
    openManageModal();
  }
};

// ---------- SCREEN MANAGEMENT ----------
const SCREEN_DEPTH = {
  home: 0,
  grades: 1,
  bible: 1,
  subjects: 2,
  category: 3,
  'mode-select': 4,
  quiz: 5,
  'family-night': 5,
};

let currentScreenId = null;

function showScreen(id) {
  const nextDepth = SCREEN_DEPTH[id] ?? 0;
  const prevDepth = currentScreenId == null ? nextDepth : (SCREEN_DEPTH[currentScreenId] ?? 0);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-screen]').forEach(el => {
    el.classList.add('hidden');
    el.classList.remove('screen-forward-enter', 'screen-back-enter');
  });
  const target = document.getElementById(`${id}-screen`);
  if (target) {
    target.classList.remove('hidden');
    if (!reduced && currentScreenId && id !== currentScreenId) {
      void target.offsetWidth;
      target.classList.add(nextDepth >= prevDepth ? 'screen-forward-enter' : 'screen-back-enter');
    }
    window.scrollTo(0, 0);
  }
  currentScreenId = id;
}

function goHome() {
  currentGrade = null;
  currentSubject = null;
  currentMode = null;
  currentCategory = null;
  showScreen('home');
  try {
    renderHome();
  } catch (err) {
    console.error('renderHome failed after exit', err);
  }
}

window.showHome = async function() {
  if (familyNight) {
    const left = await abortFamilyNight();
    if (!left) return;
  }
  if (quizEngine && quizEngine.phase !== 'done') {
    const left = await abortLiveQuiz();
    if (!left) return;
  }
  goHome();
};

function renderHome() {
  const active = getActiveProfile();
  const welcome = document.getElementById('welcome-message');
  const subtitle = document.getElementById('home-subtitle');

  if (welcome) {
    welcome.textContent = active
      ? `Hi ${active.name}! Ready to learn something new?`
      : 'Welcome! Add a learner to get started.';
  }
  if (subtitle) {
    subtitle.textContent = active
      ? 'Continue, or choose School or Bible.'
      : 'Add a learner, then choose School or Bible.';
  }
  const adultNote = document.getElementById('adult-read-note');
  if (adultNote) {
    const early = active && (active.grade === 'prek' || active.grade === 'grade1');
    adultNote.classList.toggle('hidden', !early);
  }

  // Continue card
  const continueCard = document.getElementById('continue-card');
  const last = active ? getLastPlayed(state, active.id) : null;
  if (continueCard) {
    if (last && last.grade && last.subject) {
      continueCard.classList.remove('hidden');
      const subj = SUBJECTS.find(s => s.id === last.subject);
      const modeLabel = last.mode === 'test' ? 'Test / Game' : (last.mode === 'practice' ? 'Practice' : 'Learning');
      const titleEl = document.getElementById('continue-title');
      const subEl = document.getElementById('continue-subtitle');
      if (isBibleGrade(last.grade)) {
        if (titleEl) titleEl.textContent = `Bible Trivia · ${BIBLE_LEVEL_LABEL[last.subject] || last.subject} · ${modeLabel}`;
        if (subEl) subEl.textContent = 'Same profile';
      } else {
        if (titleEl) titleEl.textContent = `${subj?.name || last.subject} · ${modeLabel}`;
        if (subEl) {
          subEl.textContent = `${GRADE_LABELS[last.grade] || last.grade}${active?.grade && active.grade !== last.grade ? ` · (profile grade: ${GRADE_LABELS[active.grade]})` : ''}`;
        }
      }
    } else {
      continueCard.classList.add('hidden');
    }
  }

  const homePracticeWrap = document.getElementById('home-practice-misses-wrap');
  const homePracticeBtn = document.getElementById('home-practice-misses-btn');
  const missCount = last && active
    ? countMissedFor(active, last.grade, last.subject)
    : 0;
  if (homePracticeWrap && homePracticeBtn) {
    if (missCount > 0 && last?.grade && last?.subject) {
      homePracticeWrap.classList.remove('hidden');
      homePracticeBtn.textContent = `Practice my misses (${missCount})`;
    } else {
      homePracticeWrap.classList.add('hidden');
    }
  }

  const streakEl = document.getElementById('home-streak');
  const questLine = document.getElementById('home-quest-line');
  const toolRow = document.getElementById('home-tool-row');
  if (active) {
    const streakBefore = active.currentStreak || 0;
    const q = ensureDailyQuest(active);
    if ((active.currentStreak || 0) !== streakBefore) saveState(state);
    const boost = streakBoostPerCorrect(active.currentStreak || 0);
    if (streakEl) {
      streakEl.classList.remove('hidden');
      streakEl.textContent = boost
        ? `🔥 ${active.currentStreak || 0}-day streak · +${boost} per correct`
        : `🔥 ${active.currentStreak || 0}-day streak`;
    }
    if (questLine) {
      questLine.classList.remove('hidden');
      questLine.textContent = q.learnDone
        ? (q.practiceDone || missCount === 0 ? 'Today’s quest is done.' : 'Bonus: practice your misses.')
        : 'Play one Learn session today.';
    }
  } else {
    if (streakEl) streakEl.classList.add('hidden');
    if (questLine) questLine.classList.add('hidden');
  }
  if (toolRow) toolRow.classList.toggle('hidden', !active);
  renderHomeBestScore(active);
  renderGradePills();
  paintAccessBanner('access-banner-home');
}

function renderGradePills() {
  const gradeContainer = document.getElementById('grade-selector');
  if (!gradeContainer) return;
  const suggest = getActiveProfile()?.grade;
  gradeContainer.innerHTML = Object.entries(GRADE_LABELS).map(([key, label]) => `
    <button type="button" onclick="selectGrade('${key}')"
            class="grade-pill ${key === suggest ? 'active' : ''}">
      ${label}${key === suggest ? ' · yours' : ''}
    </button>
  `).join('');
}

window.openSchool = function() {
  closeHomeMore();
  showScreen('grades');
  renderGradePills();
};

window.openHomeMore = function() {
  const sheet = document.getElementById('home-more-sheet');
  if (!sheet) return;
  sheet.classList.remove('hidden');
};

window.closeHomeMore = function() {
  const sheet = document.getElementById('home-more-sheet');
  if (sheet) sheet.classList.add('hidden');
};

window.openLockerFromMore = function() {
  closeHomeMore();
  openLockerModal();
};

window.openChaptersFromMore = function() {
  closeHomeMore();
  openChapterMap();
};

window.continueLastPlayed = async function() {
  const active = getActiveProfile();
  if (!active) {
    await appAlert('Add a learner first, then you can continue a session.', 'Almost ready');
    openCreateModal();
    return;
  }
  const last = getLastPlayed(state, active.id);
  if (!last?.grade || !last?.subject) {
    await appAlert('No previous session yet. Choose School or Bible.', 'Continue');
    return;
  }
  currentGrade = last.grade;
  currentSubject = last.subject;
  currentCategory = last.category || 'all';
  if (last.mode === 'practice') {
    await startMissedPractice();
    return;
  }
  currentMode = last.mode === 'test' ? 'test' : 'learn';
  showScreen('mode-select');
  renderModeSelect();
  // Jump straight into the same mode
  if (currentMode === 'test') {
    await startTestMode();
  } else {
    await startLearningMode();
  }
};

window.selectGrade = function(gradeKey) {
  currentGrade = gradeKey;
  showScreen('subjects');
  renderSubjects();
};

function renderSubjects() {
  const title = document.getElementById('subjects-title');
  if (title) title.textContent = GRADE_LABELS[currentGrade] || currentGrade;
  paintAccessBanner('access-banner-subjects');

  const grid = document.getElementById('subjects-grid');
  if (!grid) return;

  grid.innerHTML = SUBJECTS.map(s => `
    <div onclick="selectSubject('${s.id}')"
         class="section-card bg-white border border-slate-100 rounded-3xl p-6 cursor-pointer kid-shadow">
      <div class="w-14 h-14 bg-${s.color}-100 text-${s.color}-600 rounded-2xl flex items-center justify-center mb-5">
        <i class="fa-solid ${s.icon} text-3xl"></i>
      </div>
      <div class="font-bold text-2xl text-slate-800 tracking-tight">${s.name}</div>
      <div class="text-${s.color}-600 font-semibold mt-1 text-sm">Explore • Learn • Play</div>
    </div>
  `).join('');
}

window.selectSubject = async function(subjectId) {
  currentSubject = subjectId;
  currentCategory = null;
  const catalog = categoryCatalog(currentGrade, subjectId);
  if (!catalog) {
    showScreen('mode-select');
    renderModeSelect();
    return;
  }
  const bank = await loadQuestions(currentGrade, subjectId);
  await openCategoryScreen(catalog, bank, {
    title: SUBJECTS.find(s => s.id === subjectId)?.name || subjectId,
    backLabel: 'Subjects',
  });
};

async function openCategoryScreen(catalog, bank, { title, backLabel }) {
  const floor = categoryFloor(currentGrade);
  const ready = catalog.filter(cat => bank.filter(item => itemCategory(item) === cat.id).length >= floor);
  if (!ready.length) {
    showScreen('mode-select');
    renderModeSelect();
    return;
  }
  const grid = document.getElementById('category-grid');
  const titleEl = document.getElementById('category-title');
  const back = document.getElementById('category-back-label');
  if (titleEl) titleEl.textContent = title;
  if (back) back.textContent = backLabel;
  if (grid) {
    const cards = ready.map(cat => `
      <button type="button" class="section-card bg-white border border-slate-100 rounded-3xl p-6 text-left kid-shadow"
              onclick="startCategoryLearn('${cat.id}')">
        <div class="font-bold text-2xl text-slate-800">${cat.name}</div>
        <div class="text-slate-600 text-sm mt-1">${cat.blurb}</div>
        <div class="mt-4 text-indigo-600 font-semibold text-sm">Learn 10</div>
      </button>
    `).join('');
    grid.innerHTML = cards + `
      <button type="button" class="section-card bg-white border-2 border-indigo-200 rounded-3xl p-6 text-left kid-shadow sm:col-span-2"
              onclick="openMixedModes()">
        <div class="font-bold text-2xl text-slate-800">All of them</div>
        <div class="text-slate-600 text-sm mt-1">Learn a mix, or take a test that uses every category.</div>
        <div class="mt-4 text-indigo-600 font-semibold text-sm">Learn 10 or Test 15</div>
      </button>`;
  }
  showScreen('category');
}

window.backFromCategories = function() {
  currentCategory = null;
  if (isBibleGrade(currentGrade)) {
    showScreen('bible');
    renderBibleHub();
    return;
  }
  showScreen('subjects');
  renderSubjects();
};

window.startCategoryLearn = function(categoryId) {
  currentCategory = categoryId;
  startLearningMode();
};

window.openMixedModes = function() {
  currentCategory = 'all';
  showScreen('mode-select');
  renderModeSelect();
};

function renderModeSelect() {
  const title = document.getElementById('mode-title');
  const sub = document.getElementById('mode-subtitle');
  const bible = isBibleGrade(currentGrade);
  if (title) {
    title.textContent = bible
      ? (BIBLE_LEVEL_LABEL[currentSubject] || currentSubject)
      : (SUBJECTS.find(s => s.id === currentSubject)?.name || currentSubject);
  }
  if (sub) sub.textContent = bible ? 'Bible Trivia' : (GRADE_LABELS[currentGrade] || '');
  const back = document.getElementById('mode-back-label');
  if (back) back.textContent = currentCategory ? 'Categories' : (bible ? 'Levels' : 'Subjects');
  const prompt = document.getElementById('mode-prompt');
  if (prompt) {
    prompt.textContent = bible
      ? 'Learn at your pace, or race the clock. References stay on the ESV.'
      : 'How do you want to practice today?';
  }
  const learnBlurb = document.getElementById('mode-learn-blurb');
  const testBlurb = document.getElementById('mode-test-blurb');
  if (learnBlurb) {
    learnBlurb.textContent = bible
      ? '10 questions. No timer. Every answer includes a fun fact and the ESV reference.'
      : '10 questions. No timer. Starts easier and avoids recent repeats.';
  }
  if (testBlurb) {
    testBlurb.textContent = bible
      ? 'Race the clock for 15 questions. Your score stays on the Bible board, not the school Top 10.'
      : 'Race the clock for 15 adaptive questions! Speed + harder questions = more points. Climb the Top 10 vs every learner.';
  }

  const wrap = document.getElementById('mode-practice-misses-wrap');
  const btn = document.getElementById('mode-practice-misses-btn');
  const active = getActiveProfile();
  const count = active ? countMissedFor(active, currentGrade, currentSubject) : 0;
  if (wrap && btn) {
    if (count > 0) {
      wrap.classList.remove('hidden');
      btn.textContent = `Practice my misses (${count})`;
    } else {
      wrap.classList.add('hidden');
    }
  }
}

window.goBackToHome = function() {
  showHome();
};

async function reopenCategoryScreen() {
  const bible = isBibleGrade(currentGrade);
  const catalog = bible ? BIBLE_CATEGORIES : categoryCatalog(currentGrade, currentSubject);
  if (!catalog) return false;
  const bank = bible
    ? await loadBibleQuestions(currentSubject)
    : await loadQuestions(currentGrade, currentSubject);
  const floor = categoryFloor(currentGrade);
  const ready = catalog.some(cat => bank.filter(item => itemCategory(item) === cat.id).length >= floor);
  if (!ready) return false;
  currentCategory = null;
  await openCategoryScreen(catalog, bank, {
    title: bible
      ? (BIBLE_LEVEL_LABEL[currentSubject] || currentSubject)
      : (SUBJECTS.find(s => s.id === currentSubject)?.name || currentSubject),
    backLabel: bible ? 'Levels' : 'Subjects',
  });
  return currentScreenId === 'category';
}

window.goBackToSubjects = async function() {
  if (currentCategory) {
    const opened = await reopenCategoryScreen();
    if (opened) return;
    currentCategory = null;
  }
  if (isBibleGrade(currentGrade)) {
    showScreen('bible');
    renderBibleHub();
    return;
  }
  if (currentGrade) {
    showScreen('subjects');
    renderSubjects();
  } else {
    showHome();
  }
};

window.openBibleHub = function() {
  currentGrade = null;
  currentSubject = null;
  currentMode = null;
  showScreen('bible');
  renderBibleHub();
};

function renderBibleHub() {
  const bestEl = document.getElementById('bible-best');
  const active = getActiveProfile();
  const best = active ? bestBibleTestScore(active) : null;
  if (bestEl) {
    bestEl.textContent = best
      ? `Best Test ${best.score} · ${BIBLE_LEVEL_LABEL[best.level] || best.level}`
      : 'No Bible Test yet';
  }
  const grid = document.getElementById('bible-levels');
  if (!grid) return;
  grid.innerHTML = BIBLE_LEVELS.map(level => `
    <button type="button" onclick="selectBibleLevel('${level.id}')"
            class="section-card bg-white border border-slate-100 rounded-3xl p-6 text-left kid-shadow">
      <div class="w-14 h-14 bg-${level.color}-100 text-${level.color}-600 rounded-2xl flex items-center justify-center mb-4">
        <i class="fa-solid ${level.icon} text-2xl"></i>
      </div>
      <div class="font-bold text-2xl text-slate-800">${level.name}</div>
      <div class="text-slate-600 text-sm mt-1">${level.blurb}</div>
    </button>
  `).join('');
}

window.selectBibleLevel = async function(levelId) {
  currentGrade = 'bible';
  currentSubject = levelId;
  currentCategory = null;
  const bank = await loadBibleQuestions(levelId);
  await openCategoryScreen(BIBLE_CATEGORIES, bank, {
    title: BIBLE_LEVEL_LABEL[levelId] || levelId,
    backLabel: 'Levels',
  });
};

// ---------- QUIZ ENGINE WIRING ----------
window.startLearningMode = async function() {
  currentMode = 'learn';
  await startQuiz('learn');
};

window.startTestMode = async function() {
  currentMode = 'test';
  await startQuiz('test');
};

let quizStartToken = 0;

async function startQuiz(mode, options = {}) {
  const token = ++quizStartToken;
  if (quizEngine) {
    quizEngine.abort();
    quizEngine = null;
  }
  clearInterval(timerInterval);
  stopSpeech();
  const { preferMissedIds = [], missedOnly = false } = options;
  isMissPracticeSession = missedOnly || preferMissedIds.length > 0;
  if (missedOnly) currentCategory = null;
  const gradeAtStart = currentGrade;
  const subjectAtStart = currentSubject;
  const categoryAtStart = currentCategory;
  const screenAtStart = currentScreenId;
  const bible = isBibleGrade(currentGrade);
  let bank = bible
    ? await loadBibleQuestions(currentSubject)
    : await loadQuestions(currentGrade, currentSubject);
  if (token !== quizStartToken) return;
  // The child may have left while the bank was loading. Do not open the quiz
  // or score it under a subject they picked afterward.
  if (
    currentGrade !== gradeAtStart
    || currentSubject !== subjectAtStart
    || currentCategory !== categoryAtStart
    || currentScreenId !== screenAtStart
  ) {
    return;
  }
  if (mode === 'learn' && !missedOnly && currentCategory && currentCategory !== 'all') {
    const scoped = bank.filter(item => itemCategory(item) === currentCategory);
    if (scoped.length) bank = scoped;
  }

  if (!bank || bank.length === 0) {
    await appAlert(
      bible
        ? `No Bible questions are ready for ${BIBLE_LEVEL_LABEL[currentSubject] || 'that level'} yet.`
        : `No questions available yet for ${GRADE_LABELS[currentGrade]} ${currentSubject}.\n\n` +
          `Banks are ready for Kindergarten–6th Grade in Math, Social Studies, Science, Reading, and English.`,
      'Coming soon'
    );
    return;
  }
  if (token !== quizStartToken) return;

  const active = getActiveProfile();
  const recentIds = getRecentQuestionIds(active, currentGrade, currentSubject);
  lastSessionMissed = [];

  // Remember so Home can show Continue next time
  if (active) {
    setLastPlayed(state, active.id, {
      grade: currentGrade,
      subject: currentSubject,
      mode: missedOnly ? 'practice' : mode,
      category: currentCategory || 'all',
    });
    saveState(state);
  }

  // Reset UI
  document.getElementById('quiz-feedback').classList.add('hidden');
  document.getElementById('quiz-next-btn').classList.add('hidden');
  document.getElementById('quiz-score-display').classList.toggle('hidden', mode !== 'test' || missedOnly);
  document.getElementById('quiz-timer-container').classList.toggle('hidden', mode !== 'test' || missedOnly);
  document.getElementById('quiz-mode-label').textContent = missedOnly
    ? 'PRACTICE MY MISSES'
    : (mode === 'learn' ? 'LEARNING MODE' : 'TEST / GAME MODE');
  const contextEl = document.getElementById('quiz-context-label');
  if (contextEl) {
    if (bible) {
      const catName = categoryDisplayName();
      contextEl.textContent = ['Bible Trivia', BIBLE_LEVEL_LABEL[currentSubject] || currentSubject, catName].filter(Boolean).join(' · ');
    } else {
      const gradeName = GRADE_LABELS[currentGrade] || currentGrade || '';
      const subjectName = SUBJECTS.find(s => s.id === currentSubject)?.name || currentSubject || '';
      contextEl.textContent = [gradeName, subjectName, categoryDisplayName()].filter(Boolean).join(' · ');
    }
  }
  document.getElementById('quiz-current-score').textContent = '0';

  showScreen('quiz');

  currentTestTimerMs = active ? getTestTimerMs(active) : 20000;

  // Missed-only: just those questions. Otherwise adaptive 15 from the bank.
  quizEngine = new QuizEngine({
    bank,
    gradeKey: bible ? `bible-${currentSubject}` : currentGrade,
    adaptive: !missedOnly,
    sessionCount: missedOnly
      ? preferMissedIds.length
      : (mode === 'learn' ? LEARN_QUESTION_COUNT : TEST_QUESTION_COUNT),
    recentIds: missedOnly ? [] : recentIds,
    preferMissedIds: missedOnly ? preferMissedIds : [],
    missedOnly,
    mode: missedOnly ? 'learn' : mode,
    timeLimitPerQuestion: currentTestTimerMs,
    onQuestion: (payload) => {
      if (token !== quizStartToken) return;
      handleNewQuestion(payload);
    },
    onAnswer: (payload) => {
      if (token !== quizStartToken) return;
      handleAnswer(payload);
    },
    onComplete: (payload) => {
      if (token !== quizStartToken) return;
      handleQuizComplete(payload);
    },
  });
  if (token !== quizStartToken) {
    quizEngine.abort();
    quizEngine = null;
    return;
  }

  if (missedOnly && (!quizEngine.questions || quizEngine.questions.length === 0)) {
    await appAlert(
      'Those missed questions are no longer in this subject bank. Play Learning or Test again to save new misses.',
      'Practice misses'
    );
    if (token !== quizStartToken) return;
    showHome();
    return;
  }

  quizEngine.start();
}

window.startMissedPractice = async function() {
  const active = getActiveProfile();
  if (!active) {
    await appAlert('Pick a profile first!', 'Practice misses');
    return;
  }

  let grade = currentGrade;
  let subject = currentSubject;
  if (!grade || !subject) {
    const last = getLastPlayed(state, active.id);
    if (last) {
      grade = last.grade;
      subject = last.subject;
    }
  }
  if (!grade || !subject) {
    await appAlert('Choose a grade and subject first!', 'Practice misses');
    return;
  }

  currentGrade = grade;
  currentSubject = subject;
  currentMode = 'learn';

  const missed = getMissedFor(active, grade, subject);
  if (!missed.length) {
    await appAlert(
      'No missed questions saved for this grade and subject yet. Play Learning or Test first!',
      'Practice misses'
    );
    return;
  }

  const preferMissedIds = missed.map(m => m.id);
  await startQuiz('learn', { preferMissedIds, missedOnly: true });
};

window.startMissedPracticeFromHome = async function() {
  const active = getActiveProfile();
  if (!active) {
    await appAlert('Add a learner first!', 'Practice misses');
    return;
  }
  const last = getLastPlayed(state, active.id);
  if (last?.grade && last?.subject) {
    currentGrade = last.grade;
    currentSubject = last.subject;
  }
  await startMissedPractice();
};

function handleNewQuestion(payload) {
  stopSpeech();
  access.presentQuestion(
    quizPresentation(currentGrade, quizChargeKey(quizStartToken, payload.index)),
    () => paintQuizQuestion(payload),
  );
}

function paintQuizQuestion({ question, index, total, mode }) {
  const streakChip = document.getElementById('quiz-streak-chip');
  const active = getActiveProfile();
  const boost = active ? streakBoostPerCorrect(active.currentStreak || 0) : 0;
  if (streakChip) {
    if (boost > 0) {
      streakChip.classList.remove('hidden');
      streakChip.innerHTML = `<span class="streak-chip">🔥 ${active.currentStreak}-day streak · +${boost} per correct</span>`;
    } else {
      streakChip.classList.add('hidden');
      streakChip.innerHTML = '';
    }
  }
  // Progress
  document.getElementById('quiz-progress-text').textContent = `Question ${index + 1} of ${total}`;
  document.getElementById('quiz-progress-bar').style.width = `${((index) / total) * 100}%`;

  // Question text (allow __italic__ examples)
  const map = question.image
    ? `<img src="${question.image}" alt="Simple map" class="quiz-map">`
    : '';
  document.getElementById('quiz-question').innerHTML = map + formatQuizHtml(question.question);

  // Hide previous feedback
  document.getElementById('quiz-feedback').classList.add('hidden');
  document.getElementById('quiz-next-btn').classList.add('hidden');

  // Options or input
  const optionsContainer = document.getElementById('quiz-options');
  const inputContainer = document.getElementById('quiz-input-container');

  if (question.type === 'input') {
    optionsContainer.classList.add('hidden');
    inputContainer.classList.remove('hidden');
    currentQuizOptions = [];
    const readAnswersBtn = document.getElementById('read-answers-btn');
    if (readAnswersBtn) readAnswersBtn.classList.add('hidden');
    document.getElementById('quiz-input').value = '';
    document.getElementById('quiz-input').focus();
  } else {
    inputContainer.classList.add('hidden');
    optionsContainer.classList.remove('hidden');
    // Always shuffle so the correct answer is not stuck in the top row
    const options = shuffle([...(question.options || [])]);
    currentQuizOptions = options.map(o => String(o));
    optionsContainer.innerHTML = options.map((opt) => {
      const safe = formatQuizHtml(opt);
      const encoded = encodeURIComponent(String(opt));
      const spoken = textForSpeech(String(opt), { mathContext: currentSubject === 'math' });
      return `
      <div class="option-row flex items-stretch gap-2">
        <button type="button" data-answer="${encoded}" onclick="submitAnswer(decodeURIComponent(this.dataset.answer))"
                class="option-btn session-action flex-1 text-left px-5 bg-white border border-slate-200 hover:border-indigo-400 rounded-2xl font-semibold text-slate-800">
          ${safe}
        </button>
        <button type="button" class="read-answer-btn shrink-0 w-11 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-2xl bg-indigo-50 hover:bg-indigo-100 text-indigo-600 border border-indigo-100"
                data-answer="${encoded}"
                aria-label="Read answer: ${spoken.replace(/"/g, '')}"
                onclick="event.stopPropagation(); readAnswerOption(decodeURIComponent(this.dataset.answer))">
          <i class="fa-solid fa-volume-high" aria-hidden="true"></i>
        </button>
      </div>`;
    }).join('');

    const readAnswersBtn = document.getElementById('read-answers-btn');
    if (readAnswersBtn) {
      readAnswersBtn.classList.remove('hidden');
      readAnswersBtn.disabled = false;
    }
  }

  // Timer for test mode
  if (mode === 'test') {
    startTimer(currentTestTimerMs);
  }
}

function startTimer(ms) {
  clearInterval(timerInterval);
  const bar = document.getElementById('quiz-timer-bar');
  const text = document.getElementById('quiz-timer-text');
  let remaining = ms;

  bar.style.width = '100%';
  text.textContent = Math.ceil(remaining / 1000) + 's';

  timerInterval = setInterval(() => {
    remaining -= 100;
    const percent = Math.max(0, (remaining / ms) * 100);
    bar.style.width = percent + '%';
    text.textContent = Math.ceil(remaining / 1000) + 's';

    if (remaining <= 0) {
      clearInterval(timerInterval);
    }
  }, 100);
}

window.submitAnswer = function(selected) {
  if (!quizEngine || quizEngine.phase !== 'showing') return;
  clearInterval(timerInterval);
  quizEngine.submit(selected);
};

window.submitInputAnswer = function() {
  const value = document.getElementById('quiz-input').value.trim();
  if (!value) return;
  submitAnswer(value);
};

function renderBibleFact(question, fact, showFact) {
  const factEl = document.getElementById('quiz-fact');
  if (!factEl) return;
  const ref = question?.ref ? String(question.ref) : '';
  if (!showFact && !ref) {
    bibleFactSpeech = '';
    factEl.classList.add('hidden');
    factEl.innerHTML = '';
    return;
  }
  const parts = [];
  if (showFact && fact) parts.push(`<strong>Fun Fact:</strong> ${formatQuizHtml(fact)}`);
  if (ref) parts.push(`<div class="mt-2 font-semibold text-indigo-700">Bible (ESV): ${escapeHtml(ref)}</div>`);
  parts.push('<button type="button" class="mt-3 inline-flex items-center gap-2 px-3 py-2 min-h-[44px] rounded-xl bg-indigo-50 text-indigo-700 text-sm font-semibold" onclick="readBibleFact()">Read this</button>');
  const spokenFact = showFact && fact ? `${fact}. ` : '';
  bibleFactSpeech = `${spokenFact}${ref ? speakBibleReference(ref) : ''}`.trim();
  factEl.innerHTML = parts.join('');
  factEl.classList.remove('hidden');
}

window.readBibleFact = async function() {
  if (!bibleFactSpeech) return;
  const gen = beginSpeechRequest();
  try {
    await speakText(bibleFactSpeech, { bibleContext: true });
  } catch (err) {
    if (gen !== speechGen) return;
    await reportSpeechFailure(err, 'Read aloud');
  }
};

function trimmedQuestionText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function schoolWrongExplanation(question) {
  const why = trimmedQuestionText(question?.wrongFact);
  if (why) return why;
  return trimmedQuestionText(question?.fact);
}

function showSchoolFunFact(factEl, fact) {
  bibleFactSpeech = '';
  const text = trimmedQuestionText(fact);
  if (!text) {
    factEl.innerHTML = '';
    factEl.classList.add('hidden');
    return;
  }
  factEl.innerHTML = `<strong>Fun Fact:</strong> ${formatQuizHtml(text)}`;
  factEl.classList.remove('hidden');
}

function showSchoolWhy(factEl, question) {
  bibleFactSpeech = '';
  const text = schoolWrongExplanation(question);
  if (!text) {
    factEl.innerHTML = '';
    factEl.classList.add('hidden');
    return;
  }
  factEl.innerHTML = `<strong>Why:</strong> ${formatQuizHtml(text)}`;
  factEl.classList.remove('hidden');
}

function handleAnswer({ question, isCorrect, fact, points, score, selected }) {
  noteAnsweredQuestion();
  const feedback = document.getElementById('quiz-feedback');
  const feedbackText = document.getElementById('quiz-feedback-text');
  const factEl = document.getElementById('quiz-fact');
  const nextBtn = document.getElementById('quiz-next-btn');

  feedback.classList.remove('hidden');

  if (isCorrect) {
    const extra = currentMode === 'test' ? Math.max(0, (points || 0) - 100) : 0;
    feedbackText.innerHTML = extra
      ? `<span class="text-emerald-600">Correct! 🎉 +${points}</span><span class="block text-sm font-semibold text-indigo-600 mt-1">Includes +${extra} for speed and challenge.</span>`
      : `<span class="text-emerald-600">Correct! 🎉</span>`;
    flashCelebrate(document.getElementById('quiz-question-card') || feedback);
    playQuizSound('correct');
    if (currentMode === 'test') {
      document.getElementById('quiz-current-score').textContent = score;
    }
  } else if (selected == null) {
    feedbackText.innerHTML = `<span class="text-red-500">Time’s up! The correct answer is <strong>${formatQuizHtml(question.correct)}</strong>.</span>`;
    playQuizSound('wrong');
  } else {
    feedbackText.innerHTML = `<span class="text-red-500">Not quite. The correct answer is <strong>${formatQuizHtml(question.correct)}</strong>.</span>`;
    playQuizSound('wrong');
  }

  if (isBibleGrade(currentGrade)) {
    const showFact = !!(fact && (currentMode === 'learn' || isCorrect));
    renderBibleFact(question, fact, showFact);
  } else if (isCorrect) {
    showSchoolFunFact(factEl, fact);
  } else {
    showSchoolWhy(factEl, question);
  }

  nextBtn.disabled = false;
  nextBtn.classList.remove('hidden');

  // Disable option buttons
  document.querySelectorAll('#quiz-options button').forEach(btn => {
    btn.disabled = true;
    btn.classList.add('opacity-60');
  });
}

window.nextQuestion = function() {
  stopSpeech();
  if (!quizEngine || quizEngine.phase !== 'answered') return;
  const btn = document.getElementById('quiz-next-btn');
  if (btn) {
    btn.disabled = true;
    btn.classList.add('hidden');
  }
  quizEngine.next();
};

function awardSessionStars(active, baseStars, mode, { correctCount = 0, wasPractice = false } = {}) {
  let amount = Math.max(0, baseStars);
  if (mode === 'learn' && active && !wasPractice) {
    amount += getLearnStarBonus(active);
  }
  const boost = active ? streakBoostPerCorrect(active.currentStreak || 0) : 0;
  const streakStars = boost * Math.max(0, correctCount);
  amount += streakStars;
  if (!active || amount <= 0) {
    return { starsEarned: 0, rankEvents: [], streakStars: 0, boost };
  }
  const { events, starsApplied } = applyStarGain(active, amount);
  return { starsEarned: starsApplied, rankEvents: events || [], streakStars, boost };
}

function handleQuizComplete({ score, correctCount, total, accuracy, totalTime, mode, questionIds, answers }) {
  clearInterval(timerInterval);

  const active = getActiveProfile();
  const wasPractice = isMissPracticeSession;
  let leaderboardResult = null;
  let gradeBonusInfo = null;
  let starsEarned = 0;
  let streakStars = 0;
  let streakBoost = 0;

  // Build miss list from this session for review
  lastSessionMissed = [];
  if (Array.isArray(answers) && quizEngine?.questions) {
    const byId = new Map(
      (quizEngine.questions || []).filter(Boolean).map(q => [q.id, q])
    );
    answers.forEach((a) => {
      if (!a || a.correct !== false || !a.id) return;
      const q = byId.get(a.id);
      if (!q) return;
      lastSessionMissed.push({
        id: q.id,
        question: q.question,
        selected: a.selected != null ? a.selected : 'No answer / ran out of time',
        correct: q.correct,
        fact: q.fact || '',
        ref: q.ref || '',
        grade: currentGrade,
        subject: currentSubject,
        at: new Date().toISOString(),
      });
    });
  }

  // Remember this session's questions so the next run feels fresher
  if (active && Array.isArray(questionIds) && questionIds.length) {
    rememberQuestions(active, currentGrade, currentSubject, questionIds, RECENT_MEMORY_SIZE);
  }
  if (active && lastSessionMissed.length) {
    rememberMissedQuestions(active, lastSessionMissed);
  }

  // Clear saved misses this learner just got right (Learn, Test, or practice)
  if (active && Array.isArray(answers) && Array.isArray(active.missedQuestions)) {
    const cleared = new Set(
      answers.filter(a => a && a.correct === true && a.id).map(a => a.id)
    );
    if (cleared.size) {
      active.missedQuestions = active.missedQuestions.filter(m => !cleared.has(m.id));
    }
  }
  isMissPracticeSession = false;

  // Keep Continue fresh
  if (active) {
    setLastPlayed(state, active.id, {
      grade: currentGrade,
      subject: currentSubject,
      mode,
      category: currentCategory || 'all',
    });
  }

  const profileGrade = active ? active.grade : null;
  if (active && profileGrade && currentGrade) {
    gradeBonusInfo = applyAboveGradeScoreBonus(score || 0, profileGrade, currentGrade);
  }

  let rankEvents = [];

  if (mode === 'test') {
    const finalScore = gradeBonusInfo ? gradeBonusInfo.finalScore : score;

    if (active && isBibleGrade(currentGrade)) {
      leaderboardResult = {
        ...recordBibleBest(active, currentSubject, {
          score: finalScore,
          correctCount,
          total,
          accuracy,
          totalTime,
        }),
        bible: true,
        isNewHigh: false,
      };
    } else if (active) {
      leaderboardResult = recordHighScore(state, {
        grade: currentGrade,
        subject: currentSubject,
        profile: active,
        score: finalScore,
        correctCount,
        total,
        accuracy,
        totalTime,
      });
    }

    if (active) {
      const baseStars = Math.floor(correctCount / 2) + aboveGradeStarBonus(profileGrade, currentGrade);
      const awarded = awardSessionStars(active, baseStars, mode, { correctCount, wasPractice });
      starsEarned = awarded.starsEarned;
      rankEvents = awarded.rankEvents;
      streakStars = awarded.streakStars;
      streakBoost = awarded.boost;
    }
    if (active) {
      recordSession(active, {
        grade: currentGrade,
        subject: currentSubject,
        mode,
        correctCount,
        total,
        accuracy,
        score: finalScore,
        starsEarned,
      });
    }
    saveState(state);
    renderProfileBar();
    applyActiveCosmetics();
    showResultsModal({
      mode,
      score: finalScore,
      gradeBonusInfo,
      correctCount,
      total,
      accuracy,
      totalTime,
      leaderboardResult,
      starsEarned,
      missed: lastSessionMissed,
      rankEvents,
      streakStars,
      streakBoost,
    });
    queueRankCelebration(rankEvents, active);
    return;
  }

  // Learning mode – award stars for effort (+ bonus for above-grade content)
  if (active) {
    if (!wasPractice) {
      markDailyLearnComplete(active);
    } else {
      markDailyPracticeComplete(active);
    }
    const baseStars = correctCount + aboveGradeStarBonus(profileGrade, currentGrade);
    const awarded = awardSessionStars(active, baseStars, mode, { correctCount, wasPractice });
    starsEarned = awarded.starsEarned;
    rankEvents = awarded.rankEvents;
    streakStars = awarded.streakStars;
    streakBoost = awarded.boost;
    const extra = takeDailyPracticeBonus(active);
    if (extra > 0) {
      const bonus = applyStarGain(active, extra);
      starsEarned += bonus.starsApplied || extra;
      rankEvents = [...rankEvents, ...(bonus.events || [])];
    }
    recordSession(active, {
      grade: currentGrade,
      subject: currentSubject,
      mode,
      correctCount,
      total,
      accuracy,
      score: null,
      starsEarned,
    });
    saveState(state);
    renderProfileBar();
    applyActiveCosmetics();
  } else {
    saveState(state);
  }

  showResultsModal({
    mode,
    score: null,
    gradeBonusInfo,
    correctCount,
    total,
    accuracy,
    totalTime,
    leaderboardResult: null,
    starsEarned,
    missed: lastSessionMissed,
    rankEvents,
    streakStars,
    streakBoost,
  });
  queueRankCelebration(rankEvents, active);
}

function showResultsModal({
  mode,
  score,
  gradeBonusInfo,
  correctCount,
  total,
  accuracy,
  totalTime,
  leaderboardResult,
  starsEarned,
  missed = [],
  rankEvents = [],
  streakStars = 0,
  streakBoost = 0,
}) {
  const modal = document.getElementById('results-modal');
  if (!modal) {
    appAlert(`Quiz complete!\n\n${correctCount}/${total} correct (${accuracy}%).`).then(() => showHome());
    return;
  }

  const bible = isBibleGrade(currentGrade);
  const subjectName = bible
    ? 'Bible Trivia'
    : (SUBJECTS.find(s => s.id === currentSubject)?.name || currentSubject);
  const gradeName = bible
    ? (BIBLE_LEVEL_LABEL[currentSubject] || currentSubject)
    : (GRADE_LABELS[currentGrade] || currentGrade);
  const active = getActiveProfile();
  const profileGradeName = active ? (GRADE_LABELS[active.grade] || active.grade) : null;

  document.getElementById('results-title').textContent =
    mode === 'test' ? 'Game Over — Great Run!' : 'Learning Complete!';
  document.getElementById('results-subtitle').textContent = bible
    ? `Bible Trivia · ${gradeName}`
    : `${gradeName} · ${subjectName}`;
  document.getElementById('results-summary').textContent =
    `You got ${correctCount} out of ${total} correct (${accuracy}%).`;

  const rankProgressEl = document.getElementById('results-rank-progress');
  if (rankProgressEl && active) {
    const prog = progressToNext(active.totalStars || 0);
    if (prog.isPrestigeDoor) {
      rankProgressEl.textContent = `${prog.need} more climb stars until Hall of Fame prestige`;
    } else if (prog.need > 0) {
      rankProgressEl.textContent = `${prog.need} more stars to ${prog.next.name}`;
    } else {
      rankProgressEl.textContent = `Crest: ${rankDisplayName(active)}`;
    }
    rankProgressEl.classList.remove('hidden');
  } else if (rankProgressEl) {
    rankProgressEl.classList.add('hidden');
  }

  const scoreBlock = document.getElementById('results-score-block');
  const boardBlock = document.getElementById('results-leaderboard-block');

  if (mode === 'test') {
    scoreBlock.classList.remove('hidden');
    document.getElementById('results-final-score').textContent = String(score);
    document.getElementById('results-time').textContent = formatTime(totalTime || 0);

    const breakdown = document.getElementById('results-score-breakdown');
    if (breakdown) {
      if (gradeBonusInfo && gradeBonusInfo.bonusScore > 0) {
        breakdown.classList.remove('hidden');
        breakdown.textContent =
          `Base ${gradeBonusInfo.baseScore} + above-grade bonus ${gradeBonusInfo.bonusScore}`;
      } else {
        breakdown.classList.add('hidden');
        breakdown.textContent = '';
      }
    }

    const badges = [];
    if (!bible && gradeBonusInfo && gradeBonusInfo.levels > 0 && profileGradeName) {
      const pct = Math.round((gradeBonusInfo.multiplier - 1) * 100);
      badges.push(
        `🚀 Above-grade challenge! ${profileGradeName} playing ${gradeName} (+${pct}% score)`
      );
    }
    if (bible) {
      if (leaderboardResult?.isPersonalBest) badges.push('🏆 New Bible best for this level!');
      else if (leaderboardResult?.best) badges.push(`Your best on this level is still ${leaderboardResult.best.score}.`);
      else badges.push('Saved on your Bible board, not the school Top 10.');
    } else if (leaderboardResult?.isPersonalBest) {
      badges.push('🏆 New personal best!');
    }
    if (!bible && leaderboardResult?.isNewHigh) {
      badges.push(`⭐ #${leaderboardResult.rank} on the Top ${LEADERBOARD_SIZE} board!`);
    } else if (!bible && leaderboardResult) {
      badges.push(`Keep practicing to crack the Top ${LEADERBOARD_SIZE}!`);
    }
    if (starsEarned) {
      const perkNote = mode === 'learn' && active && hasUnlock(active, 'perk_learn_star')
        ? ` (+1 Honor Roll perk)`
        : '';
      badges.push(`✨ +${starsEarned} climb stars${perkNote}`);
    }
    if (streakBoost > 0 && streakStars > 0) {
      badges.push(`🔥 ${active?.currentStreak || 0}-day streak · +${streakBoost} per correct (+${streakStars})`);
    }
    document.getElementById('results-badges').innerHTML = badges
      .map(b => `<div class="text-sm font-semibold text-indigo-700">${b}</div>`)
      .join('');

    if (bible) {
      boardBlock.classList.add('hidden');
    } else {
    boardBlock.classList.remove('hidden');

    const board = collectTestBoard(state, { grade: currentGrade, subject: currentSubject });
    const entryId = leaderboardResult?.entry?.id;
    const list = document.getElementById('results-leaderboard');

    if (!board.length) {
      list.innerHTML = `<p class="text-sm text-slate-500 text-center py-3">Finish a Test to post a score. Scores stay on this device.</p>`;
    } else {
      list.innerHTML = board.map((row, i) => {
        const isYou = entryId && row.id === entryId;
        return `
          <div class="flex items-center gap-3 rounded-2xl px-3 py-2.5 ${isYou ? 'bg-indigo-50 ring-2 ring-indigo-300' : 'bg-slate-50'}">
            <div class="w-8 text-center font-bold tabular-nums ${i < 3 ? 'text-amber-500' : 'text-slate-400'}">
              ${i + 1}
            </div>
            <div class="w-9 h-9 rounded-full flex items-center justify-center text-lg"
                 style="background: linear-gradient(135deg, #4F46E5, #7C3AED);">
              ${row.avatar || '⭐'}
            </div>
            <div class="flex-1 min-w-0">
              <div class="font-semibold text-slate-800 truncate">
                ${escapeHtml(row.name || 'Learner')}${isYou ? ' <span class="text-indigo-600 text-xs">(you)</span>' : ''}
              </div>
              <div class="text-xs text-slate-500">${row.correctCount}/${row.total} correct · ${row.accuracy}%</div>
            </div>
            <div class="font-bold text-indigo-600 tabular-nums">${row.score}</div>
          </div>
        `;
      }).join('');
    }
    }
  } else {
    scoreBlock.classList.add('hidden');
    boardBlock.classList.add('hidden');
    const learnBadges = [];
    if (gradeBonusInfo && gradeBonusInfo.levels > 0 && profileGradeName) {
      learnBadges.push(
        `🚀 Above-grade practice! ${profileGradeName} working on ${gradeName}`
      );
    }
    learnBadges.push(
      `✨ +${starsEarned != null ? starsEarned : correctCount} climb stars` +
      (active && hasUnlock(active, 'perk_learn_star') ? ' (+1 Honor Roll perk)' : '') +
      ' for learning!'
    );
    if (streakBoost > 0 && streakStars > 0) {
      learnBadges.push(`🔥 ${active?.currentStreak || 0}-day streak · +${streakBoost} per correct (+${streakStars})`);
    }
    document.getElementById('results-badges').innerHTML = learnBadges
      .map(b => `<div class="text-sm font-semibold text-emerald-600">${b}</div>`)
      .join('');
  }

  // Missed questions review (Learn + Test)
  const missedBlock = document.getElementById('results-missed-block');
  const missedList = document.getElementById('results-missed-list');
  const missedCount = document.getElementById('results-missed-count');
  if (missedBlock && missedList) {
    if (missed && missed.length) {
      missedBlock.classList.remove('hidden');
      if (missedCount) missedCount.textContent = `${missed.length} to review`;
      missedList.innerHTML = missed.map(m => {
        const esc = s => String(s || '')
          .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        const q = esc(m.question);
        const wrong = esc(
          m.selected != null && m.selected !== ''
            ? m.selected
            : 'No answer / ran out of time'
        );
        const right = esc(m.correct);
        const tip = esc(m.fact);
        const refLine = m.ref ? `<div class="missed-tip">Bible (ESV): ${esc(m.ref)}</div>` : '';
        return `
          <div class="missed-card">
            <div class="missed-q">${q}</div>
            <div class="missed-wrong">Your answer: ${wrong}</div>
            <div class="missed-a">Correct answer: ${right}</div>
            ${tip ? `<div class="missed-tip">${tip}</div>` : ''}
            ${refLine}
          </div>`;
      }).join('');
    } else {
      missedBlock.classList.add('hidden');
      missedList.innerHTML = '';
      if (missedCount) missedCount.textContent = '';
    }
  }

  const practiceBtn = document.getElementById('practice-missed-btn');
  if (practiceBtn) {
    const savedMisses = active
      ? countMissedFor(active, currentGrade, currentSubject)
      : 0;
    const canPractice = (missed && missed.length > 0) || savedMisses > 0;
    practiceBtn.classList.toggle('hidden', !canPractice);
  }

  modal.classList.remove('hidden');
  modal.classList.add('flex');

  playQuizSound('complete');
  const celebrateEl = document.getElementById('results-celebrate');
  if (celebrateEl) {
    celebrateEl.classList.remove('star-burst');
    void celebrateEl.offsetWidth;
    celebrateEl.classList.add('star-burst');
  }
  offerReviewAtBreak();
}

window.closeResultsModal = async function() {
  const modal = document.getElementById('results-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
  quizEngine = null;
  lastSessionMissed = [];
  await flushPendingRankCelebrations();
  showHome();
};

window.startMissedPracticeFromResults = async function() {
  const modal = document.getElementById('results-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
  quizEngine = null;
  lastSessionMissed = [];
  await flushPendingRankCelebrations();
  await startMissedPractice();
};

async function abortLiveQuiz() {
  if (!quizEngine || quizEngine.phase === 'done') {
    quizEngine = null;
    return true;
  }
  clearInterval(timerInterval);
  const remaining = quizEngine.phase === 'showing' && quizEngine.questionStart
    ? Math.max(0, (quizEngine.timeLimit || 0) - (Date.now() - quizEngine.questionStart))
    : 0;
  if (quizEngine.timerId) {
    clearTimeout(quizEngine.timerId);
    quizEngine.timerId = null;
  }
  const ok = await appConfirm(
    'Exit this quiz?\n\nYour progress on this run will be lost.',
    'Exit quiz'
  );
  if (!ok) {
    if (quizEngine && quizEngine.phase === 'showing' && currentMode === 'test') {
      if (remaining <= 0) {
        quizEngine.submit(null);
      } else {
        quizEngine.timerId = setTimeout(() => quizEngine.submit(null), remaining);
        startTimer(remaining);
      }
    }
    return false;
  }
  try { stopSpeech(); } catch (_) { /* never block exit */ }
  try { quizEngine.abort(); } catch (_) { /* never block exit */ }
  quizEngine = null;
  lastSessionMissed = [];
  clearInterval(timerInterval);
  return true;
}

window.exitQuiz = async function() {
  try {
    const left = await abortLiveQuiz();
    if (left) goHome();
  } catch (err) {
    console.error('exitQuiz failed', err);
    quizEngine = null;
    lastSessionMissed = [];
    clearInterval(timerInterval);
    goHome();
  }
};

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Safe HTML for quiz text. `__The Giver__` becomes a real italic title kids can see. */
function formatQuizHtml(s) {
  return escapeHtml(s).replace(/__([^_]+?)__/g, '<em class="quiz-italic">$1</em>');
}

window.openFamilyNightSetup = function() {
  const modal = document.getElementById('family-night-modal');
  if (!modal) return;
  const gradeSel = document.getElementById('family-night-grade');
  const subSel = document.getElementById('family-night-subject');
  const playersEl = document.getElementById('family-night-players');
  const active = getActiveProfile();
  if (gradeSel) {
    gradeSel.innerHTML = Object.entries(GRADE_LABELS)
      .map(([k, lab]) => `<option value="${k}" ${active?.grade === k ? 'selected' : ''}>${lab}</option>`)
      .join('');
  }
  if (subSel) {
    subSel.innerHTML = [
      '<option value="mixed">Family potluck (mixed subjects)</option>',
      ...SUBJECTS.map(s => `<option value="${s.id}">${s.name}</option>`),
    ].join('');
  }
  if (playersEl) {
    if (!state.profiles.length) {
      playersEl.innerHTML = '<p class="text-sm text-slate-500">Add learners first, then come back.</p>';
    } else {
      const kids = state.profiles.filter(p => !p.isMaster);
      playersEl.innerHTML = kids.map(p => `
        <button type="button" class="family-player-chip is-on" data-family-id="${p.id}" onclick="toggleFamilyPlayer(this)">
          ${p.avatar} ${escapeHtml(p.name)}
        </button>`).join('');
    }
  }
  document.querySelectorAll('#family-night-guests .family-player-chip').forEach(btn => {
    btn.classList.remove('is-on');
  });
  renderFamilyNightBoard();
  modal.classList.remove('hidden');
  modal.classList.add('flex');
};

function renderFamilyNightBoard() {
  const wrap = document.getElementById('family-night-board-wrap');
  const el = document.getElementById('family-night-board');
  if (!wrap || !el) return;
  const board = getFamilyNightBoard(state);
  if (!board.length) {
    wrap.classList.add('hidden');
    el.innerHTML = '';
    return;
  }
  wrap.classList.remove('hidden');
  el.innerHTML = board.map((row, i) => {
    const when = row.date ? new Date(row.date).toLocaleDateString() : '';
    return `<div class="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2">
      <span class="w-5 font-bold text-amber-500">${i + 1}</span>
      <span>${row.winnerAvatar || '🏆'}</span>
      <span class="flex-1 font-semibold text-slate-800 truncate">${escapeHtml(row.winnerName)}</span>
      <span class="tabular-nums font-bold text-indigo-600">${row.winnerScore}</span>
      <span class="text-[10px] text-slate-400">${when}</span>
    </div>`;
  }).join('');
}

window.resetFamilyNightScores = async function() {
  const ok = await appConfirm(
    'Reset Family Quiz Night high scores?\n\nThis clears the family board only — learner stars stay.',
    'Reset scores'
  );
  if (!ok) return;
  resetFamilyNightBoard(state);
  saveState(state);
  renderFamilyNightBoard();
};

window.closeFamilyNightSetup = function() {
  const modal = document.getElementById('family-night-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
};

window.toggleFamilyPlayer = function(btn) {
  if (!btn) return;
  btn.classList.toggle('is-on');
};

window.startFamilyNight = async function() {
  const grade = document.getElementById('family-night-grade')?.value || 'prek';
  const subject = document.getElementById('family-night-subject')?.value || 'mixed';
  const selected = [...document.querySelectorAll('#family-night-players .family-player-chip.is-on')]
    .map(el => el.dataset.familyId)
    .filter(Boolean);
  const players = [];
  for (const id of selected) {
    const p = state.profiles.find(x => x.id === id);
    if (p) players.push({ id: p.id, name: p.name, avatar: p.avatar, isVisitor: false, score: 0, correct: 0 });
  }
  document.querySelectorAll('#family-night-guests .family-player-chip.is-on').forEach(btn => {
    players.push(createGuestPlayer(btn.dataset.guest || 'visitor'));
  });
  if (players.length < 1) {
    await appAlert('Pick at least one player.', 'Family Quiz Night');
    return;
  }
  const questions = await buildFamilyNightDeck(grade, subject);
  if (!questions.length) {
    await appAlert('Could not load questions for that grade.', 'Family Quiz Night');
    return;
  }
  familyNight = {
    nightId: nextFamilyNightId(),
    grade,
    subject,
    players: players.map(p => ({ ...p, score: 0, correct: 0, timeMs: 0 })),
    questions,
    playerIndex: 0,
    qIndex: 0,
    remainingMs: FAMILY_NIGHT_TIMER_MS,
    locked: false,
  };
  closeFamilyNightSetup();
  showScreen('family-night');
  showFamilyNightHandoff();
};

function familyNightEls() {
  return {
    handoff: document.getElementById('family-night-handoff'),
    play: document.getElementById('family-night-play'),
    results: document.getElementById('family-night-results'),
  };
}

function familyNightDeck(player) {
  if (player && Array.isArray(player.questions) && player.questions.length) return player.questions;
  return familyNight?.questions || [];
}

function showFamilyNightHandoff() {
  if (!familyNight) return;
  clearInterval(timerInterval);
  const { handoff, play, results } = familyNightEls();
  if (play) play.classList.add('hidden');
  if (results) results.classList.add('hidden');
  if (handoff) handoff.classList.remove('hidden');
  const player = familyNight.players[familyNight.playerIndex];
  const deck = familyNightDeck(player);
  const next = familyNight.players[familyNight.playerIndex + 1];
  const av = document.getElementById('family-night-handoff-avatar');
  const title = document.getElementById('family-night-handoff-title');
  const copy = document.getElementById('family-night-handoff-copy');
  const prog = document.getElementById('family-night-progress');
  const kicker = document.getElementById('family-night-kicker');
  if (kicker) kicker.textContent = familyNight.kind === 'bible' ? 'PARENTS VS KIDS' : 'FAMILY QUIZ NIGHT';
  if (av) av.textContent = player.avatar;
  if (title) title.textContent = `${player.name} plays next`;
  if (copy) {
    const levelNote = familyNight.kind === 'bible' && player.levelLabel
      ? ` ${player.levelLabel} questions.`
      : '';
    const lead = `${player.name} answers all ${deck.length} questions on the timer.${levelNote} `;
    const lookAway = next
      ? `Everyone else look away, then pass the device to ${next.name}.`
      : 'Everyone else look away.';
    copy.replaceChildren();
    copy.append(document.createTextNode(lead));
    const look = document.createElement('span');
    look.className = 'family-night-look-away';
    look.textContent = lookAway;
    copy.append(look);
  }
  if (prog) prog.textContent = `Player ${familyNight.playerIndex + 1} of ${familyNight.players.length}`;
}

window.beginFamilyNightRound = function() {
  if (!familyNight) return;
  if (!familyNight.holdQuestion) familyNight.qIndex = 0;
  familyNight.holdQuestion = false;
  familyNight.locked = false;
  const { handoff, play, results } = familyNightEls();
  if (handoff) handoff.classList.add('hidden');
  if (results) results.classList.add('hidden');
  if (play) play.classList.remove('hidden');
  renderFamilyNightQuestion();
};

function renderFamilyNightQuestion() {
  if (!familyNight) return;
  const player = familyNight.players[familyNight.playerIndex];
  const deck = familyNightDeck(player);
  const q = deck[familyNight.qIndex];
  if (!q) {
    advanceFamilyNightQuestion();
    return;
  }
  access.presentQuestion(
    familyPresentation(
      familyNight.kind,
      familyChargeKey(familyNight.nightId, familyNight.playerIndex, familyNight.qIndex),
    ),
    () => paintFamilyNightQuestion(q, player),
  );
}

function paintFamilyNightQuestion(q, player) {
  if (!familyNight) return;
  familyNight.waitingForAccess = false;
  familyNight.holdQuestion = false;
  const deck = familyNightDeck(player);
  const prog = document.getElementById('family-night-progress');
  const turnEl = document.getElementById('family-night-turn');
  const qEl = document.getElementById('family-night-q');
  const choices = document.getElementById('family-night-choices');
  const reveal = document.getElementById('family-night-reveal');
  const scores = document.getElementById('family-night-scores');
  familyNight.locked = false;
  familyNight.remainingMs = FAMILY_NIGHT_TIMER_MS;
  if (prog) {
    prog.textContent = `${player.name} · Question ${familyNight.qIndex + 1} of ${deck.length}`;
  }
  if (turnEl) turnEl.textContent = `${player.avatar} ${player.name} — go!`;
  if (qEl) {
    const map = q.image
      ? `<img src="${q.image}" alt="Simple map" class="quiz-map">`
      : '';
    const text = familyNight.kind === 'bible'
      ? formatQuizHtml(q.question || '')
      : formatQuizHtml(questionWithSubject(q));
    qEl.innerHTML = map + text;
  }
  if (reveal) {
    reveal.classList.add('hidden');
    reveal.innerHTML = '';
  }
  if (choices) {
    choices.classList.remove('hidden');
    const opts = shuffleChoices(q);
    choices.innerHTML = opts.map(opt => {
      const encoded = encodeURIComponent(String(opt));
      return `<button type="button" class="session-action w-full text-left px-4 rounded-2xl border-2 border-slate-200 bg-white font-semibold hover:border-indigo-300"
        data-answer="${encoded}"
        onclick="submitFamilyNightAnswer(decodeURIComponent(this.dataset.answer))">${formatQuizHtml(String(opt))}</button>`;
    }).join('');
  }
  if (scores) {
    scores.textContent = familyNight.players.map(p => `${p.avatar} ${p.name}: ${p.score}`).join(' · ');
  }
  startFamilyNightTimer();
}

function startFamilyNightTimer(fromMs) {
  clearInterval(timerInterval);
  if (!familyNight) return;
  const bar = document.getElementById('family-night-timer-bar');
  const text = document.getElementById('family-night-timer-text');
  const limit = FAMILY_NIGHT_TIMER_MS;
  const startRemaining = fromMs != null ? Math.max(0, fromMs) : limit;
  familyNight.remainingMs = startRemaining;
  if (bar) bar.style.width = `${(startRemaining / limit) * 100}%`;
  if (text) text.textContent = `${Math.ceil(startRemaining / 1000)}s`;
  if (startRemaining <= 0) {
    submitFamilyNightAnswer(null);
    return;
  }
  const started = Date.now();
  timerInterval = setInterval(() => {
    if (!familyNight) {
      clearInterval(timerInterval);
      return;
    }
    const remaining = Math.max(0, startRemaining - (Date.now() - started));
    familyNight.remainingMs = remaining;
    if (bar) bar.style.width = `${(remaining / limit) * 100}%`;
    if (text) text.textContent = `${Math.ceil(remaining / 1000)}s`;
    if (remaining <= 0) {
      clearInterval(timerInterval);
      submitFamilyNightAnswer(null);
    }
  }, 100);
}

window.submitFamilyNightAnswer = function(choice) {
  if (!familyNight || familyNight.locked) return;
  familyNight.locked = true;
  clearInterval(timerInterval);
  const player = familyNight.players[familyNight.playerIndex];
  const deck = familyNightDeck(player);
  const q = deck[familyNight.qIndex];
  if (!q) return;
  noteAnsweredQuestion();
  const leftover = familyNight.remainingMs ?? 0;
  player.timeMs = (player.timeMs || 0) + (FAMILY_NIGHT_TIMER_MS - leftover);
  const ok = choice != null && answersMatch(choice, q.correct, q);
  const { points } = scoreFamilyAnswer(ok, leftover);
  if (ok) {
    player.score += points;
    player.correct += 1;
  }
  const choices = document.getElementById('family-night-choices');
  const reveal = document.getElementById('family-night-reveal');
  if (choices) choices.classList.add('hidden');
  if (reveal) {
    reveal.classList.remove('hidden');
    const head = ok
      ? `<div class="font-bold text-emerald-700">Yes! +${points} points</div>`
      : `<div class="font-bold text-rose-700">${choice == null ? 'Time’s up!' : 'Not this time.'}</div>`;
    const correctLine = `<div class="text-sm text-slate-600 mt-1">Correct: ${escapeHtml(String(q.correct))}</div>`;
    const nextButton = '<button type="button" class="session-action mt-3 w-full rounded-xl bg-indigo-600 text-white font-semibold" onclick="advanceFamilyNightQuestion()">Next</button>';
    if (familyNight.kind === 'bible') {
      const fact = q.fact ? `<div class="text-sm text-slate-700 mt-2">${escapeHtml(String(q.fact))}</div>` : '';
      const ref = q.ref ? `<div class="text-sm font-semibold text-indigo-700 mt-2">Bible (ESV): ${escapeHtml(String(q.ref))}</div>` : '';
      reveal.innerHTML = `${head}${correctLine}${fact}${ref}${nextButton}`;
    } else if (!ok) {
      const why = schoolWrongExplanation(q);
      const whyHtml = why
        ? `<div class="text-sm text-slate-700 mt-2"><strong>Why:</strong> ${formatQuizHtml(why)}</div>`
        : '';
      reveal.innerHTML = `${head}${correctLine}${whyHtml}${nextButton}`;
    } else {
      reveal.innerHTML = `${head}${correctLine}`;
    }
  }
  if (familyNight.kind === 'bible' || (!ok && reveal)) return;
  if (familyNight.advanceTimer) clearTimeout(familyNight.advanceTimer);
  familyNight.advanceTimer = setTimeout(() => advanceFamilyNightQuestion(), 850);
};

function advanceFamilyNightQuestion() {
  if (!familyNight || familyNight.advancing || familyNight.waitingForAccess) return;
  familyNight.advancing = true;
  const night = familyNight;
  try {
    if (night.advanceTimer) {
      clearTimeout(night.advanceTimer);
      night.advanceTimer = null;
    }
    const player = night.players[night.playerIndex];
    const deck = familyNightDeck(player);
    night.qIndex += 1;
    if (night.qIndex < deck.length) {
      renderFamilyNightQuestion();
      return;
    }
    night.playerIndex += 1;
    if (night.playerIndex < night.players.length) {
      showFamilyNightHandoff();
      return;
    }
    finishFamilyNight();
  } finally {
    setTimeout(() => {
      if (familyNight === night) night.advancing = false;
    }, 0);
  }
}
window.advanceFamilyNightQuestion = advanceFamilyNightQuestion;

function finishFamilyNight() {
  if (!familyNight) return;
  clearInterval(timerInterval);
  const ranked = scoreFamilyNight(familyNight.players);
  const winner = ranked[0];
  recordFamilyNightScore(state, familyNight, {
    boardKey: familyNight.kind === 'bible' ? 'bibleNightBoard' : 'familyNightBoard',
  });
  if (familyNight.kind === 'bible') {
    const active = getActiveProfile();
    const played = familyNight.players.find(p => active && p.id === active.id);
    if (active && played) {
      const boost = streakBoostPerCorrect(active.currentStreak || 0);
      const extra = (played.correct || 0) + boost * (played.correct || 0);
      if (extra > 0) applyStarGain(active, extra);
    }
  } else {
    for (const p of familyNight.players) {
      if (p.isVisitor) continue;
      const profile = state.profiles.find(x => x.id === p.id);
      if (!profile) continue;
      const boost = streakBoostPerCorrect(profile.currentStreak || 0);
      const extra = (p.correct || 0) + boost * (p.correct || 0);
      if (extra > 0) applyStarGain(profile, extra);
    }
  }
  saveState(state);
  renderProfileBar();
  const { handoff, play, results } = familyNightEls();
  if (handoff) handoff.classList.add('hidden');
  if (play) play.classList.add('hidden');
  if (results) results.classList.remove('hidden');
  const wAv = document.getElementById('family-night-winner-avatar');
  const wName = document.getElementById('family-night-winner-name');
  const wScore = document.getElementById('family-night-winner-score');
  const boardEl = document.getElementById('family-night-final-board');
  const confetti = document.getElementById('family-night-confetti');
  if (wAv) wAv.textContent = winner?.avatar || '🏆';
  if (wName) wName.textContent = winner?.name || 'Winner';
  if (wScore) wScore.textContent = `${winner?.score || 0} points · ${winner?.correct || 0} correct`;
  const doneBtn = document.getElementById('family-night-done-btn');
  if (doneBtn) doneBtn.textContent = familyNight.kind === 'bible' ? 'Back to Bible Trivia' : 'Back to Home';
  if (boardEl) {
    boardEl.innerHTML = ranked.map((p, i) => `
      <div class="flex items-center gap-3 rounded-2xl px-4 py-3 ${i === 0 ? 'bg-amber-50 ring-2 ring-amber-300' : 'bg-slate-50'}">
        <div class="w-7 font-bold ${i === 0 ? 'text-amber-500' : 'text-slate-400'}">${i + 1}</div>
        <div class="text-2xl">${p.avatar}</div>
        <div class="flex-1 font-semibold text-slate-800">${escapeHtml(p.name)}</div>
        <div class="text-right">
          <div class="font-bold text-indigo-700 tabular-nums">${p.score}</div>
          <div class="text-[10px] text-slate-400">${p.correct}/${familyNightDeck(p).length} right</div>
        </div>
      </div>`).join('');
  }
  if (confetti) {
    confetti.classList.remove('active');
    void confetti.offsetWidth;
    confetti.classList.add('active');
  }
  if (typeof playQuizSound === 'function') playQuizSound('complete');
  offerReviewAtBreak();
}

window.closeFamilyNightResults = function() {
  const backToBible = familyNight?.kind === 'bible';
  familyNight = null;
  if (backToBible) {
    showScreen('bible');
    renderBibleHub();
    return;
  }
  goHome();
};

/** Pause the night, ask, then tear down without saving. Returns true if the night ended. */
async function abortFamilyNight() {
  if (!familyNight) return true;
  const results = document.getElementById('family-night-results');
  if (results && !results.classList.contains('hidden')) {
    familyNight = null;
    return true;
  }
  const savedRemaining = familyNight.remainingMs;
  const wasLocked = familyNight.locked;
  clearInterval(timerInterval);
  if (familyNight.advanceTimer) {
    clearTimeout(familyNight.advanceTimer);
    familyNight.advanceTimer = null;
  }
  const nightName = familyNight?.kind === 'bible' ? 'Parents vs Kids' : 'Family Quiz Night';
  const ok = await appConfirm(`Stop ${nightName}? This round will not be saved.`, 'Stop');
  if (!ok) {
    if (!familyNight) return true;
    // School Family Quiz Night moves on by itself. Parents vs Kids waits for Next,
    // so cancelling Exit must not skip the question they were reading.
    if (wasLocked && familyNight.kind !== 'bible') {
      familyNight.advanceTimer = setTimeout(() => advanceFamilyNightQuestion(), 400);
    } else if (!wasLocked) {
      startFamilyNightTimer(savedRemaining);
    }
    return false;
  }
  familyNight = null;
  return true;
}

window.exitFamilyNight = async function() {
  const left = await abortFamilyNight();
  if (left) goHome();
};

function bibleNightMode() {
  const picked = document.querySelector('input[name="bible-night-mode"]:checked');
  return picked?.value === 'shared' ? 'shared' : 'split';
}

window.renderBibleNightOptions = function() {
  const split = document.getElementById('bible-night-split');
  const shared = document.getElementById('bible-night-shared');
  const isShared = bibleNightMode() === 'shared';
  if (split) split.classList.toggle('hidden', isShared);
  if (shared) shared.classList.toggle('hidden', !isShared);
};

window.toggleBibleRole = function(btn) {
  if (!btn) return;
  const next = btn.dataset.role === 'parent' ? 'kid' : 'parent';
  btn.dataset.role = next;
  btn.textContent = next === 'parent' ? 'Parent' : 'Kid';
};

function bibleRoleButton(row) {
  return row?.querySelector('.bible-role');
}

window.openBibleNightSetup = function() {
  const modal = document.getElementById('bible-night-modal');
  if (!modal) return;
  const playersEl = document.getElementById('bible-night-players');
  if (playersEl) {
    const kids = (state.profiles || []).filter(p => !p.isMaster);
    playersEl.innerHTML = kids.length
      ? kids.map(p => `
        <div class="bible-player-row">
          <button type="button" class="family-player-chip is-on" data-bible-player="${p.id}" onclick="toggleFamilyPlayer(this)">
            ${p.avatar} ${escapeHtml(p.name)}
          </button>
          <button type="button" class="bible-role" data-role="kid" onclick="toggleBibleRole(this)">Kid</button>
        </div>`).join('')
      : '<p class="text-sm text-slate-500">No saved learners yet. Add a guest below, or add a profile first.</p>';
  }
  document.querySelectorAll('#bible-night-guests .family-player-chip').forEach(btn => btn.classList.remove('is-on'));
  document.querySelectorAll('#bible-night-guests .bible-role').forEach(btn => {
    const guest = btn.parentElement?.querySelector('[data-guest]')?.dataset.guest;
    const role = guest === 'visitor' ? 'kid' : 'parent';
    btn.dataset.role = role;
    btn.textContent = role === 'parent' ? 'Parent' : 'Kid';
  });
  const splitRadio = document.querySelector('input[name="bible-night-mode"][value="split"]');
  if (splitRadio) splitRadio.checked = true;
  renderBibleNightOptions();
  renderBibleNightBoard();
  modal.classList.remove('hidden');
  modal.classList.add('flex');
};

function renderBibleNightBoard() {
  const wrap = document.getElementById('bible-night-board-wrap');
  const el = document.getElementById('bible-night-board');
  if (!wrap || !el) return;
  const board = getFamilyNightBoard(state, 'bibleNightBoard');
  if (!board.length) {
    wrap.classList.add('hidden');
    el.innerHTML = '';
    return;
  }
  wrap.classList.remove('hidden');
  el.innerHTML = board.map((row, i) => {
    const when = row.date ? new Date(row.date).toLocaleDateString() : '';
    return `<div class="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2">
      <span class="w-5 font-bold text-amber-500">${i + 1}</span>
      <span>${row.winnerAvatar || '🏆'}</span>
      <span class="flex-1 font-semibold text-slate-800 truncate">${escapeHtml(row.winnerName)}</span>
      <span class="tabular-nums font-bold text-indigo-600">${row.winnerScore}</span>
      <span class="text-[10px] text-slate-400">${when}</span>
    </div>`;
  }).join('');
}

window.resetBibleNightScores = async function() {
  const ok = await appConfirm(
    'Reset Parents vs Kids high scores?\n\nLearner stars stay. The school Top 10 is not affected.',
    'Reset scores'
  );
  if (!ok) return;
  resetFamilyNightBoard(state, 'bibleNightBoard');
  saveState(state);
  renderBibleNightBoard();
};

window.closeBibleNightSetup = function() {
  const modal = document.getElementById('bible-night-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
};

window.startBibleNight = async function() {
  const mode = bibleNightMode();
  const kidLevel = document.getElementById('bible-night-kid-level')?.value || 'kids';
  const parentLevel = document.getElementById('bible-night-parent-level')?.value || 'hard';
  const sharedLevel = document.getElementById('bible-night-shared-level')?.value || 'easy';
  const players = [];
  document.querySelectorAll('#bible-night-players .bible-player-row').forEach(row => {
    const chip = row.querySelector('[data-bible-player]');
    if (!chip?.classList.contains('is-on')) return;
    const profile = state.profiles.find(p => p.id === chip.dataset.biblePlayer);
    if (!profile) return;
    const role = bibleRoleButton(row)?.dataset.role === 'parent' ? 'parent' : 'kid';
    players.push({
      id: profile.id,
      name: profile.name,
      avatar: profile.avatar,
      isVisitor: false,
      role,
      score: 0,
      correct: 0,
    });
  });
  document.querySelectorAll('#bible-night-guests .bible-player-row').forEach(row => {
    const chip = row.querySelector('[data-guest]');
    if (!chip?.classList.contains('is-on')) return;
    const role = bibleRoleButton(row)?.dataset.role === 'kid' ? 'kid' : 'parent';
    const guest = createGuestPlayer(chip.dataset.guest || 'visitor');
    players.push({ ...guest, role, score: 0, correct: 0 });
  });
  if (!players.length) {
    await appAlert('Pick at least one player.', 'Parents vs Kids');
    return;
  }
  const levelsNeeded = mode === 'shared'
    ? [sharedLevel]
    : [...new Set(players.map(p => (p.role === 'parent' ? parentLevel : kidLevel)))];
  const banks = {};
  await Promise.all(levelsNeeded.map(async (level) => {
    banks[level] = await loadBibleQuestions(level);
  }));
  for (const level of levelsNeeded) {
    if (!banks[level]?.length) {
      await appAlert(`No questions are ready for ${BIBLE_LEVEL_LABEL[level] || level} yet.`, 'Parents vs Kids');
      return;
    }
  }
  const sharedDeck = mode === 'shared'
    ? pickSessionQuestions(banks[sharedLevel], FAMILY_NIGHT_COUNT, [])
    : null;
  for (const player of players) {
    const level = mode === 'shared' ? sharedLevel : (player.role === 'parent' ? parentLevel : kidLevel);
    player.level = level;
    player.levelLabel = BIBLE_LEVEL_LABEL[level] || level;
    player.questions = mode === 'shared'
      ? sharedDeck
      : pickSessionQuestions(banks[level], FAMILY_NIGHT_COUNT, []);
    if (!player.questions.length) {
      await appAlert('Could not build a question set.', 'Parents vs Kids');
      return;
    }
  }
  familyNight = {
    nightId: nextFamilyNightId(),
    kind: 'bible',
    grade: 'bible',
    subject: mode === 'shared' ? sharedLevel : 'split',
    players,
    questions: sharedDeck || players[0].questions,
    playerIndex: 0,
    qIndex: 0,
    remainingMs: FAMILY_NIGHT_TIMER_MS,
    locked: false,
  };
  closeBibleNightSetup();
  showScreen('family-night');
  showFamilyNightHandoff();
};

// Expose
window.state = state;
window.getActiveProfile = getActiveProfile;
window.renderProfileBar = renderProfileBar;