// =========================================================================
// 도구 시스템 - 소환, 보유, 장착
// =========================================================================

function renderTools() {
  const root = document.getElementById('toolsBody');
  if (!root) return;

  const owned = state.tools || {};
  const equipped = state.equippedTools || [];

  const ownedTools = TOOL_POOL.filter(t => owned[t.id]).sort((a, b) => b.rarity - a.rarity);

  root.innerHTML = `
    <div class="tools-section">
      <h3>장착 중 (${equipped.length} / ${TOOL_MAX_EQUIP})</h3>
      <p class="muted-text">최대 ${TOOL_MAX_EQUIP}개까지 장착, 효과는 합산 적용. 도구 소환은 <a href="javascript:void(0)" onclick="document.querySelector('.tab[onclick*=summon]').click()" style="color:#5acfff">포획 탭</a>에서.</p>
      <div class="tools-equipped-grid">
        ${Array.from({length: TOOL_MAX_EQUIP}, (_, i) => {
          const tid = equipped[i];
          if (!tid) {
            return `<div class="tool-slot empty">빈 슬롯</div>`;
          }
          const t = getToolData(tid);
          if (!t) return `<div class="tool-slot empty">알 수 없음</div>`;
          return `
            <div class="tool-slot equipped rarity-${t.rarity}" onclick="unequipTool('${tid}')">
              <div class="tool-icon"><img src="${t.iconUrl}" alt="${t.name}" class="tool-img" onerror="this.style.display='none'"></div>
              <div class="tool-name">${t.name}</div>
              <div class="tool-desc">${t.desc}</div>
              <div class="tool-unequip-hint">클릭하여 해제</div>
            </div>`;
        }).join('')}
      </div>
    </div>

    <div class="tools-section">
      <h3>보유 도구 (${ownedTools.length}종)</h3>
      ${ownedTools.length === 0 ? '<p class="empty-msg">아직 보유한 도구가 없습니다. 도구 소환을 시도해보세요.</p>' : `
      <div class="tools-owned-grid">
        ${ownedTools.map(t => {
          const count = owned[t.id] || 0;
          const isEquipped = equipped.includes(t.id);
          return `
            <div class="tool-card rarity-${t.rarity} ${isEquipped ? 'equipped' : ''}" onclick="${isEquipped ? `unequipTool('${t.id}')` : `equipTool('${t.id}')`}">
              <div class="tool-icon-big"><img src="${t.iconUrl}" alt="${t.name}" class="tool-img" onerror="this.style.display='none'"></div>
              <div class="tool-rarity">${RARITY_INFO[t.rarity].name}</div>
              <div class="tool-name">${t.name}</div>
              <div class="tool-desc">${t.desc}</div>
              <div class="tool-count">보유 ${count}개</div>
              ${isEquipped ? '<div class="tool-equipped-badge">장착 중</div>' : '<div class="tool-equip-hint">클릭하여 장착</div>'}
            </div>`;
        }).join('')}
      </div>
      `}
    </div>
  `;
}

function summonTool(count) {
  const cost = count === 10 ? TOOL_SUMMON_COST_10 : TOOL_SUMMON_COST * count;
  if (state.gem < cost) {
    showToast(`결정이 부족합니다 (${cost} 필요)`);
    return;
  }
  state.gem -= cost;

  const results = [];
  for (let i = 0; i < count; i++) {
    let rarity = 1;
    // 천장: 90회 내 Legendary 확정
    if ((state.toolPityCounter || 0) >= TOOL_PITY_CAP - 1) {
      rarity = 5;
    } else {
      const r = Math.random();
      let acc = 0;
      for (let rar = 5; rar >= 1; rar--) {
        acc += (TOOL_RARITY_RATES[rar] || 0);
        if (r < acc) { rarity = rar; break; }
      }
    }
    // 천장 카운터 갱신
    if (rarity === 5) {
      state.toolPityCounter = 0;
    } else {
      state.toolPityCounter = (state.toolPityCounter || 0) + 1;
    }

    const pool = TOOL_POOL.filter(t => t.rarity === rarity);
    const tool = pool[Math.floor(Math.random() * pool.length)];
    if (tool) {
      state.tools[tool.id] = (state.tools[tool.id] || 0) + 1;
      results.push(tool);
    }
  }

  showToolSummonResult(results);
  updateUI();
  renderTools();
  updateToolPityDisplay();
  saveState();
}

function updateToolPityDisplay() {
  const el = document.getElementById('toolPityRemaining');
  if (el) el.textContent = TOOL_PITY_CAP - (state.toolPityCounter || 0);
}

function showToolSummonResult(results) {
  let overlay = document.getElementById('toolSummonOverlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'toolSummonOverlay';
    overlay.className = 'tool-summon-overlay';
    document.body.appendChild(overlay);
  }
  const maxRarity = Math.max(...results.map(r => r.rarity));
  const ballUrl = getPokeballUrl(maxRarity);
  const glowColor = { 5: '#ffd700', 4: '#a85fbf', 3: '#3a8db8', 2: '#5d9d5d' }[maxRarity];
  const shakeCount = maxRarity >= 5 ? 4 : maxRarity >= 4 ? 3 : 2;

  // 페이즈 1: 볼 떨어짐
  overlay.innerHTML = `
    <div class="tool-summon-content">
      <div class="ball-scene compact" style="--glow:${glowColor}">
        ${maxRarity >= 5 ? '<div class="ball-rainbow"></div>' : ''}
        <div class="ball-drop-area">
          <img class="pokeball pokeball-drop" src="${ballUrl}" alt="ball">
          <div class="ball-shadow"></div>
        </div>
      </div>
    </div>`;
  overlay.style.display = 'flex';

  // 페이즈 2: 흔들림
  setTimeout(() => {
    const ball = overlay.querySelector('.pokeball');
    if (ball) {
      ball.classList.remove('pokeball-drop');
      ball.classList.add(`pokeball-shake-${shakeCount}`);
    }
    if (maxRarity >= 5) overlay.classList.add('screen-shake');
  }, 700);

  // 페이즈 3: 결과
  setTimeout(() => {
    overlay.classList.remove('screen-shake');
    overlay.innerHTML = `
      <div class="tool-summon-content">
        <div class="tool-summon-header">도구 ${results.length}개 획득!</div>
        <div class="tool-summon-grid">
          ${results.map(t => `
            <div class="tool-summon-card rarity-${t.rarity}">
              <div class="tool-icon-big"><img src="${t.iconUrl}" alt="${t.name}" class="tool-img" onerror="this.style.display='none'"></div>
              <div class="tool-rarity">${RARITY_INFO[t.rarity].name}</div>
              <div class="tool-name">${t.name}</div>
              <div class="tool-desc">${t.desc}</div>
            </div>
          `).join('')}
        </div>
        <button class="td-btn primary" onclick="closeToolSummonOverlay()">확인</button>
      </div>
    `;
    if (maxRarity >= 4) {
      overlay.classList.add('high-rarity');
      setTimeout(() => overlay.classList.remove('high-rarity'), 2000);
    }
  }, 700 + shakeCount * 450 + 400);
}

function closeToolSummonOverlay() {
  const o = document.getElementById('toolSummonOverlay');
  if (o) o.style.display = 'none';
}

function equipTool(toolId) {
  if (!state.tools[toolId]) {
    showToast('보유하지 않은 도구입니다');
    return;
  }
  if (state.equippedTools.includes(toolId)) {
    showToast('이미 장착 중입니다');
    return;
  }
  if (state.equippedTools.length >= TOOL_MAX_EQUIP) {
    showToast(`최대 ${TOOL_MAX_EQUIP}개까지만 장착 가능합니다. 먼저 해제하세요.`);
    return;
  }
  state.equippedTools.push(toolId);
  const t = getToolData(toolId);
  showToast(`${t.name} 장착 완료`);
  renderTools();
  updateUI();
  saveState();
}

function unequipTool(toolId) {
  const idx = state.equippedTools.indexOf(toolId);
  if (idx !== -1) {
    state.equippedTools.splice(idx, 1);
    const t = getToolData(toolId);
    showToast(`${t.name} 해제 완료`);
    renderTools();
    updateUI();
    saveState();
  }
}
