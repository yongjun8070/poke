// =========================================================================
// 도감
// =========================================================================

let COLLECTION_FILTER = { class: 'all', rarity: 'all', showOwned: 'all' };

function renderCollection() {
  const root = document.getElementById('collectionGrid');
  if (!root) return;

  const classes = ['all', '파수꾼', '추적자', '비전술사', '치유사'];

  const filterBar = document.getElementById('collectionFilter');
  if (filterBar && !filterBar.dataset.rendered) {
    filterBar.dataset.rendered = '1';
    filterBar.innerHTML = `
      <div class="filter-group">
        <label>등급</label>
        <select id="filterRarity">
          <option value="all">전체</option>
          <option value="5">Legendary</option>
          <option value="4">Super Epic</option>
          <option value="3">Epic</option>
          <option value="2">Rare</option>
          <option value="1">Common</option>
        </select>
      </div>
      <div class="filter-group">
        <label>상태</label>
        <select id="filterOwned">
          <option value="all">전체</option>
          <option value="owned">획득</option>
          <option value="unowned">미획득</option>
        </select>
      </div>
    `;
    document.getElementById('filterRarity').addEventListener('change', e => { COLLECTION_FILTER.rarity = e.target.value; renderCollection(); });
    document.getElementById('filterOwned').addEventListener('change', e => { COLLECTION_FILTER.showOwned = e.target.value; renderCollection(); });
  }

  let list = HERO_POOL.slice();
  if (COLLECTION_FILTER.rarity !== 'all') list = list.filter(h => h.rarity === Number(COLLECTION_FILTER.rarity));
  if (COLLECTION_FILTER.showOwned === 'owned') list = list.filter(h => state.collection[h.id]);
  if (COLLECTION_FILTER.showOwned === 'unowned') list = list.filter(h => !state.collection[h.id]);

  list.sort((a, b) => {
    if (a.rarity !== b.rarity) return b.rarity - a.rarity;
    if (a.class !== b.class) return a.class.localeCompare(b.class);
    return a.name.localeCompare(b.name);
  });

  const owned = HERO_POOL.filter(h => state.collection[h.id]).length;
  const total = HERO_POOL.length;
  const pct = total > 0 ? Math.floor((owned / total) * 100) : 0;
  const summary = document.getElementById('collectionSummary');
  if (summary) {
    summary.innerHTML = `
      <div class="cs-row">
        <span>총 ${total}종 중 <strong>${owned}</strong>종 발견</span>
        <span>달성률 <strong>${pct}%</strong></span>
      </div>
      <div class="cs-bar"><div class="cs-fill" style="width:${pct}%"></div></div>
    `;
  }

  if (list.length === 0) {
    root.innerHTML = '<p class="empty-msg">조건에 맞는 포켓몬가 없습니다</p>';
    return;
  }

  root.innerHTML = list.map(hero => {
    const isOwned = !!state.collection[hero.id];
    const owned = state.heroes[hero.id];
    const obtainCount = state.collection[hero.id]?.count || 0;
    return `
      <div class="hero-card rarity-${hero.rarity} ${isOwned ? '' : 'locked'}" onclick="openDexDetail('${hero.id}')">
        ${isOwned ? heroPortraitHTML({ ...hero, atk: hero.baseAtk, hp: hero.baseHp, def: hero.baseDef, level: 1, count: owned?.count || 0 }) : `
          <div class="hero-portrait locked-portrait">
            <div class="placeholder">?</div>
          </div>`}
        <div class="card-body">
          <div class="stars">${'★'.repeat(hero.rarity)}</div>
          <div class="name">${isOwned ? hero.name : '???'}</div>
          <div class="card-meta-row">
            <span class="lv-tag">${isOwned ? `획득 ${obtainCount}` : '미발견'}</span>
            
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function openDexDetail(id) {
  const hero = getHeroData(id);
  if (!hero) return;
  const isOwned = !!state.collection[id];
  const cInfo = state.collection[id];
  const firstAt = cInfo?.firstAt ? new Date(cInfo.firstAt).toLocaleString('ko-KR') : '-';

  document.getElementById('heroDetailContent').innerHTML = `
    <h3>${'★'.repeat(hero.rarity)} ${isOwned ? hero.name : '???'}</h3>
    ${isOwned ? heroPortraitHTML({ ...hero, atk: hero.baseAtk, hp: hero.baseHp, def: hero.baseDef, level: 1, count: 1 }) : `
      <div class="hero-portrait locked-portrait" style="margin:0 auto 12px;">
        <div class="placeholder" style="display:flex;">?</div>
      </div>`}
    ${isOwned ? `
      
      <div class="detail-row"><span>기본 공격력</span><span>${hero.baseAtk}</span></div>
      <div class="detail-row"><span>기본 체력</span><span>${hero.baseHp}</span></div>
      <div class="detail-row"><span>기본 방어력</span><span>${hero.baseDef}</span></div>
      <div class="detail-row"><span>사거리</span><span>${hero.range}</span></div>
      <div class="detail-row"><span>공격속도</span><span>${hero.attackSpeed}/s</span></div>
      <div class="detail-row"><span>최초 획득</span><span style="font-size:11px">${firstAt}</span></div>
      <div class="detail-row"><span>누적 획득</span><span>${cInfo?.count || 0}회</span></div>
    ` : `
      <p style="color:#807060;text-align:center;padding:20px 0;font-size:12px;">아직 발견되지 않은 포켓몬입니다.<br>포획에서 만나보세요</p>
    `}
    <div class="hero-actions">
      <button class="action-btn" onclick="closeModal('heroModal')">닫기</button>
    </div>
  `;
  document.getElementById('heroModal').classList.remove('hidden');
}

function renderAchievements() {
  const root = document.getElementById('achievementsGrid');
  if (!root || typeof ACHIEVEMENTS === 'undefined') return;
  root.innerHTML = ACHIEVEMENTS.map(a => {
    const cur = (state.achievements && state.achievements[a.id]) || { progress: 0, completed: false };
    const pct = Math.min(100, (cur.progress / a.target) * 100);
    return `
      <div class="ach-card ${cur.completed ? 'completed' : ''}">
        <div class="ach-name">${cur.completed ? '✓' : '○'} ${a.name}</div>
        <div class="ach-desc">${a.desc}</div>
        <div class="ach-progress"><div class="ach-progress-fill" style="width:${pct}%"></div></div>
        <div class="ach-foot">
          <span>${Math.min(cur.progress, a.target)} / ${a.target}</span>
          <span class="reward">◆ ${a.reward.gem || 0}</span>
        </div>
      </div>
    `;
  }).join('');
}
