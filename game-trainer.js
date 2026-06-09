// =========================================================================
// 트레이너 + 스타팅 포켓몬 시스템
// =========================================================================

// 게임 시작 시 호출: 스타팅/트레이너 선택 안 되었으면 모달 표시
function checkOnboarding() {
  if (!state.starterId) {
    openStarterModal();
  } else if (!state.currentTrainer) {
    openTrainerSelectModal(true); // first time
  }
}

// =========================================================================
// 스타팅 포켓몬 선택
// =========================================================================
let _starterSelectedGen = 1;

function openStarterModal() {
  let modal = document.getElementById('starterModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'starterModal';
    modal.className = 'modal starter-modal';
    document.body.appendChild(modal);
  }
  _starterSelectedGen = 1;
  renderStarterModal();
  modal.style.display = 'flex';
}

function renderStarterModal() {
  const modal = document.getElementById('starterModal');
  if (!modal) return;

  const starters = STARTER_POOL.filter(p => p.gen === _starterSelectedGen);

  modal.innerHTML = `
    <div class="modal-content starter-content">
      <h2 class="starter-title">파트너 포켓몬을 선택하세요</h2>
      <p class="starter-desc">한 번 선택한 스타팅 포켓몬은 변경할 수 없습니다.<br>레벨 16, 36에서 진화합니다.</p>

      <div class="starter-grid">
        ${starters.map(p => `
          <div class="starter-card" onclick="confirmStarter('${p.id}')">
            <div class="starter-portrait">
              <img src="${getPokemonImage(p.dexNo)}" alt="${p.name}" loading="lazy"
                   onerror="this.style.display='none';this.parentNode.querySelector('.placeholder').style.display='flex';">
              <div class="placeholder">${p.name.charAt(0)}</div>
            </div>
            <div class="starter-name">${p.name}</div>
            
            <div class="starter-stats">
              <span>공 ${p.baseAtk}</span>
              <span>체 ${p.baseHp}</span>
              <span>방 ${p.baseDef}</span>
            </div>
          </div>
        `).join('')}
      </div>

      <div class="starter-gen-tabs">
        <button class="gen-tab ${_starterSelectedGen === 1 ? 'active' : ''}" onclick="selectStarterGen(1)">1세대</button>
        <button class="gen-tab ${_starterSelectedGen === 2 ? 'active' : ''}" onclick="selectStarterGen(2)">2세대</button>
        <button class="gen-tab ${_starterSelectedGen === 3 ? 'active' : ''}" onclick="selectStarterGen(3)">3세대</button>
      </div>
    </div>
  `;
}

function selectStarterGen(gen) {
  _starterSelectedGen = gen;
  renderStarterModal();
}

async function confirmStarter(starterId) {
  const p = STARTER_POOL.find(s => s.id === starterId);
  if (!p) return;
  if (!confirm(`${p.name}을(를) 파트너 포켓몬으로 선택하시겠습니까?\n\n변경할 수 없습니다.`)) return;

  state.starterId = starterId;
  // 스타팅 포켓몬 자동 획득 + 파티 1번 슬롯에 추가
  if (!state.heroes[starterId]) {
    state.heroes[starterId] = { level: 1, count: 1, engraving: 0 };
    state.collection[starterId] = { count: 1, firstObtained: Date.now() };
  }
  if (!state.party.includes(starterId)) {
    state.party = [starterId, ...state.party].slice(0, 6); // 최대 6명
  }

  document.getElementById('starterModal').style.display = 'none';
  showToast(`${p.name}을(를) 선택했습니다!`);
  await saveState();
  updateUI();
  if (typeof renderHeroes === 'function') renderHeroes();
  if (typeof renderParty === 'function') renderParty();

  // 트레이너 선택으로 이어짐
  setTimeout(() => openTrainerSelectModal(true), 500);
}

// =========================================================================
// 트레이너 선택
// =========================================================================
function openTrainerSelectModal(isFirstTime = false) {
  let modal = document.getElementById('trainerModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'trainerModal';
    modal.className = 'modal trainer-modal';
    document.body.appendChild(modal);
  }
  renderTrainerSelectModal(isFirstTime);
  modal.style.display = 'flex';
}

function renderTrainerSelectModal(isFirstTime) {
  const modal = document.getElementById('trainerModal');
  if (!modal) return;

  const current = state.currentTrainer;

  modal.innerHTML = `
    <div class="modal-content trainer-content">
      <div class="trainer-modal-header">
        <h2>${isFirstTime ? '트레이너를 선택하세요' : '트레이너 변경'}</h2>
        ${!isFirstTime ? `<button class="close-btn" onclick="closeTrainerModal()">×</button>` : ''}
      </div>
      <p class="trainer-modal-desc">
        ${isFirstTime
          ? '트레이너마다 능력치 부스트와 특수 효과가 다릅니다.<br>나중에 결정 ' + TRAINER_CHANGE_COST + '으로 변경 가능합니다.'
          : '변경하면 새 트레이너는 Lv.1부터 시작합니다. (기존 트레이너 레벨은 보존됩니다)<br>변경 비용: <b>결정 ' + TRAINER_CHANGE_COST + '</b>'
        }
      </p>

      <div class="trainer-list">
        ${TRAINER_IDS.map(tid => {
          const t = TRAINER_INFO[tid];
          const trainerData = state.trainers?.[tid] || { level: 1, exp: 0 };
          const isCurrent = current === tid;
          const expReq = getTrainerExpForNextLevel(trainerData.level);
          const expRatio = Math.min(1, trainerData.exp / expReq);
          return `
            <div class="trainer-card ${isCurrent ? 'current' : ''}" onclick="${isFirstTime ? `selectTrainer('${tid}', true)` : `changeTrainer('${tid}')`}">
              <div class="trainer-icon" style="border-color:${t.color}">
                <img src="${t.iconUrl}" alt="${t.name}" loading="lazy"
                     onerror="this.style.display='none';this.parentNode.querySelector('.placeholder').style.display='flex';">
                <div class="placeholder">${t.name.charAt(0)}</div>
              </div>
              <div class="trainer-body">
                <div class="trainer-name-row">
                  <span class="trainer-name" style="color:${t.color}">${t.name}</span>
                  <span class="trainer-level">Lv.${trainerData.level}</span>
                </div>
                <div class="trainer-desc">${t.desc}</div>
                <div class="trainer-stats">${formatTrainerBoost(t)}</div>
                <div class="trainer-special">✦ ${t.specialDesc}</div>
                ${trainerData.level < MAX_TRAINER_LEVEL ? `
                  <div class="trainer-exp-bar">
                    <div class="trainer-exp-fill" style="width:${expRatio*100}%;background:${t.color}"></div>
                  </div>
                  <div class="trainer-exp-text">${trainerData.exp} / ${expReq} 경험치</div>
                ` : '<div class="trainer-max">최대 레벨 달성</div>'}
                ${isCurrent ? '<div class="trainer-current-badge">현재 선택 중</div>' : ''}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function formatTrainerBoost(t) {
  const parts = [];
  if (t.boostAll)         parts.push(`모든 능력 +${(t.boostAll * 100).toFixed(0)}%`);
  if (t.boostAtk)         parts.push(`공격 +${(t.boostAtk * 100).toFixed(0)}%`);
  if (t.boostHp)          parts.push(`체력 +${(t.boostHp * 100).toFixed(0)}%`);
  if (t.boostDef)         parts.push(`방어 +${(t.boostDef * 100).toFixed(0)}%`);
  if (t.boostAttackSpeed) parts.push(`공속 +${(t.boostAttackSpeed * 100).toFixed(0)}%`);
  return parts.join(' · ');
}

function closeTrainerModal() {
  document.getElementById('trainerModal').style.display = 'none';
}

async function selectTrainer(trainerId, isFirstTime = false) {
  const t = TRAINER_INFO[trainerId];
  if (!t) return;
  if (isFirstTime) {
    if (!confirm(`${t.name}을(를) 트레이너로 선택하시겠습니까?`)) return;
    state.currentTrainer = trainerId;
    state.trainers[trainerId] = state.trainers[trainerId] || { level: 1, exp: 0 };
    showToast(`${t.name} 트레이너로 시작합니다!`);
    document.getElementById('trainerModal').style.display = 'none';
    await saveState();
    updateUI();
    if (typeof renderHeroes === 'function') renderHeroes();
    if (typeof renderParty === 'function') renderParty();
    if (typeof updateTrainerHUD === 'function') updateTrainerHUD();
    // 스타팅 + 트레이너 둘 다 선택 완료 → 인트로 컷신
    if (state.starterId && !state.introShown && typeof showIntroScene === 'function') {
      setTimeout(() => showIntroScene(state.starterId), 300);
    }
  }
}

async function changeTrainer(trainerId) {
  const t = TRAINER_INFO[trainerId];
  if (!t) return;
  if (state.currentTrainer === trainerId) {
    showToast('이미 선택된 트레이너입니다');
    return;
  }
  if (state.gem < TRAINER_CHANGE_COST) {
    showToast(`결정이 부족합니다 (${TRAINER_CHANGE_COST} 필요)`);
    return;
  }
  if (!confirm(`${t.name}(으)로 변경하시겠습니까?\n\n결정 ${TRAINER_CHANGE_COST}이(가) 소모됩니다.\n현재 트레이너의 레벨은 보존됩니다.`)) return;

  state.gem -= TRAINER_CHANGE_COST;
  state.currentTrainer = trainerId;
  state.trainers[trainerId] = state.trainers[trainerId] || { level: 1, exp: 0 };
  showToast(`${t.name}(으)로 변경되었습니다 (Lv.${state.trainers[trainerId].level})`);
  closeTrainerModal();
  await saveState();
  updateUI();
  if (typeof renderHeroes === 'function') renderHeroes();
  if (typeof renderParty === 'function') renderParty();
  if (typeof updateTrainerHUD === 'function') updateTrainerHUD();
}

// =========================================================================
// 트레이너 경험치 / 레벨업
// =========================================================================
function grantTrainerExp(amount) {
  if (!state.currentTrainer || !amount) return;
  const tid = state.currentTrainer;
  state.trainers[tid] = state.trainers[tid] || { level: 1, exp: 0 };
  const td = state.trainers[tid];

  if (td.level >= MAX_TRAINER_LEVEL) return;

  td.exp += amount;
  let leveled = false;
  while (td.level < MAX_TRAINER_LEVEL && td.exp >= getTrainerExpForNextLevel(td.level)) {
    td.exp -= getTrainerExpForNextLevel(td.level);
    td.level++;
    leveled = true;
  }
  if (leveled) {
    const t = TRAINER_INFO[tid];
    showToast(`${t.name} 트레이너 레벨 업! Lv.${td.level}`);
  }
}

// =========================================================================
// 좌측 하단 트레이너 HUD
// =========================================================================
function updateTrainerHUD() {
  const hud = document.getElementById('trainerHUD');
  if (!hud) return;
  if (!state.currentTrainer) {
    hud.style.display = 'none';
    return;
  }
  const tid = state.currentTrainer;
  const t = TRAINER_INFO[tid];
  const td = state.trainers?.[tid] || { level: 1, exp: 0 };
  const expReq = getTrainerExpForNextLevel(td.level);
  const expRatio = Math.min(1, td.exp / expReq);

  hud.style.display = 'flex';
  hud.innerHTML = `
    <div class="trainer-hud-inner" onclick="openTrainerSelectModal(false)" title="클릭하여 트레이너 변경">
      <div class="trainer-hud-icon" style="border-color:${t.color}">
        <img src="${t.iconUrl}" alt="${t.name}" loading="lazy"
             onerror="this.style.display='none';this.parentNode.querySelector('.placeholder').style.display='flex';">
        <div class="placeholder">${t.name.charAt(0)}</div>
      </div>
      <div class="trainer-hud-info">
        <div class="trainer-hud-name" style="color:${t.color}">${t.name}</div>
        <div class="trainer-hud-level">Lv.${td.level}${td.level >= MAX_TRAINER_LEVEL ? ' (MAX)' : ''}</div>
        ${td.level < MAX_TRAINER_LEVEL ? `
          <div class="trainer-hud-exp">
            <div class="trainer-hud-exp-fill" style="width:${expRatio*100}%;background:${t.color}"></div>
          </div>
        ` : ''}
      </div>
    </div>
  `;
}
