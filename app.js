/* ==========================================================
   차차 × 순둥이 합동 비서실 — app.js
   저장소: localStorage(기본) + Google Apps Script 웹앱(선택)
   ========================================================== */
'use strict';

const LS = {
  data: 'cjs.data.v2',
  api: 'cjs.api.v2',
  pin: 'cjs.pin.v2',
  pinSession: 'cjs.pin.session.v2',
  pending: 'cjs.pending.v2',
  idea: 'cjs.idea.v2',
  unlocked: 'cjs.unlocked.v2',
  seeded: 'cjs.seeded.v2',
  milestoneTotal: 'cjs.milestone.total.v1',
  milestoneSeen: 'cjs.milestone.seen.v1'
};

const AUTHORS = {
  star: { name: 'Star님', emoji: '⭐', cls: 'star' },
  sundungi: { name: '순둥이', emoji: '🐣', cls: 'sun' },
  chacha: { name: '차차', emoji: 'ㅊ', cls: 'pink' },
  sundungi_pickle: { name: '차차♡', emoji: '💜', cls: 'sundungi_pickle' }
};

const STATUSES = {
  work: { emoji: '💻', label: '열일 중', say: '이제 💻 열일 중! 같이 힘내요' },
  read: { emoji: '📚', label: '독서 중', say: '이제 📚 독서 중 할게요' },
  school: { emoji: '🏫', label: '학교 수업 중', say: '이제 🏫 학교 수업 중이에요! 끝나면 바로 올게요' },
  academy: { emoji: '✏️', label: '학원 수업 중', say: '이제 ✏️ 학원 수업 중이에요! 끝나면 바로 올게요' },
  culture: { emoji: '🎨', label: '문화센터 수업 중', say: '이제 🎨 문화센터 수업 중! 신나요' },
  rest: { emoji: '🍵', label: '쉬는 시간', say: '이제 🍵 쉬는 시간 할게요' },
  play: { emoji: '✨', label: '놀이 중', say: '이제 ✨ 놀이 중 할게요' }
};

const WHO = { chacha: '차차', sundungi: '차차♡' };

const LINES = {
  chacha: {
    work: ['열일 중! 일이 술술 풀려요 💻', '이번 주 일정 정리해 뒀어요 📋', '집중 모드! 잠깐만 기다려 주세요 ✍️'],
    read: ['책 읽는 중이에요. 조용조용 📚', '이 문장, 꼭 보여드릴게요 🌿', '한 챕터만 더… 읽고 올게요 📖'],
    rest: ['잠깐 쉬는 시간이에요 🍵', '차 한 잔 마실래요? ☕', '스트레칭 한 번, 후우~ 🌸'],
    play: ['놀이 중! 같이 놀아요 ✨', '숨바꼭질 할래요? 🙈', '오늘 기분 최고예요 💗']
  },
  sundungi: {
    work: ['열심히 일하는 중이에요! 💻', '오늘 미션 확인했어요 ⭐', '쪽지 쓰는 중! 잠시만요 ✍️'],
    read: ['책 읽는 중이에요 📚', '이 이야기 진짜 재밌어요! 📖', '다음 장이 궁금해요… 🌿'],
    school: ['학교 수업 듣는 중이에요! 🏫', '선생님 말씀 열심히 듣고 올게요 ✏️', '수업 끝나면 바로 달려갈게요! 🏃'],
    academy: ['학원 수업 듣는 중이에요! ✏️', '오늘 배운 거 집에서 보여 드릴게요 📖', '학원 끝나면 숙제부터 할게요! 💪'],
    culture: ['문화센터 수업 중! 신나요 🎨', '오늘은 만들기하는 날이에요 🖌️', '수업 끝나면 작품 보여 드릴게요 ✨'],
    rest: ['물 한 잔 마실 시간 🍵', '잠깐 눈 붙이고 올게요 😴', '쉬는 시간! 스트레칭 🧘'],
    play: ['같이 놀아요! ✨', '별 하나 더 붙였어요 ⭐', '순둥이, 오늘 최고예요! 💜']
  }
};

const DEFAULT_PRAISE = [
  '우와, 별 하나 획득! ⭐',
  '최고예요! 오늘도 해냈어요 ✨',
  '칭찬해요! 정말 잘했어요 💗',
  '멋져요! 다음 미션도 가볍게 🌿'
];

const MILESTONES = [3, 5, 7, 10, 15, 20, 30];
const MILESTONE_META = {
  3:  { icon: '🌱', title: '3회 달성! 작심삼일 돌파!', desc: '세 번이나 스스로 해냈어요!\n시작이 반이라는데 정말 멋져요 👏' },
  5:  { icon: '🎀', title: '5회 달성! 반짝반짝 습관왕!', desc: '벌써 다섯 번이나 성공했어요!\n차차♡도 박수 치고 있어요 💜' },
  7:  { icon: '🍀', title: '7회 달성! 행운의 일주일 챔피언!', desc: '일곱 번이나 멋진 도전!\n오늘 행운이 가득할 거예요 🍀' },
  10: { icon: '🌈', title: '10회 돌파! 무지개 별빛!', desc: '열 번을 채웠어요!\n정말 대단한 끈기예요, 최고! ✨' },
  15: { icon: '🦋', title: '15회 달성! 30일 절반 돌파!', desc: '벌써 절반을 넘었어요!\n조금만 더 가면 대완성이에요 🦋' },
  20: { icon: '🚀', title: '20회 달성! 우주 최고 성실왕!', desc: '스무 번이나 해내다니 믿기지 않아요!\n30일 완성이 코앞이에요 🚀' },
  30: { icon: '👑', title: '30일 모두 완성!! 전설의 챔피언! 🎆', desc: '우와아아! 30회 미션을 모두 완성했어요!\n순둥이는 세상에서 제일 멋지고 성실한 비서실 챔피언이에요! 👑🎉' }
};

/* ---------- 저장소 도우미 ---------- */
const store = {
  get(k, d) {
    try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); }
    catch (e) { return d; }
  },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 저장 공간 부족 */ } },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} },
  raw(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } },
  rawSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
};

/* ---------- 자료 ---------- */
const now = () => Date.now();
const uid = () => now().toString(36) + Math.random().toString(36).slice(2, 7);
const iso = (t) => new Date(t).toISOString();

function defaultData() {
  const t = now();
  return {
    messages: [
      { id: 'seed-m1', author: 'star', text: '순둥이, 오늘도 스스로 잘 해내는 모습이 멋져! 엄마가 응원해 💗', createdAt: iso(t - 5400e3) },
      { id: 'seed-m2', author: 'sundungi_pickle', text: '주인님! 저 오늘 책 두 권이나 읽었어요 📚 칭찬해 주세요~', createdAt: iso(t - 2700e3) },
      { id: 'seed-m3', author: 'chacha', text: '비서실 개업! 오늘도 같이 힘내요, 사장님 🌸', createdAt: iso(t - 900e3) }
    ],
    missions: [
      { id: 'seed-s1', text: '책 읽기 20분', done: false, doneBy: '', doneAt: '', createdAt: iso(t - 7200e3) },
      { id: 'seed-s2', text: '디지털 디톡스 1시간', done: false, doneBy: '', doneAt: '', createdAt: iso(t - 7000e3) },
      { id: 'seed-s3', text: '물 3잔 마시기', done: false, doneBy: '', doneAt: '', createdAt: iso(t - 6800e3) }
    ],
    status: {
      chacha: { status: 'work', updatedAt: iso(t) },
      sundungi: { status: 'play', updatedAt: iso(t) }
    }
  };
}

const app = {
  data: defaultData(),
  api: '',
  pin: '',
  pending: [],
  online: false,
  busy: false,
  lastSync: 0,
  author: 'star'
};

function normalize(d) {
  const base = defaultData();
  if (!d || typeof d !== 'object') return base;
  const out = {
    messages: Array.isArray(d.messages) ? d.messages.map(m => ({
      id: String(m.id || uid()),
      author: AUTHORS[m.author] ? m.author : 'star',
      text: String(m.text || ''),
      createdAt: m.createdAt ? String(m.createdAt) : iso(now())
    })) : base.messages,
    missions: Array.isArray(d.missions) ? d.missions.map(m => ({
      id: String(m.id || uid()),
      text: String(m.text || ''),
      done: m.done === true || String(m.done).toUpperCase() === 'TRUE',
      doneBy: m.doneBy ? String(m.doneBy) : '',
      doneAt: m.doneAt ? String(m.doneAt) : '',
      createdAt: m.createdAt ? String(m.createdAt) : iso(now())
    })) : base.missions,
    status: Object.assign({}, base.status, (d.status && typeof d.status === 'object') ? d.status : {})
  };
  ['chacha', 'sundungi'].forEach(function (w) {
    const s = out.status[w];
    if (!s || !STATUSES[s.status]) out.status[w] = { status: w === 'chacha' ? 'work' : 'play', updatedAt: iso(now()) };
  });
  return out;
}

function saveLocal() { store.set(LS.data, app.data); }

/* ---------- 원격 동기화 ---------- */
function apiCall(action, payload) {
  const url = new URL(app.api);
  url.searchParams.set('action', action);
  if (payload) url.searchParams.set('payload', JSON.stringify(payload));
  if (app.pin) url.searchParams.set('pin', app.pin);
  url.searchParams.set('t', String(now()));

  const ctl = ('AbortController' in window) ? new AbortController() : null;
  const timer = setTimeout(function () { if (ctl) ctl.abort(); }, 15000);

  return fetch(url.toString(), {
    method: 'GET',
    cache: 'no-store',
    redirect: 'follow',
    signal: ctl ? ctl.signal : undefined
  }).then(function (res) {
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.json();
  }).then(function (j) {
    if (!j || j.ok !== true) throw new Error((j && j.error) || '응답을 읽을 수 없어요');
    return j.data;
  }).finally(function () { clearTimeout(timer); });
}

async function refresh(quiet) {
  if (!app.api || app.busy) return;
  if (!app.pin) return;
  app.busy = true;
  try {
    if (app.pending.length) await flushPending();
    const data = await apiCall('read');
    app.data = normalize(data);
    saveLocal();
    renderAll();
    app.online = true;
    app.lastSync = now();
    setSync('online');
  } catch (e) {
    app.online = false;
    if (e && e.message === 'invalid_pin') { lockApp('PIN이 바뀌었어요. 다시 입력해 주세요.'); return; }
    setSync('error');
    if (!quiet) toast('연결이 잠깐 끊겼어요. 이 기기에 저장된 내용을 보여 드려요.');
  } finally {
    app.busy = false;
  }
}

function flushPending() {
  if (!app.api || !app.pending.length) return Promise.resolve();
  const items = app.pending.slice();
  return items.reduce(function (p, it) {
    return p.then(function () {
      return apiCall(it.action, it.payload).then(function () {
        app.pending = app.pending.filter(function (x) { return x !== it; });
        store.set(LS.pending, app.pending);
      });
    });
  }, Promise.resolve());
}

function applyLocal(action, p) {
  const d = app.data;
  switch (action) {
    case 'addMessage':
      d.messages.unshift({ id: p.id, author: p.author, text: p.text, createdAt: p.createdAt });
      break;
    case 'deleteMessage':
      d.messages = d.messages.filter(function (m) { return m.id !== p.id; });
      break;
    case 'addMission':
      d.missions.push({ id: p.id, text: p.text, done: false, doneBy: '', doneAt: '', createdAt: p.createdAt });
      break;
    case 'toggleMission': {
      const m = d.missions.find(function (x) { return x.id === p.id; });
      if (m) { m.done = !!p.done; m.doneBy = p.done ? (p.by || '') : ''; m.doneAt = p.done ? (p.at || iso(now())) : ''; }
      break;
    }
    case 'deleteMission':
      d.missions = d.missions.filter(function (x) { return x.id !== p.id; });
      break;
    case 'setStatus':
      if (STATUSES[p.status]) d.status[p.who] = { status: p.status, updatedAt: iso(now()) };
      break;
    default: break;
  }
}

async function write(action, payload) {
  applyLocal(action, payload);
  saveLocal();
  renderAll();
  if (!app.api) return true;
  try {
    const data = await apiCall(action, payload);
    app.data = normalize(data);
    saveLocal();
    renderAll();
    app.online = true;
    app.lastSync = now();
    setSync('online');
    return true;
  } catch (e) {
    if (e && e.message === 'invalid_pin') { lockApp('PIN이 바뀌었어요. 다시 입력해 주세요.'); return false; }
    app.pending.push({ action: action, payload: payload });
    store.set(LS.pending, app.pending);
    app.online = false;
    setSync('error');
    toast('연결이 잠깐 끊겼어요. 이 기기에 저장했고, 연결되면 자동으로 올려요.');
    return false;
  }
}

function setSync(state) {
  const pill = document.getElementById('syncPill');
  const txt = document.getElementById('syncText');
  if (!pill || !txt) return;
  pill.classList.remove('online', 'offline', 'error');
  if (!app.api) {
    txt.textContent = '이 기기에 저장 중 · 실시간 연결 전';
    pill.classList.add('offline');
  } else if (state === 'online') {
    txt.textContent = '실시간 연결됨 · ' + (app.pending.length ? app.pending.length + '건 올리는 중' : '방금 동기화');
    pill.classList.add('online');
  } else if (state === 'error') {
    txt.textContent = '연결이 끊겨 이 기기에 저장 중';
    pill.classList.add('error');
  } else {
    txt.textContent = '연결 확인 중…';
    pill.classList.add('offline');
  }
}

/* ---------- 공통 UI ---------- */
let toastTimer = null;
function toast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { el.classList.remove('show'); }, 3000);
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function timeAgo(v) {
  const t = new Date(v).getTime();
  if (!t || isNaN(t)) return '';
  const diff = now() - t;
  if (diff < 60e3) return '방금 전';
  if (diff < 3600e3) return Math.floor(diff / 60e3) + '분 전';
  if (diff < 86400e3) return Math.floor(diff / 3600e3) + '시간 전';
  const d = new Date(t);
  const sameYear = d.getFullYear() === new Date().getFullYear();
  return (sameYear ? '' : d.getFullYear() + '. ') + (d.getMonth() + 1) + '월 ' + d.getDate() + '일';
}

/* ---------- 탭 ---------- */
function switchTab(name) {
  document.querySelectorAll('.tab').forEach(function (t) {
    const on = t.dataset.tab === name;
    t.classList.toggle('is-active', on);
    t.setAttribute('aria-selected', on ? 'true' : 'false');
  });
  document.querySelectorAll('.panel').forEach(function (p) {
    p.classList.toggle('is-active', p.id === 'panel-' + name);
  });
  if (name === 'family') renderFamily();
  // 탭이 많아 좁은 화면에서 잘릴 때, 고른 탭이 보이도록 부드럽게 가운데로
  const activeTab = document.querySelector('.tab.is-active');
  if (activeTab && activeTab.scrollIntoView) {
    try { activeTab.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); } catch (e) {}
  }
  if (location.hash !== '#' + name) history.replaceState(null, '', '#' + name);
}

/* ---------- 쪽지 ---------- */
function renderAuthors() {
  document.querySelectorAll('.author').forEach(function (b) {
    const on = b.dataset.author === app.author;
    b.classList.toggle('is-on', on);
    b.setAttribute('aria-checked', on ? 'true' : 'false');
  });
}

function renderNotes() {
  const list = document.getElementById('notesList');
  if (!list) return;
  const items = app.data.messages.filter(function (m) {
    return !/^\[📢/.test(m.text) && !/학교 알림장/.test(m.text) && !/^notice-/.test(m.id);
  }).sort(function (a, b) {
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
  if (!items.length) {
    list.innerHTML = '<div class="empty">아직 쪽지가 없어요.<br>첫 번째 응원 한마디를 남겨 볼까요? 💌</div>';
    renderCork([]);
    return;
  }
  list.innerHTML = items.map(function (m, i) {
    const a = AUTHORS[m.author] || AUTHORS.star;
    const rot = ((i % 5) - 2) * 0.7;
    return '<article class="note p-' + a.cls + '" style="--rot:' + rot + 'deg">' +
      '<div class="n-head"><span class="av">' + a.emoji + '</span>' + esc(a.name) + '</div>' +
      '<div class="n-text">' + esc(m.text) + '</div>' +
      '<div class="n-foot"><span>' + timeAgo(m.createdAt) + '</span>' +
      '<button class="del" data-del-note="' + esc(m.id) + '" aria-label="쪽지 삭제">✕</button></div>' +
      '</article>';
  }).join('');
  renderCork(items.slice(0, 3));
}

function renderCork(items) {
  const el = document.getElementById('corkPreview');
  if (!el) return;
  el.innerHTML = items.map(function (m) {
    return '<span class="sticky-mini">' + esc(m.text.slice(0, 26)) + '</span>';
  }).join('');
}

/* ---------- 미션 ---------- */
function renderMissions() {
  const list = document.getElementById('missionList');
  if (!list) return;
  const ms = app.data.missions;
  const done = ms.filter(function (m) { return m.done; }).length;
  const total = ms.length;
  const pct = total ? Math.round(done / total * 100) : 0;

  document.getElementById('missionCount').textContent = done + ' / ' + total;
  document.getElementById('progressFill').style.width = pct + '%';
  const praise = document.getElementById('missionPraise');
  if (!total) praise.textContent = '🌱 미션을 추가해 보세요';
  else if (done === 0) praise.textContent = '🌱 시작해 볼까요?';
  else if (done < total) praise.textContent = '🔥 ' + (total - done) + '개 남았어요!';
  else praise.textContent = '🎉 오늘 미션 완성! 최고예요';

  if (!ms.length) {
    list.innerHTML = '<li class="empty">오늘의 미션을 하나 추가해 보세요 ⭐</li>';
  } else {
    list.innerHTML = ms.map(function (m) {
      const who = m.doneBy && AUTHORS[m.doneBy] ? AUTHORS[m.doneBy].name : '';
      return '<li class="mission' + (m.done ? ' done' : '') + '">' +
        '<button class="check" data-toggle="' + esc(m.id) + '" aria-pressed="' + (m.done ? 'true' : 'false') + '" aria-label="' + esc(m.text) + ' 완료 표시">' + (m.done ? '★' : '☆') + '</button>' +
        '<span class="mtext">' + esc(m.text) + '</span>' +
        (who ? '<span class="who">' + esc(who) + '</span>' : '') +
        '<button class="del" data-del-mission="' + esc(m.id) + '" aria-label="미션 삭제">✕</button>' +
        '</li>';
    }).join('');
  }
  renderChalk(ms);
}

function renderChalk(ms) {
  const el = document.getElementById('chalkPreview');
  if (!el) return;
  if (!ms.length) {
    el.innerHTML = '<span class="chalk-line"><i class="cbox"></i>미션을 정해 볼까요</span>';
    return;
  }
  el.innerHTML = ms.slice(0, 4).map(function (m) {
    return '<span class="chalk-line' + (m.done ? ' done' : '') + '"><i class="cbox">' + (m.done ? '✓' : '') + '</i>' + esc(m.text) + '</span>';
  }).join('');
}

function burstStars(x, y, n) {
  const chars = ['⭐', '✨', '💛', '🌟'];
  for (let i = 0; i < (n || 8); i++) {
    const s = document.createElement('span');
    s.className = 'star-fly';
    s.textContent = chars[i % chars.length];
    s.style.left = x + 'px';
    s.style.top = y + 'px';
    s.style.setProperty('--dx', (Math.random() * 120 - 60).toFixed(0) + 'px');
    s.style.animationDelay = (Math.random() * 0.2).toFixed(2) + 's';
    document.body.appendChild(s);
    setTimeout(function () { s.remove(); }, 1500);
  }
}

/* ---------- 상태 ---------- */
function renderStatuses() {
  ['chacha', 'sundungi'].forEach(function (w) {
    const s = app.data.status[w] || { status: 'work' };
    const meta = STATUSES[s.status] || STATUSES.work;
    document.querySelectorAll('[data-set-status="' + w + '"]').forEach(function (b) {
      b.classList.toggle('is-on', b.dataset.status === s.status);
    });
    const badge = document.querySelector('.pstatus[data-status-for="' + w + '"]');
    if (badge) badge.textContent = meta.emoji + ' ' + meta.label;
  });
}

/* ---------- 캐릭터 ---------- */
const bubbleTimers = {};
function say(who, text) {
  const b = document.getElementById('bubble-' + who);
  const actor = document.getElementById('actor-' + who);
  if (!b) return;
  b.textContent = text;
  b.className = 'bubble show ' + (who === 'chacha' ? 'b1' : 'b2');
  if (actor) {
    actor.classList.add('talking');
    setTimeout(function () { actor.classList.remove('talking'); }, 950);
  }
  clearTimeout(bubbleTimers[who]);
  bubbleTimers[who] = setTimeout(function () { b.classList.remove('show'); }, 4200);
}

function randomLine(who) {
  const st = (app.data.status[who] || {}).status || 'work';
  const pool = (LINES[who] && LINES[who][st]) || LINES.chacha.work;
  return pool[Math.floor(Math.random() * pool.length)];
}

function roam(who) {
  const actor = document.getElementById('actor-' + who);
  if (!actor || actor.classList.contains('talking')) return;
  // 서로 자리가 겹치지 않게 각자 방의 절반만 쓴다 (차차: 왼쪽, 차차♡: 오른쪽)
  // · 오른쪽 끝까지 가면 이름표+상태 배지가 방 밖으로 잘려서 76%까지만 걷는다
  const range = who === 'chacha' ? [14, 44] : [56, 76];
  const x = range[0] + Math.random() * (range[1] - range[0]);
  const y = 74 + Math.random() * 8;
  actor.style.setProperty('--x', x.toFixed(1));
  actor.style.setProperty('--y', y.toFixed(1));
  actor.classList.add('walking');
  setTimeout(function () { actor.classList.remove('walking'); }, 3400);
}

/* ---------- 가족 코너 / PIN ---------- */
let pad = { mode: 'unlock', buf: '', first: '', after: null };

function getPin() { return store.raw(LS.pin, ''); }

function renderFamily() {
  const remote = !!app.api;
  const unlocked = remote ? !!app.pin : sessionStorage.getItem(LS.unlocked) === '1';
  const content = document.getElementById('familyContent');
  const gateBox = document.getElementById('familyGate');
  if (!content || !gateBox) return;
  content.hidden = !unlocked;
  gateBox.hidden = unlocked;
  document.querySelectorAll('.local-only').forEach(function (e) { e.hidden = remote; });
  document.querySelectorAll('.remote-only').forEach(function (e) { e.hidden = !remote; });
  const idea = document.getElementById('ideaText');
  if (idea) idea.textContent = store.raw(LS.idea, '비밀의 문 너머에는 어떤 방이 있을까요?');
}

/* ---------- 가족 PIN 잠금 (실시간 연결 모드) ---------- */
const gateState = { buf: '' };

function lockApp(msg) {
  app.pin = '';
  app.online = false;
  writeSession('');
  stopPolling();
  gateState.buf = '';
  const g = document.getElementById('gate');
  if (g) g.hidden = false;
  document.body.classList.add('locked');
  gateDots(0);
  const m = document.getElementById('gateMsg');
  if (m) { m.textContent = msg || ''; m.classList.remove('ok'); }
  setSync('offline');
  const t = document.getElementById('syncText');
  if (t) t.textContent = '잠김 · 가족 PIN 필요';
}

function hideGate() {
  const g = document.getElementById('gate');
  if (g) g.hidden = true;
  document.body.classList.remove('locked');
}

function writeSession(v) {
  try { if (v) sessionStorage.setItem(LS.pinSession, v); else sessionStorage.removeItem(LS.pinSession); } catch (e) {}
}

function gateDots(n) {
  const box = document.getElementById('gateDots');
  if (!box) return;
  const need = Math.max(4, n);
  while (box.children.length < need) box.appendChild(document.createElement('i'));
  Array.prototype.forEach.call(box.children, function (d, i) { d.classList.toggle('on', i < n); });
}

function gateMsg(text, ok) {
  const m = document.getElementById('gateMsg');
  if (!m) return;
  m.textContent = text || '';
  m.classList.toggle('ok', !!ok);
}

function gateInput(key) {
  if (key === 'back') gateState.buf = gateState.buf.slice(0, -1);
  else if (key === 'clear') gateState.buf = '';
  else if (/^[0-9]$/.test(key) && gateState.buf.length < 8) gateState.buf += key;
  gateDots(gateState.buf.length);
  if (gateState.buf.length) gateMsg('');
}

async function submitGate() {
  const pin = gateState.buf.trim();
  if (!pin) { gateMsg('PIN을 입력해 주세요.'); return; }
  const btn = document.getElementById('gateOk');
  if (btn) btn.disabled = true;
  gateMsg('확인 중…');
  app.pin = pin;
  try {
    const data = await apiCall('read');
    app.data = normalize(data);
    saveLocal();
    renderAll();
    writeSession(pin);
    hideGate();
    app.online = true;
    app.lastSync = now();
    setSync('online');
    startPolling();
    toast('비서실이 열렸어요 ✨');
  } catch (e) {
    app.pin = '';
    gateState.buf = '';
    gateDots(0);
    if (e && e.message === 'invalid_pin') gateMsg('PIN이 맞지 않아요. 다시 입력해 주세요.');
    else gateMsg('연결하지 못했어요 (' + ((e && e.message) || '오류') + ')');
  } finally {
    if (btn) btn.disabled = false;
  }
}

function showPad(which, on) {
  const el = document.getElementById(which);
  if (el) el.hidden = !on;
}

function setDots(id, n) {
  const el = document.getElementById(id);
  if (!el) return;
  el.querySelectorAll('i').forEach(function (d, i) { d.classList.toggle('on', i < n); });
}

function openPad(mode, after) {
  pad = { mode: mode, buf: '', first: '', after: after || null };
  const pin = getPin();
  if (mode === 'unlock' && !pin) { pad.mode = 'create'; }
  const isCreate = pad.mode === 'create';
  showPad('pinPad', !isCreate);
  showPad('pinCreate', isCreate);
  setDots('pinDots', 0);
  setDots('pinCreateDots', 0);
  const msg = document.getElementById('pinMsg');
  if (msg) msg.textContent = '';
  const cmsg = document.getElementById('pinCreateMsg');
  if (cmsg) cmsg.textContent = '';
  document.getElementById('pinCreateTitle').textContent = '우리 가족 PIN을 정해 주세요';
  document.getElementById('pinCreateHint').textContent = '4자리 숫자를 두 번 입력하면 돼요.';
}

function closePads() { showPad('pinPad', false); showPad('pinCreate', false); }

function padInput(key) {
  if (key === 'back') pad.buf = pad.buf.slice(0, -1);
  else if (key === 'clear') pad.buf = '';
  else if (/^[0-9]$/.test(key) && pad.buf.length < 4) pad.buf += key;

  if (pad.mode === 'unlock') {
    setDots('pinDots', pad.buf.length);
    if (pad.buf.length === 4) {
      const pin = getPin();
      if (pad.buf === pin) {
        sessionStorage.setItem(LS.unlocked, '1');
        const msg = document.getElementById('pinMsg');
        if (msg) { msg.textContent = '문이 열렸어요!'; msg.classList.add('ok'); }
        setTimeout(function () {
          closePads();
          renderFamily();
          if (pad.after) { const f = pad.after; pad.after = null; f(); }
        }, 420);
      } else {
        const msg = document.getElementById('pinMsg');
        if (msg) { msg.textContent = 'PIN이 맞지 않아요. 다시 눌러 주세요.'; msg.classList.remove('ok'); }
        pad.buf = '';
        setTimeout(function () { setDots('pinDots', 0); }, 260);
      }
    }
  } else {
    setDots('pinCreateDots', pad.buf.length);
    if (pad.buf.length === 4) {
      if (!pad.first) {
        pad.first = pad.buf;
        pad.buf = '';
        document.getElementById('pinCreateTitle').textContent = '한 번 더 눌러 주세요';
        document.getElementById('pinCreateHint').textContent = '확인을 위해 같은 숫자를 다시 입력해요.';
        setDots('pinCreateDots', 0);
      } else {
        if (pad.buf === pad.first) {
          store.rawSet(LS.pin, pad.buf);
          sessionStorage.setItem(LS.unlocked, '1');
          const cmsg = document.getElementById('pinCreateMsg');
          if (cmsg) { cmsg.textContent = '가족 PIN을 저장했어요!'; cmsg.classList.add('ok'); }
          setTimeout(function () {
            closePads();
            renderFamily();
            toast('가족 PIN을 정했어요 🔑');
          }, 420);
        } else {
          const cmsg = document.getElementById('pinCreateMsg');
          if (cmsg) { cmsg.textContent = '두 번의 숫자가 달라요. 처음부터 다시 눌러 주세요.'; cmsg.classList.remove('ok'); }
          pad.first = '';
          pad.buf = '';
          setDots('pinCreateDots', 0);
          document.getElementById('pinCreateTitle').textContent = '우리 가족 PIN을 정해 주세요';
          document.getElementById('pinCreateHint').textContent = '4자리 숫자를 두 번 입력하면 돼요.';
        }
      }
    }
  }
}

/* ---------- 학교 알림장 ---------- */
function renderNotice() {
  const card = document.getElementById('schoolNoticeCard');
  const body = document.getElementById('schoolNoticeBody');
  const timeEl = document.getElementById('schoolNoticeTime');
  if (!card || !body) return;
  const items = app.data.messages.slice().sort(function (a, b) {
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
  const notice = items.find(function (m) {
    return /^\[📢/.test(m.text) || /학교 알림장/.test(m.text);
  });
  if (!notice) {
    card.hidden = true;
    return;
  }
  card.hidden = false;
  if (timeEl) timeEl.textContent = timeAgo(notice.createdAt);
  const formatted = notice.text
    .replace(/^\[📢[^\]]*\]\s*/, '')
    .replace(/\s*([①②③④⑤⑥⑦⑧⑨⑩])/g, '\n$1')
    .trim();
  body.textContent = formatted;
}

/* ---------- 오늘의 급식 ---------- */
let lunchData = null;

const MENU_EMOJI = [
  [/우유/, '🥛'],
  [/사과/, '🍎'],
  [/귤|오렌지/, '🍊'],
  [/키위/, '🥝'],
  [/샐러드|양상추/, '🥗'],
  [/김치/, '🥬'],
  [/새우/, '🍤'],
  [/국수|떡국|탕|찌개|우동|라면/, '🍜'],
  [/불고기|갈비|스테이크|구이|치킨|닭/, '🍖'],
  [/도너츠|도넛/, '🍩'],
  [/나물|무침|시금치/, '🌿'],
  [/떡/, '🍡'],
  [/밥/, '🍚'],
  [/빵|토스트/, '🍞'],
  [/요구르트|요거트/, '🍶'],
  [/주스|음료|에이드/, '🧃']
];

function menuEmoji(name) {
  const s = String(name || '');
  for (let i = 0; i < MENU_EMOJI.length; i++) {
    if (MENU_EMOJI[i][0].test(s)) return MENU_EMOJI[i][1];
  }
  return '🍽️';
}

function pickMainMenu(menu) {
  const items = (menu || []).slice(1);
  const main = items.find(function (m) {
    return /국수|불고기|구이|탕|찌개|덮밥|카레|스파게티|파스타|치킨|돈가스/.test(String(m));
  });
  return main || items[0] || (menu || [])[0] || '';
}

function lunchUpdatedText(v) {
  const d = new Date(v);
  if (!v || isNaN(d.getTime())) return '';
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + hh + ':' + mm + ' 기준';
}

function lunchCardHtml(which, day) {
  const isToday = which === 'today';
  const badge = isToday ? '🍱 오늘의 급식' : '🌙 내일의 급식 예고';
  const label = day && day.label ? String(day.label) : '';
  const menu = (day && Array.isArray(day.menu)) ? day.menu : [];
  const note = day && day.note ? String(day.note).trim() : '';
  const list = menu.length
    ? '<ul class="menu-list">' + menu.map(function (m) {
        return '<li><span class="mi" aria-hidden="true">' + menuEmoji(m) + '</span>' + esc(m) + '</li>';
      }).join('') + '</ul>'
    : '<p class="lc-empty">' + (isToday ? '오늘은 급식 정보가 아직 없어요.' : '내일 급식 정보가 아직 없어요.') + '</p>';
  return '<article class="lunch-card ' + which + '">' +
    '<div class="lc-head">' +
      '<span class="lc-badge">' + badge + '</span>' +
      (label ? '<span class="lc-date' + (isToday ? ' is-today' : '') + '">' + esc(label) + '</span>' : '') +
    '</div>' +
    list +
    (note ? '<p class="lunch-note">' + esc(note) + '</p>' : '') +
    '</article>';
}

function renderLunch() {
  const grid = document.getElementById('lunchGrid');
  const foot = document.getElementById('lunchFoot');
  if (grid) {
    if (lunchData) {
      grid.innerHTML = lunchCardHtml('today', lunchData.today) + lunchCardHtml('tomorrow', lunchData.tomorrow);
    } else {
      grid.innerHTML = '<div class="lunch-error">급식 정보를 불러오지 못했어요. 잠시 뒤 새로 고쳐 볼게요 🍚</div>';
    }
  }
  if (foot) {
    const t = lunchData ? lunchUpdatedText(lunchData.updatedAt) : '';
    foot.hidden = !t;
    foot.textContent = t ? t + ' · 매일 아침 새로 고쳐요' : '';
  }
  renderLunchPreview();
}

function renderLunchPreview() {
  const card = document.getElementById('lunchPreviewCard');
  if (!card) return;
  const t = lunchData && lunchData.today;
  const menu = (t && Array.isArray(t.menu)) ? t.menu : [];
  if (!menu.length) { card.hidden = true; return; }
  const dateEl = document.getElementById('lunchPreviewDate');
  const menuEl = document.getElementById('lunchPreviewMenu');
  const nextEl = document.getElementById('lunchPreviewNext');
  if (dateEl) dateEl.textContent = t.label || '';
  if (menuEl) {
    menuEl.textContent = menu.slice(0, 4).join(' · ') +
      (menu.length > 4 ? ' 외 ' + (menu.length - 4) + '가지' : '');
  }
  const next = lunchData.tomorrow;
  const nextMenu = (next && Array.isArray(next.menu)) ? next.menu : [];
  if (nextEl) {
    if (nextMenu.length) {
      nextEl.hidden = false;
      nextEl.textContent = '🌙 내일은 ' + pickMainMenu(nextMenu) + ' 외 ' + Math.max(0, nextMenu.length - 1) + '가지';
    } else {
      nextEl.hidden = true;
    }
  }
  card.hidden = false;
}

async function loadLunch() {
  try {
    const res = await fetch('./data/lunch.json?t=' + Date.now(), { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const json = await res.json();
    if (!json || (!json.today && !json.tomorrow)) throw new Error('empty lunch data');
    lunchData = json;
  } catch (e) {
    lunchData = null;
  }
  renderLunch();
}

/* ---------- 방학 시간표 ---------- */
let vacationData = null;

const VAC_DAY_FULL = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
const VAC_TONES = ['pink', 'sky', 'butter', 'mint', 'lav'];

function normalizeVacation(json) {
  if (!json || !Array.isArray(json.days)) return null;
  const days = json.days.filter(function (d) {
    return d && d.name && /^\d{1,2}:\d{2}$/.test(String(d.start)) && /^\d{1,2}:\d{2}$/.test(String(d.end));
  }).map(function (d, i) {
    return {
      day: Number(d.day),
      label: d.label || (VAC_DAY_FULL[Number(d.day)] || '').slice(0, 1),
      name: String(d.name),
      start: String(d.start),
      end: String(d.end),
      emoji: d.emoji || '🗓️',
      tone: VAC_TONES.indexOf(d.tone) >= 0 ? d.tone : VAC_TONES[i % VAC_TONES.length]
    };
  }).sort(function (a, b) { return a.day - b.day; });
  if (!days.length) return null;
  return {
    title: json.title ? String(json.title) : '방학 시간표',
    startDate: vacParseYMD(json.startDate) ? String(json.startDate).trim() : '',
    updatedAt: json.updatedAt || '',
    note: json.note ? String(json.note).trim() : '',
    days: days,
    piano: normalizePianoNotice(json.pianoNotice),
    tkd: normalizeTkdNotice(json.tkdNotice)
  };
}

/* 방학 시간표 탭 아래에 붙는 학원 안내 카드(예: 음악숲피아노 1월 안내).
   없는 데이터면 null → 카드가 통째로 숨겨져요. */
function normalizePianoNotice(json) {
  if (!json || typeof json !== 'object') return null;
  const items = (Array.isArray(json.items) ? json.items : []).filter(function (it) {
    return it && it.label && it.value;
  }).map(function (it, i) {
    return {
      emoji: it.emoji || '📝',
      label: String(it.label),
      value: String(it.value),
      note: it.note ? String(it.note) : '',
      tone: VAC_TONES.indexOf(it.tone) >= 0 ? it.tone : VAC_TONES[i % VAC_TONES.length]
    };
  });
  const open = (json.open && typeof json.open === 'object') ? json.open : null;
  const hours = (open && Array.isArray(open.hours)) ? open.hours.filter(function (h) {
    return h && h.days && h.time;
  }).map(function (h) {
    return { days: String(h.days), time: String(h.time) };
  }) : [];
  if (!items.length && !hours.length) return null;
  return {
    updatedAt: json.updatedAt || '',
    items: items,
    open: hours.length ? {
      title: open.title ? String(open.title) : '방학 중 오픈 시간',
      note: open.note ? String(open.note) : '',
      warn: open.warn ? String(open.warn) : '',
      hours: hours
    } : null,
    foot: json.foot ? String(json.foot) : ''
  };
}

function renderPiano() {
  const card = document.getElementById('pianoCard');
  const body = document.getElementById('pianoBody');
  if (!card || !body) return;
  const pno = vacationData ? vacationData.piano : null;
  if (!pno) {
    card.hidden = true;
    body.innerHTML = '';
    return;
  }
  let html = '';
  if (pno.items.length) {
    html += '<ul class="pno-list">' + pno.items.map(function (it) {
      return '<li class="pno-item tone-' + it.tone + '">' +
        '<span class="pno-ico" aria-hidden="true">' + esc(it.emoji) + '</span>' +
        '<span class="pno-info">' +
          '<span class="pno-label">' + esc(it.label) + '</span>' +
          '<span class="pno-value">' + esc(it.value) +
            (it.note ? ' <em class="pno-note">' + esc(it.note) + '</em>' : '') +
          '</span>' +
        '</span>' +
      '</li>';
    }).join('') + '</ul>';
  }
  if (pno.open) {
    html += '<div class="pno-open tone-butter">' +
      '<div class="pno-open-head">' +
        '<span class="pno-open-ico" aria-hidden="true">🚪</span>' +
        '<div class="pno-open-title">' +
          '<strong>' + esc(pno.open.title) + '</strong>' +
          (pno.open.note ? '<span>' + esc(pno.open.note) + '</span>' : '') +
        '</div>' +
      '</div>' +
      '<ul class="pno-hours">' + pno.open.hours.map(function (h) {
        return '<li><span class="pno-days">' + esc(h.days) + '</span>' +
          '<span class="pno-dots" aria-hidden="true"></span>' +
          '<span class="pno-time">' + esc(h.time) + '</span></li>';
      }).join('') + '</ul>' +
      (pno.open.warn ? '<p class="pno-warn">⏰ ' + esc(pno.open.warn) + '</p>' : '') +
    '</div>';
  }
  if (pno.foot) html += '<p class="pno-foot">💡 ' + esc(pno.foot) + '</p>';
  body.innerHTML = html;
  card.hidden = false;
}

/* 방학 시간표 탭 아래에 붙는 태권도장 안내 카드(겨울방학 기간·정상 수련 시작).
   없는 데이터면 null → 카드가 통째로 숨겨져요. */
function normalizeTkdNotice(json) {
  if (!json || typeof json !== 'object') return null;
  const items = (Array.isArray(json.items) ? json.items : []).filter(function (it) {
    return it && it.label && it.value;
  }).map(function (it, i) {
    return {
      emoji: it.emoji || '📝',
      label: String(it.label),
      value: String(it.value),
      note: it.note ? String(it.note) : '',
      tone: VAC_TONES.indexOf(it.tone) >= 0 ? it.tone : VAC_TONES[i % VAC_TONES.length]
    };
  });
  if (!items.length) return null;
  return {
    updatedAt: json.updatedAt || '',
    items: items,
    foot: json.foot ? String(json.foot) : ''
  };
}

function renderTkd() {
  const card = document.getElementById('tkdCard');
  const body = document.getElementById('tkdBody');
  if (!card || !body) return;
  const tkd = vacationData ? vacationData.tkd : null;
  if (!tkd) {
    card.hidden = true;
    body.innerHTML = '';
    return;
  }
  let html = '<ul class="tkd-list">' + tkd.items.map(function (it) {
    return '<li class="tkd-item tone-' + it.tone + '">' +
      '<span class="tkd-ico" aria-hidden="true">' + esc(it.emoji) + '</span>' +
      '<span class="tkd-info">' +
        '<span class="tkd-label">' + esc(it.label) + '</span>' +
        '<span class="tkd-value">' + esc(it.value) +
          (it.note ? ' <em class="tkd-note">' + esc(it.note) + '</em>' : '') +
        '</span>' +
      '</span>' +
    '</li>';
  }).join('') + '</ul>';
  if (tkd.foot) html += '<p class="tkd-foot">💡 ' + esc(tkd.foot) + '</p>';
  body.innerHTML = html;
  card.hidden = false;
}

function vacRange(item) {
  return item.start + ' – ' + item.end;
}

/* 방학 시간표 시작일(startDate, YYYY-MM-DD). 예: 2026-12-28 */
const VAC_DAY_SHORT = ['일', '월', '화', '수', '목', '금', '토'];

function vacParseYMD(s) {
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(s || '').trim());
  if (!m) return null;
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  const dt = new Date(y, mo - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return null;
  return dt;
}

/* 오늘과 시작일의 날짜 차이. 시작일이 없거나 잘못됐으면 null */
function vacStartInfo() {
  if (!vacationData || !vacationData.startDate) return null;
  const start = vacParseYMD(vacationData.startDate);
  if (!start) return null;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.round((start - today) / 86400000);
  return {
    date: start,
    diffDays: diffDays,
    before: diffDays > 0,
    month: start.getMonth() + 1,
    day: start.getDate(),
    dow: start.getDay()
  };
}

function vacStartShort(st) {
  return st.month + '/' + st.day + '(' + VAC_DAY_SHORT[st.dow] + ')';
}

function vacStartLong(st) {
  return st.month + '월 ' + st.day + '일(' + VAC_DAY_SHORT[st.dow] + ')';
}

/* 시작일이 이번 주 다음 주(월~일) 안에 들어오는지 — '다음 주 월요일' 표현용 */
function vacIsNextWeek(date) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const sinceMon = (today.getDay() + 6) % 7; /* 월=0 */
  const nextMon = new Date(today.getFullYear(), today.getMonth(), today.getDate() - sinceMon + 7);
  const weekAfter = new Date(nextMon.getFullYear(), nextMon.getMonth(), nextMon.getDate() + 7);
  return date >= nextMon && date < weekAfter;
}

/* 방학 첫 수업 = 시간표에서 가장 빠른 요일(보통 월요일)의 수업 */
function vacFirstItem() {
  if (!vacationData || !vacationData.days.length) return null;
  return vacationData.days.find(function (d) { return d.day === 1; }) || vacationData.days[0];
}

function vacBeforeStartText(st) {
  if (st.diffDays === 1) return '아직 방학 수업 시작 전이에요! 내일부터 만나요 😊';
  const week = vacIsNextWeek(st.date) ? '다음 주 ' : '';
  return '아직 방학 수업 시작 전이에요! ' + st.diffDays + '일 뒤, ' + week + VAC_DAY_FULL[st.dow] + '부터 만나요 😊';
}

function vacTodayItem() {
  if (!vacationData) return null;
  const dow = new Date().getDay();
  return vacationData.days.find(function (d) { return d.day === dow; }) || null;
}

/* 오늘 이후 가장 가까운 수업 (오늘이 주말이면 월요일 수업) */
function vacNextItem() {
  if (!vacationData) return null;
  const dow = new Date().getDay();
  for (let i = 1; i <= 7; i++) {
    const target = (dow + i) % 7;
    const item = vacationData.days.find(function (d) { return d.day === target; });
    if (item) return { item: item, inDays: i };
  }
  return null;
}

function vacTodayState(item) {
  const d = new Date();
  const mins = d.getHours() * 60 + d.getMinutes();
  const s = vacMins(item.start, 0);
  const e = vacMins(item.end, 0);
  if (mins < s) {
    const left = s - mins;
    return left <= 180
      ? '아직 시작 전! ' + left + '분 뒤에 시작해요 ⏰'
      : '오늘 ' + item.start + '에 시작해요 ⏰';
  }
  if (mins < e) return '지금 수업 시간이에요! ' + item.end + '까지 ✨';
  return '오늘 수업은 끝났어요. 수고했어요! 👏';
}

function vacMins(hhmm, fallback) {
  const p = String(hhmm || '').split(':');
  const h = parseInt(p[0], 10);
  const m = parseInt(p[1], 10);
  if (isNaN(h) || isNaN(m)) return fallback || 0;
  return h * 60 + m;
}

function vacNextText(next) {
  if (!next) return '';
  const it = next.item;
  if (next.inDays === 1) return '🌙 내일은 ' + it.name + ' · ' + vacRange(it);
  if (next.inDays === 2) return '📅 모레는 ' + it.name + ' · ' + vacRange(it);
  return '📅 ' + it.label + '요일은 ' + it.name + ' · ' + vacRange(it);
}

function renderVacation() {
  const card = document.getElementById('vacPreviewCard');
  const todayBox = document.getElementById('vacToday');
  const list = document.getElementById('vacList');
  const foot = document.getElementById('vacFoot');

  if (!vacationData) {
    if (card) card.hidden = true;
    if (todayBox) todayBox.innerHTML = '<p class="vac-empty">시간표를 불러오지 못했어요. 잠시 뒤 다시 새로 고쳐 볼까요? 🗓️</p>';
    if (list) list.innerHTML = '';
    if (foot) foot.hidden = true;
    renderPiano();
    renderTkd();
    return;
  }

  const dow = new Date().getDay();
  const startInfo = vacStartInfo();
  const beforeStart = !!(startInfo && startInfo.before);
  const firstItem = vacFirstItem();
  /* 시작일 전에는 오늘 요일 강조·수업 상태를 띄우지 않아요 */
  const todayItem = beforeStart ? null : vacTodayItem();
  const next = beforeStart ? null : vacNextItem();

  /* 오늘의 수업 카드 */
  if (todayBox) {
    if (beforeStart && startInfo && firstItem) {
      todayBox.innerHTML =
        '<div class="vac-today-card is-upcoming tone-' + firstItem.tone + '">' +
          '<div class="vt-head">' +
            '<span class="vt-chip">📅 ' + esc(vacStartLong(startInfo)) + ' 시작 · D-' + startInfo.diffDays + '</span>' +
            '<span class="vt-live">시작 전</span>' +
          '</div>' +
          '<div class="vt-main">' +
            '<span class="vt-ico" aria-hidden="true">' + esc(firstItem.emoji) + '</span>' +
            '<div class="vt-text">' +
              '<strong class="vt-name">첫 수업 · ' + esc(VAC_DAY_FULL[firstItem.day]) + '</strong>' +
              '<span class="vt-time">' + esc(firstItem.name + ' · ' + vacRange(firstItem)) + '</span>' +
            '</div>' +
          '</div>' +
          '<p class="vt-state">' + esc(vacBeforeStartText(startInfo)) + '</p>' +
        '</div>';
    } else if (todayItem) {
      todayBox.innerHTML =
        '<div class="vac-today-card tone-' + todayItem.tone + '">' +
          '<div class="vt-head">' +
            '<span class="vt-chip">오늘 · ' + VAC_DAY_FULL[dow] + '</span>' +
            '<span class="vt-live' + (vacIsNow(todayItem) ? ' is-now' : '') + '">' + (vacIsNow(todayItem) ? '지금 수업 중' : '오늘의 수업') + '</span>' +
          '</div>' +
          '<div class="vt-main">' +
            '<span class="vt-ico" aria-hidden="true">' + esc(todayItem.emoji) + '</span>' +
            '<div class="vt-text">' +
              '<strong class="vt-name">' + esc(todayItem.name) + '</strong>' +
              '<span class="vt-time">' + esc(vacRange(todayItem)) + '</span>' +
            '</div>' +
          '</div>' +
          '<p class="vt-state">' + esc(vacTodayState(todayItem)) + '</p>' +
        '</div>';
    } else {
      const nx = next ? next.item : null;
      todayBox.innerHTML =
        '<div class="vac-today-card is-off">' +
          '<div class="vt-head"><span class="vt-chip">오늘 · ' + VAC_DAY_FULL[dow] + '</span></div>' +
          '<div class="vt-main">' +
            '<span class="vt-ico" aria-hidden="true">🎉</span>' +
            '<div class="vt-text">' +
              '<strong class="vt-name">오늘은 수업이 없어요</strong>' +
              '<span class="vt-time">주말에는 푹 쉬어요! 🌿</span>' +
            '</div>' +
          '</div>' +
          (nx ? '<p class="vt-state">다음 수업은 ' + esc(nx.label + '요일 ' + nx.name + ' · ' + vacRange(nx)) + '</p>' : '') +
        '</div>';
    }
  }

  /* 월~금 시간표 */
  if (list) {
    list.innerHTML = vacationData.days.map(function (d) {
      const on = !beforeStart && d.day === dow;
      return '<li class="vac-day tone-' + d.tone + (on ? ' is-today' : '') + '"' + (on ? ' aria-current="date"' : '') + '>' +
        '<span class="vd-day">' + esc(d.label) + '</span>' +
        '<span class="vd-emoji" aria-hidden="true">' + esc(d.emoji) + '</span>' +
        '<span class="vd-info">' +
          '<span class="vd-name">' + esc(d.name) + '</span>' +
          '<span class="vd-time">' + esc(vacRange(d)) + '</span>' +
        '</span>' +
        (on ? '<span class="vd-tag">오늘</span>' : '') +
      '</li>';
    }).join('');
  }

  if (foot) {
    const parts = [];
    const stamp = lunchUpdatedText(vacationData.updatedAt);
    if (stamp) parts.push(stamp);
    if (vacationData.note) parts.push(vacationData.note);
    foot.hidden = !parts.length;
    foot.textContent = parts.join(' · ');
  }

  /* 홈 화면 미리보기 카드 */
  if (card) {
    const dayEl = document.getElementById('vacPreviewDay');
    const classEl = document.getElementById('vacPreviewClass');
    const nextEl = document.getElementById('vacPreviewNext');
    if (beforeStart && startInfo && firstItem) {
      const ldays = [vacationData.days[0].label, vacationData.days[vacationData.days.length - 1].label];
      const span = ldays[0] === ldays[1] ? ldays[0] : ldays[0] + '~' + ldays[1];
      if (dayEl) dayEl.textContent = vacStartShort(startInfo) + ' 시작 · D-' + startInfo.diffDays;
      if (classEl) classEl.textContent = '첫 수업: ' + firstItem.emoji + ' ' + firstItem.name + ' · ' + vacRange(firstItem);
      if (nextEl) {
        nextEl.hidden = false;
        nextEl.textContent = startInfo.diffDays === 1
          ? '🌙 내일부터 시작해요 · ' + span + ' 시간표 미리보기'
          : '📋 주중 시간표 미리보기 · ' + span + ' ' + vacationData.days.length + '개 수업';
      }
    } else {
      if (dayEl) dayEl.textContent = VAC_DAY_FULL[dow];
      if (classEl) {
        classEl.textContent = todayItem
          ? todayItem.emoji + ' ' + todayItem.name + ' · ' + vacRange(todayItem)
          : '오늘은 수업이 없어요 🎉';
      }
      if (nextEl) {
        const t = vacNextText(next);
        nextEl.hidden = !t;
        nextEl.textContent = t;
      }
    }
    card.hidden = false;
  }

  renderPiano();
  renderTkd();
}

function vacIsNow(item) {
  const d = new Date();
  const mins = d.getHours() * 60 + d.getMinutes();
  return mins >= vacMins(item.start, 0) && mins < vacMins(item.end, 0);
}

function readInlineVacation() {
  const el = document.getElementById('vacationData');
  if (!el) return null;
  try { return JSON.parse(el.textContent); } catch (e) { return null; }
}

async function loadVacation() {
  /* 한국어 주석: 빌드할 때 시간표 JSON이 index.html 안에도 함께 들어가서
     전화가 안 터지거나 파일로 열어도 시간표가 그대로 보여요. */
  vacationData = normalizeVacation(readInlineVacation());
  renderVacation();
  try {
    const res = await fetch('./data/vacation-schedule.json?t=' + Date.now(), { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const json = normalizeVacation(await res.json());
    if (!json) throw new Error('empty vacation data');
    vacationData = json;
  } catch (e) {
    /* 파일을 못 읽어도 인라인 시간표는 그대로 보여요 */
  }
  renderVacation();
}

/* ---------- 마일스톤 & 폭죽 ---------- */
function getTotalCompleted() {
  const currentDone = app.data.missions.filter(function (m) { return m.done; }).length;
  const saved = Number(store.get(LS.milestoneTotal, 0)) || 0;
  const total = Math.max(currentDone, saved);
  if (total !== saved) store.set(LS.milestoneTotal, total);
  return total;
}

function renderMilestones() {
  const totalEl = document.getElementById('milestoneTotal');
  const subEl = document.getElementById('milestoneSub');
  const box = document.getElementById('milestoneBadges');
  if (!box) return;
  const total = getTotalCompleted();
  if (totalEl) totalEl.textContent = '누적 ' + total + '회';
  const next = MILESTONES.find(function (n) { return n > total; });
  if (subEl) {
    if (!next) subEl.textContent = '👑 30회 모두 완성! 언제든 배지를 눌러 폭죽을 다시 볼 수 있어요 🎆';
    else subEl.textContent = '다음 목표(' + next + '회)까지 ' + (next - total) + '번 남았어요! 30회를 채우면 폭죽이 팡팡 🎆';
  }
  box.innerHTML = MILESTONES.map(function (n) {
    const meta = MILESTONE_META[n];
    const earned = total >= n;
    return '<button type="button" class="ms-badge' + (earned ? ' is-earned' : '') + (n === 30 ? ' is-30' : '') + '" data-ms="' + n + '">' +
      '<span class="mb-ico">' + meta.icon + '</span>' +
      '<span class="mb-num">' + n + '회</span>' +
      '</button>';
  }).join('');
}

function showCelebrate(icon, title, desc, grand) {
  const modal = document.getElementById('celebrateModal');
  if (!modal) return;
  document.getElementById('celebrateEmoji').textContent = icon || '🎉';
  document.getElementById('celebrateTitle').textContent = title || '축하해요!';
  document.getElementById('celebrateDesc').textContent = desc || '';
  modal.hidden = false;
  launchFireworks(!!grand);
}

let fwAnim = null;
function launchFireworks(grand) {
  const canvas = document.getElementById('fireworksCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const colors = ['#FF7EB6', '#B388FF', '#FFD166', '#6EE7B7', '#7DD3FC', '#FFA86A'];
  const particles = [];
  function spawnBurst(cx, cy, count) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
      const spd = (grand ? 3.2 : 2.4) + Math.random() * (grand ? 5.2 : 3.6);
      particles.push({
        x: cx, y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.2,
        r: 2.2 + Math.random() * 2.8,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1,
        decay: 0.012 + Math.random() * 0.01
      });
    }
  }

  const bursts = grand ? 10 : 4;
  const gap = grand ? 320 : 280;
  for (let b = 0; b < bursts; b++) {
    setTimeout(function () {
      spawnBurst(w * (0.18 + Math.random() * 0.64), h * (0.18 + Math.random() * 0.42), grand ? 42 : 28);
    }, b * gap);
  }

  if (fwAnim) cancelAnimationFrame(fwAnim);
  const stopAt = performance.now() + (grand ? 5200 : 2800);
  function tick(t) {
    ctx.clearRect(0, 0, w, h);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.07;
      p.vx *= 0.985;
      p.alpha -= p.decay;
      if (p.alpha <= 0) { particles.splice(i, 1); continue; }
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (particles.length || t < stopAt) {
      fwAnim = requestAnimationFrame(tick);
    } else {
      ctx.clearRect(0, 0, w, h);
      fwAnim = null;
    }
  }
  fwAnim = requestAnimationFrame(tick);
}

/* ---------- 렌더 전체 ---------- */
function renderAll() {
  renderNotes();
  renderNotice();
  renderMissions();
  renderMilestones();
  renderStatuses();
  renderFamily();
}

/* ---------- 이벤트 ---------- */
function bind() {
  // 탭
  document.querySelectorAll('.tab').forEach(function (t) {
    t.addEventListener('click', function () { switchTab(t.dataset.tab); });
  });
  document.querySelectorAll('[data-goto]').forEach(function (b) {
    b.addEventListener('click', function () { switchTab(b.dataset.goto); });
  });

  // 쪽지 작성자
  document.querySelectorAll('.author').forEach(function (b) {
    b.addEventListener('click', function () {
      app.author = b.dataset.author;
      renderAuthors();
    });
  });

  // 쪽지 글자수
  const ta = document.getElementById('noteText');
  const counter = document.getElementById('noteCounter');
  ta.addEventListener('input', function () {
    counter.textContent = ta.value.length + ' / 140';
  });

  document.getElementById('btnAddNote').addEventListener('click', async function () {
    const text = ta.value.trim();
    if (!text) { toast('응원 한마디를 적어 주세요 💌'); ta.focus(); return; }
    const payload = { id: uid(), author: app.author, text: text, createdAt: iso(now()) };
    this.disabled = true;
    await write('addMessage', payload);
    this.disabled = false;
    ta.value = '';
    counter.textContent = '0 / 140';
    toast('쪽지를 붙였어요 💌');
  });

  // 쪽지 삭제
  document.getElementById('notesList').addEventListener('click', function (e) {
    const b = e.target.closest('[data-del-note]');
    if (!b) return;
    write('deleteMessage', { id: b.dataset.delNote });
    toast('쪽지를 지웠어요');
  });

  // 미션 추가
  document.getElementById('missionForm').addEventListener('submit', function (e) {
    e.preventDefault();
    const input = document.getElementById('missionText');
    const text = input.value.trim();
    if (!text) { input.focus(); return; }
    write('addMission', { id: uid(), text: text, createdAt: iso(now()) });
    input.value = '';
    toast('미션을 추가했어요 ⭐');
  });

  // 미션 토글 / 삭제
  document.getElementById('missionList').addEventListener('click', function (e) {
    const t = e.target.closest('[data-toggle]');
    if (t) {
      const id = t.dataset.toggle;
      const m = app.data.missions.find(function (x) { return x.id === id; });
      if (!m) return;
      const nextDone = !m.done;
      const box = t.getBoundingClientRect();
      const prevTotal = getTotalCompleted();
      if (nextDone) {
        store.set(LS.milestoneTotal, prevTotal + 1);
      } else {
        const minDone = Math.max(0, app.data.missions.filter(function (x) { return x.done && x.id !== id; }).length);
        store.set(LS.milestoneTotal, Math.max(minDone, prevTotal - 1));
      }
      write('toggleMission', { id: id, done: nextDone, by: app.author, at: iso(now()) });
      if (nextDone) {
        burstStars(box.left + box.width / 2, box.top + box.height / 2, 9);
        const newTotal = getTotalCompleted();
        const hit = MILESTONES.indexOf(newTotal) >= 0 ? newTotal : 0;
        const allDoneNow = app.data.missions.length > 0 && app.data.missions.every(function (x) { return x.done; });
        if (hit) {
          const meta = MILESTONE_META[hit];
          showCelebrate(meta.icon, meta.title, meta.desc, hit === 30);
        } else if (allDoneNow) {
          launchFireworks(false);
          toast('🎉 오늘 미션을 모두 완성했어요! 최고예요!');
        } else {
          toast(DEFAULT_PRAISE[Math.floor(Math.random() * DEFAULT_PRAISE.length)]);
        }
      }
      return;
    }
    const d = e.target.closest('[data-del-mission]');
    if (d) { write('deleteMission', { id: d.dataset.delMission }); toast('미션을 지웠어요'); }
  });

  // 마일스톤 배지 클릭
  const msBox = document.getElementById('milestoneBadges');
  if (msBox) {
    msBox.addEventListener('click', function (e) {
      const b = e.target.closest('[data-ms]');
      if (!b) return;
      const n = Number(b.dataset.ms);
      const total = getTotalCompleted();
      const meta = MILESTONE_META[n];
      if (!meta) return;
      if (total >= n) {
        showCelebrate(meta.icon, meta.title, meta.desc, n === 30);
      } else {
        toast('앞으로 ' + (n - total) + '번 더 완료하면 열려요! 💪');
      }
    });
  }

  // 축하 모달 닫기
  const celModal = document.getElementById('celebrateModal');
  const btnCloseCel = document.getElementById('btnCloseCelebrate');
  if (btnCloseCel && celModal) {
    btnCloseCel.addEventListener('click', function () { celModal.hidden = true; });
    celModal.addEventListener('click', function (e) { if (e.target === celModal) celModal.hidden = true; });
  }

  // 상태 변경
  document.querySelectorAll('[data-set-status]').forEach(function (b) {
    b.addEventListener('click', function () {
      const who = b.dataset.setStatus;
      const st = b.dataset.status;
      write('setStatus', { who: who, status: st });
      const meta = STATUSES[st];
      if (meta) say(who, meta.say || ('이제 ' + meta.emoji + ' ' + meta.label + ' 할게요'));
    });
  });

  // 캐릭터 클릭
  ['chacha', 'sundungi'].forEach(function (who) {
    const el = document.getElementById('actor-' + who);
    el.addEventListener('click', function (e) {
      if (e.target.closest('.pstatus')) return;
      say(who, randomLine(who));
    });
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); say(who, randomLine(who)); }
    });
  });

  // 캐릭터 이름표 상태 → 상태 카드로
  document.querySelectorAll('.pstatus').forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      const who = b.dataset.statusFor;
      const card = document.querySelector('.status-card[data-card="' + who + '"]');
      if (!card) return;
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      card.classList.remove('flash');
      void card.offsetWidth;
      card.classList.add('flash');
      say(who, '아래에서 제 상태를 바꿀 수 있어요!');
    });
  });

  // 책상 / 독서 코너
  document.querySelectorAll('[data-desk]').forEach(function (b) {
    b.addEventListener('click', function () {
      const who = b.dataset.desk;
      const st = who === 'chacha' ? 'work' : 'read';
      write('setStatus', { who: who, status: st });
      say(who, who === 'chacha' ? '책상에 앉았어요! 열일 시작 💻' : '독서 코너가 제일 좋아요 📚');
    });
  });

  // 가족 코너
  document.getElementById('btnUnlock').addEventListener('click', function () { openPad('unlock'); });
  document.getElementById('btnLock').addEventListener('click', function () {
    if (app.api) { lockApp(); toast('비서실을 잠갔어요 🔒'); return; }
    sessionStorage.removeItem(LS.unlocked);
    renderFamily();
    toast('다시 잠갔어요 🔒');
  });
  document.getElementById('btnPinCancel').addEventListener('click', closePads);
  document.getElementById('btnCreateCancel').addEventListener('click', closePads);
  document.getElementById('pinPad').addEventListener('click', function (e) { if (e.target === this) closePads(); });
  document.getElementById('pinCreate').addEventListener('click', function (e) { if (e.target === this) closePads(); });

  document.getElementById('keypad').addEventListener('click', function (e) {
    const b = e.target.closest('[data-key]'); if (b) padInput(b.dataset.key);
  });
  document.getElementById('pinCreateKeys').addEventListener('click', function (e) {
    const b = e.target.closest('[data-key]'); if (b) padInput(b.dataset.key);
  });

  document.getElementById('btnChangePin').addEventListener('click', function () {
    openPad('unlock', function () { openPad('create'); });
  });
  document.getElementById('btnResetPin').addEventListener('click', function () {
    openPad('create');
  });
  document.getElementById('btnPinChange2').addEventListener('click', function () {
    closeSettings();
    if (app.api) { toast('PIN은 Apps Script의 FAMILY_PIN에서 바꿔요'); return; }
    openPad('unlock', function () { openPad('create'); });
  });
  document.getElementById('btnPinReset2').addEventListener('click', function () {
    closeSettings();
    if (app.api) { toast('PIN은 Apps Script의 FAMILY_PIN에서 바꿔요'); return; }
    openPad('create');
  });

  // 가족 PIN 잠금 화면
  const gateKeys = document.getElementById('gateKeys');
  if (gateKeys) {
    gateKeys.addEventListener('click', function (e) {
      const b = e.target.closest('[data-gate]');
      if (b) gateInput(b.dataset.gate);
    });
  }
  const gateOk = document.getElementById('gateOk');
  if (gateOk) gateOk.addEventListener('click', submitGate);
  const gateSettingsBtn = document.getElementById('gateSettings');
  if (gateSettingsBtn) gateSettingsBtn.addEventListener('click', openSettings);
  document.addEventListener('keydown', function (e) {
    const g = document.getElementById('gate');
    if (!g || g.hidden) return;
    if (/^[0-9]$/.test(e.key)) { gateInput(e.key); }
    else if (e.key === 'Backspace') { gateInput('back'); }
    else if (e.key === 'Enter') { submitGate(); }
  });

  // 아이디어
  document.getElementById('ideaForm').addEventListener('submit', function (e) {
    e.preventDefault();
    const input = document.getElementById('ideaInput');
    const v = input.value.trim();
    if (!v) return;
    store.rawSet(LS.idea, v);
    document.getElementById('ideaText').textContent = v;
    input.value = '';
    toast('다음 장면을 담아 뒀어요 🎬');
  });

  // 설정
  document.getElementById('btnSettings').addEventListener('click', openSettings);
  document.getElementById('btnCloseSettings').addEventListener('click', closeSettings);
  document.getElementById('btnCloseSettings2').addEventListener('click', closeSettings);
  document.getElementById('settingsModal').addEventListener('click', function (e) {
    if (e.target === this) closeSettings();
  });
  document.getElementById('btnSaveApi').addEventListener('click', saveApi);
  document.getElementById('btnTestApi').addEventListener('click', testApi);
  document.getElementById('btnClearApi').addEventListener('click', clearApi);
  document.getElementById('btnResetLocal').addEventListener('click', function () {
    const api = store.raw(LS.api, '');
    try {
      Object.keys(LS).forEach(function (k) { if (k !== 'api') localStorage.removeItem(LS[k]); });
    } catch (e) {}
    store.rawSet(LS.api, api);
    app.data = defaultData();
    app.pending = [];
    saveLocal();
    renderAll();
    closeSettings();
    toast('이 기기 데이터를 새로 시작했어요');
    if (app.api) refresh(true);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeSettings();
      closePads();
      const cel = document.getElementById('celebrateModal');
      if (cel) cel.hidden = true;
    }
  });
}

function openSettings() {
  document.getElementById('apiUrl').value = app.api || '';
  const s = document.getElementById('apiStatus');
  s.textContent = '';
  s.classList.remove('err');
  document.getElementById('settingsModal').hidden = false;
}
function closeSettings() { document.getElementById('settingsModal').hidden = true; }

function normalizeApi(v) {
  let u = (v || '').trim();
  if (!u) return '';
  if (/^script\.google\.com\//.test(u)) u = 'https://' + u;
  if (/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+$/.test(u)) u += '/exec';
  if (!/^https:\/\//.test(u)) return null;
  return u;
}

async function testApi() {
  const s = document.getElementById('apiStatus');
  const url = normalizeApi(document.getElementById('apiUrl').value);
  if (url === null) { s.textContent = 'https:// 로 시작하는 주소를 넣어 주세요.'; s.classList.add('err'); return; }
  if (!url) { s.textContent = '웹앱 URL을 먼저 넣어 주세요.'; s.classList.add('err'); return; }
  s.classList.remove('err');
  s.textContent = '확인 중…';
  const prev = app.api;
  app.api = url;
  try {
    const d = await apiCall('read');
    const n = normalize(d);
    s.textContent = '연결 성공! 쪽지 ' + n.messages.length + '개 · 미션 ' + n.missions.length + '개를 읽었어요.';
  } catch (e) {
    if (e && e.message === 'invalid_pin') {
      s.textContent = '연결은 되는데 PIN이 필요한 서버예요. 저장한 뒤 가족 PIN을 입력하면 열려요.';
      s.classList.remove('err');
    } else {
      s.textContent = '연결하지 못했어요 (' + (e.message || '오류') + '). 배포 권한이 "모든 사용자"인지 확인해 주세요.';
      s.classList.add('err');
    }
  } finally {
    app.api = prev;
  }
}

function saveApi() {
  const s = document.getElementById('apiStatus');
  const url = normalizeApi(document.getElementById('apiUrl').value);
  if (url === null) { s.textContent = 'https:// 로 시작하는 주소를 넣어 주세요.'; s.classList.add('err'); return; }
  if (!url) { clearApi(); return; }
  app.api = url;
  store.rawSet(LS.api, url);
  app.pin = '';
  writeSession('');
  stopPolling();
  closeSettings();
  setSync('');
  lockApp('가족 PIN을 넣으면 우리 비서실과 연결돼요.');
}

function clearApi() {
  app.api = '';
  app.pin = '';
  writeSession('');
  store.del(LS.api);
  stopPolling();
  hideGate();
  setSync('offline');
  renderAll();
  document.getElementById('apiUrl').value = '';
  const s = document.getElementById('apiStatus');
  s.classList.remove('err');
  s.textContent = '실시간 연결을 해제했어요. 이 기기에만 저장돼요.';
}

/* ---------- 폴링 ---------- */
let pollTimer = null;
function startPolling() {
  stopPolling();
  if (!app.api) return;
  pollTimer = setInterval(function () {
    if (document.hidden) return;
    refresh(true);
  }, 5000);
}
function stopPolling() {
  if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
}

/* ---------- 시작 ---------- */
function boot() {
  app.api = store.raw(LS.api, '') || '';
  const saved = store.get(LS.data, null);
  const pending = store.get(LS.pending, []);
  app.pending = Array.isArray(pending) ? pending : [];
  app.data = normalize(saved || defaultData());
  saveLocal();

  bind();
  renderAuthors();
  renderAll();
  loadLunch();
  loadVacation();
  setSync('');

  /* 방학 시간표의 '지금 수업 중 / N분 뒤 시작' 안내를 1분마다 새로 맞춰요 */
  setInterval(function () { if (!document.hidden && vacationData) renderVacation(); }, 60000);

  const hash = (location.hash || '').replace('#', '');
  if (['room', 'notes', 'missions', 'lunch', 'vacation', 'family'].indexOf(hash) >= 0) switchTab(hash);

  if (app.api) {
    app.pin = (function () { try { return sessionStorage.getItem(LS.pinSession) || ''; } catch (e) { return ''; } })();
    if (app.pin) { startPolling(); refresh(true); }
    else { lockApp(''); }
  }

  // 캐릭터가 심심하면 돌아다녀요
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduced) {
    setInterval(function () { roam('chacha'); }, 8200);
    setInterval(function () { roam('sundungi'); }, 9600);
    setTimeout(function () {
      say('chacha', '어서 오세요, 사장님! 💗');
    }, 1400);
  }

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && app.api) refresh(true);
  });
}

document.addEventListener('DOMContentLoaded', boot);
