/**
 * Quest Knight vs Knowledge Dragon — fight celebrations.
 * PRIMARY: parent-built stage MP4s (assets/fight/video).
 * FALLBACK: CSS-animated knight + purple dragon sprites if a clip fails.
 */

import { CREST_RANKS, PRESTIGE_THRESHOLD } from './ranks.js';

export const KNIGHT_STYLES = [
  { id: 'knight_a', label: 'Silver & blue knight' },
];

export const RANK_TO_STAGE = {
  spark: 1,
  rising_scholar: 2,
  achiever: 3,
  honor_roll: 4,
  deans_list: 5,
  valedictorian: 6,
  master: 7,
  legendary: 8,
};

export const STAGE_META = [
  { stage: 1, rankId: 'spark', name: 'Spark', stars: 50, beat: 'The dragon lands — your knight draws steel!', hp: 90 },
  { stage: 2, rankId: 'rising_scholar', name: 'Rising Scholar', stars: 100, beat: 'Clash! Sword meets claw with star sparks!', hp: 80 },
  { stage: 3, rankId: 'achiever', name: 'Achiever', stars: 200, beat: 'A heavy slash — the dragon skids back!', hp: 68 },
  { stage: 4, rankId: 'honor_roll', name: 'Honor Roll', stars: 300, beat: 'Glitter-fire blocked by the glowing shield!', hp: 55 },
  { stage: 5, rankId: 'deans_list', name: "Dean's List", stars: 500, beat: 'Combo flurry — dizzy stars above the dragon!', hp: 42 },
  { stage: 6, rankId: 'valedictorian', name: 'Valedictorian', stars: 700, beat: 'Leap attack — the crown gem flips off!', hp: 28 },
  { stage: 7, rankId: 'master', name: 'Master', stars: 800, beat: 'Dragon folds its wings, tired but friendly.', hp: 18 },
  { stage: 8, rankId: 'legendary', name: 'Legendary', stars: 900, beat: 'Both charge — light trails everywhere!', hp: 10 },
  { stage: 9, rankId: 'prestige', name: 'Hall of Fame', stars: PRESTIGE_THRESHOLD, beat: 'Victory! Platinum stars rain down!', hp: 0 },
];

const PAD = n => String(n).padStart(2, '0');
/** Parent clips are ~6.04s; leave a beat after they finish before auto-close */
const FIGHT_TIMEOUT_MS = 7200;

/** Cutout sprites (transparent PNG — no black plate). Cache-bust after asset fixes. */
const SPRITE_V = 'v390-cutout';
/** Parent-built stage videos — bump when replacing MP4s so browsers don't keep old clips */
const VIDEO_V = 'v392-parent';
const DRAGON_SRC = `assets/fight/dragon/base.png?${SPRITE_V}`;
const ARENA_BG = `assets/fight/stages/stage-empty.png?${SPRITE_V}`;

export function normalizeKnightStyle(profile) {
  const id = profile?.knightStyleId || 'knight_a';
  return KNIGHT_STYLES.some(k => k.id === id) ? id : 'knight_a';
}

export function stageForRankId(rankId) {
  if (rankId === 'prestige' || rankId === 'hall_of_fame') return 9;
  return RANK_TO_STAGE[rankId] ?? null;
}

export function stageMeta(stage) {
  return STAGE_META.find(s => s.stage === stage) || null;
}

export function highestStageFromEvents(events) {
  if (!events?.length) return null;
  let max = 0;
  for (const ev of events) {
    if (ev === 'prestige') {
      max = Math.max(max, 9);
      continue;
    }
    if (ev.startsWith('rank_up:')) {
      const rankId = ev.split(':')[1];
      if (rankId === 'hall_of_fame') {
        max = Math.max(max, 9);
        continue;
      }
      const st = stageForRankId(rankId);
      if (st) max = Math.max(max, st);
    }
  }
  return max || null;
}

export function stillAssetUrl(knightStyle, stage) {
  const k = normalizeKnightStyle({ knightStyleId: knightStyle });
  return `assets/fight/stages/${k}/stage-${PAD(stage)}.png`;
}

export function videoAssetUrl(knightStyle, stage) {
  const k = normalizeKnightStyle({ knightStyleId: knightStyle });
  return `assets/fight/video/${k}/stage-${PAD(stage)}.mp4?${VIDEO_V}`;
}

function stopStageVideo() {
  const video = document.getElementById('quest-fight-video');
  if (!video) return;
  video.pause();
  video.removeAttribute('src');
  video.load();
  video.classList.add('hidden');
}

/**
 * Play the parent-built stage clip. Resolves true if playback starts, false on error.
 */
function playStageVideo(stage, knightStyle) {
  return new Promise(resolve => {
    const video = document.getElementById('quest-fight-video');
    const arena = document.getElementById('quest-fight-arena');
    const stillWrap = document.getElementById('quest-fight-still-wrap');
    if (!video) {
      resolve(false);
      return;
    }

    if (stillWrap) stillWrap.classList.add('hidden');

    let settled = false;
    const finish = ok => {
      if (settled) return;
      settled = true;
      video.removeEventListener('playing', onPlaying);
      video.removeEventListener('error', onError);
      resolve(ok);
    };
    const onPlaying = () => finish(true);
    const onError = () => finish(false);

    video.addEventListener('playing', onPlaying);
    video.addEventListener('error', onError);
    video.muted = true;
    video.playsInline = true;
    video.setAttribute('playsinline', '');
    video.src = videoAssetUrl(knightStyle, stage);
    video.classList.remove('hidden');
    if (arena) arena.classList.add('hidden');

    const playAttempt = video.play();
    if (playAttempt && typeof playAttempt.catch === 'function') {
      playAttempt.catch(() => finish(false));
    }
    setTimeout(() => {
      if (!settled) finish(!video.paused && !video.error);
    }, 1500);
  });
}

export function knightSpriteUrl(knightStyle) {
  const k = normalizeKnightStyle({ knightStyleId: knightStyle });
  return `assets/fight/heroes/${k}.png?${SPRITE_V}`;
}

export function prefersReducedMotion() {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function playFightSound(stage, soundEnabled) {
  try {
    if (!soundEnabled) return;
    if (typeof window.playQuizSound === 'function') {
      if (stage >= 9) window.playQuizSound('complete');
      else if (stage >= 5) window.playQuizSound('correct');
    }
  } catch { /* ignore */ }
}

function updateStageChips(activeStage) {
  const row = document.getElementById('quest-fight-stage-chips');
  if (!row) return;
  row.querySelectorAll('[data-fight-stage]').forEach(el => {
    const n = Number(el.dataset.fightStage);
    el.classList.toggle('is-active', n === activeStage);
    el.classList.toggle('is-done', n < activeStage);
  });
}

function updateDragonHp(stage) {
  const bar = document.getElementById('quest-fight-hp-fill');
  const meta = stageMeta(stage);
  if (bar && meta) bar.style.width = `${meta.hp}%`;
}

/**
 * Run layered fight: knight + same purple dragon with stage-specific motion classes.
 * This is the PRIMARY celebration — real character movement, not zoomed stills.
 */
function playLayeredFight(stage, knightStyle) {
  const arena = document.getElementById('quest-fight-arena');
  const knight = document.getElementById('quest-fight-knight');
  const dragon = document.getElementById('quest-fight-dragon');
  const bg = document.getElementById('quest-fight-arena-bg');
  const video = document.getElementById('quest-fight-video');
  const stillWrap = document.getElementById('quest-fight-still-wrap');

  if (video) {
    video.classList.add('hidden');
    video.pause();
    video.removeAttribute('src');
  }
  if (stillWrap) stillWrap.classList.add('hidden');

  if (!arena || !knight || !dragon) {
    console.warn('[fight] Arena DOM missing — cannot animate characters');
    return;
  }

  arena.classList.remove('hidden');
  arena.style.display = '';
  // Clear previous stage motion classes
  for (let s = 1; s <= 9; s++) {
    arena.classList.remove(`fight-stage-${PAD(s)}`);
  }
  arena.classList.add(`fight-stage-${PAD(stage)}`);

  if (bg) {
    bg.style.backgroundImage = `url('${ARENA_BG}')`;
  }

  // Force same dragon asset every time (prevents color drift from stage composites)
  dragon.src = DRAGON_SRC;
  dragon.alt = 'Knowledge dragon';
  knight.src = knightSpriteUrl(knightStyle);
  knight.alt = 'Quest knight';

  // Restart CSS animations by reflow
  void arena.offsetWidth;
  arena.classList.add('fight-running');
  console.info('[fight] layered stage', stage, 'knight', knightStyle, 'dragon=base.png');
}

function stopLayeredFight() {
  const arena = document.getElementById('quest-fight-arena');
  if (!arena) return;
  arena.classList.remove('fight-running');
  for (let s = 1; s <= 9; s++) {
    arena.classList.remove(`fight-stage-${PAD(s)}`);
  }
}

function showReducedStoryPanels(stage, knightStyle, container) {
  if (!container) return;
  container.innerHTML = '';
  container.classList.remove('hidden');
  // Use consistent sprites in 3 panels with static offsets via CSS classes
  const poses = [
    { k: 'start', d: 'ready' },
    { k: 'mid', d: 'hit' },
    { k: 'end', d: 'recoil' },
  ];
  poses.forEach((p, i) => {
    const wrap = document.createElement('div');
    wrap.className = `quest-fight-story-panel fight-pose-${p.k}`;
    wrap.innerHTML = `
      <img src="${knightSpriteUrl(knightStyle)}" alt="" class="story-knight" />
      <img src="${DRAGON_SRC}" alt="" class="story-dragon" />
    `;
    container.appendChild(wrap);
  });
}

/**
 * Play fight celebration. Resolves on Continue or timeout.
 */
export function playFightCelebration(stage, profile, options = {}) {
  return new Promise(resolve => {
    const modal = document.getElementById('quest-fight-modal');
    if (!modal || !stage) {
      resolve();
      return;
    }

    const meta = stageMeta(stage);
    const knightStyle = normalizeKnightStyle(profile);
    const reduced = prefersReducedMotion() && !options.labPreview;

    const titleEl = document.getElementById('quest-fight-title');
    const beatEl = document.getElementById('quest-fight-beat');
    const stageLabel = document.getElementById('quest-fight-stage-label');
    const confetti = document.getElementById('quest-fight-confetti');
    const storyPanels = document.getElementById('quest-fight-story-panels');
    const reducedLabel = document.getElementById('quest-fight-reduced-label');
    const arena = document.getElementById('quest-fight-arena');

    if (titleEl) {
      titleEl.textContent = options.labPreview
        ? `Lab preview — Stage ${stage}`
        : meta?.name
          ? `Chapter ${stage}: ${meta.name}!`
          : `Chapter ${stage}!`;
    }
    if (beatEl) beatEl.textContent = meta?.beat || '';
    if (stageLabel) stageLabel.textContent = `Stage ${stage} / 9`;
    updateStageChips(stage);
    updateDragonHp(stage);

    let finished = false;
    let timeoutId = null;

    const cleanup = () => {
      if (timeoutId) clearTimeout(timeoutId);
      modal.classList.add('hidden');
      modal.classList.remove('flex', 'quest-fight-premium');
      stopLayeredFight();
      stopStageVideo();
      if (confetti) confetti.classList.remove('active', 'quest-fight-confetti-strong');
      if (storyPanels) {
        storyPanels.classList.add('hidden');
        storyPanels.innerHTML = '';
      }
      if (reducedLabel) reducedLabel.classList.add('hidden');
      if (arena) arena.classList.add('hidden');
      window._questFightResolve = null;
    };

    const finish = () => {
      if (finished) return;
      finished = true;
      cleanup();
      resolve();
    };

    window._questFightResolve = finish;
    window.closeQuestFightModal = finish;

    modal.classList.remove('hidden');
    modal.classList.add('flex', 'quest-fight-premium');
    if (confetti) {
      confetti.classList.add('active');
      if (stage >= 5) confetti.classList.add('quest-fight-confetti-strong');
    }

    playFightSound(stage, options.soundEnabled);
    timeoutId = setTimeout(finish, FIGHT_TIMEOUT_MS);

    if (reduced) {
      if (arena) arena.classList.add('hidden');
      showReducedStoryPanels(stage, knightStyle, storyPanels);
      if (reducedLabel) {
        reducedLabel.classList.remove('hidden');
        reducedLabel.textContent = 'Animations simplified (Reduce Motion).';
      }
      return;
    }

    playStageVideo(stage, knightStyle).then(ok => {
      if (finished) return;
      if (ok) {
        console.info('[fight] video stage', stage, videoAssetUrl(knightStyle, stage));
        return;
      }
      console.warn('[fight] video failed — falling back to layered sprites', stage);
      playLayeredFight(stage, knightStyle);
    });
  });
}

export function rankUpEventsOrdered(events) {
  return events
    .filter(e => e.startsWith('rank_up:') && e !== 'rank_up:hall_of_fame')
    .map(e => e.split(':')[1])
    .filter(Boolean)
    .sort((a, b) => (RANK_TO_STAGE[a] || 0) - (RANK_TO_STAGE[b] || 0));
}

export function rankForId(rankId) {
  return CREST_RANKS.find(r => r.id === rankId);
}
