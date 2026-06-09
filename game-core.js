// =========================================================================
// 코어
// =========================================================================

const TOKEN_KEY = 'game_token';
const USERNAME_KEY = 'game_username';
const API_BASE = '/api';

let state = {
  gold: 0,
  gem: 100,
  heroes: {},
  party: [],
  collection: {},
  totalSummons: 0,
  pityCounter: 0,
  bestWave: 0,
  endlessBest: 0,
  currentWave: 1,
  achievements: {},
  lastSaveTime: Date.now(),
  // 포켓몬 개편
  starterId: null,
  currentTrainer: null,
  trainers: {},
  // 도구
  tools: {},
  equippedTools: [],
  toolPityCounter: 0,
  // 스토리
  introShown: false,
};

let gameLoopsStarted = false;
let pendingSave = false;

// API
async function apiCall(path, options = {}) {
  const token = localStorage.getItem(TOKEN_KEY);
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(API_BASE + path, { ...options, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: '응답 오류' }));
    const e = new Error(err.error || 'API 오류');
    e.status = res.status;
    throw e;
  }
  return res.json();
}

// 인증
function switchAuthTab(name) {
  document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
  document.querySelector(`.auth-tab[data-tab="${name}"]`).classList.add('active');
  document.getElementById('loginForm').style.display = name === 'login' ? 'block' : 'none';
  document.getElementById('registerForm').style.display = name === 'register' ? 'block' : 'none';
  document.getElementById('authError').textContent = '';
  document.getElementById('authInfo').textContent = '';
}

async function doRegister() {
  const username = document.getElementById('regUsername').value.trim();
  const password = document.getElementById('regPassword').value;
  const errEl = document.getElementById('authError');
  const infoEl = document.getElementById('authInfo');
  errEl.textContent = ''; infoEl.textContent = '';
  try {
    await apiCall('/register', { method: 'POST', body: JSON.stringify({ username, password }) });
    infoEl.textContent = '가입 완료. 로그인 해주세요.';
    switchAuthTab('login');
    document.getElementById('loginUsername').value = username;
  } catch (e) { errEl.textContent = e.message; }
}

async function doLogin() {
  const username = document.getElementById('loginUsername').value.trim();
  const password = document.getElementById('loginPassword').value;
  const errEl = document.getElementById('authError');
  errEl.textContent = '';
  try {
    const data = await apiCall('/login', { method: 'POST', body: JSON.stringify({ username, password }) });
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(USERNAME_KEY, data.username);
    enterGame();
  } catch (e) { errEl.textContent = e.message; }
}

function doLogout() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USERNAME_KEY);
  location.reload();
}

async function enterGame() {
  document.getElementById('authScreen').style.display = 'none';
  document.getElementById('gameScreen').style.display = 'block';
  document.getElementById('userInfo').textContent = localStorage.getItem(USERNAME_KEY);
  await loadState();
  await loadCollection();
  await loadAchievements();
  updateUI();
  renderHeroes();
  renderParty();
  if (typeof renderCollection === 'function') renderCollection();
  if (typeof renderAchievements === 'function') renderAchievements();
  if (typeof renderShop === 'function') renderShop();
  startGameLoops();
  // 스타팅/트레이너 선택 (선택 완료 시점에 selectTrainer에서 인트로 트리거)
  if (typeof checkOnboarding === 'function') {
    setTimeout(checkOnboarding, 500);
  }
  if (typeof updateTrainerHUD === 'function') updateTrainerHUD();
}

async function checkAuth() {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return;
  try { await apiCall('/me'); enterGame(); }
  catch (e) {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USERNAME_KEY);
  }
}

// state
async function loadState() {
  try {
    const data = await apiCall('/state');
    if (data.state) {
      const loaded = typeof data.state === 'string' ? JSON.parse(data.state) : data.state;
      Object.assign(state, loaded);
      const validIds = new Set(HERO_POOL.map(h => h.id));
      Object.keys(state.heroes || {}).forEach(id => {
        if (!validIds.has(id)) delete state.heroes[id];
        else if (typeof state.heroes[id].engraving !== 'number') state.heroes[id].engraving = 0;
      });
      // collection도 POKEMON_POOL 기준으로 정리 (옛 ID 제거)
      if (state.collection) {
        Object.keys(state.collection).forEach(id => {
          if (!validIds.has(id)) delete state.collection[id];
        });
      } else {
        state.collection = {};
      }
      // heroes에 있으면 collection에 자동 등록
      Object.keys(state.heroes || {}).forEach(id => {
        if (!state.collection[id]) {
          state.collection[id] = { count: state.heroes[id].count || 1, firstObtained: Date.now() };
        }
      });
      state.party = (state.party || []).filter(id => validIds.has(id));
      ['stageIndex','stageProgress','enemyHp','enemyHpMax','exp'].forEach(k => delete state[k]);
      if (typeof state.bestWave !== 'number') state.bestWave = 0;
      if (typeof state.endlessBest !== 'number') state.endlessBest = 0;
      if (typeof state.starterId !== 'string') state.starterId = null;
      if (typeof state.currentTrainer !== 'string') state.currentTrainer = null;
      if (typeof state.trainers !== 'object' || !state.trainers) state.trainers = {};
      if (typeof state.tools !== 'object' || !state.tools) state.tools = {};
      if (!Array.isArray(state.equippedTools)) state.equippedTools = [];
      if (typeof state.toolPityCounter !== 'number') state.toolPityCounter = 0;
      if (typeof state.introShown !== 'boolean') state.introShown = false;
      if (typeof state.currentWave !== 'number') state.currentWave = 1;
      if (!state.achievements) state.achievements = {};
    }
  } catch (e) { console.error('상태 로드 오류:', e); }
}

async function saveState() {
  if (pendingSave) return;
  pendingSave = true;
  state.lastSaveTime = Date.now();
  try {
    await apiCall('/state', { method: 'POST', body: JSON.stringify({ state }) });
    showSaveIndicator('저장됨');
  } catch (e) {
    console.error('저장 오류:', e);
    showSaveIndicator('저장 실패', true);
    if (e.status === 401) {
      alert('세션이 만료되었습니다. 다시 로그인하세요.');
      doLogout();
    }
  } finally { pendingSave = false; }
}

function showSaveIndicator(msg, isError) {
  const el = document.getElementById('saveIndicator');
  if (!el) return;
  el.textContent = msg;
  el.style.color = isError ? '#ff4040' : '#666';
  clearTimeout(showSaveIndicator._t);
  showSaveIndicator._t = setTimeout(() => { el.textContent = ''; }, 2000);
}

// 헬퍼 (getHeroData는 game-data.js에 정의됨)

function getHeroStats(id) {
  const data = getHeroData(id);
  const owned = state.heroes[id];
  if (!data) return null;
  const level = owned?.level || 1;
  const count = owned?.count || 0;
  const engraving = owned?.engraving || 0;

  const levelMult = 1 + (level - 1) * 0.1;
  const engAtk = 1 + engraving * ENGRAVING_BONUS.atk;
  const engHp  = 1 + engraving * ENGRAVING_BONUS.hp;
  const engDef = 1 + engraving * ENGRAVING_BONUS.def;

  // 트레이너 부스트
  let trainerMult = { atk: 1, hp: 1, def: 1, spd: 1 };
  if (state.currentTrainer && TRAINER_INFO[state.currentTrainer]) {
    const t = TRAINER_INFO[state.currentTrainer];
    const tLevel = state.trainers?.[state.currentTrainer]?.level || 1;
    const lvMult = getTrainerLevelMultiplier(tLevel);
    const all = (t.boostAll || 0) * lvMult;
    trainerMult.atk = 1 + all + (t.boostAtk || 0) * lvMult;
    trainerMult.hp  = 1 + all + (t.boostHp || 0) * lvMult;
    trainerMult.def = 1 + all + (t.boostDef || 0) * lvMult;
    trainerMult.spd = 1 + all + (t.boostAttackSpeed || 0) * lvMult;
  }

  // 도구 효과
  const toolEff = (typeof getEquippedToolsEffect === 'function') ? getEquippedToolsEffect()
    : { atkMult: 1, hpMult: 1, defMult: 1, spdMult: 1, rangeBonus: 0 };

  return {
    ...data,
    level, count, engraving,
    atk: Math.floor(data.baseAtk * levelMult * engAtk * trainerMult.atk * toolEff.atkMult),
    hp:  Math.floor(data.baseHp  * levelMult * engHp  * trainerMult.hp  * toolEff.hpMult),
    def: Math.floor(data.baseDef * levelMult * engDef * trainerMult.def * toolEff.defMult),
    attackSpeed: data.attackSpeed * trainerMult.spd * toolEff.spdMult,
    range: data.range + (toolEff.rangeBonus || 0),
  };
}

function calcTotalPower() {
  return state.party.reduce((sum, id) => {
    const s = getHeroStats(id);
    if (!s) return sum;
    return sum + s.atk * 2 + s.hp / 5 + s.def * 3;
  }, 0) | 0;
}

function updateUI() {
  document.getElementById('goldVal').textContent = state.gold.toLocaleString();
  document.getElementById('gemVal').textContent = state.gem.toLocaleString();
  document.getElementById('waveVal').textContent = `${state.currentWave} (최고 ${state.bestWave})`;
  document.getElementById('powerVal').textContent = calcTotalPower().toLocaleString();
  document.getElementById('partyCount').textContent = state.party.length;
  document.getElementById('heroCount').textContent = Object.keys(state.heroes).length;
  document.getElementById('collectionCount').textContent =
    `${Object.keys(state.collection).filter(id => id.startsWith('p_')).length} / ${HERO_POOL.length}`;
  const pityEl = document.getElementById('pityRemaining');
  if (pityEl) pityEl.textContent = PITY_LIMIT - (state.pityCounter || 0);
  if (typeof updateToolPityDisplay === 'function') updateToolPityDisplay();
  if (typeof updateTrainerHUD === 'function') updateTrainerHUD();
}

function startGameLoops() {
  if (gameLoopsStarted) return;
  gameLoopsStarted = true;
  setInterval(() => { saveState(); }, 30000);
}

// 도감
async function loadCollection() {
  try {
    const data = await apiCall('/collection');
    state.collection = {};
    (data.items || []).forEach(it => {
      state.collection[it.hero_id] = {
        firstAt: it.first_obtained_at,
        count: it.obtain_count,
      };
    });
  } catch (e) { console.error('도감 로드 오류:', e); }
}

async function markCollection(heroId) {
  try {
    await apiCall('/collection', { method: 'POST', body: JSON.stringify({ hero_id: heroId }) });
    if (!state.collection[heroId]) {
      state.collection[heroId] = { firstAt: new Date().toISOString(), count: 1 };
    } else {
      state.collection[heroId].count++;
    }
  } catch (e) { console.error('도감 기록 오류:', e); }
}

// 업적
async function loadAchievements() {
  try {
    const data = await apiCall('/achievements');
    state.achievements = {};
    (data.items || []).forEach(it => {
      state.achievements[it.achievement_id] = {
        progress: it.progress,
        completed: !!it.completed,
      };
    });
  } catch (e) { console.error('업적 로드 오류:', e); }
}

async function bumpAchievement(id, amount = 1, setValue = null) {
  const def = ACHIEVEMENTS.find(a => a.id === id);
  if (!def) return;
  const cur = state.achievements[id] || { progress: 0, completed: false };
  if (cur.completed) return;
  const newProgress = setValue !== null ? Math.max(cur.progress, setValue) : cur.progress + amount;
  const completed = newProgress >= def.target;

  cur.progress = newProgress;
  cur.completed = completed;
  state.achievements[id] = cur;

  try {
    await apiCall('/achievements', {
      method: 'POST',
      body: JSON.stringify({ achievement_id: id, progress: newProgress, completed: completed ? 1 : 0 })
    });
  } catch (e) { console.error('업적 저장 오류:', e); }

  if (completed) {
    if (def.reward.gem) state.gem += def.reward.gem;
    if (def.reward.gold) state.gold += def.reward.gold;
    showToast(`업적 달성! ${def.name} +젬 ${def.reward.gem || 0}`);
    updateUI();
    saveState();
  }
}

// 탭
function switchTab(ev, name) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.panel').forEach(p => p.classList.add('hidden'));
  ev.target.classList.add('active');
  document.getElementById('panel-' + name).classList.remove('hidden');
  if (name === 'td' && typeof tdInit === 'function' && !window.TD?.ctx) tdInit();
  if (name === 'ranking') loadRanking();
  if (name === 'collection' && typeof renderCollection === 'function') renderCollection();
  if (name === 'achievements' && typeof renderAchievements === 'function') renderAchievements();
  if (name === 'shop' && typeof renderShop === 'function') renderShop();
  if (name === 'tools' && typeof renderTools === 'function') renderTools();
  if (name === 'summon' && typeof updateToolPityDisplay === 'function') updateToolPityDisplay();
}

function closeModal(id) {
  document.getElementById(id).classList.add('hidden');
}

// 토스트
function showToast(msg, type = 'info') {
  const root = document.getElementById('toastRoot');
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  el.textContent = msg;
  root.appendChild(el);
  setTimeout(() => { el.classList.add('show'); }, 10);
  setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => el.remove(), 300);
  }, 3500);
}

// =========================================================================
// 영웅 카드 (이미지 꽉 채움)
// =========================================================================
function heroPortraitHTML(s) {
  // 포켓몬은 dexNo로 URL 생성, 옛 image 필드도 폴백
  const imgUrl = s.dexNo ? getPokemonImage(s.dexNo) : (s.image || '');
  return `
    <div class="hero-portrait">
      <img src="${imgUrl}" alt="${s.name}" loading="lazy" onerror="this.style.display='none';this.parentNode.querySelector('.placeholder').style.display='flex';">
      <div class="placeholder">${(s.name||'?').charAt(0)}</div>
    </div>`;
}

// 각인 표시: ✦ 별 (골드)
function engravingStars(level) {
  if (!level) return '';
  return `<div class="engraving-stars">${'✦'.repeat(level)}</div>`;
}

function renderHeroes() {
  const grid = document.getElementById('heroesGrid');
  if (!grid) return;
  const ids = Object.keys(state.heroes);
  if (ids.length === 0) {
    grid.innerHTML = '<p class="empty-msg">소환에서 포켓몬를 뽑아보세요</p>';
    return;
  }
  ids.sort((a, b) => {
    const ra = getHeroData(a)?.rarity || 0, rb = getHeroData(b)?.rarity || 0;
    if (ra !== rb) return rb - ra;
    return (state.heroes[b].level || 1) - (state.heroes[a].level || 1);
  });
  grid.innerHTML = ids.map(id => {
    const s = getHeroStats(id);
    if (!s) return '';
    const inParty = state.party.includes(id);
    return `
      <div class="hero-card rarity-${s.rarity} ${inParty ? 'in-party' : ''}" onclick="openHeroDetail('${id}')">
        ${s.count > 1 ? `<div class="count-badge">${s.count}</div>` : ''}
        ${heroPortraitHTML(s)}
        <div class="card-body">
          <div class="stars">${'★'.repeat(s.rarity)}</div>
          <div class="name">${s.name}</div>
          <div class="card-meta-row">
            <span class="lv-tag">Lv.${s.level}</span>
            
          </div>
          <div class="engraving-stars">${'★'.repeat(s.engraving)}${'·'.repeat(ENGRAVING_MAX - s.engraving)}</div>
        </div>
      </div>`;
  }).join('');
}

function renderParty() {
  const grid = document.getElementById('partyGrid');
  if (!grid) return;
  const ids = Object.keys(state.heroes);
  if (ids.length === 0) {
    grid.innerHTML = '<p class="empty-msg">먼저 포켓몬를 소환하세요</p>';
    return;
  }
  ids.sort((a, b) => (getHeroData(b)?.rarity || 0) - (getHeroData(a)?.rarity || 0));
  grid.innerHTML = ids.map(id => {
    const s = getHeroStats(id);
    if (!s) return '';
    const inParty = state.party.includes(id);
    return `
      <div class="hero-card rarity-${s.rarity} ${inParty ? 'in-party' : ''}" onclick="toggleParty('${id}')">
        ${inParty ? '<div class="count-badge check">✓</div>' : ''}
        ${heroPortraitHTML(s)}
        <div class="card-body">
          <div class="stars">${'★'.repeat(s.rarity)}</div>
          <div class="name">${s.name}</div>
          <div class="card-meta-row">
            <span class="lv-tag">공 ${s.atk}</span>
            
          </div>
          <div class="engraving-stars">${'★'.repeat(s.engraving)}${'·'.repeat(ENGRAVING_MAX - s.engraving)}</div>
        </div>
      </div>`;
  }).join('');
}

function toggleParty(id) {
  if (!state.heroes[id]) return;
  const idx = state.party.indexOf(id);
  if (idx >= 0) {
    state.party.splice(idx, 1);
  } else {
    if (state.party.length >= 5) {
      showToast('파티는 최대 5명까지 편성 가능합니다');
      return;
    }
    state.party.push(id);
  }
  updateUI();
  renderParty();
  renderHeroes();
  saveState();
  // 타워디펜스에 파티 변경 알림
  if (typeof tdRefreshPicker === 'function') tdRefreshPicker();
}

// 상세 모달
function openHeroDetail(id) {
  const s = getHeroStats(id);
  if (!s) return;
  const isMaxLevel = s.level >= MAX_LEVEL;
  const levelCost = isMaxLevel ? 0 : s.level * 100;
  const inParty = state.party.includes(id);

  const eng = s.engraving;
  const engNext = eng < ENGRAVING_MAX ? ENGRAVING_COST[eng] : null;
  const canEngrave = engNext !== null && s.count >= engNext + 1;

  let engBlock = '';
  if (eng >= ENGRAVING_MAX) {
    engBlock = `
      <div class="engrave-section">
        <div class="engrave-title">각인 <span class="engrave-stars-big">${'✦'.repeat(ENGRAVING_MAX)}</span> <strong>최대</strong></div>
        <div class="engrave-info">5각 완성. 더 이상 각인할 수 없습니다.</div>
      </div>`;
  } else {
    engBlock = `
      <div class="engrave-section">
        <div class="engrave-title">각인 <span class="engrave-stars-big">${'✦'.repeat(eng)}</span><span class="engrave-stars-empty">${'✦'.repeat(ENGRAVING_MAX - eng)}</span> <strong>${eng}/${ENGRAVING_MAX}</strong></div>
        <div class="engrave-info">
          다음 단계: <strong>${engNext}장</strong> 필요 (보유 ${Math.max(0, s.count - 1)}장)<br>
          단계당 효과: 공격 +5% · 체력 +5% · 방어 +3%
        </div>
        <button class="action-btn primary" onclick="engraveHero('${id}')" ${canEngrave ? '' : 'disabled'}>
          ${canEngrave ? `각인 ${eng + 1}단계로 새기기` : '재료 부족'}
        </button>
      </div>`;
  }

  document.getElementById('heroDetailContent').innerHTML = `
    <h3>${'★'.repeat(s.rarity)} ${s.name}</h3>
    ${heroPortraitHTML(s)}
    
    <div class="detail-row"><span>레벨</span><span>Lv.${s.level}${isMaxLevel ? ' (최대)' : ''}</span></div>
    <div class="detail-row"><span>보유</span><span>${s.count}장</span></div>
    <div class="detail-row"><span>공격력</span><span>${s.atk}</span></div>
    <div class="detail-row"><span>체력</span><span>${s.hp}</span></div>
    <div class="detail-row"><span>방어력</span><span>${s.def}</span></div>
    <div class="detail-row"><span>사거리</span><span>${s.range}</span></div>
    <div class="detail-row"><span>공격속도</span><span>${s.attackSpeed}/s</span></div>
    <div class="detail-row"><span>배치 비용</span><span>${s.cost} G</span></div>
    ${engBlock}
    <div class="hero-actions">
      <button class="action-btn primary" onclick="levelUpHero('${id}')" ${(isMaxLevel || state.gold < levelCost) ? 'disabled' : ''}>${isMaxLevel ? '최대 레벨' : `레벨업 (${levelCost} G)`}</button>
      <button class="action-btn" onclick="toggleParty('${id}');closeModal('heroModal')">${inParty ? '파티 제외' : '파티 추가'}</button>
      <button class="action-btn" onclick="closeModal('heroModal')">닫기</button>
    </div>`;
  document.getElementById('heroModal').classList.remove('hidden');
}

function levelUpHero(id) {
  const owned = state.heroes[id];
  const data = getHeroData(id);
  if (!owned || !data) return;
  if ((owned.level || 1) >= MAX_LEVEL) return showToast(`최대 레벨(${MAX_LEVEL}) 도달`);
  const cost = owned.level * 100;
  if (state.gold < cost) return showToast('포켓달러가 부족합니다');
  state.gold -= cost;
  owned.level = (owned.level || 1) + 1;
  if (owned.level >= 30) bumpAchievement('level_max', 0, owned.level);

  // 진화 처리
  const evo = EVOLUTION_CHAIN[id];
  if (evo && owned.level >= evo.evolveAtLv) {
    evolvePokemon(id, evo);
    saveState();
    return;
  }

  updateUI();
  renderHeroes();
  renderParty();
  openHeroDetail(id);
  saveState();
}

// 진화 처리
function evolvePokemon(fromId, evo) {
  const fromData = getPokemonData(fromId);
  const toData = getPokemonData(evo.evolveTo);
  if (!fromData || !toData) return;

  const owned = state.heroes[fromId];
  if (!owned) return;

  const newOwned = {
    level: owned.level,
    count: owned.count,
    engraving: owned.engraving || 0,
  };
  state.heroes[evo.evolveTo] = newOwned;

  if (!state.collection[evo.evolveTo]) {
    state.collection[evo.evolveTo] = { count: newOwned.count, firstObtained: Date.now() };
  } else {
    state.collection[evo.evolveTo].count += newOwned.count;
  }

  delete state.heroes[fromId];

  const partyIdx = state.party.indexOf(fromId);
  if (partyIdx !== -1) state.party[partyIdx] = evo.evolveTo;

  if (state.starterId === fromId) state.starterId = evo.evolveTo;

  showEvolutionAnimation(fromData, toData);

  updateUI();
  renderHeroes();
  renderParty();
  if (typeof renderCollection === 'function') renderCollection();
}

function showEvolutionAnimation(fromData, toData) {
  let overlay = document.getElementById('evolutionOverlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'evolutionOverlay';
    overlay.className = 'evolution-overlay';
    document.body.appendChild(overlay);
  }
  overlay.innerHTML = `
    <div class="evolution-content">
      <div class="evolution-title">진화!</div>
      <div class="evolution-stage">
        <div>
          <div class="evolution-pokemon from">
            <img src="${getPokemonImage(fromData.dexNo)}" alt="${fromData.name}">
          </div>
          <div class="evolution-name-from">${fromData.name}</div>
        </div>
        <div class="evolution-arrow">▶</div>
        <div>
          <div class="evolution-pokemon to">
            <img src="${getPokemonImage(toData.dexNo)}" alt="${toData.name}">
          </div>
          <div class="evolution-name-to">${toData.name}</div>
        </div>
      </div>
      <button class="evolution-close" onclick="closeEvolutionOverlay()">계속</button>
    </div>
  `;
  overlay.style.display = 'flex';
}

function closeEvolutionOverlay() {
  const o = document.getElementById('evolutionOverlay');
  if (o) o.style.display = 'none';
}

// 각인
function engraveHero(id) {
  const owned = state.heroes[id];
  if (!owned) return;
  const eng = owned.engraving || 0;
  if (eng >= ENGRAVING_MAX) return showToast('이미 최대 각인 단계입니다');

  const required = ENGRAVING_COST[eng];
  if (owned.count < required + 1) {
    return showToast(`${required}장이 더 필요합니다 (현재 보유 ${owned.count}장)`);
  }

  owned.count -= required;
  owned.engraving = eng + 1;

  showToast(`${getHeroData(id).name} 각인 ${owned.engraving}단계 달성!`);

  bumpAchievement('first_engrave', 0, 1);
  if (owned.engraving >= ENGRAVING_MAX) {
    bumpAchievement('engrave_max', 0, ENGRAVING_MAX);
  }

  updateUI();
  renderHeroes();
  renderParty();
  openHeroDetail(id);
  saveState();
}

// 랭킹
async function loadRanking() {
  const body = document.getElementById('rankingBody');
  body.innerHTML = '<tr><td colspan="4" class="empty-row">불러오는 중...</td></tr>';
  try {
    const data = await apiCall('/ranking');
    if (!data.rankings || data.rankings.length === 0) {
      body.innerHTML = '<tr><td colspan="4" class="empty-row">아직 기록이 없습니다</td></tr>';
      return;
    }
    body.innerHTML = data.rankings.map((r, i) => `
      <tr>
        <td>${i + 1}</td>
        <td>${escapeHtml(r.username)}</td>
        <td>${r.max_stage}</td>
        <td>${r.total_power.toLocaleString()}</td>
      </tr>
    `).join('');
  } catch (e) {
    body.innerHTML = `<tr><td colspan="4" class="empty-row" style="color:#ff4040">로드 실패: ${e.message}</td></tr>`;
  }
}

async function submitRanking() {
  try {
    await apiCall('/ranking', {
      method: 'POST',
      body: JSON.stringify({ max_wave: state.bestWave, total_power: calcTotalPower() })
    });
  } catch (e) { console.error('랭킹 등록 오류:', e); }
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

window.addEventListener('beforeunload', () => {
  if (Object.keys(state.heroes).length > 0) {
    navigator.sendBeacon && navigator.sendBeacon(
      API_BASE + '/state',
      new Blob([JSON.stringify({ state })], { type: 'application/json' })
    );
  }
});

document.addEventListener('DOMContentLoaded', () => {
  checkAuth();
  if (typeof initDisguise === 'function') initDisguise();
});
