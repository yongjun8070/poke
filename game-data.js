// =========================================================================
// 게임 데이터 - 포켓몬, 트레이너, 등급, 속성
// =========================================================================

// 최대 레벨
const MAX_LEVEL = 50;
const MAX_TRAINER_LEVEL = 50;

// 각인 시스템 (포켓몬 강화)
const ENGRAVING_MAX = 5;
const ENGRAVING_COST = [1, 2, 3, 4, 5];
const ENGRAVING_BONUS = { atk: 0.05, hp: 0.05, def: 0.03 };

// 등급 정보
const RARITY_INFO = {
  1: { name: 'Common',      short: 'C',  color: '#888' },
  2: { name: 'Rare',        short: 'R',  color: '#5d9d5d' },
  3: { name: 'Epic',        short: 'E',  color: '#3a8db8' },
  4: { name: 'Super Epic',  short: 'SE', color: '#a85fbf' },
  5: { name: 'Legendary',   short: 'L',  color: '#ffd700' },
};

// 속성 정보 (회복 제거, 3종)
const ROLE_INFO = {
  '근접':   { icon: '⛨', color: '#fa3', desc: '탱커, 적의 공격을 받아냄' },
  '원거리': { icon: '➤', color: '#aaf', desc: '단일 표적 공격' },
  '마법':   { icon: '✦', color: '#fc6', desc: '광역 공격' },
};

// 등급별 소환 확률 (일반 소환 풀, 스타팅 제외)
const RARITY_RATES = { 5: 0.02, 4: 0.06, 3: 0.14, 2: 0.28, 1: 0.50 };

// 천장 시스템
const PITY_CAP = 90;
const PITY_LIMIT = PITY_CAP;  // 호환성

// 소환 비용 (결정)
const SUMMON_COST_GEM = 50;
const SUMMON_COST_GEM_10 = 500;

// 진화 시스템
// 키: 포켓몬 id, 값: { evolveAtLv: 16/36, evolveTo: 'p_XXX', toRarity }
const EVOLUTION_CHAIN = {
  // 1세대 스타팅
  'p_001': { evolveAtLv: 16, evolveTo: 'p_002', toRarity: 3 }, // 이상해씨 → 이상해풀
  'p_002': { evolveAtLv: 36, evolveTo: 'p_003', toRarity: 4 }, // 이상해풀 → 이상해꽃
  'p_004': { evolveAtLv: 16, evolveTo: 'p_005', toRarity: 3 }, // 파이리 → 리자드
  'p_005': { evolveAtLv: 36, evolveTo: 'p_006', toRarity: 4 }, // 리자드 → 리자몽
  'p_007': { evolveAtLv: 16, evolveTo: 'p_008', toRarity: 3 }, // 꼬부기 → 어니부기
  'p_008': { evolveAtLv: 36, evolveTo: 'p_009', toRarity: 4 }, // 어니부기 → 거북왕
  // 2세대 스타팅
  'p_152': { evolveAtLv: 16, evolveTo: 'p_153', toRarity: 3 }, // 치코리타 → 베이리프
  'p_153': { evolveAtLv: 36, evolveTo: 'p_154', toRarity: 4 }, // 베이리프 → 메가니움
  'p_155': { evolveAtLv: 16, evolveTo: 'p_156', toRarity: 3 }, // 브케인 → 마그케인
  'p_156': { evolveAtLv: 36, evolveTo: 'p_157', toRarity: 4 }, // 마그케인 → 블레이범
  'p_158': { evolveAtLv: 16, evolveTo: 'p_159', toRarity: 3 }, // 리아코 → 엘리게이
  'p_159': { evolveAtLv: 36, evolveTo: 'p_160', toRarity: 4 }, // 엘리게이 → 장크로다일
  // 3세대 스타팅
  'p_252': { evolveAtLv: 16, evolveTo: 'p_253', toRarity: 3 }, // 나무지기 → 나무돌이
  'p_253': { evolveAtLv: 36, evolveTo: 'p_254', toRarity: 4 }, // 나무돌이 → 나무킹
  'p_255': { evolveAtLv: 16, evolveTo: 'p_256', toRarity: 3 }, // 아차모 → 영치코
  'p_256': { evolveAtLv: 36, evolveTo: 'p_257', toRarity: 4 }, // 영치코 → 번치코
  'p_258': { evolveAtLv: 16, evolveTo: 'p_259', toRarity: 3 }, // 물짱이 → 늪짱이
  'p_259': { evolveAtLv: 36, evolveTo: 'p_260', toRarity: 4 }, // 늪짱이 → 대짱이
};

// =========================================================================
// 포켓몬 풀 (62마리 = 스타팅 9 + 일반 53)
// =========================================================================
const POKEMON_POOL = [
  // === 스타팅 (9마리, 일반 소환 제외) ===
  { id: 'p_001', dexNo: 1,   name: '이상해씨',   gen: 1, rarity: 2, role: '마법',   baseAtk: 60,  baseHp: 200, baseDef: 12, range: 4, attackSpeed: 0.9, cost: 200, special: 'aoe', isStarter: true },
  { id: 'p_004', dexNo: 4,   name: '파이리',     gen: 1, rarity: 2, role: '원거리', baseAtk: 65,  baseHp: 180, baseDef: 11, range: 4, attackSpeed: 1.3, cost: 200, special: 'single', isStarter: true },
  { id: 'p_007', dexNo: 7,   name: '꼬부기',     gen: 1, rarity: 2, role: '근접',   baseAtk: 55,  baseHp: 280, baseDef: 22, range: 1, attackSpeed: 1.1, cost: 200, special: 'block', isStarter: true },
  { id: 'p_152', dexNo: 152, name: '치코리타',   gen: 2, rarity: 2, role: '원거리',   baseAtk: 60,  baseHp: 280, baseDef: 22, range: 4, attackSpeed: 1.1, cost: 200, special: 'single', isStarter: true },
  { id: 'p_155', dexNo: 155, name: '브케인',     gen: 2, rarity: 2, role: '원거리', baseAtk: 65,  baseHp: 180, baseDef: 11, range: 4, attackSpeed: 1.3, cost: 200, special: 'single', isStarter: true },
  { id: 'p_158', dexNo: 158, name: '리아코',     gen: 2, rarity: 2, role: '근접',   baseAtk: 60,  baseHp: 260, baseDef: 20, range: 1, attackSpeed: 1.1, cost: 200, special: 'block', isStarter: true },
  { id: 'p_252', dexNo: 252, name: '나무지기',   gen: 3, rarity: 2, role: '원거리', baseAtk: 70,  baseHp: 170, baseDef: 10, range: 5, attackSpeed: 1.4, cost: 200, special: 'single', isStarter: true },
  { id: 'p_255', dexNo: 255, name: '아차모',     gen: 3, rarity: 2, role: '근접',   baseAtk: 75,  baseHp: 220, baseDef: 14, range: 2, attackSpeed: 1.3, cost: 200, special: 'block', isStarter: true },
  { id: 'p_258', dexNo: 258, name: '물짱이',     gen: 3, rarity: 2, role: '근접',   baseAtk: 60,  baseHp: 280, baseDef: 22, range: 1, attackSpeed: 1.1, cost: 200, special: 'block', isStarter: true },

  // === 진화 후 형태 (소환 풀 제외, 진화로만 획득) ===
  // 1세대
  { id: 'p_002', dexNo: 2,   name: '이상해풀',   gen: 1, rarity: 3, role: '마법',   baseAtk: 90,  baseHp: 280, baseDef: 16, range: 4, attackSpeed: 0.9, cost: 200, special: 'aoe', isEvolved: true },
  { id: 'p_003', dexNo: 3,   name: '이상해꽃',   gen: 1, rarity: 4, role: '마법',   baseAtk: 130, baseHp: 380, baseDef: 22, range: 4, attackSpeed: 0.9, cost: 200, special: 'aoe', isEvolved: true },
  { id: 'p_005', dexNo: 5,   name: '리자드',     gen: 1, rarity: 3, role: '원거리', baseAtk: 95,  baseHp: 250, baseDef: 13, range: 4, attackSpeed: 1.4, cost: 200, special: 'single', isEvolved: true },
  { id: 'p_006', dexNo: 6,   name: '리자몽',     gen: 1, rarity: 4, role: '원거리', baseAtk: 135, baseHp: 320, baseDef: 16, range: 5, attackSpeed: 1.5, cost: 200, special: 'single', isEvolved: true },
  { id: 'p_008', dexNo: 8,   name: '어니부기',   gen: 1, rarity: 3, role: '근접',   baseAtk: 80,  baseHp: 400, baseDef: 30, range: 1, attackSpeed: 1.1, cost: 200, special: 'block', isEvolved: true },
  { id: 'p_009', dexNo: 9,   name: '거북왕',     gen: 1, rarity: 4, role: '근접',   baseAtk: 110, baseHp: 580, baseDef: 46, range: 1, attackSpeed: 1.1, cost: 200, special: 'block', isEvolved: true },
  // 2세대
  { id: 'p_153', dexNo: 153, name: '베이리프',   gen: 2, rarity: 3, role: '원거리',   baseAtk: 90,  baseHp: 400, baseDef: 32, range: 4, attackSpeed: 1.1, cost: 200, special: 'single', isEvolved: true },
  { id: 'p_154', dexNo: 154, name: '메가니움',   gen: 2, rarity: 4, role: '원거리',   baseAtk: 130,  baseHp: 540, baseDef: 44, range: 4, attackSpeed: 1.1, cost: 200, special: 'single', isEvolved: true },
  { id: 'p_156', dexNo: 156, name: '마그케인',   gen: 2, rarity: 3, role: '원거리', baseAtk: 92,  baseHp: 240, baseDef: 13, range: 4, attackSpeed: 1.4, cost: 200, special: 'single', isEvolved: true },
  { id: 'p_157', dexNo: 157, name: '블레이범',   gen: 2, rarity: 4, role: '원거리', baseAtk: 130, baseHp: 320, baseDef: 16, range: 5, attackSpeed: 1.5, cost: 200, special: 'single', isEvolved: true },
  { id: 'p_159', dexNo: 159, name: '엘리게이',   gen: 2, rarity: 3, role: '근접',   baseAtk: 85,  baseHp: 380, baseDef: 28, range: 1, attackSpeed: 1.1, cost: 200, special: 'block', isEvolved: true },
  { id: 'p_160', dexNo: 160, name: '장크로다일', gen: 2, rarity: 4, role: '근접',   baseAtk: 120, baseHp: 540, baseDef: 42, range: 1, attackSpeed: 1.2, cost: 200, special: 'block', isEvolved: true },
  // 3세대
  { id: 'p_253', dexNo: 253, name: '나무돌이',   gen: 3, rarity: 3, role: '원거리', baseAtk: 95,  baseHp: 230, baseDef: 12, range: 5, attackSpeed: 1.4, cost: 200, special: 'single', isEvolved: true },
  { id: 'p_254', dexNo: 254, name: '나무킹',     gen: 3, rarity: 4, role: '원거리', baseAtk: 135, baseHp: 310, baseDef: 16, range: 6, attackSpeed: 1.5, cost: 200, special: 'single', isEvolved: true },
  { id: 'p_256', dexNo: 256, name: '영치코',     gen: 3, rarity: 3, role: '근접',   baseAtk: 100, baseHp: 320, baseDef: 22, range: 2, attackSpeed: 1.3, cost: 200, special: 'block', isEvolved: true },
  { id: 'p_257', dexNo: 257, name: '번치코',     gen: 3, rarity: 4, role: '근접',   baseAtk: 140, baseHp: 440, baseDef: 32, range: 2, attackSpeed: 1.3, cost: 200, special: 'block', isEvolved: true },
  { id: 'p_259', dexNo: 259, name: '늪짱이',     gen: 3, rarity: 3, role: '근접',   baseAtk: 80,  baseHp: 380, baseDef: 30, range: 1, attackSpeed: 1.1, cost: 200, special: 'block', isEvolved: true },
  { id: 'p_260', dexNo: 260, name: '대짱이',     gen: 3, rarity: 4, role: '근접',   baseAtk: 115, baseHp: 560, baseDef: 44, range: 1, attackSpeed: 1.2, cost: 200, special: 'block', isEvolved: true },

  // === Legendary (5성) - 12마리 ===
  { id: 'p_144', dexNo: 144, name: '프리져',     gen: 1, rarity: 5, role: '마법',   baseAtk: 150, baseHp: 260, baseDef: 13, range: 4, attackSpeed: 0.9, cost: 700, special: 'aoe' },
  { id: 'p_145', dexNo: 145, name: '썬더',       gen: 1, rarity: 5, role: '원거리', baseAtk: 144, baseHp: 280, baseDef: 16, range: 6, attackSpeed: 1.6, cost: 680, special: 'single' },
  { id: 'p_146', dexNo: 146, name: '파이어',     gen: 1, rarity: 5, role: '마법',   baseAtk: 156, baseHp: 280, baseDef: 14, range: 4, attackSpeed: 0.9, cost: 700, special: 'aoe' },
  { id: 'p_150', dexNo: 150, name: '뮤츠',       gen: 1, rarity: 5, role: '마법',   baseAtk: 160, baseHp: 240, baseDef: 12, range: 4, attackSpeed: 0.9, cost: 720, special: 'aoe' },
  { id: 'p_151', dexNo: 151, name: '뮤',         gen: 1, rarity: 5, role: '마법',   baseAtk: 130, baseHp: 260, baseDef: 14, range: 4, attackSpeed: 0.9, cost: 660, special: 'aoe' },
  { id: 'p_249', dexNo: 249, name: '루기아',     gen: 2, rarity: 5, role: '근접',   baseAtk: 100, baseHp: 600, baseDef: 50, range: 1, attackSpeed: 1.1, cost: 700, special: 'block' },
  { id: 'p_250', dexNo: 250, name: '칠색조',     gen: 2, rarity: 5, role: '원거리', baseAtk: 150, baseHp: 230, baseDef: 13, range: 6, attackSpeed: 1.5, cost: 680, special: 'single' },
  { id: 'p_251', dexNo: 251, name: '세레비',     gen: 2, rarity: 5, role: '원거리',   baseAtk: 140,  baseHp: 380, baseDef: 22, range: 4, attackSpeed: 1.4, cost: 660, special: 'single' },
  { id: 'p_382', dexNo: 382, name: '가이오가',   gen: 3, rarity: 5, role: '마법',   baseAtk: 144, baseHp: 320, baseDef: 18, range: 4, attackSpeed: 0.9, cost: 700, special: 'aoe' },
  { id: 'p_383', dexNo: 383, name: '그란돈',     gen: 3, rarity: 5, role: '근접',   baseAtk: 110, baseHp: 720, baseDef: 60, range: 1, attackSpeed: 1.1, cost: 720, special: 'block' },
  { id: 'p_384', dexNo: 384, name: '레쿠쟈',     gen: 3, rarity: 5, role: '원거리', baseAtk: 156, baseHp: 240, baseDef: 14, range: 6, attackSpeed: 1.5, cost: 720, special: 'single' },
  { id: 'p_385', dexNo: 385, name: '지라치',     gen: 3, rarity: 5, role: '원거리',   baseAtk: 145,  baseHp: 360, baseDef: 20, range: 4, attackSpeed: 1.4, cost: 660, special: 'single' },

  // === Super Epic (4성) - 6마리 (진화체 제외) ===
  { id: 'p_059', dexNo: 59,  name: '윈디',       gen: 1, rarity: 4, role: '원거리', baseAtk: 124, baseHp: 230, baseDef: 13, range: 4, attackSpeed: 1.5, cost: 420, special: 'single' },
  { id: 'p_065', dexNo: 65,  name: '후딘',       gen: 1, rarity: 4, role: '마법',   baseAtk: 130, baseHp: 200, baseDef: 11, range: 4, attackSpeed: 0.9, cost: 440, special: 'aoe' },
  { id: 'p_094', dexNo: 94,  name: '팬텀',       gen: 1, rarity: 4, role: '마법',   baseAtk: 128, baseHp: 210, baseDef: 11, range: 4, attackSpeed: 0.9, cost: 430, special: 'aoe' },
  { id: 'p_130', dexNo: 130, name: '갸라도스',   gen: 1, rarity: 4, role: '근접',   baseAtk: 110, baseHp: 480, baseDef: 38, range: 2, attackSpeed: 1.2, cost: 440, special: 'block' },
  { id: 'p_212', dexNo: 212, name: '핫삼',       gen: 2, rarity: 4, role: '근접',   baseAtk: 120, baseHp: 450, baseDef: 36, range: 2, attackSpeed: 1.3, cost: 430, special: 'block' },
  { id: 'p_248', dexNo: 248, name: '마기라스',   gen: 2, rarity: 4, role: '원거리', baseAtk: 122, baseHp: 280, baseDef: 16, range: 4, attackSpeed: 1.3, cost: 440, special: 'single' },
  { id: 'p_373', dexNo: 373, name: '보만다',     gen: 3, rarity: 4, role: '원거리', baseAtk: 126, baseHp: 250, baseDef: 14, range: 5, attackSpeed: 1.5, cost: 430, special: 'single' },
  { id: 'p_376', dexNo: 376, name: '메타그로스', gen: 3, rarity: 4, role: '근접',   baseAtk: 110, baseHp: 500, baseDef: 42, range: 2, attackSpeed: 1.2, cost: 440, special: 'block' },

  // === Epic (3성) - 8마리 (진화체 제외) ===
  { id: 'p_025', dexNo: 25,  name: '피카츄',     gen: 1, rarity: 3, role: '원거리', baseAtk: 92,  baseHp: 200, baseDef: 12, range: 4, attackSpeed: 1.5, cost: 290, special: 'single' },
  { id: 'p_038', dexNo: 38,  name: '나인테일',   gen: 1, rarity: 3, role: '마법',   baseAtk: 100, baseHp: 200, baseDef: 11, range: 4, attackSpeed: 0.9, cost: 290, special: 'aoe' },
  { id: 'p_068', dexNo: 68,  name: '괴력몬',     gen: 1, rarity: 3, role: '근접',   baseAtk: 95,  baseHp: 380, baseDef: 32, range: 1, attackSpeed: 1.1, cost: 280, special: 'block' },
  { id: 'p_113', dexNo: 113, name: '럭키',       gen: 1, rarity: 3, role: '원거리',   baseAtk: 95,  baseHp: 380, baseDef: 30, range: 4, attackSpeed: 1.2, cost: 290, special: 'single' },
  { id: 'p_134', dexNo: 134, name: '샤미드',     gen: 1, rarity: 3, role: '원거리',   baseAtk: 95,  baseHp: 280, baseDef: 18, range: 4, attackSpeed: 1.4, cost: 290, special: 'single' },
  { id: 'p_143', dexNo: 143, name: '잠만보',     gen: 1, rarity: 3, role: '근접',   baseAtk: 85,  baseHp: 500, baseDef: 40, range: 1, attackSpeed: 0.9, cost: 290, special: 'block' },
  { id: 'p_169', dexNo: 169, name: '크로뱃',     gen: 2, rarity: 3, role: '원거리', baseAtk: 100, baseHp: 210, baseDef: 12, range: 4, attackSpeed: 1.5, cost: 290, special: 'single' },
  { id: 'p_196', dexNo: 196, name: '에브이',     gen: 2, rarity: 3, role: '원거리',   baseAtk: 90,  baseHp: 300, baseDef: 20, range: 4, attackSpeed: 1.3, cost: 290, special: 'single' },
  { id: 'p_197', dexNo: 197, name: '블래키',     gen: 2, rarity: 3, role: '마법',   baseAtk: 95,  baseHp: 240, baseDef: 13, range: 4, attackSpeed: 0.9, cost: 290, special: 'aoe' },
  { id: 'p_282', dexNo: 282, name: '가디안',     gen: 3, rarity: 3, role: '마법',   baseAtk: 100, baseHp: 220, baseDef: 12, range: 4, attackSpeed: 0.9, cost: 290, special: 'aoe' },

  // === Rare (2성) - 10마리 ===
  { id: 'p_018', dexNo: 18,  name: '피죤투',     gen: 1, rarity: 2, role: '원거리', baseAtk: 70,  baseHp: 195, baseDef: 11, range: 4, attackSpeed: 1.4, cost: 190, special: 'single' },
  { id: 'p_028', dexNo: 28,  name: '고지',       gen: 1, rarity: 2, role: '근접',   baseAtk: 72,  baseHp: 320, baseDef: 26, range: 1, attackSpeed: 1.1, cost: 190, special: 'block' },
  { id: 'p_055', dexNo: 55,  name: '골덕',       gen: 1, rarity: 2, role: '마법',   baseAtk: 80,  baseHp: 190, baseDef: 10, range: 3, attackSpeed: 0.8, cost: 190, special: 'aoe' },
  { id: 'p_080', dexNo: 80,  name: '슬리퍼',     gen: 1, rarity: 2, role: '원거리',   baseAtk: 75,  baseHp: 260, baseDef: 16, range: 4, attackSpeed: 1.1, cost: 190, special: 'single' },
  { id: 'p_181', dexNo: 181, name: '전룡',       gen: 2, rarity: 2, role: '마법',   baseAtk: 85,  baseHp: 200, baseDef: 10, range: 4, attackSpeed: 0.8, cost: 200, special: 'aoe' },
  { id: 'p_184', dexNo: 184, name: '마릴리',     gen: 2, rarity: 2, role: '근접',   baseAtk: 65,  baseHp: 360, baseDef: 30, range: 1, attackSpeed: 1.0, cost: 190, special: 'block' },
  { id: 'p_226', dexNo: 226, name: '만타인',     gen: 2, rarity: 2, role: '원거리',   baseAtk: 75,  baseHp: 280, baseDef: 20, range: 4, attackSpeed: 1.2, cost: 200, special: 'single' },
  { id: 'p_310', dexNo: 310, name: '썬더볼트',   gen: 3, rarity: 2, role: '원거리', baseAtk: 75,  baseHp: 180, baseDef: 10, range: 4, attackSpeed: 1.4, cost: 190, special: 'single' },
  { id: 'p_330', dexNo: 330, name: '플라이곤',   gen: 3, rarity: 2, role: '원거리', baseAtk: 78,  baseHp: 195, baseDef: 11, range: 4, attackSpeed: 1.3, cost: 200, special: 'single' },
  { id: 'p_359', dexNo: 359, name: '앱솔',       gen: 3, rarity: 2, role: '마법',   baseAtk: 88,  baseHp: 195, baseDef: 10, range: 3, attackSpeed: 0.8, cost: 200, special: 'aoe' },

  // === Common (1성) - 9마리 ===
  { id: 'p_016', dexNo: 16,  name: '구구',       gen: 1, rarity: 1, role: '원거리', baseAtk: 50,  baseHp: 130, baseDef: 8,  range: 3, attackSpeed: 1.2, cost: 100, special: 'single' },
  { id: 'p_019', dexNo: 19,  name: '꼬렛',       gen: 1, rarity: 1, role: '원거리', baseAtk: 48,  baseHp: 130, baseDef: 8,  range: 3, attackSpeed: 1.2, cost: 100, special: 'single' },
  { id: 'p_041', dexNo: 41,  name: '주뱃',       gen: 1, rarity: 1, role: '원거리', baseAtk: 52,  baseHp: 130, baseDef: 8,  range: 3, attackSpeed: 1.2, cost: 100, special: 'single' },
  { id: 'p_074', dexNo: 74,  name: '꼬마돌',     gen: 1, rarity: 1, role: '근접',   baseAtk: 50,  baseHp: 240, baseDef: 22, range: 1, attackSpeed: 1.0, cost: 110, special: 'block' },
  { id: 'p_133', dexNo: 133, name: '이브이',     gen: 1, rarity: 1, role: '원거리', baseAtk: 55,  baseHp: 150, baseDef: 10, range: 3, attackSpeed: 1.2, cost: 110, special: 'single' },
  { id: 'p_161', dexNo: 161, name: '꼬리선',     gen: 2, rarity: 1, role: '원거리', baseAtk: 50,  baseHp: 130, baseDef: 8,  range: 3, attackSpeed: 1.2, cost: 100, special: 'single' },
  { id: 'p_163', dexNo: 163, name: '부우부',     gen: 2, rarity: 1, role: '원거리', baseAtk: 52,  baseHp: 130, baseDef: 8,  range: 3, attackSpeed: 1.2, cost: 100, special: 'single' },
  { id: 'p_261', dexNo: 261, name: '포챠나',     gen: 3, rarity: 1, role: '원거리', baseAtk: 52,  baseHp: 130, baseDef: 8,  range: 3, attackSpeed: 1.2, cost: 100, special: 'single' },
  { id: 'p_276', dexNo: 276, name: '테일로',     gen: 3, rarity: 1, role: '원거리', baseAtk: 55,  baseHp: 135, baseDef: 8,  range: 3, attackSpeed: 1.3, cost: 110, special: 'single' },
];

// 이미지 URL 생성 (PokeAPI 공식 아트워크)
function getPokemonImage(dexNo) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${dexNo}.png`;
}

// 일반 소환 풀 (스타팅 + 진화체 제외)
const SUMMON_POOL = POKEMON_POOL.filter(p => !p.isStarter && !p.isEvolved);

// 스타팅 풀
const STARTER_POOL = POKEMON_POOL.filter(p => p.isStarter);

// 호환성: HERO_POOL = POKEMON_POOL (기존 코드 호환)
const HERO_POOL = POKEMON_POOL;

// 데이터 조회 함수
function getPokemonData(id) {
  return POKEMON_POOL.find(p => p.id === id);
}
function getHeroData(id) {  // 호환성
  return getPokemonData(id);
}

// =========================================================================
// 트레이너 정보
// =========================================================================
const TRAINER_INFO = {
  red: {
    id: 'red',
    name: '레드',
    desc: '관동 침묵의 챔피언. 모든 포켓몬을 능숙히 다룬다.',
    color: '#e74c3c',
    iconUrl: '/images/trainers/red.jpg',
    boostAll: 0.10,
    boostAtk: 0, boostHp: 0, boostDef: 0, boostAttackSpeed: 0,
    specialDesc: '균형 잡힌 능력치, 무난한 선택',
    specialType: 'none',
  },
  cynthia: {
    id: 'cynthia',
    name: '난천',
    desc: '신오 챔피언. 가브리아스의 마스터.',
    color: '#9b59b6',
    iconUrl: '/images/trainers/cynthia.jpg',
    boostAll: 0,
    boostAtk: 0.06, boostHp: 0.06, boostDef: 0, boostAttackSpeed: 0,
    specialDesc: '보스에게 주는 피해 +15%',
    specialType: 'bossBonus',
    specialValue: 0.15,
  },
  leon: {
    id: 'leon',
    name: '단델',
    desc: '갈라르 무패 챔피언. 리자몽의 마스터.',
    color: '#f39c12',
    iconUrl: '/images/trainers/leon.jpg',
    boostAll: 0,
    boostAtk: 0.15, boostHp: 0, boostDef: 0, boostAttackSpeed: 0,
    specialDesc: '공격력 특화. 단순하지만 강력',
    specialType: 'none',
  },
  n: {
    id: 'n',
    name: 'N',
    desc: '하나의 신비. 포켓몬의 마음을 듣는 자.',
    color: '#27ae60',
    iconUrl: '/images/trainers/n.jpg',
    boostAll: 0,
    boostAtk: 0, boostHp: 0.15, boostDef: 0, boostAttackSpeed: 0.05,
    specialDesc: '생존 유닛 1마리당 모든 유닛 공속 +1% (최대 6마리)',
    specialType: 'survivorSpeed',
    specialValue: 0.01,
  },
  blue: {
    id: 'blue',
    name: '블루',
    desc: '관동 라이벌. 오만하지만 천재적.',
    color: '#3498db',
    iconUrl: '/images/trainers/blue.jpg',
    boostAll: 0,
    boostAtk: 0, boostHp: 0, boostDef: 0, boostAttackSpeed: 0.15,
    specialDesc: '공속 특화. 단순하지만 강력',
    specialType: 'none',
  },
};

const TRAINER_IDS = ['red', 'cynthia', 'leon', 'blue', 'n'];

// 트레이너 레벨업 경험치 필요량
function getTrainerExpForNextLevel(level) {
  // Lv.1 → 2: 10경, 점점 증가
  return 10 + (level - 1) * 5;
}

// 트레이너 능력치 계산 (Lv에 따른 1.5배 보너스)
function getTrainerLevelMultiplier(level) {
  // Lv.1 = 1.0, Lv.50 = 1.5
  return 1 + (Math.min(level, MAX_TRAINER_LEVEL) - 1) * 0.5 / (MAX_TRAINER_LEVEL - 1);
}

// 트레이너 능력치 보정 적용 함수
function applyTrainerBoost(stats, trainerId, trainerLevel) {
  const t = TRAINER_INFO[trainerId];
  if (!t) return stats;
  const mult = getTrainerLevelMultiplier(trainerLevel || 1);
  // 트레이너 부스트 = 기본 부스트 × 레벨 배수
  const allBoost = (t.boostAll || 0) * mult;
  const atkBoost = (t.boostAtk || 0) * mult;
  const hpBoost = (t.boostHp || 0) * mult;
  const defBoost = (t.boostDef || 0) * mult;
  const spdBoost = (t.boostAttackSpeed || 0) * mult;
  return {
    ...stats,
    atk: Math.floor(stats.atk * (1 + allBoost + atkBoost)),
    hp: Math.floor(stats.hp * (1 + allBoost + hpBoost)),
    def: Math.floor(stats.def * (1 + allBoost + defBoost)),
    attackSpeed: stats.attackSpeed * (1 + allBoost + spdBoost),
  };
}

// 트레이너 변경 비용
const TRAINER_CHANGE_COST = 200; // 결정

// =========================================================================
// 적 유형 정의 (기존 유지)
// =========================================================================
const ENEMY_TYPES = {
  rush:   { name: '돌격병',  color: '#c43030', range: 40,  attackSpeed: 1.0, hpMul: 0.9, atkMul: 1.4, sizeMul: 1.0,  speedMul: 1.1 },
  archer: { name: '궁수',    color: '#3a7d8a', range: 180, attackSpeed: 1.2, hpMul: 0.7, atkMul: 0.9, sizeMul: 0.85, speedMul: 0.9 },
  shield: { name: '방패병',  color: '#5a5530', range: 40,  attackSpeed: 0.7, hpMul: 2.2, atkMul: 0.6, sizeMul: 1.2,  speedMul: 0.7 },
  healer: { name: '치유사',  color: '#5d9d5d', range: 150, attackSpeed: 0.8, hpMul: 0.8, atkMul: 0,   sizeMul: 0.85, speedMul: 0.85, healAmount: 1 },
  boss:   { name: '보스',    color: '#660',    range: 100, attackSpeed: 0.6, hpMul: 25,  atkMul: 2.0, sizeMul: 2.0,  speedMul: 0.5 },
};

function getEnemyMix(stage, isBossWave) {
  if (isBossWave) {
    return [
      { type: 'boss', count: 1 },
      { type: 'shield', count: 2 + Math.floor(stage / 10) },
      { type: 'rush', count: 2 + Math.floor(stage / 5) },
    ];
  }
  if (stage <= 5)  return [{ type: 'rush', count: 1 }];
  if (stage <= 10) return [{ type: 'rush', count: 3 }, { type: 'archer', count: 1 }];
  if (stage <= 20) return [{ type: 'rush', count: 2 }, { type: 'archer', count: 2 }, { type: 'shield', count: 1 }];
  if (stage <= 30) return [{ type: 'rush', count: 2 }, { type: 'archer', count: 2 }, { type: 'shield', count: 1 }, { type: 'healer', count: 1 }];
  return [{ type: 'rush', count: 3 }, { type: 'archer', count: 2 }, { type: 'shield', count: 2 }, { type: 'healer', count: 1 }];
}

// =========================================================================
// 스테이지 정의 (50관문, 3웨이브)
// =========================================================================
const STAGE_DEFS = [];
for (let i = 1; i <= 50; i++) {
  const isBossStage = i % 10 === 0;
  const baseHp = Math.floor(50 * Math.pow(1.13, i - 1));
  const baseAtk = Math.floor(8 * Math.pow(1.09, i - 1));
  const baseCount = Math.floor(14 + i * 0.72);

  STAGE_DEFS.push({
    wave: i,
    isBossStage,
    enemySpeed: 0.7 + Math.min(i * 0.008, 0.6),
    baseHp, baseAtk,
    waves: [
      { enemyCount: Math.floor(baseCount * 0.5),  baseHp,                                baseAtk,                                mix: getEnemyMix(i, false) },
      { enemyCount: Math.floor(baseCount * 0.75), baseHp: Math.floor(baseHp * 1.1),      baseAtk: Math.floor(baseAtk * 1.1),    mix: getEnemyMix(i, false) },
      { enemyCount: isBossStage ? 5 + Math.floor(i / 5) : baseCount,
        baseHp: Math.floor(baseHp * 1.2),         baseAtk: Math.floor(baseAtk * 1.2),    mix: getEnemyMix(i, isBossStage) },
    ],
    rewardGold: (60 + i * 25 + (isBossStage ? 400 : 0)) * 2,
    rewardGem:  isBossStage ? 30 : (i % 5 === 0 ? 10 : 2),
    rewardExp:  10 + i * 3, // 트레이너 경험치
    rewardTrainerExp: isBossStage ? (i <= 10 ? 30 : i <= 20 ? 50 : i <= 30 ? 80 : i <= 40 ? 120 : 200)
                                  : (i <= 10 ? 5  : i <= 20 ? 10 : i <= 30 ? 18 : i <= 40 ? 30 : 50),
    name: isBossStage ? `${i}관문 · 보스` : `${i}관문`,
  });
}

// =========================================================================
// 상점
// =========================================================================
const SHOP_ITEMS = [
  { id: 'gem_pack_small', name: '결정 패키지 (소)',  desc: '결정 30개',  icon: '◆',  cost: { gold: 5000 },  give: { gem: 30 } },
  { id: 'gem_pack_mid',   name: '결정 패키지 (중)',  desc: '결정 100개', icon: '◆◆', cost: { gold: 15000 }, give: { gem: 100 } },
  { id: 'gold_pack',      name: '포켓달러 패키지', desc: '포켓달러 10,000', icon: '●', cost: { gem: 50 }, give: { gold: 10000 } },
  { id: 'rare_summon',    name: '레어 소환권',     desc: 'Rare 이상 확정', icon: '★', cost: { gem: 100 }, give: { summon_min_rarity: 2 } },
  { id: 'epic_summon',    name: '에픽 소환권',     desc: 'Epic 이상 확정', icon: '★★', cost: { gem: 300 }, give: { summon_min_rarity: 3 } },
];

// 호환성 별칭
const CLASS_INFO = ROLE_INFO;
const CLASS_ICONS = {
  '근접': '⛨', '원거리': '➤', '마법': '✦',
};

// =========================================================================
// 도구 시스템 (최대 3개 장착, 파티 전체 적용)
// =========================================================================
const TOOL_MAX_EQUIP = 3;
const TOOL_SUMMON_COST = 50;       // 결정 50 (포켓몬과 동일)
const TOOL_SUMMON_COST_10 = 500;   // 10연 (포켓몬과 동일)

const TOOL_POOL = [
  // === 능력치형 ===
  { id: 't_choice_band',  name: '구애머리띠', desc: '공격 +20%', iconUrl: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/choice-band.png', rarity: 4,
    effect: { atkMult: 1.20 } },
  { id: 't_assault_vest', name: '돌격조끼',   desc: '체력 +25%', iconUrl: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/assault-vest.png', rarity: 4,
    effect: { hpMult: 1.25 } },
  { id: 't_quick_claw',   name: '빠른발톱',   desc: '공속 +15%', iconUrl: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/quick-claw.png', rarity: 3,
    effect: { spdMult: 1.15 } },
  { id: 't_focus_band',   name: '기합의띠',   desc: '체력 +15%', iconUrl: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/focus-band.png', rarity: 3,
    effect: { hpMult: 1.15 } },
  { id: 't_muscle_band',  name: '근력의띠',   desc: '공격 +10%', iconUrl: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/muscle-band.png', rarity: 2,
    effect: { atkMult: 1.10 } },
  { id: 't_power_band',   name: '파워밴드',   desc: '체력 +10%', iconUrl: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/power-band.png', rarity: 2,
    effect: { hpMult: 1.10 } },
  { id: 't_eject_button', name: '탈출버튼',   desc: '공속 +8%', iconUrl: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/eject-button.png', rarity: 2,
    effect: { spdMult: 1.08 } },
  { id: 't_metal_coat',   name: '금속코트',   desc: '방어 +30%', iconUrl: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/metal-coat.png', rarity: 3,
    effect: { defMult: 1.30 } },

  // === Common (1성) ===
  { id: 't_silk_scarf',   name: '실크스카프', desc: '공격 +5%', iconUrl: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/silk-scarf.png', rarity: 1,
    effect: { atkMult: 1.05 } },
  { id: 't_soft_sand',    name: '부드러운모래', desc: '체력 +5%', iconUrl: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/soft-sand.png', rarity: 1,
    effect: { hpMult: 1.05 } },
  { id: 't_hard_stone',   name: '단단한돌',   desc: '방어 +10%', iconUrl: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/hard-stone.png', rarity: 1,
    effect: { defMult: 1.10 } },

  // === 특수효과형 ===
  { id: 't_lucky_egg',    name: '행운의알',   desc: '적 처치 시 5% 확률 즉시 재공격', iconUrl: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/lucky-egg.png', rarity: 5,
    effect: { onKillRefireChance: 0.05 } },
  { id: 't_life_orb',     name: '생명의구슬', desc: '공격 +30%, 체력 -10%', iconUrl: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/life-orb.png', rarity: 5,
    effect: { atkMult: 1.30, hpMult: 0.90 } },
  { id: 't_expert_belt',  name: '숙련자띠',   desc: '보스에게 +20% 데미지', iconUrl: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/expert-belt.png', rarity: 4,
    effect: { bossDamageBonus: 0.20 } },
  { id: 't_wide_lens',    name: '광각렌즈',   desc: '사거리 +1', iconUrl: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/wide-lens.png', rarity: 3,
    effect: { rangeBonus: 1 } },
  { id: 't_kings_rock',   name: '왕의징표석', desc: '공격 시 10% 확률 적 빙결 1초', iconUrl: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/kings-rock.png', rarity: 4,
    effect: { onHitFreezeChance: 0.10, onHitFreezeDuration: 1 } },
  { id: 't_amulet_coin',  name: '부적코일',   desc: '모든 능력 +5%', iconUrl: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/amulet-coin.png', rarity: 3,
    effect: { atkMult: 1.05, hpMult: 1.05, defMult: 1.05, spdMult: 1.05 } },
];

// 도구 등급별 소환 확률 (포켓몬과 동일)
const TOOL_RARITY_RATES = { 5: 0.02, 4: 0.06, 3: 0.14, 2: 0.28, 1: 0.50 };
// 도구 천장 (포켓몬과 동일 90회)
const TOOL_PITY_CAP = 90;

// 몬스터볼 이미지 (PokeAPI) - 등급별 매핑
const POKEBALL_URLS = {
  1: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png',     // Common
  2: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png',     // Rare
  3: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/great-ball.png',    // Epic - 슈퍼볼
  4: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/ultra-ball.png',    // Super Epic - 하이퍼볼
  5: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/master-ball.png',   // Legendary - 마스터볼
};
function getPokeballUrl(rarity) {
  return POKEBALL_URLS[rarity] || POKEBALL_URLS[1];
}

function getToolData(id) {
  return TOOL_POOL.find(t => t.id === id);
}

// 파티에 장착된 도구들의 효과 합산 (배수 효과는 곱, 가산 효과는 합)
function getEquippedToolsEffect() {
  const equipped = (state.equippedTools || []).map(getToolData).filter(Boolean);
  let result = { atkMult: 1, hpMult: 1, defMult: 1, spdMult: 1, rangeBonus: 0, bossDamageBonus: 0,
                 onKillRefireChance: 0, onHitFreezeChance: 0, onHitFreezeDuration: 0 };
  for (const t of equipped) {
    const e = t.effect || {};
    if (e.atkMult) result.atkMult *= e.atkMult;
    if (e.hpMult)  result.hpMult  *= e.hpMult;
    if (e.defMult) result.defMult *= e.defMult;
    if (e.spdMult) result.spdMult *= e.spdMult;
    if (e.rangeBonus) result.rangeBonus += e.rangeBonus;
    if (e.bossDamageBonus) result.bossDamageBonus += e.bossDamageBonus;
    if (e.onKillRefireChance) result.onKillRefireChance += e.onKillRefireChance;
    if (e.onHitFreezeChance && (!result.onHitFreezeChance || e.onHitFreezeChance > result.onHitFreezeChance)) {
      result.onHitFreezeChance = e.onHitFreezeChance;
      result.onHitFreezeDuration = e.onHitFreezeDuration;
    }
  }
  return result;
}

// 호환성: 모든 포켓몬에 class = role, image = PokeAPI URL 자동 부여
POKEMON_POOL.forEach(p => {
  if (!p.class) p.class = p.role;
  if (!p.image && p.dexNo) p.image = getPokemonImage(p.dexNo);
});

// RARITY_RATES를 배열 형태로도 (호환성)
const RARITY_RATES_ARRAY = [0, 0.50, 0.28, 0.14, 0.06, 0.02]; // index = rarity
