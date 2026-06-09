// =========================================================================
// 스토리 시스템 - 스타팅별 인트로 + 보스 컷신 + 일반 관문
// =========================================================================

// 지역 정의
const REGIONS = [
  { name: '관동',     range: [1, 10],  color: '#5d9d5d', subtitle: '평화의 시작, 작은 균열' },
  { name: '성도',     range: [11, 20], color: '#5acfff', subtitle: '시간의 이변' },
  { name: '호연',     range: [21, 30], color: '#fa7',    subtitle: '자연의 분노' },
  { name: '신오',     range: [31, 40], color: '#a85fbf', subtitle: '신화의 영역' },
  { name: '차원의 끝', range: [41, 50], color: '#e74c3c', subtitle: '최종 결전' },
];

function getRegionForStage(stage) {
  return REGIONS.find(r => stage >= r.range[0] && stage <= r.range[1]) || REGIONS[0];
}

// =========================================================================
// 스타팅 9마리별 인트로 데이터
// =========================================================================
// 공통 텍스트 + 스타팅별 (이름, 외침) 만 다름
function buildIntroLines(starterName, starterCry) {
  return [
    '은백마을은 언제나처럼 평화로운 저녁을 맞이하고 있었다.',
    '붉게 물든 노을이 마을을 감싸고, 포켓몬들은 트레이너 곁에서 하루를 마무리하고 있었다.',
    '바람은 잔잔했고, 하늘에는 별이 하나둘 모습을 드러내기 시작했다.',
    '',
    '그러나 그 평화는 오래가지 못했다.',
    '갑자기 하늘이 거세게 흔들리더니, 먹구름도 아닌 검은 균열이 나타났다.',
    '',
    '콰아아앙!',
    '',
    '하늘이 갈라지는 듯한 굉음과 함께 균열은 점점 커져 갔다.',
    '사람들은 공포에 질려 하늘을 올려다보았다.',
    '',
    '그리고 균열 속에서 무언가가 쏟아져 나오기 시작했다.',
    '그것들은 포켓몬처럼 보였지만 포켓몬이 아니었다.',
    '붉게 빛나는 눈. 뒤틀린 몸. 검은 기운에 휩싸인 괴물들.',
    '',
    '괴물들은 마을을 향해 몰려들었고, 순식간에 곳곳에서 비명이 터져 나왔다.',
    '',
    '그때 오박사가 다급하게 외쳤다.',
    '오박사: "지금 당장 몬스터볼을 꺼내!"',
    '',
    '나는 떨리는 손으로 허리의 몬스터볼을 집어 들었다.',
    `"가라, ${starterName}!"`,
    '',
    `눈부신 빛과 함께 나타난 ${starterName}는 내 앞에 섰다.`,
    '몸은 작았지만 눈빛만큼은 누구보다 강렬했다.',
    `괴물들이 다가오자 ${starterName}는 맞서 싸웠다.`,
    '',
    '하지만 하늘의 균열은 멈출 기미가 보이지 않았다.',
    '',
    '오박사는 심각한 표정으로 하늘을 바라보며 말했다.',
    '오박사: "저 균열은 계속 커지고 있다."',
    '오박사: "이대로 두면 이 세계는 머지않아 멸망하고 말 거야."',
    '',
    '그는 나를 바라보았다.',
    '오박사: "균열 너머에는 모든 재앙의 원인이 숨어 있다."',
    '오박사: "그곳으로 향해 괴물들을 물리치고, 균열을 닫아야 한다."',
    '오박사: "이제 세계의 운명은 네 손에 달려 있다."',
    '',
    `${starterName}가 내 곁에 다가와 힘차게 울었다.`,
    `"${starterCry}!"`,
    '',
    '검은 균열은 더욱 거대해지고 있었다.',
    '새로운 모험이, 그리고 세계를 구하기 위한 전투가 지금 시작된다.',
  ];
}

// 스타팅 ID → 이름 + 외침
const STARTER_INTRO_INFO = {
  // 1세대
  p_001: { name: '이상해씨',  cry: '이상해' },
  p_004: { name: '파이리',    cry: '파이'   },
  p_007: { name: '꼬부기',    cry: '꼬북'   },
  // 2세대
  p_152: { name: '치코리타',  cry: '치코'   },
  p_155: { name: '브케인',    cry: '브케'   },
  p_158: { name: '리아코',    cry: '리아코' },
  // 3세대
  p_252: { name: '나무지기',  cry: '나무'   },
  p_255: { name: '아차모',    cry: '아차모' },
  p_258: { name: '물짱이',    cry: '물짱'   },
};

// =========================================================================
// 보스 컷신 (직관적 버전, 9마리 공통)
// =========================================================================
const BOSS_CUTSCENES = {
  10: {
    bossName: '썬더',
    dexNo: 145,
    lines: [
      '관동 발전소에서 거대한 그림자가 나타났다.',
      '전설의 새 썬더가 균열에 침식되어 폭주하고 있다.',
      '한쪽 눈이 균열의 빛으로 붉게 물들었다.',
      '썬더와의 전투가 시작된다.',
    ],
    color: '#ffd700',
  },
  20: {
    bossName: '루기아',
    dexNo: 249,
    lines: [
      '성도 소용돌이섬 앞바다.',
      '바다 깊은 곳에서 루기아가 떠올랐다.',
      '균열에 침식되어 통제를 잃었다.',
      '바다의 수호자, 루기아가 적이 되어 나타났다.',
    ],
    color: '#5acfff',
  },
  30: {
    bossName: '레쿠쟈',
    dexNo: 384,
    lines: [
      '호연 천공의 기둥.',
      '레쿠쟈가 균열을 막으러 내려왔지만',
      '오히려 균열에 잠식당해 폭주하기 시작했다.',
      '레쿠쟈와의 전투가 시작된다.',
    ],
    color: '#27ae60',
  },
  40: {
    bossName: '기라티나',
    dexNo: 487,
    lines: [
      '신오 창기둥.',
      '반전세계의 지배자 기라티나가 강림했다.',
      '차원의 균형이 무너지고 있다.',
      '기라티나를 막아라.',
    ],
    color: '#a85fbf',
  },
  50: {
    bossName: '뮤츠',
    dexNo: 150,
    lines: [
      '차원의 끝에 도착했다.',
      '모든 균열의 근원, 뮤츠가 기다리고 있다.',
      '인간이 만든 포켓몬, 그리고 인간을 가장 미워하는 존재.',
      '마지막 전투. 뮤츠와의 결전이다.',
    ],
    color: '#e74c3c',
  },
};

// =========================================================================
// 일반 관문 텍스트
// =========================================================================
const STAGE_TEXTS = {
  1:  '관동의 첫 번째 균열. 모험이 시작된다.',
  5:  '마을 사람들이 도망친다. 이 마을을 지켜야 한다.',
  11: '성도에 도착했다. 시간이 이상하게 흐르는 곳이다.',
  15: '적의 눈이 보라색으로 빛난다. 균열의 힘에 지배당한 포켓몬들이다.',
  21: '호연에 도착했다. 폭풍과 지진이 끊이지 않는다.',
  25: '강한 적이 나타날 것 같다. 긴장을 늦추지 마라.',
  31: '신오의 눈 덮인 산맥. 공기가 무겁다.',
  35: '균열이 점점 커지고 있다. 시간이 얼마 없다.',
  41: '차원의 끝에 도착했다. 모든 것의 마지막 지점이다.',
  45: '최종 결전이 가까워졌다. 끝까지 가야 한다.',
};

// =========================================================================
// 인트로 컷신
// =========================================================================
function showIntroScene(starterId) {
  if (state.introShown) return;

  let overlay = document.getElementById('introOverlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'introOverlay';
    overlay.className = 'intro-overlay';
    document.body.appendChild(overlay);
  }

  // 스타팅 정보 가져오기
  const starterInfo = STARTER_INTRO_INFO[starterId] || { name: '파트너', cry: '!' };
  const lines = buildIntroLines(starterInfo.name, starterInfo.cry);

  overlay.innerHTML = `
    <div class="intro-content">
      <div class="intro-crack"></div>
      <div class="intro-text" id="introText"></div>
      <button class="intro-skip" onclick="closeIntro()">건너뛰기</button>
      <button class="intro-next" id="introNextBtn" onclick="introNext()">계속 ▶</button>
    </div>
  `;
  overlay.style.display = 'flex';

  window._introLines = lines;
  window._introIdx = 0;
  showIntroLine();
}

function showIntroLine() {
  const lines = window._introLines || [];
  const text = document.getElementById('introText');
  if (!text) return;
  if (window._introIdx >= lines.length) {
    closeIntro();
    return;
  }
  text.innerHTML = lines.slice(0, window._introIdx + 1).map((l, i) => {
    const cls = i === window._introIdx ? 'intro-line current' : 'intro-line';
    return l ? `<div class="${cls}">${l}</div>` : '<div class="intro-spacer"></div>';
  }).join('');
  // 자동 스크롤
  text.scrollTop = text.scrollHeight;
}

function introNext() {
  window._introIdx = (window._introIdx || 0) + 1;
  const lines = window._introLines || [];
  if (window._introIdx >= lines.length) {
    closeIntro();
  } else {
    showIntroLine();
  }
}

function closeIntro() {
  state.introShown = true;
  if (typeof saveState === 'function') saveState();
  const o = document.getElementById('introOverlay');
  if (o) o.style.display = 'none';
}

// =========================================================================
// 관문 시작 시 텍스트
// =========================================================================
function showStageStartText(stage) {
  const text = STAGE_TEXTS[stage];
  if (!text) return;
  const region = getRegionForStage(stage);
  const div = document.createElement('div');
  div.className = 'stage-flash';
  div.innerHTML = `
    <div class="stage-flash-region" style="color:${region.color}">[ ${region.name} · ${stage}관문 ]</div>
    <div class="stage-flash-text">${text}</div>
  `;
  document.body.appendChild(div);
  setTimeout(() => { div.classList.add('show'); }, 50);
  setTimeout(() => { div.classList.remove('show'); }, 3500);
  setTimeout(() => { div.remove(); }, 4000);
}

// =========================================================================
// 보스 컷신
// =========================================================================
function showBossCutscene(stage, onComplete) {
  const cs = BOSS_CUTSCENES[stage];
  if (!cs) { if (onComplete) onComplete(); return; }

  let overlay = document.getElementById('bossCutsceneOverlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'bossCutsceneOverlay';
    overlay.className = 'boss-cutscene-overlay';
    document.body.appendChild(overlay);
  }

  const region = getRegionForStage(stage);
  let lineIdx = 0;

  function renderLine() {
    overlay.innerHTML = `
      <div class="boss-cutscene-content" style="--cs-color:${cs.color}">
        <div class="boss-cs-region" style="color:${region.color}">${region.name}</div>
        <div class="boss-cs-portrait">
          <img src="${getPokemonImage(cs.dexNo)}" alt="${cs.bossName}">
          <div class="boss-cs-glow"></div>
        </div>
        <div class="boss-cs-name">${cs.bossName}</div>
        <div class="boss-cs-lines">
          ${cs.lines.slice(0, lineIdx + 1).map((l, i) =>
            `<div class="boss-cs-line ${i === lineIdx ? 'current' : ''}">${l}</div>`
          ).join('')}
        </div>
        <button class="boss-cs-btn" onclick="bossCsNext()">
          ${lineIdx < cs.lines.length - 1 ? '계속 ▶' : '전투 시작!'}
        </button>
      </div>
    `;
  }

  window._bossCsNext = () => {
    lineIdx++;
    if (lineIdx >= cs.lines.length) {
      overlay.style.display = 'none';
      if (onComplete) onComplete();
    } else {
      renderLine();
    }
  };

  renderLine();
  overlay.style.display = 'flex';
}

function bossCsNext() {
  if (window._bossCsNext) window._bossCsNext();
}
