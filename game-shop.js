// =========================================================================
// 상점
// =========================================================================

// 재화 아이콘 HTML (이미지 우선, 실패 시 텍스트 폴백)
function goldIconHTML() {
  return `<img src="/images/icons/poke-dollar.png" class="currency-icon" alt="₽" onerror="this.outerHTML='<span style=&quot;color:#ffd700&quot;>●</span>'">`;
}
function gemIconHTML() {
  return `<img src="/images/icons/crystal.png" class="currency-icon" alt="◆" onerror="this.outerHTML='<span style=&quot;color:#5acfff&quot;>◆</span>'">`;
}

function renderShop() {
  const root = document.getElementById('shopGrid');
  if (!root) return;

  root.innerHTML = SHOP_ITEMS.map(item => {
    const costStr = [];
    if (item.cost.gold) costStr.push(`${goldIconHTML()} ${item.cost.gold.toLocaleString()}`);
    if (item.cost.gem)  costStr.push(`${gemIconHTML()} ${item.cost.gem}`);

    // 큰 아이콘 (지급 항목 기준)
    let iconHTML;
    if (item.give.gem)        iconHTML = `<img src="/images/icons/crystal.png" class="shop-currency-img" alt="◆" onerror="this.outerHTML='<span style=&quot;color:#5acfff;font-size:32px&quot;>◆</span>'">`;
    else if (item.give.gold)  iconHTML = `<img src="/images/icons/poke-dollar.png" class="shop-currency-img" alt="●" onerror="this.outerHTML='<span style=&quot;color:#ffd700;font-size:32px&quot;>●</span>'">`;
    else if (item.give.summon_min_rarity) iconHTML = `<span style="color:#ffd700;font-size:28px">★</span>`;
    else iconHTML = `<span>◇</span>`;

    return `
      <div class="shop-card">
        <div class="shop-icon">${iconHTML}</div>
        <div class="shop-name">${item.name}</div>
        <div class="shop-desc">${item.desc}</div>
        <div class="shop-cost">${costStr.join(' + ')}</div>
        <button class="action-btn primary" onclick="buyShopItem('${item.id}')">구매</button>
      </div>
    `;
  }).join('');
}

async function buyShopItem(itemId) {
  const item = SHOP_ITEMS.find(i => i.id === itemId);
  if (!item) return;

  // 부족 체크
  const lack = [];
  if (item.cost.gold && state.gold < item.cost.gold) lack.push(`골드 ${item.cost.gold - state.gold} 부족`);
  if (item.cost.gem && state.gem < item.cost.gem) lack.push(`젬 ${item.cost.gem - state.gem} 부족`);
  if (lack.length > 0) {
    showToast(lack.join(' / '));
    return;
  }

  // 확인창
  const costStr = [];
  if (item.cost.gold) costStr.push(`${item.cost.gold.toLocaleString()} 골드`);
  if (item.cost.gem) costStr.push(`${item.cost.gem} 젬`);
  if (!confirm(`${item.name}\n${costStr.join(' + ')}을 사용해 구매하시겠습니까?`)) return;

  // 차감 + 지급
  if (item.cost.gold) state.gold -= item.cost.gold;
  if (item.cost.gem) state.gem -= item.cost.gem;

  if (item.give.gem) {
    state.gem += item.give.gem;
    showToast(`젬 ${item.give.gem}개 획득!`);
  }
  if (item.give.gold) {
    state.gold += item.give.gold;
    showToast(`골드 ${item.give.gold.toLocaleString()} 획득!`);
  }
  if (item.give.summon_min_rarity) {
    showToast(`${item.give.summon_min_rarity}성 이상 확정!`);
    await buyAndSummon(item.give.summon_min_rarity);
  }

  updateUI();
  renderShop();
  saveState();
}
