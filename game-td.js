// =========================================================================
// 타워디펜스 - 적 유형 4종, 적은 멈추지 않고 진행
// =========================================================================

// 속성별 스킬 (회복 제거)
const SKILLS = {
  '근접':   { cooldown: 11, color: '#ff4040' }, // 도발: 지속시간 성급별
  '원거리': { cooldown: 13, color: '#ffd700' }, // 광전사: 강도 성급별, 4초 고정
  '마법':   { cooldown: 15, color: '#5acfff' }, // 빙결: 강도 성급별, 3초 고정
};

// 성급별 효과 강도 (%) - 1/2/3/4/5성
const SKILL_POWER = [0, 0.10, 0.20, 0.30, 0.40, 0.60]; // index = rarity
// 성급별 지속시간 (초) - 도발용. 1/2/3/4/5성
const SKILL_DURATION = [0, 1, 2, 3, 4, 6]; // index = rarity
// 고정 지속시간
const BERSERK_DURATION = 4; // 광전사 4초 고정
const FREEZE_DURATION = 3;  // 빙결 3초 고정

const TD = {
  ctx: null, canvas: null,
  W: 800, H: 480,
  GRID: 40,
  COLS: 20,
  ROWS: 12,
  running: false, paused: false,
  enemies: [], projectiles: [], floatTexts: [], effects: [],
  base: { hp: 100, hpMax: 100 },
  stage: 1,
  subWave: 0,
  waveEnemiesLeft: 0, waveSpawnTimer: 0,
  spawnQueue: [],  // 이번 웨이브 스폰할 적 유형 큐
  betweenWaves: false, waveStartCountdown: 0,
  units: [],
  selectedHeroId: null,
  gold: 0,
  lastTime: 0,
  pathCells: new Set(),
  path: [],
  mouseX: -1, mouseY: -1,
  selectedStage: 1,
  firstClearGiven: {},
  imageCache: {},  // 캐릭터 이미지 캐시
  // 무한 모드
  endless: false,
  endlessWave: 0,
  endlessGemGiven: 0,
  // 트레이너 효과용
  nAutoHealTimer: 0,
};

// 이미지 로드 (캐시)
function getUnitImage(src) {
  if (!src) return null;
  if (TD.imageCache[src]) return TD.imageCache[src];
  const img = new Image();
  img.src = src;
  img._loaded = false;
  img.onload = () => { img._loaded = true; };
  img.onerror = () => { img._loaded = false; img._error = true; };
  TD.imageCache[src] = img;
  return img;
}

function tdInit() {
  TD.canvas = document.getElementById('tdCanvas');
  if (!TD.canvas) return;
  TD.ctx = TD.canvas.getContext('2d');
  TD.canvas.width = TD.W;
  TD.canvas.height = TD.H;

  buildPath();

  TD.canvas.addEventListener('click', onCanvasClick);
  TD.canvas.addEventListener('mousemove', onCanvasMouseMove);
  TD.canvas.addEventListener('mouseleave', () => { TD.mouseX = -1; TD.mouseY = -1; });

  if (!state.firstClearGiven) state.firstClearGiven = {};
  TD.firstClearGiven = state.firstClearGiven;

  renderStageList();
  renderEndlessUI();
  tdRefreshPicker();
  tdReset();
  requestAnimationFrame(tdLoop);
}

function buildPath() {
  const pathGrid = [
    [-1, 6], [3, 6], [3, 2], [9, 2], [9, 9], [15, 9], [15, 5], [20, 5],
  ];
  TD.path = pathGrid.map(([gx, gy]) => ({
    x: gx * TD.GRID + TD.GRID / 2,
    y: gy * TD.GRID + TD.GRID / 2
  }));
  TD.pathCells = new Set();
  for (let i = 0; i < pathGrid.length - 1; i++) {
    const [x1, y1] = pathGrid[i];
    const [x2, y2] = pathGrid[i + 1];
    if (x1 === x2) {
      const [yStart, yEnd] = y1 < y2 ? [y1, y2] : [y2, y1];
      for (let y = yStart; y <= yEnd; y++) TD.pathCells.add(`${x1},${y}`);
    } else if (y1 === y2) {
      const [xStart, xEnd] = x1 < x2 ? [x1, x2] : [x2, x1];
      for (let x = xStart; x <= xEnd; x++) TD.pathCells.add(`${x},${y1}`);
    }
  }
}

function tdReset() {
  TD.enemies = [];
  TD.projectiles = [];
  TD.floatTexts = [];
  TD.effects = [];
  TD.base.hp = TD.base.hpMax = 100 + state.bestWave * 5;
  TD.stage = TD.selectedStage || 1;
  TD.subWave = 0;
  TD.gold = 500 + (TD.selectedStage || 1) * 30;
  TD.units = [];
  TD.running = false;
  TD.paused = false;
  TD.betweenWaves = true;
  TD.waveStartCountdown = 0;
  TD.selectedHeroId = null;
  TD.spawnQueue = [];
  TD.lastEndlessResult = null;
  updateTDInfo();
}

function renderStageList() {
  const root = document.getElementById('stageList');
  if (!root) return;
  const maxUnlocked = Math.max(1, (state.bestWave || 0) + 1);

  const regions = (typeof REGIONS !== 'undefined') ? REGIONS : null;
  if (regions) {
    let html = '<div class="region-map">';
    for (const region of regions) {
      const stagesInRegion = STAGE_DEFS.filter(s => s.wave >= region.range[0] && s.wave <= region.range[1]);
      const clearedInRegion = stagesInRegion.filter(s => (state.bestWave || 0) >= s.wave).length;
      const totalInRegion = stagesInRegion.length;
      const isComplete = clearedInRegion === totalInRegion;
      const isCurrent = stagesInRegion.some(s => s.wave === maxUnlocked);
      html += `
        <div class="region-box ${isComplete ? 'complete' : ''} ${isCurrent ? 'current' : ''}"
             style="--region-color: ${region.color}">
          <div class="region-header">
            <div class="region-title">
              <span class="region-pin">●</span>
              <span class="region-name">${region.name}</span>
              <span class="region-progress">${clearedInRegion} / ${totalInRegion}</span>
            </div>
            <div class="region-subtitle">${region.subtitle}</div>
          </div>
          <div class="region-stages">
      `;
      for (const s of stagesInRegion) {
        const isUnlocked = s.wave <= maxUnlocked;
        const isCleared = (state.bestWave || 0) >= s.wave;
        const isSelected = TD.selectedStage === s.wave;
        const isBoss = s.isBossStage;
        html += `
          <div class="stage-cell ${isBoss ? 'boss' : ''} ${isUnlocked ? '' : 'locked'} ${isCleared ? 'cleared' : ''} ${isSelected ? 'selected' : ''}"
               onclick="selectStage(${s.wave})" title="${s.name}">
            <div class="stage-num">${s.wave}</div>
            ${isBoss ? '<div class="stage-boss">BOSS</div>' : ''}
            ${isCleared ? '<div class="stage-check">✓</div>' : ''}
            ${!isUnlocked ? '<div class="stage-lock">🔒</div>' : ''}
          </div>`;
      }
      html += '</div></div>';
    }
    html += '</div>';
    root.innerHTML = html;
    return;
  }

  // fallback
  root.innerHTML = STAGE_DEFS.map(s => {
    const isUnlocked = s.wave <= maxUnlocked;
    const isCleared = (state.bestWave || 0) >= s.wave;
    const isSelected = TD.selectedStage === s.wave;
    const isBoss = s.isBossStage;
    return `
      <div class="stage-cell ${isBoss ? 'boss' : ''} ${isUnlocked ? '' : 'locked'} ${isCleared ? 'cleared' : ''} ${isSelected ? 'selected' : ''}"
           onclick="selectStage(${s.wave})">
        <div class="stage-num">${s.wave}</div>
        ${isBoss ? '<div class="stage-boss">BOSS</div>' : ''}
        ${isCleared ? '<div class="stage-check">✓</div>' : ''}
        ${!isUnlocked ? '<div class="stage-lock">🔒</div>' : ''}
      </div>`;
  }).join('');
}

function selectStage(wave) {
  const maxUnlocked = Math.max(1, (state.bestWave || 0) + 1);
  if (wave > maxUnlocked) { showToast(`${maxUnlocked}관문을 먼저 클리어하세요`); return; }
  if (TD.running) { showToast('진행 중. 처음부터 버튼을 누르세요'); return; }
  TD.selectedStage = wave;
  TD.stage = wave;
  tdReset();
  renderStageList();
  showToast(`${wave}관문 선택`);
}

function tdStart() {
  if (state.party.length === 0) { showToast('파티에 포켓몬를 1명 이상 편성하세요'); return; }
  if (TD.running) return;

  const stage = TD.selectedStage || TD.stage || 1;
  const isBossStage = stage % 10 === 0 && stage <= 50;

  const begin = () => {
    TD.running = true;
    TD.subWave = 0;
    TD.betweenWaves = true;
    TD.waveStartCountdown = 2;
    updateTDInfo();
    // 일반 관문 텍스트 (5/10단위 또는 특정 관문)
    if (!isBossStage && typeof showStageStartText === 'function' && !TD.endless) {
      showStageStartText(stage);
    }
  };

  // 보스 관문이면 컷신 먼저
  if (isBossStage && !TD.endless && typeof showBossCutscene === 'function') {
    const shownKey = `boss_cs_${stage}`;
    // 처음 도전 시에만 자동 / 이후엔 패스 (귀찮음 방지)
    if (!state.firstClearGiven?.[stage]) {
      showBossCutscene(stage, begin);
      return;
    }
  }
  begin();
}

function tdPause() {
  TD.paused = !TD.paused;
  document.getElementById('tdPauseBtn').textContent = TD.paused ? '재개' : '일시정지';
}

function tdRestart() {
  TD.endless = false;
  tdReset();
  renderStageList();
  renderEndlessUI();
}

function startSubWave() {
  const stageDef = STAGE_DEFS[TD.stage - 1];
  if (!stageDef) { TD.running = false; return; }
  const waveDef = stageDef.waves[TD.subWave];
  if (!waveDef) return;

  // 스폰 큐 생성: mix 기반으로 enemyCount만큼 적 유형 분배
  TD.spawnQueue = [];
  const mix = waveDef.mix;
  const totalRatio = mix.reduce((sum, m) => sum + m.count, 0);
  // mix의 count 비율에 따라 enemyCount만큼 분배
  for (const m of mix) {
    const num = Math.max(1, Math.round((m.count / totalRatio) * waveDef.enemyCount));
    for (let i = 0; i < num; i++) TD.spawnQueue.push(m.type);
  }
  // 셔플 (보스 제외하고)
  const bossItems = TD.spawnQueue.filter(t => t === 'boss');
  const nonBoss = TD.spawnQueue.filter(t => t !== 'boss');
  for (let i = nonBoss.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [nonBoss[i], nonBoss[j]] = [nonBoss[j], nonBoss[i]];
  }
  // 보스는 중간쯤에 등장
  if (bossItems.length > 0) {
    const middle = Math.floor(nonBoss.length / 2);
    nonBoss.splice(middle, 0, ...bossItems);
  }
  TD.spawnQueue = nonBoss;

  TD.waveEnemiesLeft = TD.spawnQueue.length;
  TD.waveSpawnTimer = 0;
  TD.betweenWaves = false;

  showFloatText(`${TD.stage}관문 ${TD.subWave + 1}/3 웨이브`, TD.W / 2, 60, '#fff', 20);
}

function spawnEnemy() {
  const stageDef = STAGE_DEFS[TD.stage - 1];
  if (!stageDef) return;
  const waveDef = stageDef.waves[TD.subWave];
  if (!waveDef) return;

  const type = TD.spawnQueue.shift();
  if (!type) return;

  const typeDef = ENEMY_TYPES[type];
  const hp = Math.floor(waveDef.baseHp * typeDef.hpMul);
  const atk = Math.floor(waveDef.baseAtk * typeDef.atkMul);

  TD.enemies.push({
    type,
    typeDef,
    x: TD.path[0].x, y: TD.path[0].y,
    pathIdx: 0,
    hp,
    hpMax: hp,
    atk,
    speed: stageDef.enemySpeed * typeDef.speedMul,
    range: typeDef.range,
    attackSpeed: typeDef.attackSpeed,
    isBoss: type === 'boss',
    size: Math.floor(14 * typeDef.sizeMul),
    color: typeDef.color,
    attackCooldown: 0.5,
    taunted: 0,
    frozen: 0,
    healAmount: typeDef.healAmount,
  });
  TD.waveEnemiesLeft--;
}

function onCanvasMouseMove(e) {
  const rect = TD.canvas.getBoundingClientRect();
  TD.mouseX = (e.clientX - rect.left) * (TD.W / rect.width);
  TD.mouseY = (e.clientY - rect.top) * (TD.H / rect.height);
}

function onCanvasClick(e) {
  const rect = TD.canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (TD.W / rect.width);
  const y = (e.clientY - rect.top) * (TD.H / rect.height);
  const gx = Math.floor(x / TD.GRID);
  const gy = Math.floor(y / TD.GRID);

  const existingUnit = TD.units.find(u => u.gx === gx && u.gy === gy);
  if (existingUnit) {
    TD.gold += Math.floor(existingUnit.cost * 0.6);
    TD.units = TD.units.filter(u => u !== existingUnit);
    updateTDInfo();
    showFloatText(`+${Math.floor(existingUnit.cost * 0.6)}`, existingUnit.x, existingUnit.y, '#ffd700', 14);
    return;
  }

  if (gx < 0 || gx >= TD.COLS || gy < 0 || gy >= TD.ROWS) return;
  if (TD.pathCells.has(`${gx},${gy}`)) { showToast('경로 위에는 배치 불가'); return; }
  if (!TD.selectedHeroId) { showToast('하단에서 배치할 포켓몬 선택'); return; }
  placeUnitAt(TD.selectedHeroId, gx, gy);
}

function selectHero(heroId) {
  TD.selectedHeroId = heroId;
  const s = getHeroStats(heroId);
  if (s) showToast(`${s.name} 선택`);
  tdRefreshPicker();
  updateTDInfo();
}

function placeUnitAt(heroId, gx, gy) {
  const s = getHeroStats(heroId);
  if (!s) return;
  if (!state.party.includes(heroId)) { showToast('파티 포켓몬만 배치 가능'); return; }
  if (TD.gold < s.cost) { showToast(`골드 부족 (${s.cost} 필요)`); return; }

  TD.gold -= s.cost;
  const skill = SKILLS[s.class];
  TD.units.push({
    heroId, gx, gy,
    x: gx * TD.GRID + TD.GRID / 2,
    y: gy * TD.GRID + TD.GRID / 2,
    atk: s.atk, hp: s.hp, hpMax: s.hp, def: s.def,
    range: s.range * TD.GRID + TD.GRID,
    attackSpeed: s.attackSpeed,
    cost: s.cost,
    cooldown: 0,
    image: s.image, name: s.name,
    imgObj: getUnitImage(s.image),
    rarity: s.rarity, special: s.special,
    healAmount: s.healAmount,
    class: s.class,
    skillCooldown: skill.cooldown * 0.5,
    skillActive: 0,
  });
  updateTDInfo();
  showFloatText(`-${s.cost}`, gx * TD.GRID + TD.GRID / 2, gy * TD.GRID + TD.GRID / 2, '#ff6', 12);
}

function tdRefreshPicker() {
  const root = document.getElementById('unitPickerBar');
  if (!root) return;
  if (state.party.length === 0) {
    root.innerHTML = '<p class="empty-msg" style="padding: 10px;">파티 탭에서 포켓몬를 편성하세요</p>';
    return;
  }
  const list = state.party.map(id => {
    const s = getHeroStats(id);
    if (!s) return '';
    const selected = TD.selectedHeroId === id ? 'selected' : '';
    const canAfford = TD.gold >= s.cost;
    return `
      <div class="picker-bar-card rarity-${s.rarity} ${selected} ${canAfford ? '' : 'cant-afford'}" onclick="selectHero('${id}')">
        
        ${heroPortraitHTML(s)}
        <div class="picker-bar-cost">${s.cost} ₽</div>
      </div>`;
  }).join('');
  root.innerHTML = list;
}

function tdLoop(ts) {
  if (!TD.ctx) return;
  const dt = Math.min((ts - TD.lastTime) / 1000, 0.05);
  TD.lastTime = ts;
  if (TD.running && !TD.paused) updateTD(dt);
  drawTD();
  requestAnimationFrame(tdLoop);
}

function updateTD(dt) {
  if (TD.betweenWaves) {
    if (TD.waveStartCountdown > 0) {
      TD.waveStartCountdown -= dt;
      if (TD.waveStartCountdown <= 0) {
        if (TD.endless) endlessNextWave();
        else startSubWave();
      }
    }
    return;
  }

  // 적 스폰
  TD.waveSpawnTimer -= dt;
  if (TD.waveEnemiesLeft > 0 && TD.waveSpawnTimer <= 0) {
    if (TD.endless) spawnEndlessEnemy();
    else spawnEnemy();
    TD.waveSpawnTimer = 0.4 + Math.random() * 0.6;
  }

  // 적 업데이트 (멈추지 않고 계속 이동 + 사거리 안 유닛 공격)
  for (const e of TD.enemies) {
    if (e.hp <= 0) continue;
    e.attackCooldown -= dt;
    if (e.taunted > 0) e.taunted -= dt;
    if (e.frozen > 0) e.frozen -= dt;

    // 도발 상태: 멈춰서 그 유닛만 공격
    if (e.taunted > 0 && e.targetUnit && e.targetUnit.hp > 0) {
      const u = e.targetUnit;
      if (e.attackCooldown <= 0) {
        const dmg = Math.max(1, Math.floor(e.atk - u.def / 3));
        u.hp -= dmg;
        showFloatText(`-${dmg}`, u.x, u.y - 18, '#f55', 12);
        e.attackCooldown = 1 / e.attackSpeed;
        TD.projectiles.push({
          x: e.x, y: e.y, tx: u.x, ty: u.y,
          t: 0, dur: 0.15, color: '#f44', type: 'enemyAttack',
        });
      }
      continue;
    }

    // 일반 상태: 계속 이동
    const target = TD.path[e.pathIdx + 1];
    if (!target) {
      e.reached = true;
    } else {
      const dx = target.x - e.x, dy = target.y - e.y;
      const dist = Math.hypot(dx, dy);
      const moveSpeed = e.frozen > 0 ? (1 - (e.freezeSlow || 0.5)) : 1;
      const move = e.speed * 40 * dt * moveSpeed;
      if (dist < move) {
        e.x = target.x; e.y = target.y; e.pathIdx++;
      } else {
        e.x += (dx / dist) * move;
        e.y += (dy / dist) * move;
      }
    }

    // 사거리 안 유닛 공격 (이동하면서도 공격)
    if (e.type === 'healer') {
      // 치유사: 다친 다른 적 회복
      if (e.attackCooldown <= 0) {
        const target = TD.enemies.filter(other =>
          other !== e && other.hp > 0 && other.hp < other.hpMax &&
          Math.hypot(other.x - e.x, other.y - e.y) < e.range
        ).sort((a, b) => (a.hp / a.hpMax) - (b.hp / b.hpMax))[0];
        if (target) {
          const heal = Math.floor(target.hpMax * 0.05);
          target.hp = Math.min(target.hpMax, target.hp + heal);
          showFloatText(`+${heal}`, target.x, target.y - 18, '#5dd99b', 12);
          e.attackCooldown = 1 / e.attackSpeed;
          TD.projectiles.push({
            x: e.x, y: e.y, tx: target.x, ty: target.y,
            t: 0, dur: 0.25, color: '#5dd99b', type: 'enemyHeal',
          });
        }
      }
    } else if (e.atk > 0) {
      // 공격형: 사거리 안 유닛 공격
      if (e.attackCooldown <= 0) {
        const target = TD.units.filter(u =>
          u.hp > 0 && Math.hypot(u.x - e.x, u.y - e.y) < e.range
        )[0];
        if (target) {
          const dmg = Math.max(1, Math.floor(e.atk - target.def / 3));
          target.hp -= dmg;
          showFloatText(`-${dmg}`, target.x, target.y - 18, '#f55', 12);
          e.attackCooldown = 1 / e.attackSpeed;
          TD.projectiles.push({
            x: e.x, y: e.y, tx: target.x, ty: target.y,
            t: 0, dur: 0.2, color: '#f44', type: 'enemyAttack',
          });
        }
      }
    }
  }

  // 죽은 유닛 정리
  const deadUnits = TD.units.filter(u => u.hp <= 0);
  for (const u of deadUnits) {
    showFloatText(`${u.name} 처치!`, u.x, u.y, '#f55', 14);
    for (const e of TD.enemies) {
      if (e.targetUnit === u) { e.targetUnit = null; e.taunted = 0; }
    }
  }
  TD.units = TD.units.filter(u => u.hp > 0);

  // 도달한 적
  for (const e of TD.enemies) {
    if (e.reached && !e.consumed) {
      TD.base.hp -= Math.max(5, e.atk);  // 베이스 데미지 최소 5
      e.consumed = true;
      e.hp = 0;
      showFloatText(`-${Math.max(5, e.atk)}`, TD.W - 30, 30, '#f55', 16);
    }
  }

  // 유닛 공격 + 스킬
  for (const u of TD.units) {
    u.cooldown -= dt;
    u.skillCooldown -= dt;
    if (u.skillActive > 0) u.skillActive -= dt;

    if (u.skillCooldown <= 0) {
      castSkill(u);
      u.skillCooldown = SKILLS[u.class].cooldown;
    }

    if (u.cooldown > 0) continue;

    const inRange = TD.enemies.filter(e => e.hp > 0 && Math.hypot(e.x - u.x, e.y - u.y) < u.range);
    if (inRange.length === 0) continue;

    // 치유사 적이 있으면 우선 처치
    const healerTarget = inRange.find(e => e.type === 'healer');
    const target = healerTarget || inRange[0];

    // 광전사: 성급별 공속 증가 + N 트레이너: 생존 유닛 수당 공속 +1%
    let cdMult = 1;
    if (u.skillActive > 0 && u.class === '원거리') {
      cdMult = 1 / (1 + SKILL_POWER[u.rarity]);
    }
    // N 트레이너 효과: 생존 유닛 수당 공속 +1% (최대 6마리)
    if (state.currentTrainer === 'n') {
      const t = TRAINER_INFO['n'];
      const tLevel = state.trainers?.['n']?.level || 1;
      const lvMult = getTrainerLevelMultiplier(tLevel);
      const aliveCount = Math.min(TD.units.length, 6);
      const nBonus = (t.specialValue || 0.01) * aliveCount * lvMult;
      cdMult /= (1 + nBonus);
    }

    if (u.special === 'aoe') {
      const aoeR = 80;
      for (const e of TD.enemies) {
        if (e.hp > 0 && Math.hypot(e.x - target.x, e.y - target.y) < aoeR) {
          const dmg = calcDamage(u, e);
          e.hp -= dmg;
          showFloatText(`-${dmg|0}`, e.x, e.y - 10, '#fc6', 13);
        }
      }
      TD.projectiles.push({
        x: u.x, y: u.y, tx: target.x, ty: target.y,
        t: 0, dur: 0.25, color: '#fc6',
        type: 'aoe', radius: aoeR,
      });
    } else if (u.special === 'block') {
      const dmg = calcDamage(u, target);
      target.hp -= dmg;
      showFloatText(`-${dmg|0}`, target.x, target.y - 10, '#fa3', 13);
      TD.projectiles.push({
        x: u.x, y: u.y, tx: target.x, ty: target.y,
        t: 0, dur: 0.15, color: '#fa3',
        type: 'melee',
      });
    } else {
      TD.projectiles.push({
        x: u.x, y: u.y, tx: target.x, ty: target.y,
        t: 0, dur: 0.35, color: '#aaf',
        type: 'arrow', target,
        damage: calcDamage(u, target),
      });
    }
    u.cooldown = (1 / u.attackSpeed) * cdMult;
  }

  // 투사체 처리
  for (const p of TD.projectiles) {
    p.t += dt;
    if (p.type === 'arrow' && p.t >= p.dur && p.target && !p.hit) {
      p.hit = true;
      if (p.target.hp > 0) {
        p.target.hp -= p.damage;
        showFloatText(`-${p.damage|0}`, p.target.x, p.target.y - 10, '#fff', 14);
      }
    }
  }
  TD.projectiles = TD.projectiles.filter(p => p.t < (p.type === 'arrow' ? p.dur + 0.05 : p.dur));

  for (const ft of TD.floatTexts) ft.t += dt;
  TD.floatTexts = TD.floatTexts.filter(ft => ft.t < ft.dur);

  for (const ef of TD.effects) ef.t += dt;
  TD.effects = TD.effects.filter(ef => ef.t < ef.dur);

  // 보상
  const dead = TD.enemies.filter(e => e.hp <= 0 && !e.consumed && !e.rewarded);
  for (const e of dead) {
    e.rewarded = true;
    const reward = e.isBoss ? 200 : 25 + TD.stage * 4;
    TD.gold += reward;
    showFloatText(`+${reward}`, e.x, e.y, '#fc4', 12);
  }
  TD.enemies = TD.enemies.filter(e => e.hp > 0);

  // === 무한 모드 웨이브 종료 ===
  if (TD.endless) {
    if (!TD.betweenWaves && TD.waveEnemiesLeft <= 0 && TD.enemies.length === 0) {
      // 트레이너 경험치 (무한 모드)
      if (typeof grantTrainerExp === 'function') {
        const isBossWave = TD.endlessWave % 5 === 0;
        grantTrainerExp(isBossWave ? 8 : 2);
      }
      // 10웨이브 도달마다 젬 (1회성)
      const milestone = Math.floor(TD.endlessWave / 10) * 10;
      if (milestone > TD.endlessGemGiven && milestone > 0) {
        TD.endlessGemGiven = milestone;
        const gem = 20;
        state.gem += gem;
        showToast(`${milestone}웨이브 도달! +${gem} 젬`);
        updateUI();
        saveState();
      }
      TD.betweenWaves = true;
      TD.waveStartCountdown = 3;
    }
    if (TD.base.hp <= 0) {
      endGameEndless();
    }
    updateEndlessInfo();
    updateTDInfo();
    return;
  }

  // 서브웨이브 종료
  if (!TD.betweenWaves && TD.waveEnemiesLeft <= 0 && TD.enemies.length === 0) {
    TD.subWave++;
    if (TD.subWave < 3) {
      TD.betweenWaves = true;
      TD.waveStartCountdown = 4;
      showToast(`${TD.subWave}/3 웨이브 클리어!`);
    } else {
      // 관문 클리어
      const def = STAGE_DEFS[TD.stage - 1];
      if (def) {
        const isFirst = !state.firstClearGiven[TD.stage];
        const goldReward = def.rewardGold * (isFirst ? 2 : 1);
        const gemReward = def.rewardGem * (isFirst ? 2 : 1);
        state.gold += goldReward;
        state.gem += gemReward;
        // 트레이너 경험치
        if (typeof grantTrainerExp === 'function' && def.rewardTrainerExp) {
          grantTrainerExp(def.rewardTrainerExp);
        }
        if (isFirst) {
          state.firstClearGiven[TD.stage] = true;
          showToast(`${TD.stage}관문 첫 클리어! +${goldReward} G, +${gemReward} 젬 (보너스)`);
        } else {
          showToast(`${TD.stage}관문 클리어! +${goldReward} G, +${gemReward} 젬`);
        }
        if (TD.stage > state.bestWave) state.bestWave = TD.stage;
        bumpAchievement('wave_10', 0, TD.stage);
        bumpAchievement('wave_25', 0, TD.stage);
        bumpAchievement('wave_50', 0, TD.stage);
        state.currentWave = TD.stage;
        updateUI();
        renderStageList();
        renderEndlessUI();
        submitRanking();
        saveState();
      }
      TD.running = false;
      TD.betweenWaves = true;
      TD.units = [];
      TD.enemies = [];
      TD.subWave = 0;
    }
  }

  if (TD.base.hp <= 0) {
    TD.running = false;
    showToast(`방어 실패! ${TD.stage}관문 ${TD.subWave + 1}웨이브 종료`);
    tdReset();
  }

  updateTDInfo();
}

function castSkill(u) {
  const skill = SKILLS[u.class];
  if (!skill) return;
  const power = SKILL_POWER[u.rarity];

  if (u.class === '근접') {
    // 도발: 지속시간 성급별 (1/2/3/4/6초)
    const dur = SKILL_DURATION[u.rarity];
    const tauntRange = Math.max(u.range, TD.GRID * 2.5);
    const inRange = TD.enemies.filter(e => e.hp > 0 && !e.isBoss && Math.hypot(e.x - u.x, e.y - u.y) < tauntRange);
    let count = 0;
    for (const e of inRange) {
      e.taunted = dur;
      e.targetUnit = u;
      count++;
    }
    if (count > 0) {
      showFloatText(`도발! (${count})`, u.x, u.y - 30, '#ff4040', 14);
      TD.effects.push({ type: 'taunt', x: u.x, y: u.y, radius: tauntRange, t: 0, dur: 0.6, color: '#ff4040' });
    }
  } else if (u.class === '원거리') {
    // 광전사: 4초 고정, 공속 증가 강도는 cdMult에서 성급별 처리
    u.skillActive = BERSERK_DURATION;
    showFloatText(`광전사! (+${Math.round(power*100)}%)`, u.x, u.y - 30, '#ffd700', 14);
    TD.effects.push({ type: 'berserk', x: u.x, y: u.y, t: 0, dur: BERSERK_DURATION, color: '#ffd700', unit: u });
  } else if (u.class === '마법') {
    // 빙결: 3초 고정, 감속 강도 성급별
    const freezeRange = Math.max(u.range, TD.GRID * 3);
    const inRange = TD.enemies.filter(e => e.hp > 0 && Math.hypot(e.x - u.x, e.y - u.y) < freezeRange);
    let count = 0;
    for (const e of inRange) {
      e.frozen = FREEZE_DURATION;
      e.freezeSlow = power;
      count++;
    }
    if (count > 0) {
      showFloatText(`빙결! (-${Math.round(power*100)}%)`, u.x, u.y - 30, '#5acfff', 14);
      TD.effects.push({ type: 'freeze', x: u.x, y: u.y, radius: freezeRange, t: 0, dur: 0.6, color: '#5acfff' });
    }
  }
}

function calcDamage(unit, enemy) {
  let dmg = unit.atk;
  if (enemy.isBoss) {
    dmg *= 0.7;
    // 난천 특수효과
    if (state.currentTrainer === 'cynthia') {
      const t = TRAINER_INFO['cynthia'];
      const tLevel = state.trainers?.['cynthia']?.level || 1;
      const lvMult = getTrainerLevelMultiplier(tLevel);
      dmg *= 1 + (t.specialValue || 0.15) * lvMult;
    }
    // 도구: 숙련자띠
    if (typeof getEquippedToolsEffect === 'function') {
      const eff = getEquippedToolsEffect();
      if (eff.bossDamageBonus) dmg *= 1 + eff.bossDamageBonus;
    }
  }
  return Math.max(1, Math.floor(dmg));
}

function showFloatText(text, x, y, color, size) {
  TD.floatTexts.push({ text, x, y, color, size, t: 0, dur: 1.2 });
}

function drawTD() {
  const ctx = TD.ctx;
  ctx.clearRect(0, 0, TD.W, TD.H);
  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(0, 0, TD.W, TD.H);

  ctx.strokeStyle = '#1a1a1a';
  ctx.lineWidth = 1;
  for (let x = 0; x <= TD.W; x += TD.GRID) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, TD.H); ctx.stroke(); }
  for (let y = 0; y <= TD.H; y += TD.GRID) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(TD.W, y); ctx.stroke(); }

  ctx.fillStyle = '#2a2a2a';
  for (const cell of TD.pathCells) {
    const [gx, gy] = cell.split(',').map(Number);
    if (gx < 0 || gx >= TD.COLS) continue;
    ctx.fillRect(gx * TD.GRID, gy * TD.GRID, TD.GRID, TD.GRID);
  }
  ctx.strokeStyle = '#444';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(TD.path[0].x, TD.path[0].y);
  for (let i = 1; i < TD.path.length; i++) ctx.lineTo(TD.path[i].x, TD.path[i].y);
  ctx.stroke();

  const last = TD.path[TD.path.length - 1];
  ctx.fillStyle = '#aa3';
  ctx.fillRect(last.x - 20, last.y - 25, 30, 50);

  if (TD.selectedHeroId && TD.mouseX >= 0) {
    const gx = Math.floor(TD.mouseX / TD.GRID);
    const gy = Math.floor(TD.mouseY / TD.GRID);
    if (gx >= 0 && gx < TD.COLS && gy >= 0 && gy < TD.ROWS) {
      const isPathCell = TD.pathCells.has(`${gx},${gy}`);
      const isOccupied = TD.units.find(u => u.gx === gx && u.gy === gy);
      ctx.fillStyle = isPathCell || isOccupied ? 'rgba(255, 80, 80, 0.3)' : 'rgba(80, 200, 80, 0.3)';
      ctx.fillRect(gx * TD.GRID, gy * TD.GRID, TD.GRID, TD.GRID);
      if (!isPathCell && !isOccupied) {
        const s = getHeroStats(TD.selectedHeroId);
        if (s) {
          const range = s.range * TD.GRID + TD.GRID;
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(gx * TD.GRID + TD.GRID / 2, gy * TD.GRID + TD.GRID / 2, range, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }
  }

  for (const ef of TD.effects) {
    if (ef.type === 'taunt' || ef.type === 'freeze' || ef.type === 'heal') {
      const t = ef.t / ef.dur;
      const r = ef.radius * t;
      ctx.strokeStyle = ef.color;
      ctx.globalAlpha = 1 - t;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(ef.x, ef.y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    } else if (ef.type === 'berserk' && ef.unit && ef.unit.hp > 0) {
      ctx.strokeStyle = ef.color;
      ctx.globalAlpha = 0.5 + Math.sin(ef.t * 10) * 0.3;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(ef.unit.x, ef.unit.y, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  // 유닛
  for (const u of TD.units) {
    const rarityColors = ['#888', '#5d9d5d', '#3a8db8', '#a85fbf', '#ffd700'];
    const ringColor = rarityColors[u.rarity - 1] || '#fff';

    for (const e of TD.enemies) {
      if (e.targetUnit === u && e.taunted > 0) {
        ctx.strokeStyle = 'rgba(255, 64, 64, 0.4)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(u.x, u.y);
        ctx.lineTo(e.x, e.y);
        ctx.stroke();
      }
    }

    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(u.x, u.y, 16, 0, Math.PI * 2);
    ctx.fill();

    // 이미지가 로드됐으면 원 안에 그리기, 아니면 첫 글자
    const img = u.imgObj;
    if (img && img._loaded && !img._error) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(u.x, u.y, 15, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(img, u.x - 16, u.y - 16, 32, 32);
      ctx.restore();
    } else {
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(u.name.charAt(0), u.x, u.y);
    }

    ctx.strokeStyle = ringColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(u.x, u.y, 16, 0, Math.PI * 2);
    ctx.stroke();

    ctx.font = '10px sans-serif';
    ctx.fillStyle = '#ccc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(u.name.length > 6 ? u.name.slice(0, 5) + '..' : u.name, u.x, u.y + 28);

    const hpRatio = u.hp / u.hpMax;
    if (hpRatio < 1) {
      ctx.fillStyle = '#000';
      ctx.fillRect(u.x - 18, u.y - 24, 36, 4);
      ctx.fillStyle = hpRatio > 0.5 ? '#5a5' : hpRatio > 0.25 ? '#fa4' : '#f44';
      ctx.fillRect(u.x - 18, u.y - 24, 36 * hpRatio, 4);
    }

    const skill = SKILLS[u.class];
    if (skill) {
      const cdRatio = 1 - Math.max(0, u.skillCooldown / skill.cooldown);
      ctx.fillStyle = '#000';
      ctx.fillRect(u.x - 12, u.y + 36, 24, 3);
      ctx.fillStyle = skill.color;
      ctx.fillRect(u.x - 12, u.y + 36, 24 * cdRatio, 3);
    }
  }

  // 적
  for (const e of TD.enemies) {
    ctx.fillStyle = e.color;
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = e.isBoss ? '#fc4' : '#222';
    ctx.lineWidth = e.isBoss ? 3 : 1;
    ctx.stroke();

    // 유형 아이콘
    let icon = '';
    if (e.type === 'rush') icon = '!';
    else if (e.type === 'archer') icon = '↑';
    else if (e.type === 'shield') icon = '◆';
    else if (e.type === 'healer') icon = '+';
    else if (e.type === 'boss') icon = '★';

    if (icon) {
      ctx.fillStyle = '#fff';
      ctx.font = `bold ${e.size > 16 ? 14 : 10}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(icon, e.x, e.y);
    }

    if (e.frozen > 0) {
      ctx.strokeStyle = '#5acfff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.size + 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#5acfff';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('❄', e.x, e.y - e.size - 4);
    }
    if (e.taunted > 0) {
      ctx.fillStyle = '#ff4040';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', e.x, e.y - e.size - 4);
    }

    const hpR = Math.max(0, e.hp / e.hpMax);
    const bw = e.isBoss ? 60 : 28;
    ctx.fillStyle = '#000';
    ctx.fillRect(e.x - bw/2, e.y - e.size - 10, bw, 4);
    ctx.fillStyle = hpR > 0.5 ? '#5a5' : hpR > 0.25 ? '#fa4' : '#f44';
    ctx.fillRect(e.x - bw/2, e.y - e.size - 10, bw * hpR, 4);
  }

  // 투사체
  for (const p of TD.projectiles) {
    if (p.type === 'arrow') {
      const t = Math.min(p.t / p.dur, 1);
      const cx = p.x + (p.tx - p.x) * t;
      const cy = p.y + (p.ty - p.y) * t;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(cx, cy, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.type === 'melee' || p.type === 'enemyAttack' || p.type === 'enemyHeal') {
      ctx.strokeStyle = p.color;
      ctx.globalAlpha = 1 - p.t / p.dur;
      ctx.lineWidth = p.type === 'enemyAttack' ? 2 : 3;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.tx, p.ty);
      ctx.stroke();
      ctx.globalAlpha = 1;
    } else if (p.type === 'aoe') {
      const t = p.t / p.dur;
      const r = p.radius * t;
      ctx.strokeStyle = p.color;
      ctx.globalAlpha = 1 - t;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(p.tx, p.ty, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  for (const ft of TD.floatTexts) {
    ctx.fillStyle = ft.color;
    ctx.globalAlpha = 1 - ft.t / ft.dur;
    ctx.font = `bold ${ft.size}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(ft.text, ft.x, ft.y - ft.t * 30);
    ctx.globalAlpha = 1;
  }

  if (TD.betweenWaves && TD.running && TD.waveStartCountdown > 0) {
    // 큰 박스 없이 상단에 작게만
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(`다음 웨이브 ${Math.ceil(TD.waveStartCountdown)}`, TD.W / 2, 12);
  }

  if (!TD.running) {
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(0, 0, TD.W, TD.H);
    ctx.textAlign = 'center';

    if (TD.lastEndlessResult) {
      const r = TD.lastEndlessResult;
      ctx.fillStyle = r.isNew ? '#ffd700' : '#fff';
      ctx.font = 'bold 26px sans-serif';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(r.isNew ? '신기록!' : '무한 모드 종료', TD.W/2, TD.H/2 - 40);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText(`도달 웨이브: ${r.reached}`, TD.W/2, TD.H/2 - 5);
      ctx.font = '14px sans-serif';
      ctx.fillStyle = '#bbb';
      ctx.fillText(`최고 기록: ${r.best}웨이브`, TD.W/2, TD.H/2 + 20);
      ctx.fillText('무한 모드 버튼으로 다시 도전 / 처음부터로 일반 모드', TD.W/2, TD.H/2 + 45);
    } else {
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 22px sans-serif';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(`${TD.selectedStage || 1}관문 (3웨이브)`, TD.W/2, TD.H/2 - 50);
      ctx.font = '13px sans-serif';
      ctx.fillStyle = '#bbb';
      ctx.fillText('적 유형: ! 돌격병  ↑ 궁수  ◆ 방패병  + 치유사  ★ 보스', TD.W/2, TD.H/2 - 20);
      ctx.fillText('하단 바에서 포켓몬 선택 → 그리드 클릭으로 배치', TD.W/2, TD.H/2 + 5);
      ctx.fillText('배치된 포켓몬 클릭으로 판매 (60% 환급)', TD.W/2, TD.H/2 + 25);
      ctx.fillText('시작 버튼을 눌러 방어 시작', TD.W/2, TD.H/2 + 45);
    }
  }
}

function updateTDInfo() {
  const baseEl = document.getElementById('tdBaseHp');
  const waveEl = document.getElementById('tdWave');
  const goldEl = document.getElementById('tdGold');
  const selEl = document.getElementById('tdSelected');
  if (baseEl) baseEl.textContent = `${Math.max(0, TD.base.hp)} / ${TD.base.hpMax}`;
  if (waveEl) waveEl.textContent = TD.endless ? `무한 ${TD.endlessWave}웨이브` : `${TD.stage}관문 ${TD.subWave + 1}/3`;
  if (goldEl) goldEl.textContent = TD.gold;
  if (selEl) {
    if (TD.selectedHeroId) {
      const s = getHeroStats(TD.selectedHeroId);
      selEl.textContent = s ? `${s.name} (${s.cost}G)` : '없음';
      selEl.style.color = '#5a5';
    } else {
      selEl.textContent = '없음';
      selEl.style.color = '#888';
    }
  }
}

function tdClearSelection() {
  TD.selectedHeroId = null;
  tdRefreshPicker();
  updateTDInfo();
}

// =========================================================================
// 무한 모드
// =========================================================================
function endlessUnlocked() {
  return (state.bestWave || 0) >= 10;
}

function startEndless() {
  if (!endlessUnlocked()) { showToast('10관문을 먼저 클리어하세요'); return; }
  if (state.party.length === 0) { showToast('파티에 포켓몬를 1명 이상 편성하세요'); return; }
  TD.endless = true;
  TD.endlessWave = 0;
  TD.endlessGemGiven = 0;
  TD.lastEndlessResult = null;
  TD.enemies = [];
  TD.projectiles = [];
  TD.floatTexts = [];
  TD.effects = [];
  TD.units = [];
  TD.base.hp = TD.base.hpMax = 150;
  TD.gold = 600;
  TD.running = true;
  TD.paused = false;
  TD.betweenWaves = true;
  TD.waveStartCountdown = 3;
  TD.selectedHeroId = null;
  TD.spawnQueue = [];
  updateEndlessInfo();
  showToast('무한 모드 시작! 얼마나 버틸 수 있을까요?');
}

function endlessNextWave() {
  TD.endlessWave++;
  const w = TD.endlessWave;
  const isBoss = w % 5 === 0;

  // 적 강화 곡선 (가파름)
  const baseHp = Math.floor(60 * Math.pow(1.15, w - 1));
  const baseAtk = Math.floor(8 * Math.pow(1.10, w - 1));
  const count = Math.min(10 + Math.floor(w * 0.8), 60);

  // 적 유형 믹스 (웨이브 진행에 따라 다양)
  let mix;
  if (isBoss) {
    mix = [
      { type: 'boss', count: 1 + Math.floor(w / 25) },
      { type: 'shield', count: 2 + Math.floor(w / 10) },
      { type: 'rush', count: 3 },
    ];
  } else if (w <= 5) {
    mix = [{ type: 'rush', count: 3 }, { type: 'archer', count: 1 }];
  } else if (w <= 15) {
    mix = [{ type: 'rush', count: 2 }, { type: 'archer', count: 2 }, { type: 'shield', count: 1 }];
  } else {
    mix = [{ type: 'rush', count: 2 }, { type: 'archer', count: 2 }, { type: 'shield', count: 2 }, { type: 'healer', count: 1 }];
  }

  // 스폰 큐 생성
  TD.spawnQueue = [];
  const totalRatio = mix.reduce((s, m) => s + m.count, 0);
  for (const m of mix) {
    const num = Math.max(1, Math.round((m.count / totalRatio) * count));
    for (let i = 0; i < num; i++) TD.spawnQueue.push(m.type);
  }
  // 셔플
  const bossItems = TD.spawnQueue.filter(t => t === 'boss');
  const nonBoss = TD.spawnQueue.filter(t => t !== 'boss');
  for (let i = nonBoss.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [nonBoss[i], nonBoss[j]] = [nonBoss[j], nonBoss[i]];
  }
  if (bossItems.length > 0) nonBoss.splice(Math.floor(nonBoss.length / 2), 0, ...bossItems);
  TD.spawnQueue = nonBoss;

  // 현재 웨이브 적 스탯 저장
  TD.endlessBaseHp = baseHp;
  TD.endlessBaseAtk = baseAtk;
  TD.endlessSpeed = 0.7 + Math.min(w * 0.006, 0.5);

  TD.waveEnemiesLeft = TD.spawnQueue.length;
  TD.waveSpawnTimer = 0;
  TD.betweenWaves = false;
  showFloatText(`무한 ${w}웨이브${isBoss ? ' · 보스!' : ''}`, TD.W / 2, 60, isBoss ? '#fc4' : '#fff', 20);
}

function spawnEndlessEnemy() {
  const type = TD.spawnQueue.shift();
  if (!type) return;
  const typeDef = ENEMY_TYPES[type];
  const hp = Math.floor(TD.endlessBaseHp * typeDef.hpMul);
  const atk = Math.floor(TD.endlessBaseAtk * typeDef.atkMul);
  TD.enemies.push({
    type, typeDef,
    x: TD.path[0].x, y: TD.path[0].y,
    pathIdx: 0,
    hp, hpMax: hp, atk,
    speed: TD.endlessSpeed * typeDef.speedMul,
    range: typeDef.range,
    attackSpeed: typeDef.attackSpeed,
    isBoss: type === 'boss',
    size: Math.floor(14 * typeDef.sizeMul),
    color: typeDef.color,
    attackCooldown: 0.5,
    taunted: 0, frozen: 0,
    healAmount: typeDef.healAmount,
  });
  TD.waveEnemiesLeft--;
}

function endGameEndless() {
  TD.endless = false;
  TD.running = false;
  const reached = TD.endlessWave;
  const best = state.endlessBest || 0;
  TD.lastEndlessResult = { reached, best: Math.max(reached, best), isNew: reached > best };
  if (reached > best) {
    state.endlessBest = reached;
    showToast(`신기록! ${reached}웨이브 도달! (이전 최고: ${best})`);
    if (typeof submitRanking === 'function') submitRanking();
  } else {
    showToast(`${reached}웨이브에서 종료 (최고: ${best})`);
  }
  saveState();
  updateEndlessInfo();
  renderEndlessUI();
}

function updateEndlessInfo() {
  const el = document.getElementById('endlessWaveNum');
  if (el) el.textContent = TD.endlessWave;
  const best = document.getElementById('endlessBest');
  if (best) best.textContent = state.endlessBest || 0;
}

function renderEndlessUI() {
  const btn = document.getElementById('endlessBtn');
  if (btn) {
    if (endlessUnlocked()) {
      btn.disabled = false;
      btn.textContent = `무한 모드 (최고 ${state.endlessBest || 0}웨이브)`;
    } else {
      btn.disabled = true;
      btn.textContent = '무한 모드 (10관문 클리어 시 해금)';
    }
  }
}
