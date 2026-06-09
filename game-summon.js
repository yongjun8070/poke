// =========================================================================
// 소환 - 반죽 → 가마 → 완성 애니메이션
// =========================================================================

function pickRarity() {
  if (state.pityCounter >= PITY_LIMIT - 1) return 5;
  const r = Math.random();
  let acc = 0;
  // 5성부터 내림차순으로 누적 (RARITY_RATES = {5:0.02, 4:0.06, 3:0.14, 2:0.28, 1:0.50})
  for (let rarity = 5; rarity >= 1; rarity--) {
    acc += (RARITY_RATES[rarity] || 0);
    if (r < acc) return rarity;
  }
  return 1;
}

function summonOne(forcedMinRarity = 0) {
  let rarity = pickRarity();
  if (rarity < forcedMinRarity) rarity = forcedMinRarity;
  const pool = SUMMON_POOL.filter(h => h.rarity === rarity);
  if (pool.length === 0) return null;
  const hero = pool[Math.floor(Math.random() * pool.length)];

  if (!state.heroes[hero.id]) {
    state.heroes[hero.id] = { count: 1, level: 1, engraving: 0 };
  } else {
    state.heroes[hero.id].count = (state.heroes[hero.id].count || 1) + 1;
  }

  state.totalSummons++;
  state.pityCounter = rarity === 5 ? 0 : state.pityCounter + 1;

  const isNew = !state.collection[hero.id];
  markCollection(hero.id);

  return { hero, isNew, rarity };
}

async function doSummon(count) {
  const cost = count === 10 ? SUMMON_COST_GEM_10 : SUMMON_COST_GEM * count;
  if (state.gem < cost) return showToast('젬이 부족합니다');

  state.gem -= cost;
  updateUI();

  const results = [];
  for (let i = 0; i < count; i++) {
    const r = summonOne();
    if (r) results.push(r);
  }

  bumpAchievement('first_summon', 0, state.totalSummons);
  bumpAchievement('summon_50', 0, state.totalSummons);
  bumpAchievement('summon_200', 0, state.totalSummons);
  if (results.some(r => r.rarity === 5)) bumpAchievement('first_5star', 0, 1);
  bumpAchievement('collect_10', 0, Object.keys(state.collection).length);
  bumpAchievement('collect_30', 0, Object.keys(state.collection).length);
  bumpAchievement('collect_all', 0, Object.keys(state.collection).length);

  await saveState();
  showSummonAnimation(results);
}

async function buyAndSummon(minRarity) {
  const r = summonOne(minRarity);
  if (!r) return;
  bumpAchievement('first_summon', 0, state.totalSummons);
  if (r.rarity === 5) bumpAchievement('first_5star', 0, 1);
  bumpAchievement('collect_10', 0, Object.keys(state.collection).length);
  await saveState();
  showSummonAnimation([r]);
}

// =========================================================================
// 반죽 → 가마 → 완성 애니메이션
// =========================================================================
function showSummonAnimation(results) {
  const overlay = document.getElementById('summonOverlay');
  const stage = document.getElementById('summonStage');
  const skipBtn = document.getElementById('summonSkip');
  overlay.classList.remove('hidden');
  stage.innerHTML = '';

  const maxRarity = Math.max(...results.map(r => r.rarity));
  const ballUrl = getPokeballUrl(maxRarity);
  const glowColor = {
    5: '#ffd700', 4: '#a85fbf', 3: '#3a8db8', 2: '#5d9d5d', 1: '#888'
  }[maxRarity];

  let skipped = false;
  skipBtn.onclick = () => { skipped = true; renderSummonResults(results); };

  // 등급별 흔들림 횟수
  const shakeCount = maxRarity >= 5 ? 4 : maxRarity >= 4 ? 3 : 2;
  const shakeDuration = shakeCount * 450;
  const dropDuration = 700;
  const openDuration = 800;

  // 페이즈 1: 볼 떨어짐
  stage.innerHTML = `
    <div class="ball-scene" style="--glow:${glowColor}">
      ${maxRarity >= 5 ? '<div class="ball-rainbow"></div>' : ''}
      <div class="ball-drop-area">
        <img class="pokeball pokeball-drop" src="${ballUrl}" alt="ball">
        <div class="ball-shadow"></div>
      </div>
    </div>`;

  // 페이즈 2: 볼 흔들림
  setTimeout(() => {
    if (skipped) return;
    const ball = stage.querySelector('.pokeball');
    if (ball) {
      ball.classList.remove('pokeball-drop');
      ball.classList.add(`pokeball-shake-${shakeCount}`);
    }
    // Legendary는 화면 진동
    if (maxRarity >= 5) {
      overlay.classList.add('screen-shake');
    }
  }, dropDuration);

  // 페이즈 3: 볼 열림 + 빛 폭발
  setTimeout(() => {
    if (skipped) return;
    overlay.classList.remove('screen-shake');
    const scene = stage.querySelector('.ball-scene');
    if (scene) {
      const ball = scene.querySelector('.pokeball');
      if (ball) ball.classList.add('pokeball-open');
      scene.insertAdjacentHTML('beforeend', `
        <div class="ball-burst" style="--glow:${glowColor}"></div>
        ${maxRarity >= 4 ? '<div class="ball-particles"></div>' : ''}
      `);
    }
  }, dropDuration + shakeDuration);

  // 페이즈 4: 결과 표시
  setTimeout(() => {
    if (skipped) return;
    renderSummonResults(results);
    overlay.classList.remove('screen-shake');
  }, dropDuration + shakeDuration + openDuration);
}

function renderSummonResults(results) {
  const overlay = document.getElementById('summonOverlay');
  if (overlay) overlay.classList.remove('screen-shake');
  const stage = document.getElementById('summonStage');
  const isSingle = results.length === 1;

  if (isSingle) {
    const r = results[0];
    const owned = state.heroes[r.hero.id];
    const s = {
      ...r.hero,
      level: 1,
      count: owned?.count || 1,
      atk: r.hero.baseAtk,
      hp: r.hero.baseHp,
      def: r.hero.baseDef
    };
    stage.innerHTML = `
      <div class="summon-result single rarity-${s.rarity}">
        <div class="result-card rarity-${s.rarity}">
          ${r.isNew ? '<div class="new-badge">NEW</div>' : ''}
          ${heroPortraitHTML(s)}
          <div class="card-body">
            <div class="result-stars">${RARITY_INFO[s.rarity].name}</div>
            <div class="result-name">${s.name}</div>
            
          </div>
        </div>
        <button class="summon-confirm" onclick="closeSummonOverlay()">확인</button>
      </div>`;
  } else {
    stage.innerHTML = `
      <div class="summon-result multi">
        <div class="result-header">포획 결과 (${results.length}연)</div>
        <div class="result-grid">
          ${results.map((r, i) => {
            const owned = state.heroes[r.hero.id];
            const s = { ...r.hero, level: 1, count: owned?.count || 1 };
            return `
              <div class="result-card mini rarity-${s.rarity}" style="animation-delay: ${i * 50}ms;">
                ${r.isNew ? '<div class="new-badge">NEW</div>' : ''}
                ${heroPortraitHTML(s)}
                <div class="card-body">
                  <div class="result-stars">${RARITY_INFO[s.rarity].name}</div>
                  <div class="result-name">${s.name}</div>
                </div>
              </div>`;
          }).join('')}
        </div>
        <button class="summon-confirm" onclick="closeSummonOverlay()">확인</button>
      </div>`;
  }
}

function closeSummonOverlay() {
  document.getElementById('summonOverlay').classList.add('hidden');
  updateUI();
  renderHeroes();
  renderParty();
  if (typeof renderCollection === 'function') renderCollection();
}
