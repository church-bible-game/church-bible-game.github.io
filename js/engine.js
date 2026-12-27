/* =========================================================
   せいしょRPG「イエスさまと いっしょに」 ― エンジン（どの章でも つかう しくみ）
   章の 中身（マップ・人・おはなし）は js/ch1.js などに 書く。
   ========================================================= */
(() => {
'use strict';

/* ========== きほん ========== */
const TS = 16, COLS = 15, ROWS = 11, W = COLS * TS, H = ROWS * TS;
const $ = id => document.getElementById(id);
// がめんは 4ばいの こまかさで かく（人の え などを こまかく する ため）。ざひょうは いままでと おなじ 240×176。
const SC = 4;
const cv = $('cv'); cv.width = W * SC; cv.height = H * SC;
const ctx = cv.getContext('2d'); ctx.scale(SC, SC); ctx.imageSmoothingEnabled = false;
const msgEl = $('msg'), msgText = $('msgText'), nextEl = $('next'), menuEl = $('menu'),
      statusEl = $('status'), titleBox = $('titleBox'), nameBox = $('nameBox'), nameIn = $('nameIn'),
      cardEl = $('card'), cardBody = $('cardBody'), chapEl = $('chapter'), bannerEl = $('banner');
const rand = n => Math.floor(Math.random() * n);
const pick = a => a[rand(a.length)];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const DV = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const DIRC = { u: 'up', d: 'down', l: 'left', r: 'right' };

/* ========== 章ごとに ふえる データ ========== */
const MAPS = {}, CHAPTERS = {}, ENEMIES = {}, QUIZ = [];

/* ========== どうぐ・そうび ========== */
const ITEMS = {
  bread:    { name: 'パン', hp: 30, price: 8, info: 'HPが 30 かいふく' },
  fish:     { name: 'やきざかな', hp: 80, price: 24, info: 'HPが 80 かいふく' },
  honey:    { name: 'はちみつ', hp: 200, price: 70, info: 'HPが 200 かいふく' },
  oil:      { name: 'いやしの あぶら', hp: 9999, price: 160, info: 'HPが ぜんぶ かいふく' },
  fig:      { name: 'いちじく', mp: 12, price: 20, info: 'しんこうが 12 かいふく' },
  raisin:   { name: 'ほしぶどう', mp: 40, price: 70, info: 'しんこうが 40 かいふく' },
  antidote: { name: 'どくけしそう', cure: 'poison', price: 10, info: 'どくを なおす はっぱ' },
  bookmark: { name: 'しおり', ret: true, price: 12, info: 'さいごに いのった きょうかいの 前へ もどる（たたかいの 外で）' },
  branch:   { name: '木の えだ', slot: 'wpn', atk: 1, price: 0 },
  staff1:   { name: 'かしの つえ', slot: 'wpn', atk: 4, price: 45 },
  staff2:   { name: 'ひつじかいの つえ', slot: 'wpn', atk: 8, price: 150 },
  cloth:    { name: 'ぬのの ふく', slot: 'arm', def: 0, price: 0 },
  cloak1:   { name: 'たびの マント', slot: 'arm', def: 3, price: 50 },
  cloak2:   { name: 'ひつじの けがわ', slot: 'arm', def: 6, price: 160 },
};
// 神さまの ぶぐ（エペソ 6:13-17）。章の さいごに 1つずつ もらえる
const GEAR = {
  belt:   { name: 'しんじつの ベルト', atk: 2, def: 3, ref: 'エペソ 6:14' },
  breast: { name: 'せいぎの むねあて', def: 6, hp: 10, ref: 'エペソ 6:14' },
  shoes:  { name: 'へいわの くつ', def: 4, run: .15, ref: 'エペソ 6:15' },
  shield: { name: 'しんこうの たて', def: 8, ref: 'エペソ 6:16' },
  helmet: { name: 'すくいの かぶと', def: 6, hp: 30, ref: 'エペソ 6:17' },
  sword:  { name: 'みことばの つるぎ', atk: 16, ref: 'エペソ 6:17' },
};
// わざ（レベルで おぼえる。しんこうを つかう）
const SKILLS = [
  { lv: 1,  name: 'いやしの いのり', mp: 3, heal: lv => 12 + lv * 4, field: true },
  { lv: 4,  name: 'あいの ひかり', mp: 4, mul: 1.7, pierce: true },
  { lv: 9,  name: 'まもりの いのり', mp: 5, guard: 3, one: true },  // ひとりを まもる
  { lv: 15, name: 'おおいなる いやし', mp: 9, heal: () => 9999, field: true },
  { lv: 21, name: 'せいなる ひかり', mp: 9, mul: 2.6, pierce: true },
  { lv: 28, name: 'へいわの いのり', mp: 8, calm: 2 },
  { lv: 30, name: 'おおいなる まもりの いのり', mp: 12, guard: 3 },  // みんなを まもる
  { lv: 34, name: 'いのちの ひかり', mp: 15, mul: 3.8, pierce: true },
];

/* ========== セーブ（このブラウザの中だけ） ========== */
const SAVE_KEY = 'iesu-rpg-save-v2';
// きろくは 3つ。きろく1は まえからの きろくと おなじ ばしょ
const slotKey = n => n > 1 ? `${SAVE_KEY}-${n}` : SAVE_KEY;
// レベル lv に なるまでに ひつような けいけんち（ごうけい）
const expTo = lv => { let t = 0; for (let i = 1; i < lv; i++) t += Math.round(8 * Math.pow(i, 1.7)); return t; };
function stats(s = G.save) {
  const w = ITEMS[s.wpn] || {}, a = ITEMS[s.arm] || {};
  let atk = Math.round(5 + s.lv * 2.4) + (w.atk || 0), def = Math.round(1 + s.lv * 1.2) + (a.def || 0);
  let hp = 20 + s.lv * 6, mp = 4 + s.lv * 2, run = 0;
  s.gear.forEach(g => { const d = GEAR[g]; if (!d) return; atk += d.atk || 0; def += d.def || 0; hp += d.hp || 0; run += d.run || 0; });
  atk += s.vAtk || 0; // おぼえる ことばを 3かい いえた ぶん
  return { atk, def, hp, mp, run };
}
/* ========== なかま（12弟子） ==========
   章の ファイルで RPG.joinTeam('peter') と すると なかまに なる。いっしょに いけるのは 3人まで。
   レベルは 主人公と おなじ。hp/mp/atk/def は 主人公を 1 とした ときの つよさ。 */
const DISCIPLES = {
  peter:       { name: 'ペテロ', pal: 'd_peter', hp: 1.2, mp: .6, atk: 1.1, def: 1.0, skills: [{ name: 'あみなげ', mp: 3, mul: 1.8 }] },
  andrew:      { name: 'アンデレ', pal: 'd_andrew', hp: 1.0, mp: 1.0, atk: .9, def: .9, skills: [{ name: 'はげましの ことば', mp: 3, heal: lv => 10 + lv * 3 }] },
  jamesZ:      { name: 'ヤコブ(大)', pal: 'd_jamesZ', hp: 1.1, mp: .7, atk: 1.05, def: 1.0, skills: [{ name: 'かみなりの こえ', mp: 4, mul: 1.9, pierce: true }] },
  john:        { name: 'ヨハネ', pal: 'd_john', hp: .9, mp: 1.3, atk: .8, def: .8, skills: [{ name: 'あいの ことば', mp: 6, healAll: lv => 8 + lv * 2.5 }] },
  philip:      { name: 'ピリポ', pal: 'd_philip', hp: .95, mp: 1.1, atk: .85, def: .9, skills: [{ name: 'きて 見なさい', mp: 4, calm: 1 }] },
  bartholomew: { name: 'バルトロマイ', pal: 'd_bart', hp: 1.0, mp: 1.0, atk: .9, def: 1.1, skills: [{ name: 'まことの こころ', mp: 4, guard: 2 }] },
  thomas:      { name: 'トマス', pal: 'd_thomas', hp: 1.0, mp: .8, atk: 1.0, def: 1.0, skills: [{ name: 'たしかめる め', mp: 3, mul: 1.6, pierce: true }] },
  matthew:     { name: 'マタイ', pal: 'd_matthew', hp: .9, mp: 1.2, atk: .8, def: .9, skills: [{ name: 'いやしの ことば', mp: 3, heal: lv => 12 + lv * 3 }] },
  jamesA:      { name: 'ヤコブ(小)', pal: 'd_jamesA', hp: 1.0, mp: 1.1, atk: .9, def: 1.0, skills: [{ name: 'しずかな いのり', mp: 3, heal: lv => 10 + lv * 3 }] },
  thaddaeus:   { name: 'タダイ', pal: 'd_thad', hp: 1.05, mp: 1.0, atk: .9, def: 1.1, skills: [{ name: 'まもりの うた', mp: 5, guard: 3 }] },
  simon:       { name: 'シモン', pal: 'd_simon', hp: 1.1, mp: .7, atk: 1.15, def: .9, skills: [{ name: 'ねっしんな いちげき', mp: 4, mul: 2.0 }] },
  judas:       { name: 'ユダ', pal: 'd_judas', hp: 1.0, mp: .8, atk: 1.0, def: .9, skills: [{ name: 'するどい ことば', mp: 3, mul: 1.6 }] },
};
function dstats(id, lv = G.save.lv) {
  const D = DISCIPLES[id];
  return { hp: Math.round((18 + lv * 5.5) * D.hp), mp: Math.round((3 + lv * 1.6) * D.mp), atk: Math.round((4 + lv * 2.2) * D.atk), def: Math.round((1 + lv * 1.1) * D.def) };
}
// いま いっしょに いる みんな（主人公が さいしょ）
function units() {
  const s = G.save;
  const list = [{ id: 'hero', name: s.name || 'たびびと', d: s, st: stats(), skills: learnedSkills() }];
  (s.active || []).forEach(id => {
    const d = s.team[id], D = DISCIPLES[id];
    if (d && D) list.push({ id, name: D.name, d, st: dstats(id), skills: D.skills.filter(k => (k.lv || 1) <= s.lv) });
  });
  return list;
}
function joinTeam(id) {
  const s = G.save; if (!DISCIPLES[id] || s.team[id]) return;
  const ds = dstats(id); s.team[id] = { hp: ds.hp, mp: ds.mp };
  if (s.active.length < 3) s.active.push(id);
  updateStatus();
}
function leaveTeam(id) { const s = G.save; delete s.team[id]; s.active = s.active.filter(x => x !== id); updateStatus(); }
const reviveCost = () => G.save.lv * 5;

function newSave() {
  return { v: 2, name: '', diff: 'easy', ch: 1, lv: 1, exp: 0, hp: 26, mp: 6, gold: 0, items: { bread: 3 }, wpn: 'branch', arm: 'cloth', gear: [],
           map: '', x: 0, y: 0, dir: 'down', party: [], team: {}, active: [], churchRet: null, flags: {}, opened: {}, verses: [], rest: null, play: 0 };
}
function loadSlot(n) {
  try { const s = JSON.parse(localStorage.getItem(slotKey(n)) || 'null'); if (s && typeof s === 'object' && s.name) return fixOldSave(Object.assign(newSave(), s)); } catch (e) {}
  return null;
}
// まえの きろくを なおす：3しょうの「カナへの みち」は まえは 'road'（1しょうと おなじ なまえ）だった → 'galroad'
function fixOldSave(s) {
  if (s.flags && s.flags.c3_fever) {
    if (s.map === 'road') s.map = 'galroad';
    if (s.rest && s.rest.map === 'road') s.rest.map = 'galroad';
    if (s.churchRet && s.churchRet.map === 'road') s.churchRet.map = 'galroad';
  }
  return s;
}
function loadSave() { return newSave(); }
// claude.ai の 中で うごいて いるか（その ときは ブラウザが きろくを けす ことが あるので「ふっかつの じゅもん」を だす）
const IN_CLAUDE = /claudeusercontent|claude\.ai/.test(location.hostname);
// いまの いちを おぼえる だけ（きろくは しない）
function writeSave() {
  if (G.scene === 'map' && MAP) { G.save.map = G.mapId; G.save.x = P.x; G.save.y = P.y; G.save.dir = P.dir; }
}
// きろく する（きょうかいで いのった とき だけ）。slot を わたすと その ばんごうに きろく
function saveGame(slot = G.slot) {
  writeSave(); G.slot = slot; G.remindAt = G.save.play; // きろく したら ページくんの よびかけは また 15ふん あと
  try { localStorage.setItem(slotKey(slot), JSON.stringify(G.save)); } catch (e) {}
}
function hasSaveFile() { return [1, 2, 3].some(n => loadSlot(n)); }
// きろくの ようす（えらぶ ときに 見せる）
function slotLabel(n) {
  const s = loadSlot(n);
  if (!s) return `きろく${n}：（なにも ない）`;
  const m = Math.floor(s.play / 60);
  return `きろく${n}：${s.name}　Lv${s.lv}　${s.ch}しょう　${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
}
async function chooseSlot(title, { onlyUsed = false, back = true } = {}) {
  const ns = [1, 2, 3].filter(n => !onlyUsed || loadSlot(n));
  const opts = ns.map(slotLabel).concat(back ? ['もどる'] : []);
  const i = await choose(opts, { title, cls: 'wide', start: Math.max(0, ns.indexOf(G.slot)) });
  return i >= ns.length ? 0 : ns[i];
}

/* ========== ゲームの じょうたい ========== */
const G = {
  scene: 'title', mode: 'none', save: loadSave(), slot: 1, t: 0,
  shake: 0, flash: 0, fade: 0, anims: [], msg: null, menu: null, card: null,
  enemy: null, jesusIn: 0, cutDraw: null, tombLight: 0, cutJesus: 0,
  gx: 0, gy: 0, bumpCd: 0, steps: 0, qpool: [], npcs: [], mapId: '', guard: 0, bbg: 'field',
};
const P = { x: 0, y: 0, fromX: 0, fromY: 0, tx: 0, ty: 0, mt: 1, moving: false, dir: 'down', trail: [], res: null };
let MAP = null;
const fmt = s => String(s).replace(/\{name\}/g, G.save.name || 'たびびと');

/* ========== ルビ（かんじの よみがな） ==========
   メッセージ・メニュー・カードの かんじに、じどうで ふりがなを つける。
   よみは RUBY から さがす（ながい ことばを さきに）。まえと うしろの もじで よみが かわる ものは rubyOf で きめる。
   あたらしい かんじを つかう ときは RUBY に たしてね。 */
const RUBY = {
  愛: 'あい', 安心: 'あんしん', 井戸: 'いど', 一生: 'いっしょう', 栄光: 'えいこう', 王: 'おう', 音楽: 'おんがく', 下: 'した', 家: 'いえ', 家族: 'かぞく',
  家畜小屋: 'かちくごや', 会堂: 'かいどう', 海: 'うみ', 外: 'そと', 外国: 'がいこく', 岸: 'きし', 気: 'き', 記: 'き', 記上: 'きじょう', 丘: 'おか',
  休: 'やす', 牛: 'うし', 教: 'おし', 教会: 'きょうかい', 月: 'つき', 見: 'み', 元気: 'げんき', 言: 'い', 湖: 'みずうみ', 光: 'ひかり', 口: 'くち',
  高: 'たか', 国: 'くに', 祭司: 'さいし', 三: 'さん', 山: 'やま', 子: 'こ', 子孫: 'しそん', 市場: 'いちば', 思: 'おも', 者: 'もの', 主: 'しゅ',
  主人: 'しゅじん', 手: 'て', 手分: 'てわ', 酒: 'さけ', 出: 'で', 出口: 'でぐち', 書: 'か', 女: 'おんな', 小: 'こ', 小屋: 'こや', 小羊: 'こひつじ',
  少年: 'しょうねん', 青年: 'せいねん', 章: 'しょう', 上: 'うえ', 場: 'ば', 食: 'た', 心: 'こころ', 森: 'もり', 神: 'かみ', 神殿: 'しんでん', 人: 'ひと', 人間: 'にんげん',
  水: 'みず', 水路: 'すいろ', 世: 'よ', 星: 'ほし', 正: 'ただ', 生: 'い', 聖書: 'せいしょ', 声: 'こえ', 西: 'にし', 石: 'いし', 赤: 'あか', 先: 'さき',
  先生: 'せんせい', 川: 'かわ', 前: 'まえ', 創世記: 'そうせいき', 草: 'くさ', 足: 'あし', 村: 'むら', 隊長: 'たいちょう', 大: 'おお', 大工: 'だいく',
  大臣: 'だいじん', 大人: 'おとな', 大麦: 'おおむぎ', 大雨: 'おおあめ', 男: 'おとこ', 知: 'し', 地: 'ち', 中: 'なか', 朝日: 'あさひ', 町: 'まち',
  天: 'てん', 天使: 'てんし', 東: 'ひがし', 南: 'みなみ', 南東: 'なんとう', 南西: 'なんせい', 北東: 'ほくとう', 北西: 'ほくせい', 北: 'きた',
  年生: 'ねんせい', 日: 'ひ', 日数: 'にっすう', 日曜日: 'にちようび', 日目: 'にちめ', 入: 'はい', 入口: 'いりぐち', 年: 'とし', 年後: 'ねんご', 波: 'なみ', 派: 'は',
  博士: 'はかせ', 百人隊長: 'ひゃくにんたいちょう', 布: 'ぬの', 父: 'ちち', 風: 'かぜ', 聞: 'き', 母: 'はは', 母上: 'ははうえ', 本: 'ほん', 名: 'な',
  名前: 'なまえ', 命: 'めい', 木: 'き', 目: 'め', 門: 'もん', 夜: 'よる', 友: 'とも', 預言: 'よげん', 預言者: 'よげんしゃ', 霊: 'れい', 金: 'きん',
  列: 'れつ', 舟: 'ふね', 小舟: 'こぶね', 弟子: 'でし', 羊: 'ひつじ', 魚: 'さかな', 道: 'みち', 雨: 'あめ', 空: 'そら', 花: 'はな', 犬: 'いぬ', 来: 'き',
};
function rubyOf(k, prev, next) {
  const num = /[0-9０-９]/.test(prev);
  if (num && k === '人') return 'にん';
  if (num && k === '日') return 'にち';
  if (num && k === '年') return 'ねん';
  if (k === '人' && /^ずつ/.test(next)) return 'にん';
  if ((prev === '(' || prev === '（') && k === '大') return 'だい';
  if ((prev === '(' || prev === '（') && k === '小') return 'しょう';
  if (k === '大' && /^す/.test(next)) return 'だい';
  if (k === '小' && /^さ/.test(next)) return 'ちい';
  if (k === '金' && (prev === 'お' || /^もち/.test(next))) return 'かね';
  if (k === '酒' && prev === 'う') return 'しゅ'; // ぶどう酒
  if (k === '出' && /^[しさす]/.test(next)) return 'だ';
  if (k === '出' && /^エジ/.test(next)) return 'しゅつ'; // 出エジプト記
  if (k === '書' && !/^[いかきくけこ]/.test(next)) return 'しょ'; // イザヤ書 など
  if (k === '入' && /^り/.test(next)) return 'い';
  if (k === '夜' && /^ふ/.test(next)) return 'よ';
  if (k === '上' && prev === '母') return 'うえ';
  if (k === '来' && /^[るた]/.test(next) && prev !== 'て') return 'く';
  return RUBY[k] || null;
}
// かんじの かたまりを 1つずつ よみに する（しらない ものは 1もじずつ さがす）
function rubyRun(run, prev, next) {
  const r = rubyOf(run, prev, next);
  if (r) return `<ruby>${run}<rt>${r}</rt></ruby>`;
  if (run.length === 1) return run;
  // ながい ことばから さがす
  for (let n = run.length - 1; n >= 1; n--) {
    for (let i = 0; i + n <= run.length; i++) {
      const w = run.slice(i, i + n), rr = rubyOf(w, i ? run[i - 1] : prev, run.slice(i + n) || next);
      if (rr) return rubyRun(run.slice(0, i), prev, w + next) + `<ruby>${w}<rt>${rr}</rt></ruby>` + rubyRun(run.slice(i + n), w, next);
    }
  }
  return run;
}
// もじを HTMLの かけらに わける（かんじの かたまりは 1つの かけら）。メッセージを 1もじずつ だす ときに つかう
const KANJI = /[一-鿿々]+/g;
function rubyTokens(s) {
  s = String(s); const out = []; let last = 0, m;
  KANJI.lastIndex = 0;
  while ((m = KANJI.exec(s))) {
    for (const ch of s.slice(last, m.index)) out.push(esc(ch));
    out.push(rubyRun(m[0], s[m.index - 1] || '', s.slice(m.index + m[0].length, m.index + m[0].length + 3)));
    last = m.index + m[0].length;
  }
  for (const ch of s.slice(last)) out.push(esc(ch));
  return out;
}
const ruby = s => rubyTokens(s).join('');
// できあがった HTMLの 中の かんじにも ルビを つける（カードなど）
function rubyDom(root) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = [];
  for (let n = w.nextNode(); n; n = w.nextNode()) if (/[一-鿿々]/.test(n.nodeValue) && !n.parentElement.closest('ruby')) list.push(n);
  list.forEach(n => { const sp = document.createElement('span'); sp.innerHTML = ruby(n.nodeValue); n.replaceWith(sp); });
}
const F = () => G.save.flags;

/* ========== おと ========== */
let ac = null, muted = false;
function audio() {
  if (muted) return null;
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
  if (ac.state === 'suspended') ac.resume();
  bgmWake();
  return ac;
}
function tone(freq, dur, when = 0, type = 'square', vol = 0.045) {
  const a = audio(); if (!a) return;
  const t = a.currentTime + when, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
}
const seq = notes => notes.forEach(([f, d, w]) => tone(f, d, w));
const sfx = {
  blip: () => tone(820, 0.025, 0, 'square', 0.018),
  move: () => tone(660, 0.04),
  ok: () => tone(990, 0.06),
  bump: () => tone(110, 0.08, 0, 'square', 0.04),
  hit: () => seq([[300, .05, 0], [160, .1, .05]]),
  hurt: () => seq([[140, .08, 0], [90, .16, .08]]),
  good: () => seq([[659, .1, 0], [880, .1, .1], [1319, .25, .2]]),
  bad: () => seq([[220, .18, 0], [165, .3, .18]]),
  heal: () => seq([[523, .1, 0], [659, .1, .1], [784, .1, .2], [1047, .2, .3]]),
  encounter: () => seq([[392, .08, 0], [440, .08, .08], [494, .08, .16], [330, .3, .26]]),
  fanfare: () => seq([[523, .12, 0], [523, .12, .14], [523, .12, .28], [659, .45, .42], [587, .14, .9], [659, .14, 1.05], [784, .6, 1.2]]),
  light: () => seq([[523, .5, 0], [659, .5, .15], [784, .5, .3], [1047, .9, .45], [1319, 1.2, .7]]),
  dark: () => seq([[196, .6, 0], [185, .6, .4], [147, 1.2, .8]]),
  win: () => seq([[784, .1, 0], [988, .1, .1], [1175, .1, .2], [1568, .4, .3]]),
  sad: () => seq([[392, .6, 0], [349, .6, .6], [330, .6, 1.2], [294, 1.4, 1.8]]),
  item: () => seq([[880, .08, 0], [1175, .08, .08], [1568, .2, .16]]),
  door: () => seq([[330, .06, 0], [262, .1, .06]]),
  coin: () => seq([[1319, .06, 0], [1760, .14, .06]]),
  poison: () => seq([[180, .05, 0], [150, .07, .05]]),
  cond: () => seq([[400, .08, 0], [300, .08, .08], [200, .08, .16], [150, .2, .24]]),
  // ボスの ほえる こえ
  roar: () => {
    const a = audio(); if (!a) return;
    const t = a.currentTime, n = noiseSrc(), fl = a.createBiquadFilter(), g = a.createGain();
    fl.type = 'lowpass'; fl.frequency.setValueAtTime(1600, t); fl.frequency.exponentialRampToValueAtTime(160, t + 1.4);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.22, t + .15); g.gain.exponentialRampToValueAtTime(.0001, t + 1.5);
    n.connect(fl).connect(g).connect(a.destination); n.start(t); n.stop(t + 1.55);
    [55, 58, 82].forEach(f => { const o = a.createOscillator(), g2 = a.createGain(); o.type = 'sawtooth';
      o.frequency.setValueAtTime(f * 2, t); o.frequency.exponentialRampToValueAtTime(f, t + 1.2);
      g2.gain.setValueAtTime(.05, t); g2.gain.exponentialRampToValueAtTime(.0001, t + 1.4); o.connect(g2).connect(a.destination); o.start(t); o.stop(t + 1.45); });
  },
};
/* ========== BGM（このゲームの ための オリジナル曲） ==========
  「音:長さ」で 書く。長さは 8分音符が 1。r は やすみ。| は 小節の くぎり（読みやすく する ためだけ）
  chords（コード）を 書くと、ハモり（harm）・わおん（pad）・アルペジオ（arp）を じどうで つける。
  drums で たいこの リズム（下の DRUMS）。さいしょの voice が メロディ。 */
const DRUMS = {
  // K たいこ（低い）／S スネア／H ハイハット／T ティンパニ／C シンバル／r やすみ
  march:  'C:1 H:1 S:1 H:1 K:1 K:1 S:.5 S:.5 H:1 | K:1 H:1 S:1 H:1 K:1 K:1 S:.5 S:.5 S:.5 S:.5',
  waltz:  'T:2 H:2 H:2 | K:2 H:2 S:2',
  lilt:   'K:1 r:1 H:1 S:1 r:1 H:1',
  market: 'K:1 H:1 H:1 S:1 K:.5 K:.5 H:1 S:1 H:1',
  desert: 'K:1 r:.5 H:.5 S:1 H:.5 H:.5 K:.5 K:.5 H:1 S:1 H:1',
  hymn:   'T:4 r:2 H:2 | T:2 T:2 r:2 H:2',
  battle: 'C:1 H:1 S:1 H:1 K:1 K:1 S:1 S:.5 S:.5 | K:1 H:1 S:1 H:1 K:1 K:1 S:.5 S:.5 S:.5 S:.5',
  big:    'C:.5 K:.5 H:1 S:1 H:1 K:1 T:1 S:1 T:.5 T:.5 | K:.5 K:.5 H:1 S:1 H:1 K:1 T:1 S:.5 S:.5 T:.5 T:.5',
  boss:   'C:2 K:1 K:1 S:2 T:1 T:1 | T:2 K:1 K:1 S:2 T:.5 T:.5 T:.5 T:.5',
  cave:   'T:4 r:4',
  soft:   'K:4 H:2 H:2',
};
const TRACKS = {
  title: { bpm: 84, chords: 'C:6 | C:6 | F:6 | C:6 | Am7:6 | F:6 | G7:6 | C:6', harm: true, drums: 'waltz', arp: 'up', arpType: 'triangle', arpVol: .03, voices: [
    { type: 'square', vol: .028, gate: .9, seq: 'G4:2 C5:2 E5:2 | G5:4 E5:2 | F5:2 E5:2 D5:2 | E5:6 | C5:2 E5:2 G5:2 | A5:4 G5:2 | F5:2 D5:2 B4:2 | C5:6' },
    { type: 'triangle', vol: .07, gate: .95, seq: 'C3:6 C3:6 F2:6 C3:6 A2:6 F2:6 G2:6 C3:6' },
  ] },
  village: { bpm: 100, chords: 'F:6 C7:6 | F:12 | Bb:12 | F:6 C:6 | F:6 Bb:6 | F:6 Dm:6 | C7:12 | F:12', harm: true, drums: 'lilt', arp: 'pulse', arpType: 'triangle', arpVol: .03, voices: [
    { type: 'square', vol: .024, gate: .8, seq: 'C5:2 F5:2 A5:2 G5:2 F5:2 D5:2 | C5:4 A4:2 C5:6 | D5:2 F5:2 A5:2 Bb5:2 A5:2 G5:2 | A5:6 G5:6 | C5:2 F5:2 A5:2 G5:2 F5:2 D5:2 | C5:4 A4:2 F4:6 | G4:2 A4:2 Bb4:2 C5:2 E5:2 G5:2 | F5:12' },
    { type: 'triangle', vol: .07, gate: .9, seq: 'F3:6 C3:6 | F3:6 F3:6 | Bb2:6 Bb2:6 | F3:6 C3:6 | F3:6 Bb2:6 | F3:6 D3:6 | C3:6 C3:6 | F3:12' },
  ] },
  field: { bpm: 132, chords: 'D:8 | G:8 | Em:8 | D:8 | G:8 | A:8 | G:4 A7:4 | D:8', harm: true, drums: 'march', arp: 'up', arpVol: .008, voices: [
    { type: 'square', vol: .026, gate: .85, seq: 'D5:2 A4:1 D5:1 F#5:2 A5:2 | G5:3 F#5:1 E5:4 | B4:2 E5:1 G5:1 B5:2 A5:2 | F#5:6 r:2 | G5:2 F#5:2 E5:2 D5:2 | C#5:2 E5:2 A5:4 | B5:2 A5:1 G5:1 F#5:2 E5:2 | D5:6 r:2' },
    { type: 'triangle', vol: .07, gate: .7, seq: 'D3:2 A2:2 D3:2 A2:2 | G2:2 D3:2 G2:2 D3:2 | E3:2 B2:2 E3:2 B2:2 | D3:2 A2:2 D3:2 A2:2 | G2:2 D3:2 G2:2 B2:2 | A2:2 E3:2 A2:2 C#3:2 | G2:2 B2:2 A2:2 C#3:2 | D3:2 A2:2 D3:4' },
  ] },
  town: { bpm: 110, chords: 'Am:8 | E:4 Am:4 | Am:4 Dm:4 | E7:8 | Am:8 | Dm:4 Am:4 | E7:8 | Am:8', harm: 'soft', drums: 'market', arp: 'updown', arpVol: .007, voices: [
    { type: 'square', vol: .024, gate: .8, seq: 'A4:2 B4:1 C5:1 E5:2 D5:1 C5:1 | B4:2 G#4:2 A4:4 | E5:2 F5:1 E5:1 D5:2 C5:1 B4:1 | C5:2 B4:2 E4:4 | A4:2 B4:1 C5:1 E5:2 D5:1 C5:1 | B4:2 D5:2 F5:2 E5:2 | D5:1 C5:1 B4:1 C5:1 B4:2 G#4:2 | A4:6 r:2' },
    { type: 'triangle', vol: .07, gate: .6, seq: 'A2:4 E3:4 | E2:4 A2:4 | A2:4 D3:4 | E2:4 E2:4 | A2:4 E3:4 | D3:4 A2:4 | E2:4 E2:4 | A2:6 r:2' },
  ] },
  night: { bpm: 76, chords: 'C:6 | Em:6 | F:6 | C:6 | G:6 | C:6 | F:3 G:3 | C:6', harm: 'soft', arp: 'up', arpType: 'sine', arpVol: .035, arpLo: 67, padType: 'triangle', padVol: .018, voices: [
    { type: 'triangle', vol: .075, gate: .95, seq: 'E5:3 D5:1 C5:2 | G4:6 | A4:2 C5:2 F5:2 | E5:6 | D5:3 C5:1 B4:2 | C5:2 D5:2 G4:2 | A4:2 B4:2 D5:2 | C5:6' },
    { type: 'triangle', vol: .05, gate: .95, seq: 'C3:6 | E2:6 | F2:6 | C3:6 | G2:6 | E2:6 | F2:3 G2:3 | C3:6' },
  ] },
  cave: { bpm: 88, chords: 'Am:8 | F:8 | E:8 | E7:8 | Dm:8 | E:8 | E7:8 | Am:8', drums: 'cave', arp: 'updown', arpType: 'sine', arpVol: .03, arpLo: 64, padLp: 700, padLo: 45, padVol: .009, voices: [
    { type: 'triangle', vol: .075, gate: .85, seq: 'A4:3 C5:1 B4:2 E4:2 | A4:3 C5:1 D5:4 | E5:3 D5:1 C5:2 B4:2 | G#4:8 | F4:3 A4:1 G#4:2 D4:2 | E4:3 G#4:1 B4:4 | C5:2 B4:2 A4:2 G#4:2 | A4:8' },
    { type: 'triangle', vol: .05, gate: .9, seq: 'A2:8 | F2:8 | E2:8 | E2:8 | D2:8 | E2:8 | E2:8 | A2:8' },
  ] },
  desert: { bpm: 104, chords: 'Dm:8 | Dm:8 | C:8 | A:8 | Dm:8 | Bb:8 | A7:8 | Dm:8', harm: true, drums: 'desert', arp: 'updown', arpVol: .007, voices: [
    { type: 'square', vol: .022, gate: .8, seq: 'D5:2 E5:1 F5:1 A5:2 G5:2 | F5:2 E5:2 D5:4 | C5:2 D5:1 E5:1 G5:2 F5:2 | E5:2 C#5:2 A4:4 | D5:2 F5:2 A5:3 G5:1 | Bb5:2 A5:2 G5:2 F5:2 | E5:2 G5:1 F5:1 E5:2 C#5:2 | D5:6 r:2' },
    { type: 'triangle', vol: .07, gate: .7, seq: 'D3:2 A2:2 D3:2 A2:2 | D3:2 A2:2 D3:2 A2:2 | C3:2 G2:2 C3:2 G2:2 | A2:2 E2:2 A2:2 E2:2 | D3:2 A2:2 D3:2 A2:2 | Bb2:2 F2:2 Bb2:2 F2:2 | A2:2 E2:2 A2:2 C#3:2 | D3:2 A2:2 D3:4' },
  ] },
  temple: { bpm: 92, chords: 'G:8 | Em:8 | C:8 | D:8 | Em:8 | Am:8 | D7:8 | G:8', harm: 'soft', drums: 'hymn', padType: 'square', padLp: 1100, padVol: .006, arp: 'up', arpType: 'sine', arpVol: .025, arpLo: 67, voices: [
    { type: 'square', vol: .022, gate: .9, seq: 'G4:2 B4:2 D5:4 | E5:2 D5:2 B4:4 | C5:2 E5:2 G5:4 | F#5:6 r:2 | G5:2 F#5:2 E5:2 D5:2 | C5:2 B4:2 A4:4 | B4:2 C5:2 D5:2 F#4:2 | G4:6 r:2' },
    { type: 'triangle', vol: .07, gate: .9, seq: 'G2:4 D3:4 | E2:4 B2:4 | C3:4 G2:4 | D3:4 A2:4 | E2:4 B2:4 | A2:4 E2:4 | D2:4 D3:4 | G2:8' },
  ] },
  battle: { bpm: 168, chords: 'Em:8 | Em:8 | C:8 | Am:4 B:4 | Em:8 | Em:4 G:4 | Am:4 B7:4 | Em:8', harm: true, drums: 'battle', arp: 'up', arpStep: .5, arpVol: .006, padLp: 1800, voices: [
    { type: 'square', vol: .026, gate: .75, seq: 'E5:1 E5:1 r:1 E5:1 G5:1 F#5:1 E5:1 D5:1 | E5:2 B4:2 r:2 B4:2 | C5:1 C5:1 r:1 C5:1 E5:1 D5:1 C5:1 B4:1 | A4:2 B4:2 C5:2 D5:2 | E5:1 E5:1 r:1 E5:1 G5:1 F#5:1 E5:1 D5:1 | E5:2 G5:2 B5:4 | A5:1 G5:1 F#5:1 E5:1 D#5:2 F#5:2 | E5:6 r:2' },
    { type: 'triangle', vol: .08, gate: .6, seq: 'E2:1 E3:1 E2:1 E3:1 E2:1 E3:1 E2:1 E3:1 | E2:1 E3:1 E2:1 E3:1 E2:1 E3:1 E2:1 E3:1 | C2:1 C3:1 C2:1 C3:1 C2:1 C3:1 C2:1 C3:1 | A2:1 A3:1 A2:1 A3:1 B2:1 B3:1 B2:1 B3:1 | E2:1 E3:1 E2:1 E3:1 E2:1 E3:1 E2:1 E3:1 | E2:1 E3:1 E2:1 E3:1 G2:1 G3:1 G2:1 G3:1 | A2:1 A3:1 A2:1 A3:1 B2:1 B3:1 B2:1 B3:1 | E2:1 E3:1 E2:1 E3:1 E2:2 r:2' },
  ] },
  bigfight: { bpm: 150, chords: 'Am:8 | Dm:8 | C:8 | Am:8 | F:8 | G:8 | E7:8 | Am:8', harm: true, drums: 'big', arp: 'up', arpStep: .5, arpVol: .007, padLp: 1600, padLo: 48, padVol: .009, voices: [
    { type: 'square', vol: .026, gate: .8, seq: 'A4:1 C5:1 E5:1 A5:1 G5:2 E5:2 | F5:1 E5:1 D5:1 C5:1 D5:2 B4:2 | C5:1 E5:1 G5:1 C6:1 B5:2 G5:2 | A5:4 E5:4 | F5:2 F5:1 G5:1 A5:2 F5:2 | G5:2 G5:1 A5:1 B5:2 G5:2 | A5:1 G5:1 F5:1 E5:1 D5:2 G#5:2 | A5:6 r:2' },
    { type: 'triangle', vol: .085, gate: .6, seq: 'A2:1 A3:1 A2:1 A3:1 A2:1 A3:1 A2:1 A3:1 | D2:1 D3:1 D2:1 D3:1 D2:1 D3:1 D2:1 D3:1 | C2:1 C3:1 C2:1 C3:1 C2:1 C3:1 C2:1 C3:1 | A2:1 A3:1 A2:1 A3:1 A2:1 A3:1 A2:1 A3:1 | F2:1 F3:1 F2:1 F3:1 F2:1 F3:1 F2:1 F3:1 | G2:1 G3:1 G2:1 G3:1 G2:1 G3:1 G2:1 G3:1 | E2:1 E3:1 E2:1 E3:1 E2:1 E3:1 E2:1 E3:1 | A2:1 A3:1 A2:1 A3:1 A2:2 r:2' },
  ] },
  boss: { bpm: 96, chords: 'Cm:8 | Cm:8 | Ab:8 | Ab:8 | G:8 | G7:8 | Cm:8 | Cm:8', harm: 'soft', drums: 'boss', arp: 'pulse', arpStep: .5, arpVol: .006, arpLo: 48, padLp: 900, padLo: 43, padVol: .011, voices: [
    { type: 'square', vol: .022, gate: .9, seq: 'C5:2 Eb5:2 F#5:4 | F5:2 Eb5:2 D5:4 | C5:2 B4:2 C5:2 D5:2 | Eb5:8 | G5:2 F#5:2 F5:2 Eb5:2 | D5:4 B4:4 | C5:8 | r:8' },
    { type: 'triangle', vol: .09, gate: .8, seq: 'C2:2 G2:2 C2:2 G2:2 | C2:2 G2:2 C2:2 G2:2 | Ab1:2 Eb2:2 Ab1:2 Eb2:2 | Ab1:2 Eb2:2 Ab1:2 Eb2:2 | G1:2 D2:2 G1:2 D2:2 | G1:2 D2:2 G1:2 B1:2 | C2:2 G2:2 C2:2 G2:2 | C2:2 Db2:2 C2:4' },
  ] },
  sorrow: { bpm: 60, chords: 'Am:8 | E:8 | F:8 | E:8 | Am:8 | Dm:8 | E7:8 | Am:8', harm: 'soft', padType: 'triangle', padVol: .02, voices: [
    { type: 'triangle', vol: .08, gate: .95, seq: 'E5:4 D5:2 C5:2 | B4:4 A4:4 | C5:4 B4:2 A4:2 | G#4:8 | A4:4 C5:2 E5:2 | F5:4 E5:4 | D5:2 C5:2 B4:2 G#4:2 | A4:8' },
    { type: 'triangle', vol: .06, gate: .95, seq: 'A2:8 | E2:8 | F2:8 | E2:8 | A2:8 | D2:8 | E2:8 | A2:8' },
  ] },
  hope: { bpm: 112, chords: 'C:8 | G:8 | F:8 | C:8 | F:8 | C:8 | G7:8 | C:8', harm: true, drums: 'march', arp: 'up', arpType: 'triangle', arpVol: .03, voices: [
    { type: 'square', vol: .026, gate: .85, seq: 'C5:2 E5:2 G5:2 C6:2 | B5:4 G5:4 | A5:2 B5:2 C6:2 A5:2 | G5:8 | F5:2 G5:2 A5:2 F5:2 | E5:2 F5:2 G5:2 E5:2 | D5:2 E5:2 F5:2 D5:2 | C5:8' },
    { type: 'triangle', vol: .07, gate: .9, seq: 'C3:4 G2:4 | G2:4 D3:4 | F2:4 A2:4 | C3:4 G2:4 | F2:4 C3:4 | C3:4 G2:4 | G2:4 B2:4 | C3:8' },
  ] },
};
function noteFreq(n) {
  const m = /^([A-G])([#b]?)(\d)$/.exec(n); if (!m) return 0;
  const semi = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  return 440 * Math.pow(2, ((+m[3] + 1) * 12 + semi - 69) / 12);
}
const parseSeq = seq => seq.replace(/\|/g, ' ').trim().split(/\s+/).map(tok => { const [n, d] = tok.split(':'); return [n, +d]; });
const CHORD_IV = { '': [0, 4, 7], m: [0, 3, 7], '7': [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], sus4: [0, 5, 7], dim: [0, 3, 6], aug: [0, 4, 8] };
function parseChord(s) {
  const m = /^([A-G])([#b]?)(.*)$/.exec(s);
  const r = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  return { r: (r + 12) % 12, iv: CHORD_IV[m[3]] || CHORD_IV[''] };
}
const midiF = m => 440 * Math.pow(2, (m - 69) / 12);
const fMidi = f => Math.round(69 + 12 * Math.log2(f / 440));
const inChord = (c, m) => c.iv.some(i => (c.r + i) % 12 === ((m % 12) + 12) % 12);
// lo から 上へ、コードの 音を n こ
function chordNotes(c, lo, n) { const out = []; for (let m = lo; out.length < n; m++) if (inChord(c, m)) out.push(m); return out; }
function prepTrack(tr) {
  if (tr.ready) return; tr.ready = true;
  for (const v of tr.voices) if (!v.notes) v.notes = parseSeq(v.seq).map(([n, d]) => [n === 'r' ? 0 : noteFreq(n), d]);
  tr.voices[0].lead = true;
  if (tr.chords) {
    const ch = parseSeq(tr.chords).map(([n, d]) => ({ c: parseChord(n), d }));
    const total = ch.reduce((a, b) => a + b.d, 0);
    const at = t => { t %= total; for (const x of ch) { if (t < x.d - 1e-6) return x.c; t -= x.d; } return ch[0].c; };
    const lead = tr.voices[0];
    // ハモり（メロディの 下で コードの 音を さがす）
    if (tr.harm) {
      let t = 0;
      const notes = lead.notes.map(([f, d]) => {
        let h = 0;
        if (f) { const m = fMidi(f), c = at(t); for (let k = m - 3; k >= m - 9; k--) if (inChord(c, k)) { h = midiF(k); break; } }
        t += d; return [h, d];
      });
      const soft = tr.harm === 'soft';
      tr.voices.push({ type: soft ? 'triangle' : 'square', vol: lead.vol * (soft ? 1.5 : .5), gate: lead.gate, notes, lp: 2600 });
    }
    // わおん（3つの 音を ながく ひびかせる）
    if (tr.pad !== false) for (let k = 0; k < 3; k++)
      tr.voices.push({ type: tr.padType || 'sawtooth', vol: tr.padVol || .007, gate: .97, att: .15, lp: tr.padLp || 1400, notes: ch.map(x => [midiF(chordNotes(x.c, tr.padLo || 55, 3)[k]), x.d]) });
    // アルペジオ（コードの 音を じゅんばんに）
    if (tr.arp) {
      const step = tr.arpStep || 1, pat = { updown: [0, 1, 2, 3, 2, 1], pulse: [0, 2, 1, 2] }[tr.arp] || [0, 1, 2, 3], notes = [];
      ch.forEach(x => { const cn = chordNotes(x.c, tr.arpLo || 57, 4); let i = 0; for (let t = 0; t < x.d - 1e-6; t += step) notes.push([midiF(cn[pat[i++ % pat.length]]), Math.min(step, x.d - t)]); });
      tr.voices.push({ type: tr.arpType || 'square', vol: tr.arpVol || .009, gate: .55, notes, lp: 3200 });
    }
  }
  if (tr.drums) tr.voices.push({ drum: true, vol: tr.drumVol || 1, notes: parseSeq(DRUMS[tr.drums]).map(([n, d]) => [n === 'r' ? 0 : n, d]) });
}
Object.values(TRACKS).forEach(prepTrack);

const BGM = { want: null, cur: null, timer: null, master: null, st: [], fx: [] };
let noiseBuf = null;
function noiseSrc() {
  if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate * .8, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = ac.createBufferSource(); s.buffer = noiseBuf; return s;
}
// たいこの 音
function drum(k, t, vol, out) {
  const g = ac.createGain(); g.connect(out);
  if (k === 'K' || k === 'T') {
    const o = ac.createOscillator(), kick = k === 'K', dur = kick ? .2 : .45;
    o.type = 'sine'; o.frequency.setValueAtTime(kick ? 150 : 105, t); o.frequency.exponentialRampToValueAtTime(kick ? 45 : 68, t + dur * .5);
    g.gain.setValueAtTime((kick ? .2 : .16) * vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); o.start(t); o.stop(t + dur + .02);
    return;
  }
  const n = noiseSrc(), fl = ac.createBiquadFilter(), sn = k === 'S', cr = k === 'C', dur = sn ? .16 : cr ? .9 : .05;
  fl.type = sn ? 'bandpass' : 'highpass'; fl.frequency.value = sn ? 1900 : cr ? 5200 : 7500;
  g.gain.setValueAtTime((sn ? .09 : cr ? .04 : .028) * vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  n.connect(fl).connect(g); n.start(t, Math.random() * .3); n.stop(t + dur + .02);
  if (sn) {
    const o = ac.createOscillator(), g2 = ac.createGain(); o.type = 'triangle';
    o.frequency.setValueAtTime(210, t); o.frequency.exponentialRampToValueAtTime(120, t + .08);
    g2.gain.setValueAtTime(.06 * vol, t); g2.gain.exponentialRampToValueAtTime(.0001, t + .1);
    o.connect(g2).connect(out); o.start(t); o.stop(t + .12);
  }
}
// ひとつの 音（メロディは 2つの 音を すこし ずらして かさね、ながい 音は ビブラート）
function playNote(v, f, t, dur) {
  const end = t + dur * v.gate, att = Math.min(v.att || .01, dur * .4), g = ac.createGain(), vol = v.vol * (v.lead ? .62 : 1);
  let out = g;
  if (v.lp) { const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = v.lp; g.connect(fl); out = fl; }
  out.connect(BGM.master);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + att);
  g.gain.setValueAtTime(vol, Math.max(t + att, end - .05)); g.gain.linearRampToValueAtTime(.0001, end);
  (v.lead ? [f, f * 1.0035] : [f]).forEach(fr => {
    const o = ac.createOscillator(); o.type = v.type; o.frequency.value = fr;
    if (v.lead && dur > .42) {
      const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 5.6;
      lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(fr * .007, t + .35);
      l.connect(lg).connect(o.frequency); l.start(t); l.stop(end + .02);
    }
    o.connect(g); o.start(t); o.stop(end + .02);
  });
}
function bgmTick() {
  const tr = TRACKS[BGM.cur]; if (!tr || !ac || !BGM.master) return;
  const eighth = 30 / tr.bpm, horizon = ac.currentTime + 0.35;
  tr.voices.forEach((v, k) => {
    const s = BGM.st[k];
    while (s.t < horizon) {
      const [f, d] = v.notes[s.i], dur = d * eighth;
      if (f) { if (v.drum) drum(f, s.t, v.vol, BGM.master); else playNote(v, f, s.t, dur); }
      s.t += dur; s.i = (s.i + 1) % v.notes.length;
    }
  });
}
function bgmStart(name) {
  if (!TRACKS[name]) return;
  prepTrack(TRACKS[name]);
  bgmHalt(0.05);
  BGM.cur = name;
  // ひびき（エコー）と 音の 大きさを そろえる しくみ
  const m = ac.createGain(), comp = ac.createDynamicsCompressor(), dl = ac.createDelay(1), fb = ac.createGain(), wet = ac.createGain();
  m.gain.value = .9; dl.delayTime.value = .26; fb.gain.value = .24; wet.gain.value = .17;
  m.connect(comp); m.connect(dl); dl.connect(fb).connect(dl); dl.connect(wet).connect(comp); comp.connect(ac.destination);
  BGM.master = m; BGM.fx = [comp, dl, fb, wet];
  const t0 = ac.currentTime + 0.08;
  BGM.st = TRACKS[name].voices.map(() => ({ i: 0, t: t0 }));
  bgmTick(); BGM.timer = setInterval(bgmTick, 60);
}
function bgmHalt(fade = 0.4) {
  clearInterval(BGM.timer); BGM.timer = null; BGM.cur = null;
  const m = BGM.master, fx = BGM.fx; BGM.master = null; BGM.fx = [];
  if (m && ac) {
    const t = ac.currentTime;
    m.gain.cancelScheduledValues(t); m.gain.setValueAtTime(m.gain.value, t); m.gain.linearRampToValueAtTime(0.0001, t + fade);
    setTimeout(() => { try { m.disconnect(); fx.forEach(n => n.disconnect()); } catch (e) {} }, fade * 1000 + 1500);
  }
}
function playBgm(name) { BGM.want = name; if (!muted && ac && BGM.cur !== name) bgmStart(name); }
function stopBgm(fade = 0.4) { BGM.want = null; bgmHalt(fade); }
function bgmWake() { if (!muted && ac && BGM.want && BGM.cur !== BGM.want) bgmStart(BGM.want); }

$('sound').addEventListener('click', () => {
  muted = !muted; $('sound').textContent = muted ? '🔇 おと' : '🔊 おと';
  if (muted) bgmHalt(0.2); else { audio(); sfx.ok(); }
});

/* ========== まど（メッセージ・えらぶ・カード） ========== */
function typePage(text) {
  return new Promise(resolve => {
    G.mode = 'msg';
    msgEl.classList.remove('hidden'); nextEl.classList.add('hidden');
    text = fmt(text); let i = 0; msgText.textContent = '';
    setFace(faceKey(text));
    const tk = rubyTokens(text); // かんじには ルビ
    const m = { done: false, resolve };
    m.finish = () => { clearInterval(m.timer); i = tk.length; msgText.innerHTML = tk.join(''); m.done = true; nextEl.classList.remove('hidden'); };
    m.timer = setInterval(() => {
      i++; msgText.innerHTML = tk.slice(0, i).join('');
      if (i % 2 === 0 && tk[i - 1] !== '\n' && tk[i - 1] !== ' ') sfx.blip();
      if (i >= tk.length) m.finish();
    }, 34);
    G.msg = m;
  });
}
function advanceMsg() {
  const m = G.msg; if (!m) return;
  if (!m.done) { m.finish(); return; }
  G.msg = null; G.mode = 'none'; m.resolve();
}
async function say(pages, keep = false) {
  if (!Array.isArray(pages)) pages = [pages];
  for (const p of pages) await typePage(p);
  if (!keep) msgEl.classList.add('hidden');
}
function hideMsg() { msgEl.classList.add('hidden'); }
// desc：えらんで いる ものの せつめいを よこに だす（i => もじ）
function choose(opts, { title = '', cls = '', start = 0, onSel = null, desc = null } = {}) {
  return new Promise((resolve, reject) => {
    G.mode = 'menu';
    menuEl.className = 'win ' + cls + (desc ? ' hasdesc' : ''); menuEl.innerHTML = '';
    if (title) { const d = document.createElement('div'); d.className = 'mtitle'; d.innerHTML = ruby(fmt(title)); menuEl.appendChild(d); }
    const body = document.createElement('div'); body.className = 'mbody'; menuEl.appendChild(body);
    const wrap = document.createElement('div'); wrap.className = 'mopts'; body.appendChild(wrap);
    const dEl = desc ? document.createElement('div') : null;
    if (dEl) { dEl.className = 'mdesc'; body.appendChild(dEl); }
    let sel = 0;
    const setSel = i => { sel = i; btns.forEach((b, j) => b.classList.toggle('sel', j === sel)); btns[sel].scrollIntoView({ block: 'nearest' }); if (onSel) onSel(i); if (dEl) dEl.innerHTML = ruby(fmt(desc(i) || '')); };
    const close = () => { G.menu = null; G.mode = 'none'; menuEl.classList.add('hidden'); };
    const pickIt = i => { if (G.menu !== m) return; sfx.ok(); close(); resolve(i); };
    const btns = opts.map((o, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.innerHTML = ruby(fmt(o));
      b.addEventListener('click', e => { e.stopPropagation(); pickIt(i); });
      if (dEl) b.addEventListener('pointerenter', () => { if (G.menu === m && sel !== i) setSel(i); });
      wrap.appendChild(b); return b;
    });
    // 2れつの メニュー（たたかいの コマンド など）は、上下で 上の だん・下の だんへ、左右で となりへ うごく
    const cols = () => /\bgrid2\b/.test(menuEl.className) ? 2 : 1;
    const dir = k => {
      const c = cols(), n = btns.length;
      if (c === 1 || k === 'left' || k === 'right') return m.move(k === 'up' || k === 'left' ? -1 : 1);
      let j;
      if (k === 'down') { j = sel + c; if (j >= n) j = Math.floor(sel / c) < Math.floor((n - 1) / c) ? n - 1 : sel % c; }
      else { j = sel - c; if (j < 0) { j = sel + c * Math.floor((n - 1 - sel) / c); if (j === sel) j = n - 1; } }
      setSel(j); sfx.move();
    };
    const m = { dir, move: d => { setSel((sel + d + btns.length) % btns.length); sfx.move(); }, ok: () => pickIt(sel), back: () => pickIt(opts.length - 1),
      timeout: () => { if (G.menu !== m) return; close(); reject(ATB); } }; // アクティブ せんとうの じかんぎれ
    G.menu = m; setSel(clamp(start, 0, btns.length - 1));
  });
}
function showCard(html) {
  return new Promise(resolve => {
    G.mode = 'card'; cardBody.innerHTML = html; rubyDom(cardBody); cardEl.classList.remove('hidden'); cardEl.scrollTop = 0;
    G.card = () => { cardEl.classList.add('hidden'); G.card = null; G.mode = 'none'; sfx.ok(); resolve(); };
  });
}
$('cardOk').addEventListener('click', () => G.card && G.card());
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const verseHTML = v => `<div class="verse">${esc(v.text)}</div><div class="ref">（${esc(v.ref)}）</div>`;
/* おぼえる ことば：「ふつう」「むずかしい」「もっと むずかしい」では、マイクで きいて 3かい いえたか しらべる。
   3かい いえたら こうげき +1（s.vAtk）。いえなかったら レベルが 1 さがる。
   はじめて おぼえる ことば だけ。マイクが つかえない とき（ことわった・ない）は なにも かわらない。 */
const VERSE_MIC_DIFFS = ['easy', 'hard', 'expert'];
const verseMicOn = () => VERSE_MIC_DIFFS.includes(G.save.diff) && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
// こえに だして 1かい いう じかんの めやす（びょう）。かな 1もじ ≒ 0.17びょう、かんじは 2もじ ぶん
function verseSec(v) {
  let n = 0;
  for (const ch of v.text) { if (/[\s、。「」『』！？!?・…（）()ー]/.test(ch)) continue; n += /[\u4e00-\u9fff]/.test(ch) ? 2 : 1; }
  return Math.max(2, n * .17);
}
async function learnVerse(v) {
  const fresh = !G.save.verses.some(x => x.ref === v.ref);
  if (fresh) G.save.verses.push(v);
  writeSave(); sfx.heal();
  const title = `<div class="ctitle">― おぼえる ことば ―</div>${verseHTML(v)}`, say3 = 'こえに だして 3かい いってみよう！';
  if (!fresh || !verseMicOn()) return showCard(`${title}<div style="margin-top:8px">${say3}</div>`);
  await verseResult(await verseMic(v, title));
}
// マイクで きく。'ok'（3かい いえた）／'fail'（いえなかった）／'nomic'（マイクが つかえない）を かえす
function verseMic(v, head) {
  return new Promise(resolve => {
    G.mode = 'card';
    cardEl.classList.add('vm');
    cardBody.innerHTML = head + `<div class="vmic"><div>🎤 こえに だして 3かい いってみよう！</div><div class="vrule">いえたら こうげき +1 ／ いえないと レベル -1</div>` +
      `<div class="vdots"><span></span><span></span><span></span></div><div class="vmeter"><i></i></div><div class="vinfo"></div></div>`;
    rubyDom(cardBody); cardEl.classList.remove('hidden'); cardEl.scrollTop = 0;
    const okBtn = $('cardOk'), info = cardBody.querySelector('.vinfo'), bar = cardBody.querySelector('.vmeter i'), dots = [...cardBody.querySelectorAll('.vdots span')];
    const setInfo = s => { info.innerHTML = ruby(s).replace(/\n/g, '<br>'); };
    setInfo('「はじめる」で スタート');
    okBtn.textContent = 'はじめる';
    let state = 'ready', result = 'fail', stream = null, mac = null, timer = null, prevBgm = null;
    const cleanup = () => {
      clearInterval(timer); timer = null;
      if (stream) stream.getTracks().forEach(t => t.stop());
      if (mac) mac.close().catch(() => {});
      stream = mac = null;
      if (prevBgm) { playBgm(prevBgm); prevBgm = null; }
    };
    const finish = (r, text) => { result = r; state = 'done'; cleanup(); setInfo(text); bar.style.width = '0'; okBtn.textContent = 'とじる'; okBtn.disabled = false; };
    const close = () => { cardEl.classList.add('hidden'); cardEl.classList.remove('vm'); okBtn.textContent = 'とじる'; okBtn.disabled = false; G.card = null; G.mode = 'none'; sfx.ok(); resolve(result); };
    G.card = () => { if (state === 'ready') start(); else if (state === 'done') close(); };
    async function start() {
      state = 'wait'; okBtn.disabled = true; setInfo('マイクを じゅんび して いるよ……');
      try { mac = new (window.AudioContext || window.webkitAudioContext)(); mac.resume && mac.resume(); } catch (e) { mac = null; }
      try {
        if (!mac) throw new Error('no audio');
        stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      } catch (e) { return finish('nomic', 'マイクが つかえなかったので、\nこんかいは そのまま すすむよ。'); }
      if (BGM.want) { prevBgm = BGM.want; stopBgm(.2); } // BGMを マイクが ひろわない ように
      const an = mac.createAnalyser(); an.fftSize = 1024; mac.createMediaStreamSource(stream).connect(an);
      const buf = new Float32Array(an.fftSize), sec = verseSec(v);
      const need = Math.max(1, sec * .35), limit = Math.round(sec * 3 * 2.2 + 12);
      const t0 = performance.now(); let last = t0, floor = 0, nf = 0, voiced = 0, quiet = 0, count = 0;
      state = 'listen';
      timer = setInterval(() => {
        const now = performance.now(), dt = Math.min(.2, (now - last) / 1000), el = (now - t0) / 1000; last = now;
        an.getFloatTimeDomainData(buf); let sum = 0; for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
        const rms = Math.sqrt(sum / buf.length);
        if (el < .6) { floor += rms; nf++; setInfo('しずかに……'); return; } // まわりの おとの 大きさを はかる
        const thr = Math.min(.05, Math.max(.012, floor / Math.max(1, nf) * 2.5));
        bar.style.width = Math.min(100, rms / thr * 45) + '%';
        if (rms > thr) { voiced += dt; quiet = 0; } else quiet += dt;
        // ひとつ いいおわって、すこし しずかに なったら 1かい
        if (voiced >= need && quiet >= .8) {
          dots[count].classList.add('on'); dots[count].style.setProperty('--p', 1); count++; voiced = 0; sfx.item();
          if (count >= 3) { sfx.fanfare(); return finish('ok', '3かい いえた！ すばらしい！'); }
        }
        if (count < 3) dots[count].style.setProperty('--p', Math.min(1, voiced / need).toFixed(2));
        const left = Math.max(0, Math.ceil(limit - el));
        setInfo(`${count ? count + 'かい いえた！ ' : 'さあ、いって みよう！ '}のこり ${left}びょう`);
        if (el >= limit) finish('fail', `${count}かい しか いえなかった……`);
      }, 50);
    }
  });
}
// レベルを 1 さげる（けいけんちは その レベルの はじめに もどる）
function levelDown() {
  const s = G.save; if (s.lv <= 1) return false;
  s.lv--; s.exp = expTo(s.lv);
  const st = stats(); s.hp = Math.max(1, Math.min(s.hp, st.hp)); s.mp = Math.min(s.mp, st.mp);
  for (const id in s.team) { const d = s.team[id], m = dstats(id); d.hp = Math.min(d.hp, m.hp); d.mp = Math.min(d.mp, m.mp); }
  updateStatus(); return true;
}
async function verseResult(r) {
  const s = G.save;
  if (r === 'ok') {
    s.vAtk = (s.vAtk || 0) + 1; updateStatus();
    await say(['みことばが 心に きざまれた！', '{name}の こうげきが 1 あがった！']);
  } else if (r === 'fail') {
    sfx.sad();
    if (levelDown()) await say([`{name}の レベルが 1 さがって、レベル ${s.lv}に なった……`, 'ページくん「つぎは こえに だして 3かい いって みようね！」']);
    else await say('ページくん「つぎは こえに だして 3かい いって みようね！」');
  }
  writeSave();
}
let bannerTimer = null;
function showBanner(text) {
  if (!text) return;
  bannerEl.innerHTML = ruby(text); bannerEl.classList.remove('hidden');
  clearTimeout(bannerTimer); bannerTimer = setTimeout(() => bannerEl.classList.add('hidden'), 2200);
}

function askName() {
  return new Promise(resolve => {
    G.mode = 'name'; nameIn.value = G.save.name || ''; nameBox.classList.remove('hidden');
    setTimeout(() => nameIn.focus(), 50);
    nameBox.onsubmit = e => {
      e.preventDefault();
      const v = nameIn.value.trim().slice(0, 6) || 'たびびと';
      nameIn.blur(); nameBox.classList.add('hidden'); G.mode = 'none'; sfx.ok(); resolve(v);
    };
  });
}

/* ========== ふっかつの じゅもん ==========
   claude.ai の 中で うごいて いるので、スマホの ホームがめんから ひらいた とき などに
   ブラウザが きろく（localStorage）を けして しまう ことが ある。
   そのときの ために、きろくを もじ（じゅもん）に して コピーし、タイトルで はりつけて もどせる ように する。
   じゅもん：'IE1' + deflate-raw で ちぢめた JSON を base64url に した もの（ちぢめられない ブラウザでは 'IE0' + そのまま） */
const b64u = {
  enc: bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); },
  dec: str => { str = str.replace(/-/g, '+').replace(/_/g, '/'); while (str.length % 4) str += '='; const s = atob(str), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; },
};
async function pipeBytes(bytes, stream) { return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer()); }
async function makeSpell(save = G.save) {
  const raw = new TextEncoder().encode(JSON.stringify(save));
  if (typeof CompressionStream === 'function') { try { return 'IE1' + b64u.enc(await pipeBytes(raw, new CompressionStream('deflate-raw'))); } catch (e) {} }
  return 'IE0' + b64u.enc(raw);
}
async function readSpell(code) {
  const m = /IE([01])([A-Za-z0-9_-]+)/.exec(String(code || '').replace(/\s+/g, ''));
  if (!m) return null;
  try {
    let bytes = b64u.dec(m[2]);
    if (m[1] === '1') { if (typeof DecompressionStream !== 'function') return null; bytes = await pipeBytes(bytes, new DecompressionStream('deflate-raw')); }
    const s = JSON.parse(new TextDecoder().decode(bytes));
    return s && typeof s === 'object' && s.name ? fixOldSave(Object.assign(newSave(), s)) : null;
  } catch (e) { return null; }
}
async function copyText(t) {
  try { await navigator.clipboard.writeText(t); return true; }
  catch (e) { try { spellIn.focus(); spellIn.select(); return document.execCommand('copy'); } catch (e2) { return false; } }
}
// じゅもんを 見せる（input: false）／いれて もらう（input: true）。いれた ときは その もじ、もどる なら null
const spellBox = $('spellBox'), spellIn = $('spellIn'), spellTitle = $('spellTitle');
function spellDialog({ title, value = '', input = false }) {
  return new Promise(resolve => {
    G.mode = 'name'; held.length = 0;
    spellTitle.innerHTML = ruby(fmt(title)).replace(/\n/g, '<br>');
    spellIn.value = value; spellIn.readOnly = !input; spellIn.placeholder = input ? 'ここに じゅもんを はりつけてね' : '';
    const cp = $('spellCopy'), ok = $('spellOk'), back = $('spellBack');
    cp.textContent = 'コピー'; cp.classList.toggle('hidden', input);
    ok.textContent = input ? 'けってい' : 'とじる'; back.classList.toggle('hidden', !input);
    spellBox.classList.remove('hidden');
    const done = v => { if (spellBox.classList.contains('hidden')) return; spellIn.blur(); spellBox.classList.add('hidden'); G.mode = 'none'; sfx.ok(); resolve(v); };
    ok.onclick = e => { e.stopPropagation(); done(input ? spellIn.value : true); };
    back.onclick = e => { e.stopPropagation(); done(null); };
    cp.onclick = async e => { e.stopPropagation(); const r = await copyText(value); cp.textContent = r ? 'コピーしたよ！' : 'ながおしで コピーしてね'; if (r) sfx.ok(); };
  });
}
// きょうかいで きろく した あとに、じゅもんも わたす
async function giveSpell() {
  const c = await choose(['もらう', 'いらない'], { title: 'ふっかつの じゅもんも もらう？' });
  if (c !== 0) return;
  hideMsg();
  await spellDialog({ value: await makeSpell(),
    title: '【ふっかつの じゅもん】\n「コピー」を おして、LINEや\nメモに はりつけて おいてね。\nタイトルの\n『じゅもんで つづきから』で\nここから はじめられるよ。' });
}

/* ========== アニメーション ========== */
function animate(dur, fn) { return new Promise(res => G.anims.push({ t: 0, dur, fn, res })); }
const wait = s => animate(s, () => {});
const fadeOut = (d = .45) => animate(d, t => G.fade = Math.max(G.fade, t));
const fadeIn = (d = .45) => animate(d, t => G.fade = 1 - t);
async function flash(d = 1.2, a = .85) { await animate(d, t => { G.flash = Math.sin(Math.PI * t) * a; }); G.flash = 0; }

/* ========== ステータス ========== */
/* スマホでは、上の じょうほう・がめん・やじるしが スクロール しないで 1つの 画面に おさまるように、
   のこりの 高さに あわせて ゲーム画面を すこし 小さく する（たてよこの わりあいは そのまま） */
function fitScreen() {
  const scr = $('screen'), game = $('game'), pad = $('pad');
  if (!scr || !game || !pad) return;
  if (getComputedStyle(pad).display === 'none') { if (scr.style.width) scr.style.width = ''; return; } // パソコンは そのまま
  const gs = getComputedStyle(game), full = game.clientWidth - parseFloat(gs.paddingLeft) - parseFloat(gs.paddingRight);
  const w = scr.offsetWidth, h = scr.offsetHeight;
  if (!w || !h || !full) return;
  const ratio = h / w, vh = (window.visualViewport && visualViewport.height) || innerHeight;
  const bottom = game.getBoundingClientRect().bottom + scrollY, other = bottom - h;
  const want = Math.max(140, Math.min(full * ratio, vh - other));
  const nw = Math.min(full, Math.floor(want / ratio));
  if (Math.abs(nw - w) >= 1) scr.style.width = nw >= full ? '' : nw + 'px';
}
['resize', 'orientationchange'].forEach(e => addEventListener(e, () => setTimeout(fitScreen, 60)));
if (window.visualViewport) visualViewport.addEventListener('resize', () => setTimeout(fitScreen, 60));
if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitScreen);
function updateStatus() {
  const s = G.save, st = stats(s);
  s.hp = Math.min(s.hp, st.hp); s.mp = Math.min(s.mp, st.mp);
  const low = s.hp <= st.hp / 4 ? ' low' : '';
  let team = '';
  for (const id in (s.team || {})) { const d = s.team[id], ds = dstats(id); d.hp = Math.min(d.hp, ds.hp); d.mp = Math.min(d.mp, ds.mp); }
  units().slice(1).forEach(u => {
    const dl = u.d.hp <= 0, lw = !dl && u.d.hp <= u.st.hp / 4 ? ' low' : '';
    team += `<span class="mem${dl ? ' dead' : ''}">${esc(u.name)}${condTag(u.d)} ${dl ? 'たおれている' : `<span class="hp${lw}">HP ${u.d.hp}/${u.st.hp}</span> <span class="mp">し ${u.d.mp}</span>`}</span>`;
  });
  statusEl.innerHTML = `<span>${esc(s.name)}${condTag(s)}</span><span>Lv ${s.lv}</span><span class="hp${low}">HP ${s.hp}/${st.hp}</span><span class="mp">しんこう ${s.mp}/${st.mp}</span><span class="gold">${s.gold} デナリ</span>` +
    (team ? `<span class="team">${team}</span>` : '');
  statusEl.classList.toggle('hidden', G.scene === 'title' || G.scene === 'cut' || G.scene === 'black');
  fitScreen();
}
/* じょうたいいじょう（どく・まひ）：てきの わざで かかる。きょうかいで お金を はらうと なおる。
   どく：たたかいでは じぶんの ばんに ダメージ、あるくと HPが 1ずつ へる（1より 下には ならない）
   まひ：たたかいで うごけない（ときどき なおる）。たたかいの あとも のこる */
const COND = { poison: { name: 'どく', price: () => 6 + G.save.lv * 2 }, para: { name: 'まひ', price: () => 10 + G.save.lv * 3 } };
const condTag = d => d && d.cond && d.hp > 0 && COND[d.cond] ? ` <span class="cnd ${d.cond}">${COND[d.cond].name}</span>` : '';
function clearConds() { G.save.cond = null; for (const id in G.save.team) G.save.team[id].cond = null; }
// HPと しんこうを ぜんぶ かいふく（たおれた なかまは いきかえらない）
function healFull() {
  const st = stats(); G.save.hp = st.hp; G.save.mp = st.mp;
  for (const id in G.save.team) { const d = G.save.team[id]; if (d.hp > 0) { const ds = dstats(id); d.hp = ds.hp; d.mp = ds.mp; } }
  updateStatus();
}
// だれに つかう？（ひとり だけなら えらばない）
async function chooseUnit(title, ok = u => u.d.hp > 0) {
  const us = units().filter(ok);
  if (us.length <= 1) return us[0] || null;
  const i = await choose(us.map(u => `${u.name}　HP ${u.d.hp}/${u.st.hp}`).concat(['もどる']), { title, cls: 'wide' });
  return i === us.length ? null : us[i];
}
// かいふくの わざ（つかえたら true）
async function castHeal(u, k) {
  const s = G.save;
  if (u.d.mp < k.mp) { sfx.bad(); await say('しんこうが たりない！'); return false; }
  if (k.healAll) {
    const us = units().filter(x => x.d.hp > 0 && x.d.hp < x.st.hp);
    if (!us.length) { await say('みんな HPは もう いっぱいだよ。'); return false; }
    u.d.mp -= k.mp; const amt = Math.round(k.healAll(s.lv));
    us.forEach(x => { x.d.hp = Math.min(x.st.hp, x.d.hp + amt); }); sfx.heal(); updateStatus();
    await say(`${u.name}は ${k.name}を ささげた。\nみんなの HPが かいふくした！`); return true;
  }
  const t = await chooseUnit(`${k.name}：だれを かいふく する？`);
  if (!t) return false;
  if (t.d.hp >= t.st.hp) { await say(`${t.name}の HPは もう いっぱいだよ。`); return false; }
  u.d.mp -= k.mp; const h = Math.min(t.st.hp - t.d.hp, Math.round(k.heal(s.lv))); t.d.hp += h; sfx.heal(); updateStatus();
  await say(`${u.name}は ${k.name}を ささげた。\n${t === u || units().length === 1 ? '' : t.name + 'の '}HPが ${h} かいふくした！`); return true;
}

/* ========== どうぐ・お金 ========== */
function give(id, n = 1) { G.save.items[id] = (G.save.items[id] || 0) + n; writeSave(); }
function giveGold(n) { G.save.gold += n; writeSave(); updateStatus(); }
function hasItem(id) { return (G.save.items[id] || 0) > 0; }
function takeItem(id, n = 1) { G.save.items[id] = Math.max(0, (G.save.items[id] || 0) - n); if (!G.save.items[id]) delete G.save.items[id]; writeSave(); }
// どうぐを つかう（つかえたら true）
async function useItem(id, inBattle) {
  const it = ITEMS[id], s = G.save, st = stats();
  if (it.ret) {
    if (inBattle) { await say('いまは つかえない！'); return false; }
    if (!s.rest) { await say('まだ きょうかいで いのって いないよ。'); return false; }
    takeItem(id); sfx.light();
    await say('しおりを ひらくと、ページが ぱらぱら めくれた……');
    await gotoMap(s.rest.map, s.rest.x, s.rest.y, 'down');
    return true;
  }
  if (it.cure) {
    const u = await chooseUnit(`${it.name}を だれに つかう？`);
    if (!u) return false;
    if (u.d.cond !== it.cure) { await say(`${u.name}は どくに かかって いないよ。`); return false; }
    u.d.cond = null; takeItem(id); sfx.heal(); updateStatus();
    await say(`${u.name}は ${it.name}を つかった。\nどくが きえた！`); return true;
  }
  if (it.hp || it.mp) {
    const key = it.hp ? 'hp' : 'mp', label = it.hp ? 'HP' : 'しんこう';
    const u = await chooseUnit(`${it.name}を だれに つかう？`);
    if (!u) return false;
    if (u.d[key] >= u.st[key]) { await say(`${units().length > 1 ? u.name + 'の ' : ''}${label}は もう いっぱいだよ。`); return false; }
    const h = Math.min(u.st[key] - u.d[key], it[key]); u.d[key] += h; takeItem(id); sfx.heal(); updateStatus();
    await say(`${u.name}は ${it.name}を たべた。\n${label}が ${h} かいふくした！`); return true;
  }
  await say('いまは つかえない みたいだ。'); return false;
}
function usableItems(inBattle) {
  return Object.keys(G.save.items).filter(id => ITEMS[id] && G.save.items[id] > 0 && !ITEMS[id].slot && !ITEMS[id].key && (!inBattle || !ITEMS[id].ret));
}
// どうぐの せつめい（お店で えらんで いる ときに よこに でる）
function itemDesc(id) {
  const it = ITEMS[id], s = G.save, have = s.items[id] || 0;
  if (it.slot) {
    const cur = ITEMS[s[it.slot]] || {}, k = it.slot === 'wpn' ? 'atk' : 'def', lab = it.slot === 'wpn' ? 'こうげき' : 'まもり';
    const diff = (it[k] || 0) - (cur[k] || 0);
    return `【${it.slot === 'wpn' ? 'ぶき' : 'ふく'}】\n${lab} ${it[k]}\n\nいま：${cur.name || 'なし'}（${cur[k] || 0}）\n` +
      (s[it.slot] === id ? 'いま そうび している' : diff > 0 ? `→ ${lab}が ${diff} ふえる！（+${diff}）` : diff < 0 ? `→ ${lab}が ${-diff} へる（-${-diff}）` : `→ ${lab}は かわらない`);
  }
  return `${it.info || ''}${it.key ? '' : `\n\nもっている かず：${have}`}`;
}
// ぶき・ふくを かえると どれだけ かわるか（例：「まもり +4」「まもり -2」「いま そうび している」）
function gearDiff(id) {
  const it = ITEMS[id], s = G.save;
  if (!it || !it.slot) return '';
  if (s[it.slot] === id) return 'いま そうび している';
  const cur = ITEMS[s[it.slot]] || {}, k = it.slot === 'wpn' ? 'atk' : 'def', lab = it.slot === 'wpn' ? 'こうげき' : 'まもり';
  const d = (it[k] || 0) - (cur[k] || 0);
  return d > 0 ? `${lab} +${d}` : d < 0 ? `${lab} -${-d}` : `${lab} かわらない`;
}
// お店
async function shop(list, { greet = 'いらっしゃい！ なにを かう？' } = {}) {
  await say(greet, true);
  for (;;) {
    // ぶき・ふくは、なまえの よこに「まもり +4」などを だす（スマホでは よこの せつめいを 見ずに えらぶ ことが あるので）
    const opts = list.map(id => `${ITEMS[id].name}  ${ITEMS[id].price}デナリ${ITEMS[id].slot ? `\n（${gearDiff(id)}）` : ''}`).concat(['やめる']);
    const i = await choose(opts, { title: `もっている お金：${G.save.gold} デナリ`, cls: 'wide', desc: k => k < list.length ? itemDesc(list[k]) : 'おみせを でる' });
    if (i === list.length) break;
    const id = list[i], it = ITEMS[id];
    if (G.save.gold < it.price) { sfx.bad(); await say('お金が たりないみたい……', true); continue; }
    if (it.slot) {
      const cur = ITEMS[G.save[it.slot]];
      const better = it.slot === 'wpn' ? it.atk > (cur.atk || 0) : it.def > (cur.def || 0);
      if (!better) { await say(`いまの ${cur.name}の ほうが つよいよ。\n（${gearDiff(id)}）`, true); continue; }
    }
    // ほんとうに かうか きく
    const info = it.slot ? gearDiff(id) : '';
    await say(`${it.name}を\n${it.price}デナリで かう？${info ? `\n（${info}）` : it.info ? `\n（${it.info}）` : ''}`, true);
    const yes = await choose(['はい', 'いいえ']);
    if (yes !== 0) { await say('ほかに なにを かう？', true); continue; }
    if (it.slot) {
      const up = info; // かう まえに「まもり +4」などを おぼえておく
      G.save.gold -= it.price; G.save[it.slot] = id; sfx.coin(); updateStatus(); writeSave();
      await say(`${it.name}を かって、さっそく そうびした！\n（${up}）`, true);
    } else {
      G.save.gold -= it.price; give(id); sfx.coin(); updateStatus();
      await say(`${it.name}を かった！（${it.info}）`, true);
    }
  }
  await say('まいど ありがとう！');
}
function setRest(map = G.mapId, x = P.x, y = P.y) { G.save.rest = { map, x, y }; writeSave(); }
// やどや・やすむ ところ
async function inn(price, { text = '', after = '' } = {}) {
  await say(text || (price ? `ひとばん ${price}デナリで やすめるよ。` : 'ここで やすんで いくかい？'), true);
  const c = await choose(['やすむ', 'やめる']);
  if (c !== 0) { hideMsg(); return false; }
  if (G.save.gold < price) { hideMsg(); sfx.bad(); await say('お金が たりないみたい……'); return false; }
  G.save.gold -= price; hideMsg();
  await restScene();
  await say(after || '{name}は ぐっすり ねむった。\nHPと しんこうが ぜんぶ かいふくした！');
  if (units().some(u => u.d.cond)) await say('ページくん「どくや まひは、ねむっても なおらないんだ。\nきょうかいの ぼくしさんに なおして もらおう！」');
  return true;
}
async function restScene() {
  const lock = G.bgmLock; G.bgmLock = true; stopBgm(.5);
  await fadeOut(.6);
  healFull();
  seq([[523, .3, .2], [659, .3, .5], [784, .3, .8], [659, .3, 1.1], [784, .3, 1.4], [1047, .8, 1.7]]);
  await wait(2.6);
  G.bgmLock = lock;
  await fadeIn(.6);
}

/* ========== きょうかい（きろく・いきかえらせる・なかまの いれかえ） ==========
   村の マップに『KJK / QEQ』（E が 入り口）を かいて、warps に { x, y, to: 'church' } を たすだけ。 */
MAPS.church = {
  name: 'きょうかい', bgm: 'temple', ground: 'f', fill: '#',
  src: [
    '#########',
    '#fffAfff#',
    '#fffffff#',
    '#NNfffNN#',
    '#fffffff#',
    '#NNfffNN#',
    '#fffffff#',
    '####o####',
  ],
  lights: [],
  npcs: [{ id: 'pastor', x: 4, y: 2, pal: 'pastor', still: true, talk: () => churchTalk() }],
  triggers: [{ x: 4, y: 7, run: () => leaveChurch() }],
  looks: [{ x: 4, y: 1, text: 'じゅうじかが かざって ある。' }],
  tileLooks: { N: 'ながい いすだ。日曜日には みんなで ここに すわって れいはいを するんだ。', A: 'じゅうじかが かざって ある。' },
};
async function enterChurch() {
  G.save.churchRet = { map: G.mapId, x: P.x, y: P.y + 1 };
  await gotoMap('church', 4, 6, 'up');
}
async function leaveChurch() {
  const s = G.save, cs = (CHAPTERS[s.ch] || CHAPTERS[1]).start;
  const r = s.churchRet || s.rest || cs;
  await gotoMap(r.map, r.x, r.y, 'down');
}
async function churchTalk() {
  const s = G.save;
  await say('ぼくしさん「ようこそ、神さまの 家へ。\nどんな ごようですか？」', true);
  for (;;) {
    const opts = ['いのる（きろく する）', 'どく・まひを なおす', 'なかまを いきかえらせる'];
    if (Object.keys(s.team).length) opts.push('なかまを いれかえる');
    opts.push('やめる');
    const c = opts[await choose(opts, { title: `もっている お金：${s.gold} デナリ`, cls: 'wide' })];
    hideMsg();
    if (c === 'やめる') { await say('ぼくしさん「神さまの まもりが ありますように。\nいって らっしゃい！」'); return; }
    if (c.startsWith('いのる')) {
      hideMsg();
      const n = await chooseSlot('どの きろくに かく？（3つ えらべるよ）');
      if (!n) { await say('ぼくしさん「どんな ごようですか？」', true); continue; }
      const old = loadSlot(n);
      if (old && n !== G.slot) {
        const ok = await choose(['いいえ', 'はい'], { cls: 'center', title: `きろく${n}（${old.name}）の ぼうけんに\nうわがき するよ。いい？` });
        if (ok !== 1) { await say('ぼくしさん「どんな ごようですか？」', true); continue; }
      }
      sfx.heal();
      const r = s.churchRet; if (r) setRest(r.map, r.x, r.y);
      saveGame(n);
      await say(['{name}は 神さまに いのった。', `ぼくしさん「あなたの ぼうけんを きろく${n}に きろく しました。」\n（つぎは タイトルの『つづきから』で ここから はじまるよ）`,
        ...(IN_CLAUDE ? ['ぼくしさん「スマホの ホームがめんから あそぶ ときは、\nきろくが きえて しまう ことが あります。\n『ふっかつの じゅもん』も とって おくと あんしんですよ。」'] : [])], true);
      if (IN_CLAUDE) await giveSpell();
      await say('ぼくしさん「どんな ごようですか？」', true);
    } else if (c === 'どく・まひを なおす') {
      const sick = [{ name: s.name, d: s }].concat(Object.keys(s.team).map(id => ({ name: DISCIPLES[id].name, d: s.team[id] }))).filter(x => x.d.cond && x.d.hp > 0 && COND[x.d.cond]);
      if (!sick.length) { await say('ぼくしさん「どくや まひに かかって いる 人は いませんよ。\nみんな 元気ですね。」', true); continue; }
      const i = await choose(sick.map(x => `${x.name}の ${COND[x.d.cond].name}（${COND[x.d.cond].price()} デナリ）`).concat(['もどる']), { title: `だれを なおす？　もっている お金：${s.gold} デナリ`, cls: 'wide' });
      if (i === sick.length) { await say('ぼくしさん「どんな ごようですか？」', true); continue; }
      const x = sick[i], cd = COND[x.d.cond], price = cd.price();
      if (s.gold < price) { sfx.bad(); await say(`ぼくしさん「ささげものが ${price} デナリ ひつようです。\nお金が たりない ようですね……」`, true); continue; }
      s.gold -= price; updateStatus();
      await say(`ぼくしさん「神さま、${x.name}の からだを\nいやして ください……」`);
      sfx.heal(); await flash(.7, .5);
      x.d.cond = null; updateStatus();
      await say(`${x.name}の ${cd.name}が なおった！`, true);
    } else if (c === 'なかまを いきかえらせる') {
      const dead = Object.keys(s.team).filter(id => s.team[id].hp <= 0);
      if (!dead.length) { await say('ぼくしさん「みんな 元気ですね。\n神さまに かんしゃ しましょう。」', true); continue; }
      const price = reviveCost();
      const i = await choose(dead.map(id => `${DISCIPLES[id].name}（${price} デナリ）`).concat(['もどる']), { title: 'だれを いきかえらせる？', cls: 'wide' });
      if (i === dead.length) { await say('ぼくしさん「どんな ごようですか？」', true); continue; }
      if (s.gold < price) { sfx.bad(); await say(`ぼくしさん「ささげものが ${price} デナリ ひつようです。\nお金が たりない ようですね……」`, true); continue; }
      const id = dead[i], nm = DISCIPLES[id].name, ds = dstats(id);
      s.gold -= price; updateStatus();
      await say(`ぼくしさん「神さま、${nm}に もう いちど\nいのちを おあたえ ください……」`);
      sfx.light(); await flash(.9, .7);
      s.team[id].hp = ds.hp; s.team[id].mp = ds.mp; s.team[id].cond = null; updateStatus(); sfx.fanfare();
      await say(`${nm}は いきかえった！`, true);
    } else {
      await swapTeam();
      await say('ぼくしさん「どんな ごようですか？」', true);
    }
  }
}
async function swapTeam() {
  const s = G.save; let at = 0;
  for (;;) {
    const ids = Object.keys(s.team);
    const opts = ids.map(id => `${s.active.includes(id) ? '★' : '・'} ${DISCIPLES[id].name}${s.team[id].hp <= 0 ? '（たおれている）' : ''}`).concat(['おわる']);
    const i = await choose(opts, { title: `つれて いく なかまを えらんでね（3人まで）\n★ ＝ いっしょに いく`, cls: 'wide', start: at });
    if (i === ids.length) return;
    at = i;
    const id = ids[i];
    if (s.active.includes(id)) s.active = s.active.filter(x => x !== id);
    else if (s.active.length >= 3) { sfx.bad(); await say('つれて いけるのは 3人 までだよ。\nだれかの ★を はずしてね。'); }
    else s.active.push(id);
    updateStatus();
  }
}

/* ========== たてものの 中（やどや・どうぐや・家） ==========
   章の ファイルで： maps.naz_inn = RPG.makeRoom('inn', { name, ret: { map, x, y }, keeper: { pal, talk } })
   村の warps に：   RPG.door(x, y, 'naz_inn', 'inn') */
const ROOM_T = {
  inn: { entry: [5, 6], exit: [5, 7], keeper: [2, 3], src: ['###########', '#ZfZfZfOBB#', '#fffffffff#', '#fffffffff#', '#XXXffffff#', '#fffffnnnf#', '#fffffnnnf#', '#####o#####'] },
  shop: { entry: [5, 6], exit: [5, 7], keeper: [3, 3], src: ['###########', '#BBBBfBBBO#', '#fffffffff#', '#fffffffff#', '#fXXXXXfff#', '#fffffffff#', '#ffffnffff#', '#####o#####'] },
  home: { entry: [4, 4], exit: [4, 5], src: ['#########', '#ZfBBfOO#', '#fffffff#', '#fXXffff#', '#fffffff#', '####o####'] },
  hall: { entry: [5, 7], exit: [5, 8], keeper: [5, 1], src: ['###########', '#BBBfffBBB#', '#ffffXffff#', '#fffffffff#', '#NNfffffNN#', '#fffffffff#', '#NNfffffNN#', '#fffffffff#', '#####o#####'] },
};
function makeRoom(kind, o) {
  const T = ROOM_T[kind];
  const m = {
    name: o.name, bgm: o.bgm || 'village', ground: 'f', fill: '#', src: o.src || T.src,
    tileLooks: Object.assign({ Z: 'ふかふかの ベッドだ。', B: 'たなに つぼや ぬのが ならんで いる。', O: 'おおきな つぼだ。', X: 'つくえだ。', N: 'ながい いすだ。' }, o.tileLooks || {}),
    warps: [{ x: T.exit[0], y: T.exit[1], to: o.ret.map, tx: o.ret.x, ty: o.ret.y, dir: 'down' }],
    npcs: [], chests: o.chests || [], looks: o.looks || [], dark: o.dark, onEnter: o.onEnter,
  };
  if (o.keeper) m.npcs.push(Object.assign({ id: (o.id || o.name) + '_keeper', x: T.keeper[0], y: T.keeper[1], still: true, dir: 'down' }, o.keeper));
  m.npcs.push(...(o.npcs || []));
  return m;
}
const door = (x, y, id, kind = 'home') => ({ x, y, to: id, tx: ROOM_T[kind].entry[0], ty: ROOM_T[kind].entry[1], dir: 'up' });
// たてない ところ（かべの 中など）に なって いたら、ちかくの あるける ところへ
function nearestStand(x, y) {
  const seen = new Set([x + ',' + y]), q = [[x, y]];
  while (q.length) {
    const [cx, cy] = q.shift();
    if (WALK.has(tileAt(cx, cy)) && !warpAt(cx, cy) && !chestAt(cx, cy) && cx >= 0 && cy >= 0 && cx < MAP.w && cy < MAP.h) return [cx, cy];
    for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const k = (cx + dx) + ',' + (cy + dy); if (!seen.has(k) && seen.size < 900) { seen.add(k); q.push([cx + dx, cy + dy]); } }
  }
  return [x, y];
}

/* ========== マップ ==========
  ちずの もじ：
  ^ やま　T 木　P やしの木　. 草むら　: 花ばたけ　, みち　s すな　d さばく　~ みず　b はし
  W かべ　c いしだたみ　H いえ　D いえの 入り口　f ゆか　# へや の かべ　X カウンター　o 出口
  M かいばおけ　h わら　R いわかべ　C どうくつ　w いど　r いわ　G はしら　m だいりせき　x さく　L テント　F たきび
  家：H を ならべると、上の だんが やね、いちばん 下の だんが かべに なる（D 入り口／I やどやの「INN」かんばん／V どうぐやの かんばん／Y パンやの かんばん）
  へやの 中：Z ベッド　B たな　O つぼ　n じゅうたん　／　そと：v ぶどうばたけ　y むぎばたけ　z すな（とおれない） */
const WALK = new Set([',', '.', ':', 's', 'd', 'c', 'f', 'C', 'D', 'm', 'b', 'o', 'E', 'n', 'y']);
function prepMap(m) {
  if (m.grid) return m;
  m.w = Math.max(...m.src.map(r => r.length)); m.h = m.src.length;
  m.grid = m.src.map(r => r.padEnd(m.w, m.fill || '^').split(''));
  return m;
}
const tileAt = (x, y) => (MAP && MAP.grid[y] && MAP.grid[y][x]) || (MAP && MAP.fill) || '^';
const warpAt = (x, y) => (MAP.warps || []).find(w => w.x === x && w.y === y);
const chestAt = (x, y) => (MAP.chests || []).find(c => c.x === x && c.y === y);
function canStand(x, y) { return WALK.has(tileAt(x, y)) && !warpAt(x, y) && !chestAt(x, y); }

function buildNpcs() {
  G.npcs = (MAP.npcs || []).map(d => ({ d, id: d.id, pal: d.pal, x: d.x, y: d.y, fx: d.x, fy: d.y, mt: 1, moving: false, dir: d.dir || 'down', cd: 1 + Math.random() * 2, spd: 0, res: null }));
}
const npcOn = n => !n.hide && (!n.d.when || n.d.when(F()));
function npcAt(x, y) { return G.npcs.find(n => npcOn(n) && ((n.x === x && n.y === y) || (n.moving && n.fx === x && n.fy === y))); }
const npcById = id => G.npcs.find(n => n.id === id);
function stepNpc(n, dir) { const [dx, dy] = DV[dir]; n.dir = dir; n.fx = n.x; n.fy = n.y; n.x += dx; n.y += dy; n.mt = 0; n.moving = true; }
// 人を うごかす（'uurr' の ように）
async function npcWalk(id, path, spd = .26) {
  const n = npcById(id); if (!n) return;
  for (const c of path) await new Promise(res => { n.spd = spd; stepNpc(n, DIRC[c]); n.res = res; });
  n.spd = 0;
}
function npcFace(id, dir) { const n = npcById(id); if (n) n.dir = dir; }
function npcPlace(id, x, y, dir) { const n = npcById(id); if (n) Object.assign(n, { x, y, fx: x, fy: y, mt: 1, moving: false, dir: dir || n.dir }); }
function npcHide(id, h = true) { const n = npcById(id); if (n) n.hide = h; }
function pushTrail() { P.trail.unshift({ x: P.x, y: P.y, dir: P.dir }); P.trail.length = Math.min(P.trail.length, 8); }
async function heroWalk(path, spd = .2) {
  for (const c of path) {
    const dir = DIRC[c]; P.dir = dir; const [dx, dy] = DV[dir];
    pushTrail();
    Object.assign(P, { fromX: P.x, fromY: P.y, tx: P.x + dx, ty: P.y + dy, mt: 0, moving: true, spd });
    await new Promise(r => P.res = r);
  }
  P.spd = 0;
}
function heroFace(dir) { P.dir = dir; }
function setParty(list) { G.save.party = list.slice(); writeSave(); }

function setMap(id, x, y, dir) {
  if (!MAPS[id]) throw new Error('map ' + id);
  MAP = prepMap(MAPS[id]); G.mapId = id;
  if (!WALK.has(tileAt(x, y)) && !warpAt(x, y)) [x, y] = nearestStand(x, y);
  Object.assign(P, { x, y, fromX: x, fromY: y, tx: x, ty: y, mt: 1, moving: false, dir: dir || P.dir, res: null });
  P.trail = Array.from({ length: 8 }, () => ({ x, y, dir: P.dir }));
  buildNpcs(); G.steps = 0; G.scene = 'map'; G.gx = x * TS; G.gy = (y + 1) * TS;
  writeSave(); updateStatus(); showBanner(MAP.name);
}
async function gotoMap(id, x, y, dir, { fade = true } = {}) {
  if (fade) await fadeOut(.25);
  setMap(id, x, y, dir);
  if (fade) await fadeIn(.3);
  if (MAP.onEnter) await MAP.onEnter();
}

/* ========== 章 ========== */
function addChapter(c) {
  CHAPTERS[c.no] = c;
  // おなじ なまえの マップが あると、まえの 章の マップが きえて しまう → おしえる
  for (const id in (c.maps || {})) if (MAPS[id] && MAPS[id] !== c.maps[id]) console.error(`マップの なまえ「${id}」が ほかの 章と かぶって います（第${c.no}章）`);
  Object.assign(MAPS, c.maps || {});
  Object.assign(ENEMIES, c.enemies || {});
  Object.assign(ITEMS, c.items || {});
  Object.assign(TRACKS, c.tracks || {});
  (c.quiz || []).forEach(q => QUIZ.push(Object.assign({ ch: c.no }, q)));
}
function chapterCard(no, title) {
  return new Promise(resolve => {
    G.scene = 'black'; updateStatus(); hideMsg();
    chapEl.innerHTML = `<div class="cno">だい ${no} しょう</div><div class="ctit">${ruby(title)}</div><div class="ctap">▼</div>`;
    chapEl.classList.remove('hidden'); G.fade = 0;
    sfx.light();
    G.mode = 'card';
    G.card = () => { chapEl.classList.add('hidden'); G.card = null; G.mode = 'none'; sfx.ok(); resolve(); };
  });
}
/* 大きな 場面の はじめに、つくった 人から もらった え（img/people/○○.jpg）を 大きく 見せる。タップで すすむ。
   ids：'jesus' や ['mary', 'joseph'] など（PHOTO_IDS の 中から）。title：場面の なまえ */
const ART_NAME = { jesus: 'イエスさま', mary: 'マリア', joseph: 'ヨセフ' };
async function bigArt(ids, title = '') {
  ids = [].concat(ids).filter(id => PHOTO[id]);
  if (!ids.length) return;
  // え が とどくまで まつ（3びょう たっても こなければ そのまま すすむ）
  await Promise.race([
    Promise.all(ids.map(id => new Promise(res => { const im = new Image(); im.onload = im.onerror = res; im.src = `img/people/${id}.jpg`; }))),
    new Promise(res => setTimeout(res, 3000)),
  ]);
  return new Promise(resolve => {
    hideMsg();
    const nm = id => ART_NAME[id] || (DISCIPLES[id] && DISCIPLES[id].name) || '';
    chapEl.innerHTML = (title ? `<div class="atit">${ruby(title).replace(/\n/g, '<br>')}</div>` : '') +
      `<div class="arow">${ids.map(id => `<figure class="aimg"><img src="img/people/${id}.jpg" alt="${nm(id)}"><figcaption>${ruby(nm(id))}</figcaption></figure>`).join('')}</div><div class="ctap">▼</div>`;
    chapEl.classList.add('art'); chapEl.classList.remove('hidden');
    sfx.light();
    G.mode = 'card';
    G.card = () => { chapEl.classList.add('hidden'); chapEl.classList.remove('art'); G.card = null; G.mode = 'none'; sfx.ok(); resolve(); };
  });
}
async function chapterStart(no) {
  const c = CHAPTERS[no];
  G.save.ch = no; G.save.flags[`ch${no}_go`] = true; writeSave();
  stopBgm(.5);
  await chapterCard(no, c.title);
  G.fade = 1;
  setMap(c.start.map, c.start.x, c.start.y, c.start.dir);
  if (!G.save.rest) setRest();
  await fadeIn(.8);
  if (c.intro) await c.intro();
  if (MAP.onEnter) await MAP.onEnter();
}
async function chapterClear(no) {
  const c = CHAPTERS[no];
  G.bgmLock = true; stopBgm(.5); sfx.fanfare();
  let html = `<div class="ctitle">― だい ${no} しょう　クリア！ ―</div><div class="verse">${esc(c.title)}</div>`;
  if (c.gear && !G.save.gear.includes(c.gear)) {
    G.save.gear.push(c.gear); const g = GEAR[c.gear];
    html += `<div class="item">神さまの ぶぐ<br><b style="color:var(--gold)">「${esc(g.name)}」</b>を てに いれた！<div class="ref">（${esc(g.ref)}）</div></div>`;
  }
  html += `<div class="ref">あそんだ じかん：${playTime()}</div>`;
  healFull(); clearConds(); writeSave();
  await showCard(html);
  G.bgmLock = false;
  const next = no + 1;
  G.save.ch = next; G.save.rest = null; writeSave();
  if (CHAPTERS[next]) { await fadeOut(.8); await chapterStart(next); return; }
  await showCard(`<div class="ctitle">だい ${next} しょうは いま じゅんびちゅう</div><div class="verse">できあがるまで まっててね！\n\nそれまでは いままでの ばしょを\nじゆうに あるけるよ。</div>`);
}
function playTime() { const m = Math.floor(G.save.play / 60); return `${Math.floor(m / 60)}じかん ${m % 60}ふん`; }

/* ========== え（ドット） ========== */
/* いろの きごう：k ふちどり／h かみ／H かみの ひかり／s はだ／S はだの かげ／e め／w しろ
   b ふく／d ふくの かげ／B ベルト・おび／y きんいろ／l ズボン／f くつ／g はちまき／c マフラー／r あか */
const PAL = { k: '#141420', h: '#5a3418', s: '#f6c9a0', S: '#d89a70', e: '#141420', w: '#ffffff', b: '#2d6fd6', B: '#6a4220', y: '#ffd24a', l: '#3a3048', f: '#6a4220', r: '#c0392b' };
const PALS = {
  hero: { h: '#4a2a14', H: '#8a5a30', b: '#2d6fd6', d: '#1a4596', g: '#d8342a', c: '#e8402e' },
  jesus: { h: '#93653f', H: '#c69a6c', b: '#f4f2ee', d: '#d4d0ca', B: '#7a9cc4', f: '#8a5a2b' },
  jesusKid: { h: '#5a3418', H: '#7a4a28', g: '#5a3418', b: '#f6f2e6', d: '#cfc4a8', c: '#f6f2e6', B: '#c0392b' },
  mom: { h: '#3a62a8', b: '#7a5aa8', B: '#5a3a88' },
  old: { h: '#e0e0e0', b: '#8a6a3a', B: '#5a4a2a' },
  kid: { h: '#2a1a0a', b: '#3aa86a', B: '#2a7a4a' },
  trav: { h: '#6a5a3a', b: '#a07a4a', B: '#6a4a2a' },
  guard: { h: '#9a9aa6', b: '#9a3a2a', B: '#5a5a66' },
  andrew: { h: '#3a2410', b: '#4a8a3a', B: '#8a5a2b' },
  crowd: { h: '#2a1a0a', b: '#c08a3a', B: '#8a5a2b' },
  crowd2: { h: '#c04a3f', b: '#d8c8a8', B: '#a05a3a' },
  priest: { h: '#4a4a8a', b: '#2a2a5a', B: '#d9a521' },
  mary: { h: '#3a62c8', H: '#6a8ae0', g: '#3a62c8', b: '#ece4d4', d: '#c8bca8', c: '#3a62c8', B: '#3a62c8' },
  joseph: { h: '#4a2a14', g: '#4a2a14', b: '#8a6a3a', c: '#6a4a2a', B: '#4a3020' },
  angel: { h: '#ffe9a0', H: '#fff6d0', g: '#ffe9a0', b: '#ffffff', d: '#dfe6f0', c: '#ffffff', B: '#ffd24a', l: '#dfe6f0', f: '#ffffff' },
  shepherd: { h: '#3a2a1a', g: '#c8b890', b: '#9a8a6a', c: '#7a6a4a', B: '#5a4a2a' },
  shepherd2: { h: '#1a1a1a', g: '#e0d8c0', b: '#7a8a5a', c: '#5a6a3a', B: '#4a3a2a' },
  magi1: { h: '#2a1a0a', g: '#ffd24a', b: '#8a2a8a', c: '#ffd24a', B: '#ffd24a' },
  magi2: { h: '#d0d0d0', g: '#ffd24a', b: '#2a6a9a', c: '#ffd24a', B: '#ffd24a' },
  magi3: { h: '#1a1a1a', g: '#ffd24a', b: '#a8502a', c: '#ffd24a', B: '#ffd24a', s: '#a8703f', S: '#7a4a28' },
  inn: { h: '#3a2a1a', b: '#7a3a2a', c: '#d8c8a8', B: '#4a2a1a' },
  merchant: { h: '#1a1a1a', g: '#e8e0c8', b: '#c8902a', c: '#8a2a2a', B: '#5a3a1a' },
  baker: { h: '#6a4a2a', g: '#ffffff', b: '#f0e8d8', c: '#d8c8a8', B: '#8a6a3a' },
  teacher: { h: '#e8e8e8', g: '#ffffff', b: '#4a4a8a', c: '#d9a521', B: '#d9a521' },
  egypt: { h: '#141414', g: '#ffd24a', b: '#f0f0e0', c: '#3a8ac0', B: '#3a8ac0', s: '#c88a5a', S: '#9a6a40' },
  woman: { h: '#8a3a2a', g: '#c85a8a', b: '#e0a0b0', c: '#c85a8a', B: '#8a3a5a' },
  woman2: { h: '#2a6a5a', g: '#2a8a7a', b: '#d8d0a0', c: '#2a8a7a', B: '#2a6a5a' },
  soldier: { h: '#8a8a96', g: '#c0392b', b: '#9a3a2a', c: '#b0b0bc', B: '#5a5a66' },
  pastor: { h: '#6a6a6a', g: '#6a6a6a', b: '#1e1e2a', c: '#ffffff', B: '#ffd24a' },
  baptist: { h: '#3a2410', H: '#5a3a20', g: '#3a2410', b: '#a07a4a', d: '#7a5a30', c: '#8a6a3a', B: '#3a2010', s: '#e0a878', S: '#b07a50' },
  carpenter: { h: '#5a3a1a', g: '#d8c8a0', b: '#8a7a5a', c: '#c8a060', B: '#4a3020' },
  taxman: { h: '#2a1a0a', g: '#e0c060', b: '#6a3a8a', c: '#e0c060', B: '#e0c060' },
  // 12弟子
  d_peter: { h: '#5a5a5a', g: '#3a6aa8', b: '#3a6aa8', c: '#c8b890', B: '#5a3a1a' },
  d_andrew: { h: '#6a3a1a', g: '#4a8a3a', b: '#4a8a3a', c: '#c8b890', B: '#8a5a2b' },
  d_jamesZ: { h: '#3a2410', g: '#c0702a', b: '#c0702a', c: '#e8d8b0', B: '#6a3a1a' },
  d_john: { h: '#8a5a2a', g: '#e04a4a', b: '#e04a4a', c: '#f0e0c0', B: '#ffd24a' },
  d_philip: { h: '#2a1a0a', g: '#3aa0a0', b: '#3aa0a0', c: '#e0e0d0', B: '#2a6a6a' },
  d_bart: { h: '#4a2a14', g: '#8a4ac0', b: '#8a4ac0', c: '#e0d8f0', B: '#5a2a8a' },
  d_thomas: { h: '#1a1a1a', g: '#6a7a8a', b: '#6a7a8a', c: '#d0d8e0', B: '#3a4a5a' },
  d_matthew: { h: '#5a3418', g: '#d8b030', b: '#d8b030', c: '#fff0b0', B: '#8a6a10' },
  d_jamesA: { h: '#3a2a1a', g: '#7aa04a', b: '#7aa04a', c: '#e8f0c8', B: '#4a6a2a' },
  d_thad: { h: '#6a4a2a', g: '#c05a8a', b: '#c05a8a', c: '#f0d0e0', B: '#7a2a5a' },
  d_simon: { h: '#1a1a1a', g: '#b02a2a', b: '#8a2a2a', c: '#202020', B: '#d8a040' },
  d_judas: { h: '#2a1a0a', g: '#5a5a3a', b: '#5a5a3a', c: '#a09a70', B: '#c0a040' },
};
/* 人の え：こまかい ドット（よこ 24 × たて 30 の 半マス。マップでは 12×15 の 大きさ）
   いろの きごう：k ふち／h かみ／H かみの ひかり／s はだ／S はだの かげ／p ほお／e め／w ひかり
   b ふく／d ふくの かげ／L ふくの ひかり／B おび／y きん／l ズボン／f くつ／g はちまき／G はちまきの かげ／c マフラー／C マフラーの かげ
   まえ・うしろ向きは ひだり半分だけ かいて、かがみ うつしに する。 */
/* ========== かお（だいじな 人が はなす とき、メッセージの よこに 出る え） ==========
   「マリア「……」」の ように、はなす 人の 名前で えらぶ。名前と えの むすびつけは FACE_NAMES。 */
const FACE_DEF = {
  jesus: { hair: '#5a3418', hairL: '#8a5a30', style: 'long', beard: 'full', robe: '#f6f2e6', robeD: '#cfc4a8', sash: '#c0392b', halo: 'glow', eye: '#5a3a1a', bg: ['#fff6d0', '#d8a848'] },
  jesusKid: { hair: '#5a3418', hairL: '#8a5a30', style: 'kid', robe: '#f6f2e6', robeD: '#cfc4a8', sash: '#c0392b', halo: 'glow', eye: '#5a3a1a', young: true, bg: ['#fff6d0', '#d8a848'] },
  mary: { hair: '#4a2a14', style: 'veil', veil: '#3a62c8', inner: '#f4eee0', robe: '#ece4d4', robeD: '#c8bca8', eye: '#2a4a8a', lady: true, bg: ['#e4ecff', '#6a88d0'] },
  joseph: { hair: '#4a2a14', style: 'cloth', cloth: '#b09060', band: '#5a3a20', beard: 'full', robe: '#8a6a3a', robeD: '#6a4a2a', mantle: '#5a3a1a', eye: '#3a2410', bg: ['#f4e6c8', '#a8804a'] },
  angel: { hair: '#ffd060', hairL: '#fff2b0', style: 'angel', robe: '#ffffff', robeD: '#d8e0f0', sash: '#ffd24a', halo: 'ring', wings: true, eye: '#3a7ad8', young: true, bg: ['#ffffff', '#9ec0ff'] },
  magi: { hair: '#2a1a0a', style: 'turban', cloth: '#9a3a9a', band: '#ffd24a', beard: 'full', robe: '#8a2a8a', robeD: '#5a1a5a', mantle: '#ffd24a', eye: '#2a1a0a', bg: ['#f4dcff', '#7a3a9a'] },
  page: { book: true, bg: ['#fff8e0', '#d0a860'] },
};
const FACE_NAMES = { 'イエスさま': 'jesus', 'マリア': 'mary', 'ヨセフ': 'joseph', '天使': 'angel', '天使たち': 'angel', '天使ガブリエル': 'angel', 'ページくん': 'page', '博士': 'magi' };
// 12弟子の かお（ふくの いろは マップの え と おなじ）
const D_LOOK = { peter: ['cloth', 'white'], andrew: ['short', 'full'], jamesZ: ['short', 'full'], john: ['kid', ''], philip: ['short', 'short'], bartholomew: ['cloth', 'full'],
  thomas: ['short', 'short'], matthew: ['cloth', 'short'], jamesA: ['short', 'full'], thaddaeus: ['short', 'short'], simon: ['cloth', 'full'], judas: ['short', 'short'] };
for (const id in DISCIPLES) {
  const D = DISCIPLES[id], p = PALS[D.pal], [style, beard] = D_LOOK[id];
  FACE_NAMES[D.name] = id;
  FACE_DEF[id] = { hair: p.h, style, beard, cloth: p.g, band: p.B, robe: p.b, robeD: tint(p.b, -.3), mantle: p.c, eye: '#3a2410', young: id === 'john', bg: [tint(p.b, .75), tint(p.b, -.05)] };
}
// べつの よびかた（3しょうの「シモン」は ペテロ。ねっしんとうの シモンが でる ときは べつの なまえで はなさせる）
Object.assign(FACE_NAMES, { 'シモン': 'peter', 'シモン・ペテロ': 'peter', 'ナタナエル': 'bartholomew', 'ヤコブ': 'jamesZ', 'レビ': 'matthew', 'ねっしんとうの シモン': 'simon' });
/* つくった 人から もらった え（img/faces/○○.jpg）。ある 人は ドットの かおの かわりに これを 見せる。
   こどもの イエスさま（jesusKid）は 12さいの え。天使・博士・ページくんは え が ないので いままでの かお。 */
const PHOTO_IDS = ['jesus', 'jesusKid', 'mary', 'joseph', 'peter', 'andrew', 'jamesZ', 'john', 'philip', 'bartholomew', 'thomas', 'matthew', 'jamesA', 'thaddaeus', 'simon', 'judas'];
const PHOTO = {};
PHOTO_IDS.forEach(id => { const im = new Image(); im.src = `img/faces/${id}.jpg`; PHOTO[id] = im; });
const photoOk = k => PHOTO[k] && PHOTO[k].complete && PHOTO[k].naturalWidth > 0;
function faceKey(text) {
  const m = /^([^「」\n]{1,10})「/.exec(text);
  let k = m && FACE_NAMES[m[1]];
  if (k === 'jesus' && (G.talkPal === 'jesusKid' || G.faceKid)) k = 'jesusKid';
  return k || null;
}
const faceCv = $('face'), faceCtx = faceCv ? faceCv.getContext('2d') : null, FACE_CACHE = {};
function setFace(k) {
  if (!faceCv) return;
  msgEl.classList.toggle('hasface', !!k);
  if (!k || faceCv.dataset.k === k) return;
  faceCv.dataset.k = k;
  const S = faceCv.width;
  if (PHOTO[k]) { // もらった え
    const put = () => { if (faceCv.dataset.k !== k) return; faceCtx.imageSmoothingEnabled = true; faceCtx.imageSmoothingQuality = 'high'; faceCtx.clearRect(0, 0, S, S); faceCtx.drawImage(PHOTO[k], 0, 0, S, S); };
    faceCv.style.imageRendering = 'auto';
    if (photoOk(k)) return put();
    PHOTO[k].addEventListener('load', put, { once: true }); // まだ よみこみ中なら、とどいたら かく（それまでは いままでの かお）
  }
  faceCtx.imageSmoothingEnabled = false;
  const hd = k === 'jesus' || k === 'jesusKid';
  faceCv.style.imageRendering = hd ? 'auto' : ''; // イエスさまは なめらかな え
  faceCtx.clearRect(0, 0, S, S); faceCtx.drawImage(hd ? jesusPortrait(k === 'jesusKid') : faceArt(k), 0, 0, S, S);
}
// えの ふちに くろい せんを つける（ドットえ らしく）
function outlined(c) {
  const g = c.getContext('2d'), im = g.getImageData(0, 0, 64, 64), d = im.data, op = new Uint8Array(4096);
  for (let i = 0; i < 4096; i++) op[i] = d[i * 4 + 3] > 110 ? 1 : 0;
  for (let i = 0; i < 4096; i++) {
    if (op[i]) { d[i * 4 + 3] = 255; continue; }
    const x = i % 64, y = i >> 6;
    if ((x > 0 && op[i - 1]) || (x < 63 && op[i + 1]) || (y > 0 && op[i - 64]) || (y < 63 && op[i + 64])) { d[i * 4] = 20; d[i * 4 + 1] = 18; d[i * 4 + 2] = 32; d[i * 4 + 3] = 255; }
    else d[i * 4 + 3] = 0;
  }
  g.putImageData(im, 0, 0); return c;
}
/* イエスさまの かお（ドットでは なく、なめらかで リアルな え。192×192）
   kid：こどもの イエスさま（ひげ なし・かみが みじかい） */
const PORTRAIT = {};
function jesusPortrait(kid) {
  const key = kid ? 'kid' : 'adult';
  if (PORTRAIT[key]) return PORTRAIT[key];
  const S = 192, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d'), cx = 96;
  /* アニメ風：はっきりした りんかく線と、2〜3だんの いろの かげ（セルの ような ぬりかた） */
  const LINE = '#5c3a28';
  const hairB = '#93653f', hairS = '#674229', hairH = '#c69a6c';
  const skin = '#f7dcc6', skinS = '#e9bba0', skinSS = '#d89e82';
  const robe = '#f4f2ee', robeS = '#d9d6d2', blue = '#86a6c6', blueS = '#6283a8', blueH = '#a8c2dc';
  const chin = kid ? 120 : 124, hairEnd = kid ? 138 : 160;
  const P = (pts, fill, stroke, lw = 1.3) => { g.beginPath(); pts.forEach((p, i) => { if (i === 0) g.moveTo(p[0], p[1]); else if (p.length === 4) g.quadraticCurveTo(p[0], p[1], p[2], p[3]); else if (p.length === 6) g.bezierCurveTo(...p); else g.lineTo(p[0], p[1]); });
    g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); } };
  const M = (pts, sd) => pts.map(p => p.map((v, i) => i % 2 === 0 ? cx + sd * (v - cx) : v)); // ひだり・みぎ うつし

  // ---- そら ----
  let gr = g.createLinearGradient(0, 0, 0, S); gr.addColorStop(0, '#b9d0e6'); gr.addColorStop(.6, '#dbe7f1'); gr.addColorStop(1, '#eef3f7');
  g.fillStyle = gr; g.fillRect(0, 0, S, S);
  const cloud = (x, y, s) => { g.fillStyle = 'rgba(255,255,255,.85)'; [[0, 0, 14], [12, -6, 12], [24, 0, 13], [10, 6, 12]].forEach(([dx, dy, r]) => { g.beginPath(); g.arc(x + dx * s, y + dy * s, r * s, 0, 7); g.fill(); }); };
  cloud(-6, 150, 1.1); cloud(170, 120, .8); cloud(150, 176, 1.2); cloud(-10, 40, .6);
  // ---- うしろの ひかりの わ ----
  gr = g.createRadialGradient(cx, 66, 20, cx, 66, 92); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.6, 'rgba(255,255,250,.55)'); gr.addColorStop(1, 'rgba(255,255,250,0)');
  g.fillStyle = gr; g.fillRect(0, 0, S, S);
  g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 4; g.beginPath(); g.arc(cx, 64, 60, 0, 7); g.stroke();
  g.strokeStyle = 'rgba(255,248,225,.6)'; g.lineWidth = 9; g.beginPath(); g.arc(cx, 64, 60, 0, 7); g.stroke();
  [-1, 1].forEach(sd => { gr = g.createLinearGradient(cx + sd * 40, 0, cx + sd * 96, 0); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(cx + sd * 40, 62.6); g.lineTo(cx + sd * 96, 63.6); g.lineTo(cx + sd * 96, 64.4); g.lineTo(cx + sd * 40, 65.4); g.fill(); });

  // ---- うしろの かみ ----
  P([[cx, 16], [cx - 34, 16, cx - 48, 34, cx - 48, 62], [cx - 49, 96, cx - 54, 128, cx - 58, hairEnd - 8], [cx - 50, hairEnd - 2], [cx - 47, hairEnd + 4], [cx - 40, hairEnd - 4],
     [cx + 40, hairEnd - 4], [cx + 47, hairEnd + 4], [cx + 50, hairEnd - 2], [cx + 58, hairEnd - 8], [cx + 54, 128, cx + 49, 96, cx + 48, 62], [cx + 48, 34, cx + 34, 16, cx, 16]], hairS, LINE);

  // ---- からだ：しろい ふく ----
  P([[0, S], [4, 168, 30, 150, cx - 24, 144], [cx + 24, 144], [162, 150, 188, 168, 192, S]], robe, LINE);
  P([[0, S], [4, 170, 20, 158, 38, 154], [30, 172, 28, 184, 30, S]], robeS); // かげ
  P([[cx - 20, 144], [cx, 166, cx + 20, 144], [cx + 14, 160, cx - 14, 160, cx - 20, 144]], robeS);
  g.strokeStyle = 'rgba(92,58,40,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(60, 168); g.quadraticCurveTo(64, 180, 62, S); g.stroke();
  // あおい ぬの（みぎの かたから ななめに）
  P([[cx + 22, 145], [150, 146, 182, 160, 192, 176], [192, S], [cx - 10, S], [cx + 28, 176, cx + 40, 160, cx + 22, 145]], blue, LINE);
  P([[cx + 26, 150], [cx + 44, 162, cx + 46, 178, cx + 30, S], [cx + 10, S], [cx + 34, 178, cx + 40, 162, cx + 26, 150]], blueS);
  P([[150, 150], [170, 156, 184, 166, 192, 178], [192, 186], [178, 172, 164, 160, 150, 150]], blueH);
  g.strokeStyle = 'rgba(70,96,130,.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(132, 158); g.quadraticCurveTo(126, 176, 118, S); g.stroke();

  // ---- くび ----
  P([[cx - 13, 112], [cx - 15, 146], [cx, 156, cx + 15, 146], [cx + 13, 112]], skin, LINE);
  P([[cx - 13, 112], [cx + 13, 112], [cx + 14, 130], [cx, 138, cx - 14, 130]], skinS); // あごの したの かげ
  g.strokeStyle = 'rgba(160,100,76,.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(cx - 8, 146); g.quadraticCurveTo(cx - 4, 149, cx - 1, 148); g.moveTo(cx + 8, 146); g.quadraticCurveTo(cx + 4, 149, cx + 1, 148); g.stroke();

  // ---- かお ----
  const faceP = [[cx, 36], [cx + 22, 36, cx + 27, 52, cx + 27, 72], [cx + 27, 90, cx + 23, chin - 18, cx + 14, chin - 7], [cx + 9, chin - 1, cx + 4, chin, cx, chin],
                 [cx - 4, chin, cx - 9, chin - 1, cx - 14, chin - 7], [cx - 23, chin - 18, cx - 27, 90, cx - 27, 72], [cx - 27, 52, cx - 22, 36, cx, 36]];
  P(faceP, skin);
  g.save(); P(faceP, null); g.clip();
  P([[cx + 18, 40], [cx + 30, 50, cx + 30, 76, cx + 30, 80], [cx + 28, 100, cx + 22, chin - 14, cx + 12, chin - 4], [cx + 20, 104, cx + 24, 80, cx + 18, 40]], skinS); // みぎの かげ
  g.fillStyle = 'rgba(236,160,140,.12)'; [-1, 1].forEach(sd => { g.beginPath(); g.ellipse(cx + sd * 17, 94, 7, 3.6, 0, 0, 7); g.fill(); }); // ほお
  g.restore();
  P(faceP, null, LINE, 1.4);

  // ---- め（やさしい アニメの め） ----
  [-1, 1].forEach(sd => {
    const x = cx + sd * 13, y = 84, w = kid ? 8.4 : 7.6, h = kid ? 6.8 : 5.2;
    P([[x - w, y], [x - w * .6, y - h, x + w * .6, y - h, x + w, y - .8], [x + w * .5, y + h * .75, x - w * .5, y + h * .75, x - w, y]], '#fbf8f4');
    g.save(); P([[x - w, y], [x - w * .6, y - h, x + w * .6, y - h, x + w, y - .8], [x + w * .5, y + h * .75, x - w * .5, y + h * .75, x - w, y]], null); g.clip();
    const ig = g.createLinearGradient(0, y - h, 0, y + h); ig.addColorStop(0, '#3e2414'); ig.addColorStop(.55, '#7a4e2e'); ig.addColorStop(1, '#b07c4e');
    g.fillStyle = ig; g.beginPath(); g.ellipse(x + sd * .3, y - .4, w * .58, h * .95, 0, 0, 7); g.fill();
    g.fillStyle = '#24140a'; g.beginPath(); g.ellipse(x + sd * .3, y - .8, w * .26, h * .44, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(80,46,28,.35)'; g.fillRect(x - w, y - h, w * 2, h * .45);
    g.restore();
    g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x - 1.8, y - 2.8, 1.9, 1.6, 0, 0, 7); g.fill();
    g.beginPath(); g.arc(x + 2, y + 1.6, .8, 0, 7); g.fill();
    // うわまつげ（こい 線）
    g.strokeStyle = '#2e1a10'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - sd * w * 1.05, y + .6); g.bezierCurveTo(x - sd * w * .6, y - h * 1.05, x + sd * w * .6, y - h * 1.05, x + sd * w * 1.12, y - 1.4); g.stroke();
    g.strokeStyle = 'rgba(92,58,40,.55)'; g.lineWidth = .9; g.beginPath(); g.moveTo(x - sd * w * .7, y + h * .6); g.quadraticCurveTo(x, y + h * .9, x + sd * w * .8, y + h * .45); g.stroke();
    g.strokeStyle = 'rgba(150,96,72,.6)'; g.lineWidth = .9; g.beginPath(); g.moveTo(x - sd * w * .6, y - h - 2.4); g.quadraticCurveTo(x, y - h - 4, x + sd * w * .9, y - h - 1.4); g.stroke(); // ふたえ
    // まゆ
    g.strokeStyle = '#4e321f'; g.lineWidth = 2.8; g.beginPath(); g.moveTo(x - sd * 8, y - 11.6); g.quadraticCurveTo(x, y - 14.4, x + sd * 9.5, y - 13); g.stroke();
  });
  // ---- はな・くち ----
  g.strokeStyle = 'rgba(176,112,86,.9)'; g.lineWidth = 1.3; g.lineCap = 'round';
  g.beginPath(); g.moveTo(cx + 2.4, 92); g.quadraticCurveTo(cx + 3.6, 100, cx + 1.6, 103); g.stroke();
  g.fillStyle = 'rgba(200,128,100,.5)'; g.beginPath(); g.ellipse(cx - 1, 103.4, 2.6, 1, 0, 0, 7); g.fill();

  if (!kid) {
    // ---- ひげ（みじかく ととのえた アニメの ひげ） ----
    const beard = [[cx - 26, 78], [cx - 26, 100, cx - 21, chin - 10, cx - 12, chin], [cx - 6, chin + 5, cx + 6, chin + 5, cx + 12, chin], [cx + 21, chin - 10, cx + 26, 100, cx + 26, 78],
      [cx + 24, 98, cx + 18, 104, cx + 11, 106], [cx + 6, 103.6, cx - 6, 103.6, cx - 11, 106], [cx - 18, 104, cx - 24, 98, cx - 26, 88]];
    gr = g.createLinearGradient(0, 80, 0, chin + 4); gr.addColorStop(0, 'rgba(122,82,54,.3)'); gr.addColorStop(.38, '#85593a'); gr.addColorStop(1, '#6a462e');
    P(beard, gr);
    // ひげの すじ
    g.save(); P(beard, null); g.clip(); g.strokeStyle = 'rgba(60,36,22,.5)'; g.lineWidth = 1;
    for (let i = 0; i < 14; i++) { const x = cx - 22 + i * 3.4; g.beginPath(); g.moveTo(x, 104 + Math.abs(x - cx) * -.2 + 6); g.lineTo(x + (x - cx) * .08, chin + 2 - Math.abs(x - cx) * .3); g.stroke(); }
    g.restore();
    // くちひげ
    P([[cx, 105.4], [cx - 6, 104, cx - 11, 105.6, cx - 12.5, 110], [cx - 8, 108.4, cx - 4, 108, cx, 108.8], [cx + 4, 108, cx + 8, 108.4, cx + 12.5, 110], [cx + 11, 105.6, cx + 6, 104, cx, 105.4]], '#5e3a24');
    // くち
    g.strokeStyle = '#8a4a38'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(cx - 6, 111.6); g.quadraticCurveTo(cx, 113.6, cx + 6, 111.6); g.stroke();
    g.fillStyle = 'rgba(210,130,110,.7)'; g.beginPath(); g.ellipse(cx, 113.6, 3.4, 1.2, 0, 0, 7); g.fill();
  } else {
    g.strokeStyle = '#a0584a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(cx - 5, 109); g.quadraticCurveTo(cx, 112, cx + 5, 109); g.stroke();
  }

  // ---- まえの かみ（まんなか わけ・かおの よこに ながれる） ----
  [-1, 1].forEach(sd => {
    const lock = M([[cx + .5, 16], [cx + .6, 40], [cx + 9, 40, cx + 18, 46, cx + 23, 58], [cx + 28, 70, cx + 30, 88, cx + 30, 102], [cx + 30, 118, cx + 38, 132, cx + 36, hairEnd - 6],
      [cx + 42, hairEnd - 2, cx + 44, hairEnd - 12, cx + 46, hairEnd - 4], [cx + 52, hairEnd + 2, cx + 58, hairEnd - 10, cx + 55, hairEnd - 18], [cx + 57, 124, cx + 53, 80, cx + 44, 48], [cx + 40, 26, cx + 24, 15, cx + .5, 16]], sd);
    P(lock, hairB, LINE, 1.3);
    // かげ（すじ）
    g.save(); P(lock, null); g.clip();
    P(M([[cx + 26, 66], [cx + 33, 80, cx + 33, 110, cx + 36, hairEnd], [cx + 30, hairEnd], [cx + 31, 120, cx + 30, 90, cx + 26, 66]], sd), hairS);
    P(M([[cx + 6, 22], [cx + 22, 24, cx + 34, 34, cx + 40, 56], [cx + 38, 54], [cx + 30, 36, cx + 20, 28, cx + 6, 24]], sd), hairS);
    // ひかり
    P(M([[cx + 8, 20], [cx + 24, 20, cx + 36, 30, cx + 42, 46], [cx + 38, 44, cx + 28, 30, cx + 10, 26]], sd), hairH);
    P(M([[cx + 40, 70], [cx + 45, 90, cx + 46, 110, cx + 47, 130], [cx + 44, 112, cx + 43, 92, cx + 38, 72]], sd), hairH);
    g.restore();
    // かみの すじの 線
    g.strokeStyle = 'rgba(70,42,26,.7)'; g.lineWidth = 1; g.lineCap = 'round';
    [[cx + 12, 28, cx + 22, 40, cx + 28, 60], [cx + 36, 60, cx + 40, 100, cx + 44, 140], [cx + 42, 46, cx + 46, 90, cx + 49, hairEnd - 12]].forEach(([a, b, d, e, f, h]) => {
      g.beginPath(); g.moveTo(cx + sd * (a - cx), b); g.quadraticCurveTo(cx + sd * (d - cx), e, cx + sd * (f - cx), h); g.stroke(); });
  });
  // かたの あたりで そとに はねる ウェーブ
  [-1, 1].forEach(sd => {
    P(M([[cx + 46, 104], [cx + 60, 118, cx + 68, 140, cx + 63, hairEnd - 2], [cx + 60, hairEnd - 12, cx + 56, hairEnd - 22, cx + 52, hairEnd - 26], [cx + 54, 130, cx + 52, 114, cx + 46, 104]], sd), hairB, LINE, 1.2);
    P(M([[cx + 50, 112], [cx + 60, 124, cx + 64, 140, cx + 62, hairEnd - 6], [cx + 58, 138, cx + 56, 124, cx + 50, 112]], sd), hairH);
    P(M([[cx + 31, 116], [cx + 38, 130, cx + 46, 146, cx + 50, hairEnd + 2], [cx + 44, hairEnd - 4, cx + 40, hairEnd - 10, cx + 36, hairEnd - 8], [cx + 38, 140, cx + 34, 128, cx + 31, 116]], sd), hairS, LINE, 1.1);
  });
  // おでこに かかる ほそい かみ
  g.strokeStyle = LINE; g.lineWidth = 1.1;
  [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(cx + sd * 3, 38); g.quadraticCurveTo(cx + sd * 10, 44, cx + sd * 13, 54); g.stroke(); });
  // かみの つや（わ）
  g.strokeStyle = 'rgba(255,240,215,.55)'; g.lineWidth = 2;
  [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(cx + sd * 6, 23); g.quadraticCurveTo(cx + sd * 20, 22, cx + sd * 30, 30); g.stroke(); });
  return (PORTRAIT[key] = c);
}
function faceArt(k) {
  if (FACE_CACHE[k]) return FACE_CACHE[k];
  const f = FACE_DEF[k], c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 0, 64); bg.addColorStop(0, f.bg[0]); bg.addColorStop(1, f.bg[1]);
  g.fillStyle = bg; g.fillRect(0, 0, 64, 64);
  if (f.halo === 'glow') {
    const r = g.createRadialGradient(32, 24, 4, 32, 24, 34); r.addColorStop(0, 'rgba(255,255,235,1)'); r.addColorStop(.5, 'rgba(255,240,180,.7)'); r.addColorStop(1, 'rgba(255,230,150,0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    g.strokeStyle = 'rgba(255,230,140,.55)'; g.lineWidth = 1;
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.beginPath(); g.moveTo(32 + Math.cos(a) * 20, 24 + Math.sin(a) * 20); g.lineTo(32 + Math.cos(a) * 34, 24 + Math.sin(a) * 34); g.stroke(); }
  }
  g.drawImage(outlined(paintFace(f)), 0, 0);
  if (f.halo === 'ring') { g.strokeStyle = '#141420'; g.lineWidth = 3; g.beginPath(); g.ellipse(32, 6, 11, 3, 0, 0, 7); g.stroke(); g.strokeStyle = '#ffd24a'; g.lineWidth = 1.6; g.stroke(); }
  return (FACE_CACHE[k] = c);
}
function paintFace(f) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  const P = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
  const E = (x, y, rx, ry, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
  const Rc = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  if (f.book) { // ページくん（せいしょの 本）
    P([[8, 12], [32, 17], [56, 12], [57, 56], [32, 61], [7, 56]], '#b8322a');
    P([[11, 14], [31, 19], [31, 56], [11, 52]], '#fffdf2'); P([[33, 19], [53, 14], [53, 52], [33, 56]], '#f2e8d0');
    for (let i = 0; i < 5; i++) { Rc(14, 40 + i * 3, 14, 1, '#d8ccb0'); Rc(36, 40 + i * 3, 14, 1, '#cfc2a2'); }
    [[21, 30], [43, 30]].forEach(([x, y]) => { E(x, y, 5, 6.5, '#ffffff'); E(x + 1, y + 1, 3.2, 4.2, '#2a3a8a'); E(x + 1, y + 1.5, 1.6, 2.2, '#0a0a14'); Rc(x - .5, y - 1.5, 1.6, 1.6, '#fff'); });
    E(15, 37, 3, 1.6, '#f4a090'); E(49, 37, 3, 1.6, '#f4a090');
    P([[27, 37], [37, 37], [35, 41], [32, 42], [29, 41]], '#8a2a2a'); E(32, 40.5, 2.2, 1, '#e06a6a');
    Rc(31, 15, 2, 46, '#7a1e18'); P([[29, 2], [35, 2], [34, 14], [30, 14]], '#ffd24a');
    return c;
  }
  const skin = f.skin || '#f2c49a', skinS = tint(skin, -.16), hair = f.hair || '#4a2a14', hairL = f.hairL || tint(hair, .32), hairD = tint(hair, -.4);
  // つばさ（天使）
  if (f.wings) [-1, 1].forEach(sd => {
    P([[32 + sd * 12, 46], [32 + sd * 26, 18], [32 + sd * 32, 24], [32 + sd * 31, 34], [32 + sd * 33, 42], [32 + sd * 29, 50], [32 + sd * 30, 58], [32 + sd * 20, 56]], '#f6f8ff');
    for (let i = 0; i < 3; i++) Rc(32 + sd * (22 + i * 3) - (sd < 0 ? 1 : 0), 30 + i * 8, 1, 7, '#c8d4f0');
  });
  // うしろの かみ・ベール・ずきん
  if (f.style === 'long') P([[18, 18], [46, 18], [50, 40], [48, 56], [40, 59], [24, 59], [16, 56], [14, 40]], hair);
  if (f.style === 'veil') P([[15, 16], [32, 6], [49, 16], [52, 44], [58, 64], [6, 64], [12, 44]], f.veil);
  if (f.style === 'cloth' || f.style === 'turban') P([[17, 18], [47, 18], [50, 42], [53, 58], [11, 58], [14, 42]], f.cloth);
  if (f.style === 'angel') { E(32, 24, 17, 17, hair); E(19, 38, 5, 6, hair); E(45, 38, 5, 6, hair); }
  // からだ
  g.fillStyle = f.robe; g.beginPath(); g.moveTo(1, 64); g.quadraticCurveTo(3, 48, 20, 44); g.lineTo(44, 44); g.quadraticCurveTo(61, 48, 63, 64); g.fill();
  P([[42, 44], [52, 47], [60, 55], [63, 64], [46, 64]], f.robeD);
  Rc(26, 35, 12, 11, skinS); Rc(26, 35, 8, 9, skin);
  P([[25, 44], [39, 44], [32, 52]], skinS);
  if (f.mantle) P([[1, 64], [5, 51], [18, 45], [24, 45], [15, 64]], f.mantle);
  if (f.sash) P([[22, 45], [28, 44], [52, 64], [43, 64]], f.sash);
  if (f.style === 'veil') { P([[14, 40], [20, 44], [14, 64], [4, 64]], f.veil); P([[50, 40], [44, 44], [50, 64], [60, 64]], tint(f.veil, -.2)); }
  // かお
  E(32, 27, 12, 13, skin);
  P([[20, 27], [44, 27], [42.5, 35], [37.5, 41.5], [32, 44], [26.5, 41.5], [21.5, 35]], skin);
  P([[40, 22], [44, 27], [42.5, 35], [37.5, 41.5], [34, 43.2], [39, 36], [41, 28]], skinS);
  E(20, 29, 2.4, 3.8, skin); E(44, 29, 2.4, 3.8, skinS);
  // め・まゆ
  const big = f.young || f.lady, ey = 29;
  [-1, 1].forEach(sd => {
    const x = 32 + sd * 6.2;
    E(x, ey, 3.3, big ? 2.7 : 2.1, '#ffffff');
    E(x + sd * -.2, ey + .2, 1.8, big ? 2.4 : 1.9, f.eye);
    E(x + sd * -.2, ey + .5, .95, big ? 1.3 : 1.05, '#0e0a14');
    Rc(x - 1.2, ey - 1.3, 1.1, 1.1, '#ffffff');
    P([[x - 3.6, ey - (big ? 2.4 : 1.9)], [x + 3.6, ey - (big ? 2.4 : 1.9)], [x + 3.2, ey - (big ? 1.5 : 1)], [x - 3.2, ey - (big ? 1.5 : 1)]], '#2a1a12');
    if (f.lady) Rc(x + sd * 3, ey - 2.6, 1, 1.2, '#2a1a12');
    const by = ey - (big ? 5.6 : 5);
    P([[x - sd * 3.8, by + .8], [x + sd * 3.6, by - .2], [x + sd * 3.8, by + 1], [x - sd * 3.6, by + 2]], hairD);
  });
  Rc(32, 31, 1, 4, skinS); Rc(31, 34.6, 3, 1, skinS);
  if (big) { E(24.5, 34, 2, 1, '#f2a08c'); E(39.5, 34, 2, 1, '#f2a08c'); }
  // くち・ひげ
  if (f.beard) {
    const bc = f.beard === 'white' ? '#d8d8d8' : hair, sh = f.beard === 'short';
    P(sh ? [[21, 32], [24, 39], [32, 44.5], [40, 39], [43, 32], [41, 38], [32, 42], [23, 38]] : [[20, 30], [22, 38], [26, 44], [32, 48], [38, 44], [42, 38], [44, 30], [42.5, 36], [38, 40], [32, 41.5], [26, 40], [21.5, 36]], bc);
    P([[26.5, 37.2], [32, 35.6], [37.5, 37.2], [36.5, 38.8], [32, 37.4], [27.5, 38.8]], bc);
    Rc(30, 38.8, 4, 1, '#5a2418');
  } else {
    g.strokeStyle = '#a0443a'; g.lineWidth = 1; g.beginPath(); g.moveTo(29, 38.4); g.quadraticCurveTo(32, 40.4, 35, 38.4); g.stroke();
  }
  // まえがみ・かぶりもの
  switch (f.style) {
    case 'long':
      P([[19, 31], [19, 18], [24, 12], [32, 10], [40, 12], [45, 18], [45, 31], [43, 22], [37, 17], [32.6, 17], [32, 20], [31.4, 17], [27, 17], [21, 22]], hair);
      P([[22, 17], [27, 12.5], [30, 12.5], [24, 18]], hairL); P([[35, 12.5], [40, 14], [42, 17], [37, 15]], hairL); break;
    case 'kid':
      P([[19, 28], [18, 18], [22, 12], [28, 9], [36, 9], [42, 12], [46, 18], [45, 28], [43, 21], [40, 18], [38, 21], [35, 17], [32, 20.5], [29, 17], [26, 21], [23, 18], [21, 22]], hair);
      P([[23, 14], [28, 11], [31, 11.5], [25, 16]], hairL); break;
    case 'short':
      P([[19, 27], [19, 17], [24, 11], [33, 10], [41, 12], [45, 18], [45, 27], [42, 20], [37, 17.5], [33, 19], [28, 17], [22, 20]], hair);
      P([[23, 15], [28, 12], [31, 12.5], [25, 17]], hairL); break;
    case 'veil':
      P([[22, 21], [26, 16.5], [32, 15.5], [38, 16.5], [42, 21], [37, 18.5], [32, 19.5], [27, 18.5]], hair);
      P([[17, 30], [18, 18], [24, 12], [32, 11], [40, 12], [46, 18], [47, 30], [44, 20], [38, 15], [26, 15], [20, 20]], f.inner);
      P([[13, 34], [14, 16], [23, 7], [41, 7], [50, 16], [51, 34], [47, 22], [43, 13], [32, 10.5], [21, 13], [17, 22]], f.veil);
      P([[23, 9], [32, 7.5], [41, 9], [38, 9.5], [32, 9], [26, 9.5]], tint(f.veil, .35)); break;
    case 'cloth':
      P([[16, 31], [17, 16], [24, 9], [40, 9], [47, 16], [48, 31], [45, 24], [44, 19.5], [20, 19.5], [19, 24]], f.cloth);
      P([[18, 17], [46, 17], [46, 20.5], [18, 20.5]], f.band);
      P([[24, 11], [32, 9.5], [28, 13]], tint(f.cloth, .3)); break;
    case 'turban':
      E(32, 13, 16, 9, f.cloth); P([[17, 15], [47, 15], [46, 20], [18, 20]], tint(f.cloth, -.2));
      g.strokeStyle = f.band; g.lineWidth = 1.2; g.beginPath(); g.moveTo(18, 12); g.quadraticCurveTo(32, 4, 46, 12); g.stroke();
      E(32, 15, 2.6, 3, f.band); E(32, 15, 1.4, 1.8, '#e03050'); break;
    case 'angel':
      for (let i = 0; i < 7; i++) E(18.5 + i * 4.5, 14 + Math.abs(i - 3) * 1.4, 3.6, 3.6, i % 2 ? hairL : hair);
      E(20, 22, 3, 4, hair); E(44, 22, 3, 4, hair); break;
  }
  return c;
}
const mir = h => h + [...h].reverse().join('');
const fit = r => (r + '.'.repeat(24)).slice(0, 24);
const HEAD_DOWN = ['.......kkkkk', '.....kkHHHHh', '....kHHHhhhh', '...khHhhhhhh', '...khhhhhhhh', '...kgggggggg', '...khhhhshhh',
  '...khsssssss', '...khsskksss', '...khssewsss', '...khsseesss', '...khspssssS', '....kSssssss', '.....kkkSSSS'];
// からだは ひだりから 光が あたる ように（ひだり L あかるい・みぎ d くらい）
const BODY_DOWN = [
  '...kk' + 'cccccccccccccC' + 'kk...', '..kLk' + 'LcccccccccccCd' + 'kdk..', '..kLk' + 'LLbbbkSSkbbbdd' + 'kdk..', '..kLk' + 'LLbbbbkkbbbbdd' + 'kdk..',
  '..kLk' + 'LLbbbbbbbbbbdd' + 'kdk..', '..kLk' + 'LLbbbbbbbbbbdd' + 'kdk..', '..ksk' + 'BBBBBByyBBBBBB' + 'ksk..', '...kk' + 'Lbbbbbbbbbbbbd' + 'kk...',
  '....k' + 'Lbbbbbbbbbbbbd' + 'k....', '....k' + 'dddddddddddddd' + 'k....'];
const BODY_BACK = [
  '...kk' + 'cccccccccccccc' + 'kk...', '..kLk' + 'LcccccccccccCd' + 'kdk..', '..kLk' + 'LLbbbbbbbbbbdd' + 'kdk..', '..kLk' + 'LLbbbbbbbbbbdd' + 'kdk..',
  '..kLk' + 'LLbbbbbbbbbbdd' + 'kdk..', '..kLk' + 'LLbbbbbbbbbbdd' + 'kdk..', '..ksk' + 'BBBBBBBBBBBBBB' + 'ksk..', '...kk' + 'Lbbbbbbbbbbbbd' + 'kk...',
  '....k' + 'Lbbbbbbbbbbbbd' + 'k....', '....k' + 'dddddddddddddd' + 'k....'];
// しゅじんこう だけの あたま（ツンツンの かみ・きりっと した まゆ）
const HERO_TOP = ['......kk..kkkk..kk......', '.....kHHkkHHHhkkhhk.....', '....kHHHHHHhhhhhhhhk....', '...kHHhhhhhhhhhhhhhhk...',
  '..khH' + 'h'.repeat(16) + 'k..', '..k' + 'g'.repeat(17) + 'Gk..'];
const HERO_FACE = ['...khskkssss', '...khsskksss', '...khssewsss', '...khsseesss', '...khspsssss', '....kSsssssS', '.....kkkSSSS'].map(mir);
const HERO_DOWN = [...HERO_TOP, '...k' + 'hhshhhsshhhshhhh' + 'k...', ...HERO_FACE];
const HERO_UP = [...HERO_TOP, ...['...khhhhhhgg', '...khHhhhhhg', '...khhhhhhhg', '...khhhhhhhh', '...khhhhhhhh', '...kshhhhhhh', '....khhhhhhh', '.....kkkhhhh'].map(mir)];
const HERO_SIDE_TOP = ['.......kk.kkk.kk', '......kHHkHHHkhhk', '.....kHHHhhhhhhhhhk'].map(fit);
const HEAD_UP = ['.......kkkkk', '.....kkHHHHh', '....kHHHhhhh', '...khHhhhhhh', '...khhhhhhhh', '...kgggggggg', '...khhhhhhgg',
  '...khHhhhhhg', '...khhhhhhhg', '...khhhhhhhh', '...khhhhhhhh', '...kshhhhhhh', '....khhhhhhh', '.....kkkhhhh'];
const LEG_FRONT = [
  ['.....kllllk..kllllk.....', '.....kllllk..kllllk.....', '.....kllllk..kllllk.....', '....kfffffk..kfffffk....', '....kfffffk..kfffffk....', '....kkkkkkk..kkkkkkk....'],
  ['.....kllllk..kllllk.....', '....kllllk....kllllk....', '...kfffffk....kllllk....', '...kfffffk...kfffffk....', '...kkkkkkk...kfffffk....', '.............kkkkkkk....'],
];
const SIDE = ['........kkkkkkkk', '......kkHHHHhhhhkk', '.....kHHHhhhhhhhhhk', '....khH' + 'h'.repeat(12) + 'k', '....k' + 'h'.repeat(14) + 'k',
  '..' + 'g'.repeat(18) + 'k', '.gGkhhhhhhhhsssssssk', '..Gkhhhhhhhhsssssssk', '...khhhhhhhsssskkssk', '...khhhhhhhssssewssk',
  '...khhhhhsSssspeessk', '...khhhhhssssssssSsk', '....khhhhSsssssssssk', '.....kkkkSSSSSSkkk',
  '.cc..kkccccccccck', 'cCcckccccccccccck', '.Cc.kLbbbbbbbbdk', '..C.kLbbkbdkbbdk', '....kLbbkbdkbbdk', '....kLbbkbdkbbdk',
  '....kBBBksskyBBk', '....kLbbbkkbbbdk', '....kLbbbbbbbbdk', '....kddddddddddk'].map(fit);
const LEG_SIDE = [
  ['.....kllllllk', '.....kllllllk', '.....kllllllk', '.....kffffffffk', '.....kffffffffk', '.....kkkkkkkkkk'].map(fit),
  ['....kllk.kllk', '...kllk...kllk', '..kllk.....kllk', '.kfffk.....kffffk', '.kfffk.....kffffk', '.kkkkk.....kkkkkk'].map(fit),
];
const SPR = {
  down: [...HEAD_DOWN.map(mir), ...BODY_DOWN],
  up: [...HEAD_UP.map(mir), ...BODY_BACK],
  side: SIDE,
};
// ながい かみ・ベール（女の人）：かたまで かみを のばす
const LONG_HAIR = new Set(['mary', 'mom', 'woman', 'woman2', 'baptist']);
function longify(rows, kind) {
  return rows.map((r, j) => {
    const a = r.split('');
    const put = (i, c) => { a[i] = c; a[23 - i] = c; };
    if (kind === 'side') { if (j >= 9 && j <= 16) { a[1] = 'k'; a[2] = 'h'; a[3] = 'h'; if (j === 16) a[2] = a[3] = 'k'; } }
    else if (kind === 'up') { if (j >= 11 && j <= 17) { put(1, 'k'); for (let i = 2; i < 12; i++) a[i] = a[23 - i] = j === 17 ? 'k' : 'h'; } }
    else if (j >= 9 && j <= 16) { put(1, 'k'); put(2, j === 16 ? 'k' : 'h'); put(3, j === 16 ? 'k' : 'h'); }
    return a.join('');
  });
}
const SPR_LONG = { down: longify(SPR.down, 'down'), up: longify(SPR.up, 'up'), side: longify(SPR.side, 'side') };
const SPR_HERO = {
  down: [...HERO_DOWN, ...BODY_DOWN],
  up: [...HERO_UP, ...BODY_BACK],
  side: [...HERO_SIDE_TOP, ...SIDE.slice(3)],
};
// イエスさま（ながい かみ・ひげ・ながい ふく）
const JHEAD = ['.......kkkkk', '.....kkHHhhh', '....kHHhhhhh', '...khHhhhhhh', '...khhhhhhhh', '...khhhhhhhh'];
const JROBE = ['..kskBBBBBBB', '...kkbbbbBbb', '....kbbbbBbb', '....kbbbbbbb', '....kdbbbbbb', '...kdbbbbbbb', '...kdddddddd', '...kkkkkkkkk',
  '.....kfffk..', '.....kkkkk..'];
const JESUS = {
  down: [...JHEAD, '...khhhhhhhs', '...khhhsssss', '...khhskksss', '...khhsewsss', '...khhssssss', '...khhsssshh', '...khhhshhhh', '....khhhhhhh',
    '..khhhkbbbbb', '..khhhbbbbbb', '..kdhhbLbbbb', '..kdkbLbbbbb', '..kdkbbbbbbb', '..kdkbbbbbbb', ...JROBE].map(mir),
  up: [...JHEAD, ...Array(8).fill('...khhhhhhhh'),
    '..khhhhhhhhh', '..khhhhhhhhh', '..kdhhhhhhhh', '..kdkbbhhhhh', '..kdkbbbbhhh', '..kdkbbbbbbb', ...JROBE].map(mir),
};
// いちど かいた 人の えは しまって おいて、つぎからは はるだけ（はやい）
const sprCache = {};
function drawSprite(key, rows, x, y, pal, flip) {
  const k = key + (flip ? '|F' : '');
  let c = sprCache[k];
  if (!c) {
    const R = SC / 2;
    c = document.createElement('canvas'); c.width = 24 * R; c.height = rows.length * R;
    const g = c.getContext('2d');
    rows.forEach((r, j) => { for (let i = 0; i < 24; i++) { const ch = r[i]; if (!ch || ch === '.') continue; g.fillStyle = pal[ch] || PAL[ch] || '#ff00ff'; g.fillRect((flip ? 23 - i : i) * R, j * R, R, R); } });
    sprCache[k] = c;
  }
  ctx.drawImage(c, x, y, 12, rows.length / 2);
}
const ANIMAL = ['...kkkkk.....', '..kwwwwwkkkk.', '.kwwwwwwklllk', 'kwwwwwwwklwlk', 'kwwwwwwwwklk.', 'kwwwwwwwwwk..', '.kwwwwwwwk...', '..klk..klk...', '..kk...kk....'];
const EARS = ['.........k.k.', '.........klk.'];
const BABY = ['.kkk.kkkkk..', 'kssskwwwwwk.', 'ksesswwwwwwk', 'kssskwwwwwk.', '.kkk.kkkkk..'];
const BOOK = ['.kkkkk.', 'kwwkwwk', 'kwekwek', 'kwwkwwk', 'krrkrrk', '.kkkkk.'];
// ちいさな どうぶつ・もの（ひだり向きで かく）
const ANIMALS = {
  hen: { rows: ['...rr.......', '..krrk......', '.kwwwwk.....', 'ykwewwk.....', 'yykwwwk...k.', '..kwwwwkkkwk', '..kwwwwwwwwk', '...kwwwwwk..', '....kykyk...', '....yy.yy...'], pal: { r: '#e03030', w: '#f8f4ea', y: '#f0b030', e: '#141420' } },
  cat: { rows: ['k...k........', 'kok.kok......', 'koookok......', 'koeoeok...k..', 'kooPook...kok', '.kooook...kok', '.koooookkkok.', '.kooooooook..', '.kooooooook..', '.kk.kk..kk.k.'], pal: { o: '#e8a050', e: '#2a6a2a', P: '#f08aa0' } },
  dove: { rows: ['....kk......', '...kwwk.....', '..kwewwk....', '.ykwwwwk..kk', 'yy.kwwwwkkwk', '...kwwwwwwwk', '..kwwwwwwwk.', '..kwwgwwgk..', '...kkwwkk...', '....k..k....'], pal: { w: '#ffffff', e: '#141420', y: '#f0a030', g: '#d8e0f0' } },
  locust: { rows: ['k........k', '.k......k.', '..kgggggk.', '.kgggegggk', 'kGgggggggk', '.kGGGGGGk.', '.k.k..k.k.'], pal: { g: '#8ac040', G: '#5a8a2a', e: '#141420' } },
  sheaf: { rows:['.y.y.y.y.', 'yyyyyyyyy', '.yyyyyyy.', '..yyyyy..', '...yyy...', '..kBBBk..', '...yyy...', '..yyyyy..', '.yyyyyyy.', '.kkkkkkk.'], pal: { y: '#e8c050', B: '#8a5a2a' } },
};
function tint(hex, f) {
  const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f));
  return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
}
const palCache = {};
function fullPal(name) {
  if (palCache[name]) return palCache[name];
  const p = Object.assign({}, PALS[name] || {});
  const h = p.h || PAL.h, b = p.b || PAL.b;
  if (!p.H) p.H = tint(h, .3);
  if (!p.d) p.d = tint(b, -.3);
  if (!p.g) p.g = h;
  if (!p.c) p.c = b;
  if (!p.L) p.L = tint(b, .28);
  if (!p.G) p.G = tint(p.g, -.3);
  if (!p.C) p.C = tint(p.c, -.25);
  if (!p.p) p.p = '#f2a08a';
  return (palCache[name] = p);
}
function drawPix(rows, x, y, flip, pal = {}) {
  for (let j = 0; j < rows.length; j++) {
    const r = rows[j];
    for (let i = 0; i < r.length; i++) {
      const c = r[i]; if (c === '.') continue;
      ctx.fillStyle = pal[c] || PAL[c];
      ctx.fillRect(Math.round(x + (flip ? r.length - 1 - i : i)), Math.round(y + j), 1, 1);
    }
  }
}
function glow(cx, cy, r, color, a) {
  const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, r);
  g.addColorStop(0, color.replace('A', a)); g.addColorStop(1, color.replace('A', 0));
  ctx.fillStyle = g; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
}
function drawPerson(x, y, dir, step, palName = 'hero') {
  if (palName === 'sheep' || palName === 'donkey') {
    const pal = palName === 'sheep' ? { w: '#f4f1e6', l: '#4a4048' } : { w: '#9a9488', l: '#5a5448' };
    const flip = dir === 'left', yy = y + 6 - (step ? 1 : 0);
    if (palName === 'donkey') drawPix(EARS, x + 1, yy - 2, flip, pal);
    drawPix(ANIMAL, x + 1, yy, flip, pal); return;
  }
  if (palName.startsWith('moya-')) { drawMini(x, y, ENEMIES[palName.slice(5)]); return; }
  if (palName === 'baby') {
    glow(x + 8, y + 8, 20, 'rgba(255,240,190,A)', .55 + .1 * Math.sin(G.t * 2));
    drawPix(BABY, x + 2, y + 5, false, {}); return;
  }
  if (palName === 'signInn' || palName === 'signShop' || palName === 'signBread') { // たてかんばん
    ctx.fillStyle = '#141420'; ctx.fillRect(x + 6, y + 9, 4, 7); ctx.fillStyle = '#5a3a1a'; ctx.fillRect(x + 7, y + 9, 2, 7);
    drawSignBoard({ signInn: 'I', signShop: 'V', signBread: 'Y' }[palName], x, y - 1); return;
  }
  if (ANIMALS[palName]) {
    const A = ANIMALS[palName], hop = step && palName === 'hen' ? 1 : 0;
    drawPix(A.rows, x + Math.round((16 - A.rows[0].length) / 2), y + 16 - A.rows.length - hop, dir === 'left' ? false : dir === 'right', A.pal); return;
  }
  if (palName === 'sign') {
    ctx.fillStyle = '#5a3a1a'; ctx.fillRect(x + 7, y + 8, 2, 7);
    ctx.fillStyle = '#141420'; ctx.fillRect(x + 2, y + 2, 12, 8);
    ctx.fillStyle = '#c8a060'; ctx.fillRect(x + 3, y + 3, 10, 6);
    ctx.fillStyle = '#8a6a3a'; ctx.fillRect(x + 5, y + 5, 6, 1); ctx.fillRect(x + 5, y + 7, 4, 1); return;
  }
  const pal = fullPal(palName);
  if (palName === 'jesus') {
    glow(x + 8, y + 8, 14, 'rgba(255,245,200,A)', .4 + .1 * Math.sin(G.t * 2));
    const up = dir === 'up';
    drawSprite(`jesus|${up ? 'up' : 'down'}`, up ? JESUS.up : JESUS.down, x + 2, y + 1, pal, false); return;
  }
  if (palName === 'jesusKid') glow(x + 8, y + 8, 12, 'rgba(255,245,200,A)', .3 + .08 * Math.sin(G.t * 2));
  if (palName === 'angel') {
    const f = Math.sin(G.t * 3) > 0 ? 1 : 0;
    glow(x + 8, y + 8, 20, 'rgba(255,250,220,A)', .6);
    ctx.fillStyle = '#141420'; ctx.fillRect(x - 1, y + 5 - f, 4, 8); ctx.fillRect(x + 13, y + 5 - f, 4, 8);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y + 6 - f, 3, 6); ctx.fillRect(x + 13, y + 6 - f, 3, 6); ctx.fillRect(x - 1 + 0, y + 8, 1, 3); ctx.fillRect(x + 16, y + 8, 1, 3);
    ctx.fillStyle = '#ffd24a'; ctx.fillRect(x + 5, y - 1, 6, 1);
  }
  const side = dir === 'left' || dir === 'right', st = step ? 1 : 0;
  const S = palName === 'hero' ? SPR_HERO : LONG_HAIR.has(palName) ? SPR_LONG : SPR;
  const rows = side ? [...S.side, ...LEG_SIDE[st]] : [...(dir === 'up' ? S.up : S.down), ...LEG_FRONT[st]];
  drawSprite(`${palName}|${side ? 'side' : dir}|${st}`, rows, x + 2, y + 1, pal, dir === 'left');
}
// マップの 上の モヤモヤ（ボスなど）
function drawMini(x, y, e) {
  if (!e) return;
  if (e.form) { // ボスは マップでも こわい すがたで
    ctx.save(); ctx.translate(x + 8, y + 6 + Math.sin(G.t * 2) * 1); ctx.scale(.19 * (e.fs || 1), .19 * (e.fs || 1));
    glow(0, 0, 70, rgbaA(e.col[2]), .3);
    drawForm(e, G.t); ctx.restore(); return;
  }
  const [dk, md, lt] = e.col, sc = e.big ? .42 : .32;
  ctx.save(); ctx.translate(x + 8, y + 7 + Math.sin(G.t * 3) * 1.2); ctx.scale(sc, sc);
  glow(0, 0, 40, rgbaA(lt), .35);
  ctx.fillStyle = dk; flamePath(25, 7, 11, G.t, 0); ctx.fill();
  ctx.fillStyle = md; flamePath(22, 7, 8, G.t, 0); ctx.fill();
  ctx.fillStyle = '#fff';
  [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(sd * 14, -4); ctx.lineTo(sd * 3, 1); ctx.lineTo(sd * 4, 5); ctx.lineTo(sd * 14, 3); ctx.fill(); });
  ctx.restore();
}
function drawBook(x, y) {
  glow(x + 3.5, y + 3, 12, 'rgba(255,240,180,A)', .5);
  drawPix(BOOK, x, y);
}
const hash = (x, y) => ((x * 73856093) ^ (y * 19349663)) >>> 0;

function ground(t, px, py, x, y) {
  const h = hash(x, y);
  switch (t) {
    case 'd': {
      ctx.fillStyle = '#e2b46e'; ctx.fillRect(px, py, TS, TS);
      ctx.fillStyle = '#c99a58'; ctx.fillRect(px + (h & 7), py + ((h >> 4) & 11) + 2, 5, 1); ctx.fillRect(px + ((h >> 8) & 9) + 3, py + ((h >> 12) & 7), 4, 1);
      break;
    }
    case 's': ctx.fillStyle = '#ead9a0'; ctx.fillRect(px, py, TS, TS);
      ctx.fillStyle = '#d8c488'; ctx.fillRect(px + (h & 13), py + ((h >> 4) & 13), 1, 1); ctx.fillRect(px + ((h >> 8) & 13), py + ((h >> 12) & 13), 1, 1); break;
    case ',': ctx.fillStyle = '#d2b27a'; ctx.fillRect(px, py, TS, TS);
      ctx.fillStyle = '#bf9c62'; ctx.fillRect(px + (h & 11), py + ((h >> 4) & 11), 2, 1); ctx.fillRect(px + ((h >> 8) & 11), py + ((h >> 12) & 11), 1, 1); break;
    case 'c': ctx.fillStyle = '#ddd2b8'; ctx.fillRect(px, py, TS, TS);
      ctx.fillStyle = '#c4b898'; ctx.fillRect(px, py + 7, TS, 1); ctx.fillRect(px + 7, py, 1, 7); ctx.fillRect(px + 3, py + 8, 1, 8); ctx.fillRect(px + 12, py + 8, 1, 8); break;
    case 'C': ctx.fillStyle = '#4a3e36'; ctx.fillRect(px, py, TS, TS);
      ctx.fillStyle = '#3a302a'; ctx.fillRect(px + (h & 11), py + ((h >> 4) & 11), 3, 2); ctx.fillStyle = '#5a4e44'; ctx.fillRect(px + ((h >> 8) & 11), py + ((h >> 12) & 11), 2, 1); break;
    case 'f': ctx.fillStyle = '#a8784a'; ctx.fillRect(px, py, TS, TS);
      ctx.fillStyle = '#8a5e38'; for (let i = 0; i < 4; i++) ctx.fillRect(px, py + i * 4 + 3, TS, 1); ctx.fillRect(px + ((y % 2) ? 5 : 11), py, 1, TS); break;
    case 'm': ctx.fillStyle = '#eee8dc'; ctx.fillRect(px, py, TS, TS);
      ctx.fillStyle = '#d8d0c0'; ctx.fillRect(px, py, TS, 1); ctx.fillRect(px, py, 1, TS); break;
    default: { // 草
      ctx.fillStyle = '#4c9a3c'; ctx.fillRect(px, py, TS, TS);
      ctx.fillStyle = '#3a7e2e';
      for (let i = 0; i < 3; i++) { const gx = px + ((h >> (i * 6)) & 13), gy = py + ((h >> (i * 6 + 3)) & 13); ctx.fillRect(gx, gy, 1, 2); ctx.fillRect(gx + 2, gy, 1, 2); }
    }
  }
}
/* ---------- 家（H を ならべた かたまりを 1けんの 家と して かく） ---------- */
const HOUSEY = new Set(['H', 'D', 'I', 'V', 'Y']);
const isH = (x, y) => HOUSEY.has(tileAt(x, y));
const isRoof = (x, y) => tileAt(x, y) === 'H' && isH(x, y + 1);
// やねの いろ（こい・ふつう・あかるい・ふち）
const ROOFS = [['#8a2e1c', '#b8442a', '#e07050', '#4a1a10'], ['#2a4680', '#3a62a8', '#6a92d8', '#16284e'], ['#2a6236', '#3a8a46', '#6abc6a', '#143a1e'],
  ['#6a4420', '#8e5e2e', '#c08a50', '#3a2410'], ['#6a2a5a', '#8e3a7a', '#c06aa8', '#3a1430']];
// かんばんの え（ドット）
const SIGN_ICON = {
  V: { rows: ['.k..k.....kkk..', '..kk......kwk..', '.kyyk.....kwk..', 'kbbbbk...kRRRk.', 'kbBbbk...kRwRk.', 'kbbbbk...kRRRk.', '.kkkk.....kkk..'], pal: { b: '#b8823e', B: '#7a4a20', y: '#ffd24a', w: '#e8f4ff', R: '#e04848' } },
  Y: { rows: ['...kkkkkkkk...', '..kyyyyyyyyk..', '.kyYyyYyyYyyk.', '.kyyyyyyyyyyk.', '..kYYYYYYYYk..', '...kkkkkkkk...'], pal: { y: '#f0b860', Y: '#a86a28' } },
};
const INN_FONT = { I: ['###', '.#.', '.#.', '.#.', '###'], N: ['#..#', '##.#', '#.##', '#..#', '#..#'] };
function drawSignBoard(kind, px, py) {
  // つりさげの かなぐ
  ctx.fillStyle = '#2a1a10'; ctx.fillRect(px + 1, py + 1, 14, 1); ctx.fillRect(px + 3, py + 1, 1, 3); ctx.fillRect(px + 12, py + 1, 1, 3);
  ctx.fillStyle = '#141420'; ctx.fillRect(px, py + 3, 16, 10);
  ctx.fillStyle = kind === 'I' ? '#2a3a7a' : '#8a5a2a'; ctx.fillRect(px + 1, py + 4, 14, 8);
  ctx.fillStyle = kind === 'I' ? '#4a5aa8' : '#aa7a3e'; ctx.fillRect(px + 1, py + 4, 14, 1);
  if (kind === 'I') {
    ctx.fillStyle = '#ffe070'; let cx = px + 1.5;
    'INN'.split('').forEach(ch => { const gl = INN_FONT[ch]; gl.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '#') ctx.fillRect(cx + i, py + 5.5 + j, 1, 1); }); cx += gl[0].length + 1; });
  } else {
    const ic = SIGN_ICON[kind];
    drawPix(ic.rows, px + Math.round((16 - ic.rows[0].length) / 2), py + 4 + Math.round((8 - ic.rows.length) / 2), false, ic.pal);
  }
}
function drawHouse(t, px, py, x, y) {
  ground(MAP.houseBase || 'c', px, py, x, y);
  const L = !isH(x - 1, y), Rr = !isH(x + 1, y), top = !isH(x, y - 1);
  if (isRoof(x, y)) {
    let y0 = y; while (isH(x, y0 - 1)) y0--;
    let x0 = x; while (isH(x0 - 1, y0)) x0--;
    const [dk, md, lt, edge] = MAP.roof ? MAP.roof : ROOFS[(hash(x0, y0) >>> 3) % ROOFS.length];
    ctx.fillStyle = md; ctx.fillRect(px, py, TS, TS);
    // かわら
    for (let r = 0; r < 4; r++) {
      const yy = py + r * 4, off = (y * 4 + r) % 2 ? 2 : 0;
      ctx.fillStyle = lt; ctx.fillRect(px, yy, TS, 1);
      ctx.fillStyle = dk; ctx.fillRect(px, yy + 3, TS, 1);
      for (let i = off; i < TS; i += 4) ctx.fillRect(px + i, yy + 1, 1, 2);
    }
    if (top) { // やねの てっぺん（すこし 上へ はみだす）
      ctx.fillStyle = '#141420'; ctx.fillRect(px, py - 2, TS, 2);
      ctx.fillStyle = edge; ctx.fillRect(px, py, TS, 2); ctx.fillStyle = lt; ctx.fillRect(px, py - 1, TS, 1);
      if (Rr && (hash(x0, y0) & 1)) { // えんとつ
        ctx.fillStyle = '#141420'; ctx.fillRect(px + 7, py - 7, 7, 7);
        ctx.fillStyle = '#9a8a7a'; ctx.fillRect(px + 8, py - 6, 5, 6); ctx.fillStyle = '#c8b8a8'; ctx.fillRect(px + 8, py - 6, 5, 1);
      }
    }
    if (!isRoof(x, y + 1)) { ctx.fillStyle = edge; ctx.fillRect(px, py + 13, TS, 3); ctx.fillStyle = '#141420'; ctx.fillRect(px, py + 15, TS, 1); }
    if (L) { ctx.fillStyle = '#141420'; ctx.fillRect(px, py, 1, TS); ctx.fillStyle = lt; ctx.fillRect(px + 1, py, 1, TS); }
    if (Rr) { ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(px + 12, py, 3, TS); ctx.fillStyle = '#141420'; ctx.fillRect(px + 15, py, 1, TS); }
    return;
  }
  // かべ（いしづみ）
  const h = hash(x, y);
  ctx.fillStyle = MAP.wall || '#eadcb8'; ctx.fillRect(px, py, TS, TS);
  ctx.fillStyle = '#cfbd94';
  for (let r = 0; r < 3; r++) { const yy = py + 3 + r * 4, o = ((x + r) % 2) * 4; ctx.fillRect(px, yy + 3, TS, 1); ctx.fillRect(px + 2 + o, yy, 1, 3); ctx.fillRect(px + 10 + o - (o ? 8 : 0) + 4, yy, 1, 3); }
  ctx.fillStyle = 'rgba(40,20,10,.35)'; ctx.fillRect(px, py, TS, 3);
  ctx.fillStyle = '#8a7a62'; ctx.fillRect(px, py + 13, TS, 3); ctx.fillStyle = '#5a4a38'; ctx.fillRect(px, py + 15, TS, 1);
  if (L) { ctx.fillStyle = '#141420'; ctx.fillRect(px, py, 1, TS); }
  if (Rr) { ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(px + 12, py, 3, TS); ctx.fillStyle = '#141420'; ctx.fillRect(px + 15, py, 1, TS); }
  const night = typeof MAP.dark === 'function' ? MAP.dark(F()) : MAP.dark;
  if (t === 'D') { // とびら
    ctx.fillStyle = '#141420'; ctx.fillRect(px + 3, py + 3, 10, 13); ctx.fillRect(px + 4, py + 2, 8, 1);
    ctx.fillStyle = '#8a5a2a'; ctx.fillRect(px + 4, py + 4, 8, 12); ctx.fillRect(px + 5, py + 3, 6, 1);
    ctx.fillStyle = '#6a4020'; ctx.fillRect(px + 6, py + 4, 1, 12); ctx.fillRect(px + 9, py + 4, 1, 12);
    ctx.fillStyle = '#a8763a'; ctx.fillRect(px + 4, py + 4, 1, 12);
    ctx.fillStyle = '#ffd24a'; ctx.fillRect(px + 10, py + 10, 1, 1);
    ctx.fillStyle = '#9a9488'; ctx.fillRect(px + 3, py + 15, 10, 1);
  } else if (t === 'H') { // まど
    ctx.fillStyle = '#141420'; ctx.fillRect(px + 4, py + 4, 8, 7);
    ctx.fillStyle = night ? '#ffd870' : '#5a7ab0'; ctx.fillRect(px + 5, py + 5, 6, 5);
    if (!night) { ctx.fillStyle = '#a8c8f0'; ctx.fillRect(px + 5, py + 5, 2, 2); }
    ctx.fillStyle = '#3a2414'; ctx.fillRect(px + 7, py + 5, 1, 5); ctx.fillRect(px + 5, py + 7, 6, 1);
    ctx.fillStyle = '#7a4a24'; ctx.fillRect(px + 2, py + 4, 2, 7); ctx.fillRect(px + 12, py + 4, 2, 7);
    if (h & 2) { ctx.fillStyle = '#5a3418'; ctx.fillRect(px + 4, py + 11, 8, 2); ctx.fillStyle = (h & 4) ? '#e84a6a' : '#ffd24a'; ctx.fillRect(px + 5, py + 10, 1, 1); ctx.fillRect(px + 8, py + 10, 1, 1); ctx.fillStyle = '#3a8a3a'; ctx.fillRect(px + 6, py + 10, 2, 1); ctx.fillRect(px + 10, py + 10, 1, 1); }
  } else drawSignBoard(t, px, py);
}
function drawTile(x, y) {
  const t = tileAt(x, y), px = x * TS, py = y * TS, h = hash(x, y), base = MAP.ground || '.';
  switch (t) {
    case '.': case 's': case 'd': case ',': case 'c': case 'C': case 'f': case 'm': ground(t, px, py, x, y); break;
    case ':': ground('.', px, py, x, y);
      [['#ffe14a', 3, 4], ['#ff8ab0', 10, 9], ['#ffffff', 6, 12]].forEach(([c, a, b], i) => { if ((h >> i) & 1 || i === 0) { ctx.fillStyle = c; ctx.fillRect(px + ((a + (h >> 5)) % 13), py + b, 2, 2); } });
      break;
    case '~': {
      ctx.fillStyle = '#2a6fc0'; ctx.fillRect(px, py, TS, TS);
      ctx.fillStyle = '#7ab4f0';
      const ph = Math.floor(G.t * 2 + x * .7 + y) % 2;
      ctx.fillRect(px + 2 + ph * 6, py + 4, 5, 1); ctx.fillRect(px + 8 - ph * 5, py + 11, 5, 1);
      break;
    }
    case 'b': ctx.fillStyle = '#2a6fc0'; ctx.fillRect(px, py, TS, TS);
      ctx.fillStyle = '#8a5e38'; ctx.fillRect(px, py + 1, TS, 14); ctx.fillStyle = '#6a4428'; for (let i = 0; i < 4; i++) ctx.fillRect(px + i * 4, py + 1, 1, 14); break;
    case 'T':
      ground(base, px, py, x, y);
      ctx.fillStyle = '#5a3a1a'; ctx.fillRect(px + 7, py + 10, 3, 5);
      ctx.fillStyle = '#1e5a26'; ctx.beginPath(); ctx.arc(px + 8, py + 7, 7, 0, 7); ctx.fill();
      ctx.fillStyle = '#2f7a34'; ctx.beginPath(); ctx.arc(px + 7, py + 6, 5, 0, 7); ctx.fill();
      ctx.fillStyle = '#4aa04a'; ctx.fillRect(px + 5, py + 3, 2, 2);
      break;
    case 'P':
      ground(base, px, py, x, y);
      ctx.fillStyle = '#7a5a30'; ctx.fillRect(px + 7, py + 6, 2, 9); ctx.fillStyle = '#5a4020'; ctx.fillRect(px + 7, py + 8, 2, 1); ctx.fillRect(px + 7, py + 11, 2, 1);
      ctx.fillStyle = '#2f8a34'; [[-6, 2], [6, 2], [-5, -2], [5, -2], [0, -4]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.ellipse(px + 8 + dx / 1.5, py + 5 + dy / 2, 5, 2, Math.atan2(dy, dx) / 2, 0, 7); ctx.fill(); });
      ctx.fillStyle = '#7a4a20'; ctx.fillRect(px + 7, py + 5, 2, 2);
      break;
    case '^':
      ground(base, px, py, x, y);
      ctx.fillStyle = '#6a5a4a'; ctx.beginPath(); ctx.moveTo(px, py + TS); ctx.lineTo(px + 8, py + 1); ctx.lineTo(px + TS, py + TS); ctx.fill();
      ctx.fillStyle = '#8a7a66'; ctx.beginPath(); ctx.moveTo(px + 8, py + 1); ctx.lineTo(px + TS, py + TS); ctx.lineTo(px + 10, py + TS); ctx.fill();
      ctx.fillStyle = '#f0f0f0'; ctx.beginPath(); ctx.moveTo(px + 5, py + 6); ctx.lineTo(px + 8, py + 1); ctx.lineTo(px + 11, py + 6); ctx.fill();
      break;
    case 'r':
      ground(base, px, py, x, y);
      ctx.fillStyle = '#5a524a'; ctx.beginPath(); ctx.ellipse(px + 8, py + 10, 7, 5, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#8a8276'; ctx.beginPath(); ctx.ellipse(px + 7, py + 9, 5, 3.5, 0, 0, 7); ctx.fill();
      break;
    case 'W':
      ctx.fillStyle = '#c8b080'; ctx.fillRect(px, py, TS, TS);
      ctx.fillStyle = '#9a8258';
      for (let r = 0; r < 4; r++) { ctx.fillRect(px, py + r * 4 + 3, TS, 1); ctx.fillRect(px + ((r % 2) ? 4 : 10), py + r * 4, 1, 3); }
      break;
    case '#':
      ctx.fillStyle = '#e4d6b4'; ctx.fillRect(px, py, TS, TS);
      ctx.fillStyle = '#c4b08a'; ctx.fillRect(px, py + 12, TS, 4); ctx.fillStyle = '#8a7450'; ctx.fillRect(px, py + 15, TS, 1);
      break;
    case 'R':
      ctx.fillStyle = '#2a221e'; ctx.fillRect(px, py, TS, TS);
      ctx.fillStyle = '#5a4a40'; ctx.fillRect(px + 1 + (h & 3), py + 2, 6, 5); ctx.fillRect(px + 8, py + 8 + ((h >> 3) & 3), 6, 5);
      ctx.fillStyle = '#7a685a'; ctx.fillRect(px + 2 + (h & 3), py + 2, 3, 1); ctx.fillRect(px + 9, py + 8 + ((h >> 3) & 3), 3, 1);
      break;
    case 'H': case 'D': case 'I': case 'V': case 'Y': drawHouse(t, px, py, x, y); break;
    case 'Z': ground('f', px, py, x, y);
      ctx.fillStyle = '#141420'; ctx.fillRect(px + 1, py, 14, 16);
      ctx.fillStyle = '#7a4a24'; ctx.fillRect(px + 2, py + 1, 12, 14); ctx.fillStyle = '#9a6234'; ctx.fillRect(px + 2, py + 1, 12, 2);
      ctx.fillStyle = '#f4f0e4'; ctx.fillRect(px + 3, py + 3, 10, 4); ctx.fillStyle = '#d8d0c0'; ctx.fillRect(px + 3, py + 6, 10, 1);
      ctx.fillStyle = '#3a62b8'; ctx.fillRect(px + 3, py + 7, 10, 7); ctx.fillStyle = '#5a82d8'; ctx.fillRect(px + 3, py + 7, 10, 2);
      ctx.fillStyle = '#2a4a8a'; ctx.fillRect(px + 3, py + 12, 10, 1); ctx.fillStyle = '#ffd24a'; ctx.fillRect(px + 5, py + 10, 1, 1); ctx.fillRect(px + 10, py + 10, 1, 1);
      break;
    case 'B': {
      ctx.fillStyle = '#e4d6b4'; ctx.fillRect(px, py, TS, TS);
      ctx.fillStyle = '#141420'; ctx.fillRect(px, py + 1, TS, 15);
      ctx.fillStyle = '#6a4020'; ctx.fillRect(px + 1, py + 2, 14, 13);
      ctx.fillStyle = '#9a6234'; ctx.fillRect(px + 1, py + 7, 14, 2); ctx.fillRect(px + 1, py + 13, 14, 2);
      const cols = ['#c05a3a', '#3a8ac0', '#e8c860', '#5aa05a', '#a05ac0', '#f0f0e0'];
      for (let i = 0; i < 3; i++) { ctx.fillStyle = cols[(h >> i * 3) % 6]; ctx.fillRect(px + 2 + i * 4, py + 3 + (i % 2), 3, 4 - (i % 2)); ctx.fillStyle = cols[(h >> (i * 3 + 9)) % 6]; ctx.fillRect(px + 2 + i * 4, py + 10, 3, 3); }
      break;
    }
    case 'O': ground(MAP.ground === 'f' ? 'f' : base, px, py, x, y);
      ctx.fillStyle = '#141420'; ctx.beginPath(); ctx.ellipse(px + 8, py + 10, 6, 6, 0, 0, 7); ctx.fill(); ctx.fillRect(px + 4, py + 2, 8, 4);
      ctx.fillStyle = '#b8643a'; ctx.beginPath(); ctx.ellipse(px + 8, py + 10, 5, 5, 0, 0, 7); ctx.fill(); ctx.fillRect(px + 5, py + 3, 6, 3);
      ctx.fillStyle = '#d88a5a'; ctx.fillRect(px + 5, py + 7, 2, 4); ctx.fillStyle = '#7a3a1e'; ctx.fillRect(px + 5, py + 3, 6, 1); ctx.fillRect(px + 4, py + 9, 8, 1);
      break;
    case 'n': ground('f', px, py, x, y);
      ctx.fillStyle = '#9a2a2a'; ctx.fillRect(px, py + 1, TS, 14); ctx.fillStyle = '#ffd24a'; ctx.fillRect(px, py + 2, TS, 1); ctx.fillRect(px, py + 13, TS, 1);
      ctx.fillStyle = '#c84a3a'; ctx.fillRect(px + 6, py + 6, 4, 4); ctx.fillStyle = '#ffd24a'; ctx.fillRect(px + 7, py + 7, 2, 2);
      break;
    case 'v': ground('.', px, py, x, y);
      ctx.fillStyle = '#5a3a1a'; ctx.fillRect(px + 2, py + 3, 2, 13); ctx.fillRect(px + 12, py + 3, 2, 13); ctx.fillRect(px, py + 4, TS, 1);
      ctx.fillStyle = '#1e5a26'; ctx.beginPath(); ctx.ellipse(px + 8, py + 7, 8, 5, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#3a8a3a'; ctx.beginPath(); ctx.ellipse(px + 7, py + 6, 6, 3, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#6a2a8a'; [[4, 9], [10, 10]].forEach(([a, b]) => { ctx.fillRect(px + a, py + b, 3, 2); ctx.fillRect(px + a + 1, py + b + 2, 2, 2); });
      ctx.fillStyle = '#a05ad0'; ctx.fillRect(px + 4, py + 9, 1, 1); ctx.fillRect(px + 10, py + 10, 1, 1);
      break;
    case 'y': ground(',', px, py, x, y);
      for (let i = 0; i < 4; i++) { const sx = px + 1 + i * 4 + ((h >> i) & 1), sy = py + 2 + ((h >> (i + 4)) & 3);
        ctx.fillStyle = '#b08a30'; ctx.fillRect(sx + 1, sy + 4, 1, 9); ctx.fillStyle = '#e8c050'; ctx.fillRect(sx, sy, 3, 5); ctx.fillStyle = '#fff0a0'; ctx.fillRect(sx, sy, 1, 2); }
      break;
    case 'z': ground('d', px, py, x, y); break;
    // きょうかい（K やね／J じゅうじかの やね／Q かべと まど／E 入り口）
    case 'K': case 'J': {
      ground(MAP.houseBase || 'c', px, py, x, y);
      ctx.fillStyle = '#1a1a22'; ctx.fillRect(px, py + 7, TS, 9);
      ctx.fillStyle = '#3a5aa8'; ctx.fillRect(px, py + 8, TS, 8);
      ctx.fillStyle = '#5a7ac8'; ctx.fillRect(px, py + 8, TS, 2);
      ctx.fillStyle = '#2a4280'; for (let i = 0; i < 4; i++) ctx.fillRect(px + i * 4 + 1, py + 11, 2, 1);
      if (t === 'J') {
        ctx.fillStyle = '#1a1a22'; ctx.fillRect(px + 3, py + 3, 10, 6);
        ctx.fillStyle = '#f2ecdc'; ctx.fillRect(px + 4, py + 4, 8, 5);
        ctx.fillStyle = '#141420'; ctx.fillRect(px + 6, py - 1, 4, 6); ctx.fillRect(px + 4, py, 8, 3);
        ctx.fillStyle = '#ffd24a'; ctx.fillRect(px + 7, py - 1, 2, 6); ctx.fillRect(px + 5, py + 1, 6, 1);
        glow(px + 8, py + 2, 10, 'rgba(255,230,150,A)', .25 + .1 * Math.sin(G.t * 2));
      }
      break;
    }
    case 'Q': case 'E': {
      ground(MAP.houseBase || 'c', px, py, x, y);
      ctx.fillStyle = '#1a1a22'; ctx.fillRect(px, py, TS, 16);
      ctx.fillStyle = '#f2ecdc'; ctx.fillRect(px, py, TS, 15);
      ctx.fillStyle = '#d8d0bc'; ctx.fillRect(px, py + 13, TS, 2);
      if (t === 'Q') {
        ctx.fillStyle = '#141420'; ctx.fillRect(px + 5, py + 3, 6, 9); ctx.fillRect(px + 6, py + 2, 4, 1);
        [['#e04a4a', 6, 3], ['#4a8ae0', 8, 3], ['#ffd24a', 6, 6], ['#4ac08a', 8, 6], ['#4a8ae0', 6, 9], ['#e04a4a', 8, 9]].forEach(([c, a, b]) => { ctx.fillStyle = c; ctx.fillRect(px + a, py + b, 2, 3); });
      } else {
        ctx.fillStyle = '#141420'; ctx.fillRect(px + 3, py + 4, 10, 12); ctx.fillRect(px + 5, py + 3, 6, 1);
        ctx.fillStyle = '#8a5a2b'; ctx.fillRect(px + 4, py + 5, 8, 11); ctx.fillRect(px + 5, py + 4, 6, 1);
        ctx.fillStyle = '#5a3a1a'; ctx.fillRect(px + 8, py + 5, 1, 11);
        ctx.fillStyle = '#ffd24a'; ctx.fillRect(px + 6, py + 10, 1, 1); ctx.fillRect(px + 9, py + 10, 1, 1);
      }
      break;
    }
    case 'A': ground('f', px, py, x, y);
      ctx.fillStyle = '#ffd24a'; ctx.fillRect(px + 7, py - 6, 2, 9); ctx.fillRect(px + 4, py - 4, 8, 2);
      ctx.fillStyle = '#141420'; ctx.fillRect(px + 1, py + 5, 14, 10);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(px + 2, py + 6, 12, 8); ctx.fillStyle = '#c0392b'; ctx.fillRect(px + 7, py + 6, 2, 8);
      break;
    case 'N': ground('f', px, py, x, y);
      ctx.fillStyle = '#141420'; ctx.fillRect(px, py + 4, TS, 10);
      ctx.fillStyle = '#7a4a24'; ctx.fillRect(px, py + 5, TS, 4); ctx.fillStyle = '#9a6234'; ctx.fillRect(px, py + 9, TS, 3);
      ctx.fillStyle = '#5a3418'; ctx.fillRect(px + 1, py + 12, 2, 2); ctx.fillRect(px + 13, py + 12, 2, 2);
      break;
    case 'X':
      ground(MAP.ground === 'f' ? 'f' : 'c', px, py, x, y);
      ctx.fillStyle = '#141420'; ctx.fillRect(px, py + 3, TS, 11);
      ctx.fillStyle = '#9a6a3a'; ctx.fillRect(px, py + 4, TS, 9); ctx.fillStyle = '#c08a4a'; ctx.fillRect(px, py + 4, TS, 3);
      break;
    case 'o': ground('f', px, py, x, y); ctx.fillStyle = '#8a3a2a'; ctx.fillRect(px + 2, py + 4, 12, 9); ctx.fillStyle = '#c05a3a'; ctx.fillRect(px + 3, py + 5, 10, 7); break;
    case 'h': ground(MAP.ground || 'f', px, py, x, y);
      ctx.fillStyle = '#c8a040'; ctx.beginPath(); ctx.ellipse(px + 8, py + 10, 7, 5, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#e8c860'; for (let i = 0; i < 5; i++) ctx.fillRect(px + 3 + i * 2, py + 6 + (i % 2), 1, 4); break;
    case 'M': ground(MAP.ground || 'f', px, py, x, y);
      ctx.fillStyle = '#141420'; ctx.fillRect(px + 1, py + 6, 14, 8);
      ctx.fillStyle = '#7a5030'; ctx.fillRect(px + 2, py + 7, 12, 6); ctx.fillRect(px + 2, py + 13, 2, 3); ctx.fillRect(px + 12, py + 13, 2, 3);
      ctx.fillStyle = '#e8c860'; ctx.fillRect(px + 2, py + 6, 12, 2); ctx.fillRect(px + 3, py + 5, 2, 1); ctx.fillRect(px + 10, py + 5, 2, 1);
      break;
    case 'w': ground(base, px, py, x, y);
      ctx.fillStyle = '#141420'; ctx.beginPath(); ctx.ellipse(px + 8, py + 9, 7, 6, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#9a9488'; ctx.beginPath(); ctx.ellipse(px + 8, py + 9, 6, 5, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#1a3a6a'; ctx.beginPath(); ctx.ellipse(px + 8, py + 8, 4, 3, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#5a3a1a'; ctx.fillRect(px + 2, py + 1, 1, 8); ctx.fillRect(px + 13, py + 1, 1, 8); ctx.fillRect(px + 2, py + 1, 12, 1);
      break;
    case 'G': ground('m', px, py, x, y);
      ctx.fillStyle = '#141420'; ctx.fillRect(px + 3, py, 10, TS);
      ctx.fillStyle = '#f4ecd8'; ctx.fillRect(px + 4, py, 8, TS); ctx.fillStyle = '#d8ccb0'; ctx.fillRect(px + 9, py, 3, TS);
      ctx.fillStyle = '#d9a521'; ctx.fillRect(px + 3, py, 10, 2); ctx.fillRect(px + 3, py + 14, 10, 2);
      break;
    case 'x': ground(base, px, py, x, y);
      ctx.fillStyle = '#6a4a2a'; ctx.fillRect(px, py + 6, TS, 2); ctx.fillRect(px, py + 11, TS, 2); ctx.fillRect(px + 2, py + 4, 2, 11); ctx.fillRect(px + 12, py + 4, 2, 11);
      break;
    case 'L': ground(base, px, py, x, y);
      ctx.fillStyle = '#141420'; ctx.beginPath(); ctx.moveTo(px - 1, py + 15); ctx.lineTo(px + 8, py); ctx.lineTo(px + 17, py + 15); ctx.fill();
      ctx.fillStyle = '#b03a6a'; ctx.beginPath(); ctx.moveTo(px + 1, py + 14); ctx.lineTo(px + 8, py + 2); ctx.lineTo(px + 15, py + 14); ctx.fill();
      ctx.fillStyle = '#ffd24a'; ctx.fillRect(px + 2, py + 11, 12, 1); ctx.fillStyle = '#3a1a2a'; ctx.fillRect(px + 7, py + 8, 2, 6);
      break;
    case 'F': {
      ground(base, px, py, x, y);
      ctx.fillStyle = '#6a625a'; [[3, 12], [7, 13], [11, 12]].forEach(([a, b]) => ctx.fillRect(px + a, py + b, 3, 2));
      const fl = Math.sin(G.t * 12 + x) * 1.5;
      ctx.fillStyle = '#e8501a'; ctx.beginPath(); ctx.moveTo(px + 3, py + 13); ctx.lineTo(px + 8 + fl, py + 2); ctx.lineTo(px + 13, py + 13); ctx.fill();
      ctx.fillStyle = '#ffd24a'; ctx.beginPath(); ctx.moveTo(px + 6, py + 13); ctx.lineTo(px + 8 - fl, py + 6); ctx.lineTo(px + 10, py + 13); ctx.fill();
      break;
    }
    default: ctx.fillStyle = '#000'; ctx.fillRect(px, py, TS, TS);
  }
}
function drawChest(c, px, py) {
  const open = G.save.opened[c.id];
  ctx.fillStyle = '#141420'; ctx.fillRect(px + 2, py + 5, 12, 10);
  ctx.fillStyle = open ? '#4a2a10' : '#9a5a24'; ctx.fillRect(px + 3, py + 6, 10, 8);
  ctx.fillStyle = '#ffd24a'; ctx.fillRect(px + 3, py + 9, 10, 1); ctx.fillRect(px + 7, py + 8, 2, 3);
  if (open) { ctx.fillStyle = '#7a4a1a'; ctx.fillRect(px + 2, py + 2, 12, 4); }
}

function heroPos() {
  return [(P.moving ? P.fromX + (P.tx - P.fromX) * P.mt : P.x) * TS, (P.moving ? P.fromY + (P.ty - P.fromY) * P.mt : P.y) * TS];
}
const nightCv = document.createElement('canvas'); nightCv.width = W * SC; nightCv.height = H * SC;
const nctx = nightCv.getContext('2d'); nctx.scale(SC, SC);
function drawDark(level, lights) {
  nctx.globalCompositeOperation = 'source-over'; nctx.clearRect(0, 0, W, H);
  nctx.fillStyle = `rgba(4,6,30,${level})`; nctx.fillRect(0, 0, W, H);
  nctx.globalCompositeOperation = 'destination-out';
  for (const L of lights) {
    const g = nctx.createRadialGradient(L.x, L.y, 0, L.x, L.y, L.r);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.55, 'rgba(0,0,0,.75)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    nctx.fillStyle = g; nctx.fillRect(L.x - L.r, L.y - L.r, L.r * 2, L.r * 2);
  }
  ctx.drawImage(nightCv, 0, 0, W, H);
}
const GLOWY = new Set(['jesus', 'angel', 'baby', 'jesusKid']);
function drawMap() {
  const [rx, ry] = heroPos(), mw = MAP.w * TS, mh = MAP.h * TS;
  const camX = Math.round(mw <= W ? -(W - mw) / 2 : clamp(rx - 7 * TS, 0, mw - W));
  const camY = Math.round(mh <= H ? -(H - mh) / 2 : clamp(ry - 5 * TS, 0, mh - H));
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(-camX, -camY);
  const x0 = Math.floor(camX / TS), y0 = Math.floor(camY / TS);
  for (let y = Math.max(0, y0); y <= Math.min(MAP.h - 1, y0 + ROWS); y++)
    for (let x = Math.max(0, x0); x <= Math.min(MAP.w - 1, x0 + COLS); x++) drawTile(x, y);
  (MAP.chests || []).forEach(c => drawChest(c, c.x * TS, c.y * TS));
  if (MAP.drawUnder) MAP.drawUnder(ctx);
  // 人たち（したに いる 人を あとから かく）
  const ents = [];
  const bob = Math.floor(G.t * 2) % 2;
  for (const n of G.npcs) {
    if (!npcOn(n)) continue;
    const nx = (n.moving ? n.fx + (n.x - n.fx) * n.mt : n.x) * TS, ny = (n.moving ? n.fy + (n.y - n.fy) * n.mt : n.y) * TS;
    const st = n.moving ? Math.floor(G.t * 7) % 2 : (n.pal === 'jesus' || n.d.still ? 0 : bob);
    ents.push({ y: ny, f: () => drawPerson(nx, ny, n.dir, st, n.pal) });
  }
  const party = (G.save.party || []).concat((G.save.active || []).filter(id => G.save.team[id] && G.save.team[id].hp > 0 && DISCIPLES[id]).map(id => DISCIPLES[id].pal));
  party.forEach((pal, i) => {
    const a = P.trail[i] || { x: P.x, y: P.y, dir: P.dir }, b = P.trail[i + 1] || a;
    const k = P.moving ? P.mt : 1;
    const fx = (b.x + (a.x - b.x) * k) * TS, fy = (b.y + (a.y - b.y) * k) * TS;
    const dir = a.x > b.x ? 'right' : a.x < b.x ? 'left' : a.y < b.y ? 'up' : a.y > b.y ? 'down' : a.dir;
    ents.push({ y: fy - .5, f: () => drawPerson(fx, fy, dir, P.moving ? Math.floor(G.t * 7) % 2 : 0, pal) });
  });
  ents.push({ y: ry, f: () => drawPerson(rx, ry, P.dir, P.moving ? Math.floor(G.t * 7) % 2 : 0, 'hero') });
  ents.sort((a, b) => a.y - b.y).forEach(e => e.f());
  drawBook(Math.round(G.gx), Math.round(G.gy + Math.sin(G.t * 4) * 1.5));
  if (MAP.drawOver) MAP.drawOver(ctx);
  ctx.restore();
  const dark = typeof MAP.dark === 'function' ? MAP.dark(F()) : MAP.dark;
  if (dark) {
    const lights = [{ x: rx - camX + 8, y: ry - camY + 8, r: 46 }, { x: G.gx - camX + 3, y: G.gy - camY + 3, r: 22 }];
    for (const n of G.npcs) if (npcOn(n) && GLOWY.has(n.pal)) lights.push({ x: n.x * TS - camX + 8, y: n.y * TS - camY + 8, r: 56 });
    for (let y = Math.max(0, y0); y <= Math.min(MAP.h - 1, y0 + ROWS); y++)
      for (let x = Math.max(0, x0); x <= Math.min(MAP.w - 1, x0 + COLS); x++) if (tileAt(x, y) === 'F') lights.push({ x: x * TS - camX + 8, y: y * TS - camY + 8, r: 50 + Math.sin(G.t * 9) * 2 });
    (MAP.lights || []).forEach(l => lights.push({ x: l.x * TS - camX + 8, y: l.y * TS - camY + 8, r: l.r || 50 }));
    drawDark(dark, lights);
    if (MAP.drawSky) MAP.drawSky(ctx);
  }
}

/* ========== モヤモヤ（てき） ========== */
function makeEnemy(key) {
  const d = ENEMIES[key]; if (!d) throw new Error('enemy ' + key);
  const L = d.L;
  const hp = Math.round((6 + L * 6) * (d.hpMul || 1));
  return Object.assign({}, d, {
    key, hp, max: hp, atk: Math.round((2 + L * 2.2) * (d.atkMul || 1)), def: Math.round(L * 1.0 * (d.defMul || 1)),
    // けいけんちと お金は すこし ひかえめ（2026-12-12：けいけんち 0.8ばい・お金 0.75ばい）
    exp: Math.max(1, Math.round((2 + 1.3 * Math.pow(L, 1.7)) * (d.expMul || 1) * .8)), gold: Math.max(1, Math.round((2 + L * 1.5) * (d.goldMul || 1) * .75)),
    hit: 0, fade: 1, calm: 0, ph: Math.random() * 6,
  });
}
function rgbaA(hex) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},A)`; }
function flamePath(R, n, ext, t, ph) {
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = Math.PI / 2 + i * Math.PI / n, tip = i % 2 === 1, up = -Math.sin(a);
    const r = R * (tip ? 1 : .82);
    let x = Math.cos(a) * r, y = Math.sin(a) * r * .9;
    if (tip && up > -.3) { y -= ext * (.4 + up) * (1 + .25 * Math.sin(t * 5 + i * 1.7 + ph)); x *= 1 + .08 * up; }
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.closePath();
}
function enemyWing(sd, dk, md, t, sz) {
  const fl = Math.sin(t * 4) * .18;
  ctx.save(); ctx.scale(sd * sz, sz); ctx.translate(12, -6); ctx.rotate(-fl);
  const pts = [[0, 0], [30, -24], [42, -20], [36, -10], [46, -4], [36, 2], [40, 12], [24, 8], [4, 12]];
  ctx.fillStyle = dk; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.fill();
  ctx.strokeStyle = md; ctx.lineWidth = 1.5; ctx.beginPath();
  [[30, -24], [36, -10], [36, 2], [24, 8]].forEach(([x, y]) => { ctx.moveTo(2, 2); ctx.lineTo(x, y); }); ctx.stroke();
  ctx.restore();
}
/* ---------- ボスの すがた（form）：golem いわの きょじん／wraith おおきな ぼうれい／demon つばさの ある まもの ---------- */
function drawForm(E, t) {
  const [dk, md, lt] = E.col, O = '#08080e';
  const P = (pts, fill, line = 1.6) => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (line) { ctx.strokeStyle = O; ctx.lineWidth = line; ctx.lineJoin = 'round'; ctx.stroke(); } };
  const El = (x, y, rx, ry, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill(); };
  const line = (pts, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); };
  const eye = (x, y, w, h, col, slit) => { glow(x, y, w * 2.6, rgbaA(col), .75 + .2 * Math.sin(t * 6)); P([[x - w, y], [x, y - h], [x + w, y], [x, y + h]], col, 1); if (slit) { ctx.fillStyle = O; ctx.fillRect(x - .7, y - h + .5, 1.4, h * 2 - 1); } };
  if (E.form === 'golem') {
    ctx.save(); ctx.translate(0, -26); ctx.fillStyle = dk; flamePath(60, 9, 18, t, 0); ctx.fill(); ctx.restore();
    const pound = Math.max(0, Math.sin(t * 2.2)) * 7;
    [-1, 1].forEach(sd => {
      const ay = sd < 0 ? pound : 7 - pound;
      P([[sd * 32, -32], [sd * 58, -22], [sd * 66, 6 + ay], [sd * 50, 14 + ay], [sd * 40, -4]], md);
      P([[sd * 58, -22], [sd * 66, 6 + ay], [sd * 60, 4 + ay], [sd * 54, -16]], dk, 0);
      P([[sd * 44, 6 + ay], [sd * 70, 4 + ay], [sd * 76, 24 + ay], [sd * 68, 36 + ay], [sd * 46, 34 + ay], [sd * 40, 20 + ay]], dk);
      line([[sd * 50, 14 + ay], [sd * 56, 22 + ay], [sd * 52, 30 + ay]], lt, 1.4);
      [0, 1, 2].forEach(i => P([[sd * (48 + i * 8), 34 + ay], [sd * (52 + i * 8), 40 + ay], [sd * (56 + i * 8), 34 + ay]], '#d8d0c0', 1));
    });
    P([[-40, -36], [-18, -52], [18, -52], [40, -36], [48, 0], [36, 36], [-36, 36], [-48, 0]], md, 2);
    P([[-40, -36], [-18, -52], [-4, -42], [-18, -22], [-46, -12]], dk); P([[40, -36], [18, -52], [4, -42], [18, -22], [46, -12]], dk);
    P([[-46, 2], [-20, -14], [0, -6], [20, -14], [46, 2], [36, 34], [-36, 34]], dk);
    ctx.save(); ctx.shadowColor = lt; ctx.shadowBlur = 8;
    line([[-30, -30], [-22, -18], [-28, -6], [-18, 8]], lt, 1.6); line([[28, -32], [20, -20], [30, -4], [22, 14]], lt, 1.6);
    line([[-12, -4], [12, 22]], lt, 3); line([[12, -4], [-12, 22]], lt, 3);
    ctx.restore();
    P([[-17, -50], [-11, -66], [11, -66], [17, -50], [11, -40], [-11, -40]], dk, 2);
    [-1, 1].forEach(sd => P([[sd * 10, -62], [sd * 30, -84], [sd * 26, -70], [sd * 16, -56]], '#2a1a10'));
    P([[-15, -58], [15, -58], [13, -52], [-13, -52]], '#1a100a', 0);
    eye(-7, -52, 4.5, 2, '#ffe28a'); eye(7, -52, 4.5, 2, '#ffe28a');
    P([[-9, -46], [9, -46], [7, -42], [-7, -42]], O, 0);
    [-1, 1].forEach(sd => P([[sd * 8, -42], [sd * 6, -48], [sd * 4, -42]], '#f0ead8', 1));
  } else if (E.form === 'wraith') {
    glow(0, -14, 96, 'rgba(70,130,255,A)', .2);
    const hem = []; for (let i = 0; i <= 12; i++) { const x = 58 - i * 116 / 12; hem.push([x + Math.sin(t * 3 + i) * 3, 40 + (i % 2 ? -12 : 8) + Math.sin(t * 4 + i * 1.3) * 5]); }
    P([[0, -76], [26, -68], [42, -40], [52, -6], ...hem, [-52, -6], [-42, -40], [-26, -68]], dk, 2);
    P([[0, -66], [20, -58], [32, -34], [38, -2], [30, 26], [-30, 26], [-38, -2], [-32, -34], [-20, -58]], md, 0);
    [-1, 1].forEach(sd => {
      const r = Math.sin(t * 2 + sd) * 7, hx = sd * 80, hy = -26 + r;
      line([[sd * 30, -34], [sd * 58, -16 + r / 2], [hx, hy]], O, 8); line([[sd * 30, -34], [sd * 58, -16 + r / 2], [hx, hy]], md, 5);
      for (let i = 0; i < 4; i++) { const a = -1 + i * .55 + Math.sin(t * 5 + i) * .12; line([[hx, hy], [hx + sd * Math.cos(a) * 14, hy + Math.sin(a) * 14], [hx + sd * Math.cos(a + .5) * 20, hy + Math.sin(a + .5) * 20]], '#c8d8ff', 2); }
    });
    P([[0, -66], [17, -58], [23, -36], [15, -14], [0, -8], [-15, -14], [-23, -36], [-17, -58]], '#04050c', 0);
    eye(-9, -42, 5, 3.4, '#bff2ff'); eye(9, -42, 5, 3.4, '#bff2ff');
    const mo = 11 + Math.sin(t * 2.6) * 4;
    P([[-9, -30], [9, -30], [7, -30 + mo * 1.4], [0, -27 + mo * 1.9], [-7, -30 + mo * 1.4]], '#000', 1);
    ctx.fillStyle = '#e8f0ff'; for (let i = 0; i < 5; i++) { const x = -7 + i * 3.5; P([[x - 1.5, -30], [x + 1.5, -30], [x, -26]], '#e8f0ff', 0); P([[x - 1.5, -28 + mo * 1.5], [x + 1.5, -28 + mo * 1.5], [x, -32 + mo * 1.5]], '#e8f0ff', 0); }
    for (let i = 0; i < 6; i++) { const a = t * 1.2 + i * 1.05, x = Math.cos(a) * 84, y = Math.sin(a) * 22 - 20; glow(x, y, 10, 'rgba(140,220,255,A)', .65); El(x, y, 2.6, 2.6, '#e0f8ff'); }
  } else if (E.form === 'demon') {
    glow(0, -16, 104, 'rgba(60,255,90,A)', .14); glow(0, -28, 64, 'rgba(160,0,40,A)', .28);
    [-1, 1].forEach(sd => {
      const fl = Math.sin(t * 3) * .14;
      ctx.save(); ctx.scale(sd, 1); ctx.translate(16, -34); ctx.rotate(-fl);
      P([[0, 0], [38, -40], [74, -46], [100, -30], [86, -18], [94, -4], [74, 0], [78, 14], [56, 8], [46, 24], [24, 12]], dk, 2);
      line([[0, 0], [38, -40], [74, -46], [100, -30]], md, 3); line([[38, -40], [86, -18]], md, 2); line([[38, -40], [74, 0]], md, 2); line([[38, -40], [56, 8]], md, 2);
      P([[74, -46], [80, -56], [80, -44]], '#e8e0c8', 1);
      ctx.restore();
    });
    line([[16, 30], [50, 38], [70, 26], [78, 8]], O, 9); line([[16, 30], [50, 38], [70, 26], [78, 8]], md, 6); P([[74, 10], [84, -2], [82, 14]], lt, 1);
    P([[-30, -30], [30, -30], [40, 0], [28, 38], [-28, 38], [-40, 0]], md, 2);
    for (let i = 0; i < 4; i++) P([[-16 + i, -18 + i * 12], [16 - i, -18 + i * 12], [14 - i, -10 + i * 12], [-14 + i, -10 + i * 12]], tint(lt, -.35), 1);
    El(0, -8, 8, 10, '#200008'); El(0, -8, 6, 8, '#ff2a40'); ctx.fillStyle = O; ctx.fillRect(-1, -15, 2, 14); glow(0, -8, 16, 'rgba(255,40,70,A)', .6);
    [-1, 1].forEach(sd => {
      const w = Math.sin(t * 3 + sd) * 4;
      P([[sd * 28, -24], [sd * 54, -8 + w], [sd * 60, 10 + w], [sd * 46, 12 + w], [sd * 36, -4]], dk, 2);
      for (let i = 0; i < 3; i++) P([[sd * (44 + i * 6), 10 + w], [sd * (46 + i * 6), 26 + w - i * 2], [sd * (50 + i * 6), 10 + w]], '#f0f0d8', 1);
    });
    P([[-12, -28], [12, -28], [10, -46], [-10, -46]], md, 2);
    const jo = 5 + Math.sin(t * 2.2) * 3;
    P([[-23, -62], [-11, -74], [11, -74], [23, -62], [21, -50], [13, -44], [-13, -44], [-21, -50]], md, 2);
    P([[-14, -48], [14, -48], [11, -40 + jo], [-11, -40 + jo]], '#1a0006', 1.5);
    for (let i = 0; i < 4; i++) { const x = -10 + i * 6.6; P([[x - 1.6, -48], [x + 1.6, -48], [x, -43]], '#f8f4e0', .8); P([[x - 1.4, -41 + jo], [x + 1.4, -41 + jo], [x, -45 + jo]], '#f8f4e0', .8); }
    glow(0, -42 + jo / 2, 12, 'rgba(120,255,100,A)', .6);
    [-1, 1].forEach(sd => { P([[sd * 16, -68], [sd * 44, -96], [sd * 36, -96], [sd * 12, -74]], '#1e1e12', 1.5); P([[sd * 20, -62], [sd * 36, -74], [sd * 22, -68]], '#1e1e12', 1); });
    P([[-14, -72], [-15, -84], [-9, -78], [-4, -90], [0, -80], [4, -90], [9, -78], [15, -84], [14, -72]], '#ffd24a', 1.5);
    El(0, -79, 2, 2.4, '#e83a5a'); El(-9, -76, 1.4, 1.4, '#3ad0ff'); El(9, -76, 1.4, 1.4, '#3ad0ff');
    eye(-10, -58, 5.5, 2.6, '#ff3040', true); eye(10, -58, 5.5, 2.6, '#ff3040', true); eye(0, -66, 2.2, 3.6, '#b0ff7a', true);
    for (let i = 0; i < 12; i++) { const p = (t * .7 + i / 12) % 1, x = Math.sin(i * 2.1 + t) * 44; ctx.fillStyle = `rgba(150,255,120,${1 - p})`; ctx.fillRect(x, 34 - p * 120, 2.5, 2.5); }
  } else if (E.form === 'serpent') { // まどわしの へび（パンと きんかを まわりに うかべて さそう）
    glow(0, -20, 110, 'rgba(150,60,255,A)', .18); glow(0, -60, 64, 'rgba(255,200,60,A)', .1);
    for (let i = 0; i < 6; i++) { const a = t * .9 + i * 1.047, x = Math.cos(a) * 88, y = Math.sin(a) * 18 - 30; if (y < -30) orb(x, y, i); }
    [[0, 30, 64, 14], [4, 16, 52, 12], [-2, 4, 40, 10]].forEach(([x, y, rx, ry], i) => {
      ctx.save(); ctx.translate(x, y);
      ctx.lineWidth = 15; ctx.strokeStyle = O; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, 7); ctx.stroke();
      ctx.lineWidth = 11; ctx.strokeStyle = i % 2 ? dk : md; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, 7); ctx.stroke();
      ctx.lineWidth = 2.2; ctx.strokeStyle = lt; ctx.setLineDash([3, 5]); ctx.lineDashOffset = -t * 8; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry + 2, 0, .3, Math.PI - .3); ctx.stroke(); ctx.setLineDash([]);
      ctx.restore();
    });
    const sw = Math.sin(t * 1.6) * 8, hx = sw, hy = -66;
    const neck = [[0, 0], [sw * .4 + 10, -18], [sw * .8 - 6, -38], [hx, -56]];
    line(neck, O, 17); line(neck, md, 12); line(neck.map(([x, y]) => [x + 2, y]), tint(lt, -.3), 4);
    P([[hx, hy - 30], [hx + 28, hy - 14], [hx + 32, hy + 8], [hx + 15, hy + 24], [hx - 15, hy + 24], [hx - 32, hy + 8], [hx - 28, hy - 14]], dk, 2);
    [-1, 1].forEach(sd => { El(hx + sd * 17, hy + 4, 5.5, 7.5, md); El(hx + sd * 17, hy + 4, 3, 4, lt); El(hx + sd * 17, hy + 4, 1.2, 2.4, O); });
    [-1, 1].forEach(sd => P([[hx + sd * 7, hy - 16], [hx + sd * 24, hy - 42], [hx + sd * 20, hy - 22], [hx + sd * 13, hy - 12]], '#1a1420', 1.5));
    P([[hx, hy - 22], [hx + 12, hy - 10], [hx + 10, hy + 8], [hx, hy + 15], [hx - 10, hy + 8], [hx - 12, hy - 10]], md, 2);
    P([[hx, hy - 20], [hx + 6, hy - 12], [hx, hy - 6], [hx - 6, hy - 12]], tint(lt, -.2), 0);
    eye(hx - 6, hy - 5, 4.6, 2.4, '#ffd040', true); eye(hx + 6, hy - 5, 4.6, 2.4, '#ffd040', true);
    P([[hx - 7, hy + 6], [hx + 7, hy + 6], [hx, hy + 12]], '#1a0008', 1);
    [-1, 1].forEach(sd => P([[hx + sd * 1.2, hy + 6], [hx + sd * 3, hy + 11], [hx + sd * 4.8, hy + 6]], '#f8f4e0', .6));
    if (Math.sin(t * 5) > .1) { line([[hx, hy + 12], [hx, hy + 22], [hx - 3.5, hy + 27]], '#ff3050', 1.6); line([[hx, hy + 22], [hx + 3.5, hy + 27]], '#ff3050', 1.6); }
    for (let i = 0; i < 6; i++) { const a = t * .9 + i * 1.047, x = Math.cos(a) * 88, y = Math.sin(a) * 18 - 30; if (y >= -30) orb(x, y, i); }
  } else if (E.form === 'whirl') { // あらしの 大うず（うずまく 水の はしらと あらしの くも）
    glow(0, -20, 120, 'rgba(80,160,255,A)', .16);
    for (let i = 0; i < 5; i++) { // 下の うず
      const rx = 92 - i * 16, ry = 16 - i * 2.5, y = 36 - i * 3;
      ctx.lineWidth = 7 - i; ctx.strokeStyle = O; ctx.beginPath(); ctx.ellipse(0, y, rx, ry, 0, 0, 7); ctx.stroke();
      ctx.lineWidth = 5 - i * .7; ctx.strokeStyle = i % 2 ? dk : md; ctx.setLineDash([18 - i * 2, 7]); ctx.lineDashOffset = -t * (30 + i * 14);
      ctx.beginPath(); ctx.ellipse(0, y, rx, ry, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    }
    const sx = y => Math.sin(t * 2 + y * .07) * (5 + (30 - y) * .06), wd = y => 13 + (22 - y) * .4;
    const arm = sd => { const w = Math.sin(t * 2.4 + sd) * 10, pts = [[sd * 20, -18], [sd * 44, -30 + w], [sd * 62, -10 + w], [sd * 56, 6 + w * .5], [sd * 46, -4 + w]]; line(pts, O, 12); line(pts, md, 8); line(pts.map(([x, y]) => [x, y - 2]), lt, 2); [0, 1, 2].forEach(k => El(sd * (56 + k * 4), 6 + w * .5 - k * 4, 2.2, 2.2, '#f4fbff')); };
    arm(-1); arm(1);
    ctx.beginPath(); // みずの はしら
    for (let y = 24; y >= -52; y -= 4) ctx.lineTo(sx(y) - wd(y), y);
    for (let y = -52; y <= 24; y += 4) ctx.lineTo(sx(y) + wd(y), y);
    ctx.closePath();
    const fg = ctx.createLinearGradient(-40, 0, 40, 0); fg.addColorStop(0, dk); fg.addColorStop(.35, lt); fg.addColorStop(.6, md); fg.addColorStop(1, dk);
    ctx.fillStyle = fg; ctx.fill(); ctx.strokeStyle = O; ctx.lineWidth = 2; ctx.stroke();
    for (let j = 0; j < 6; j++) { // のぼって いく しま もよう
      const y = 22 - ((t * 26 + j * 13) % 76), w = wd(y);
      ctx.strokeStyle = `rgba(240,250,255,${.55 * Math.sin(((22 - y) / 76) * Math.PI)})`; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(sx(y), y, w * .92, 3.5, 0, .15, Math.PI - .15); ctx.stroke();
    }
    const cy = -66; // あらしの くも（あたま）
    [[-34, 4, 15], [-18, -8, 19], [2, -12, 21], [22, -6, 18], [36, 4, 14], [-8, 6, 17], [16, 6, 16]].forEach(([x, y, r]) => El(x, cy + y, r + 1.8, r * .8 + 1.8, O));
    [[-34, 4, 15], [-18, -8, 19], [2, -12, 21], [22, -6, 18], [36, 4, 14], [-8, 6, 17], [16, 6, 16]].forEach(([x, y, r], i) => El(x + Math.sin(t + i) * 1.2, cy + y, r, r * .8, i % 2 ? dk : '#2a3448'));
    [[-18, -14, 12], [4, -18, 13], [24, -11, 10]].forEach(([x, y, r]) => { ctx.strokeStyle = 'rgba(160,190,230,.45)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, cy + y + 4, r, r * .6, 0, Math.PI * 1.1, Math.PI * 1.8); ctx.stroke(); });
    eye(-12, cy + 2, 6, 3, '#ffe85a', true); eye(12, cy + 2, 6, 3, '#ffe85a', true);
    [-1, 1].forEach(sd => line([[sd * 4, cy - 6], [sd * 19, cy - 4]], O, 2.4));
    P([[-14, cy + 11], [-7, cy + 15], [0, cy + 11], [7, cy + 15], [14, cy + 11], [9, cy + 19], [-9, cy + 19]], '#0a0e18', 1.2);
    if ((t * 1.3) % 2.2 < .22) { // いなずま
      const sd = Math.floor(t * 1.3 / 2.2) % 2 ? 1 : -1;
      glow(sd * 40, cy + 20, 40, 'rgba(220,230,255,A)', .5);
      line([[sd * 30, cy + 12], [sd * 40, cy + 26], [sd * 33, cy + 30], [sd * 48, cy + 50]], '#fffbe0', 2.4);
    }
    for (let i = 0; i < 14; i++) { const p = (t * .8 + i / 14) % 1, a = i * 2.3 + t * 2, r = 30 + p * 60; ctx.fillStyle = `rgba(220,240,255,${1 - p})`; ctx.fillRect(Math.cos(a) * r, 30 - p * 50 + Math.sin(a) * 8, 2.2, 2.2); }
  }
  function orb(x, y, i) { // まどわしの パンと きんか
    glow(x, y, 13, 'rgba(255,210,80,A)', .5);
    if (i % 2) { El(x, y, 5.5, 3.6, '#7a4a1a'); El(x, y - .6, 4.8, 2.8, '#c88a3a'); El(x - 1, y - 1.4, 2.4, 1, '#f0c070'); }
    else { El(x, y, 4, 4, '#8a6010'); El(x, y, 3.2, 3.2, '#ffd24a'); El(x - .8, y - .8, 1.2, 1.2, '#fff6c0'); }
  }
}
/* 2しょうからの ざこモヤモヤ。てきの データに look を かくと この え に なる
   look：cloud（くも）thorn（いばら）jar（つぼ）mask（かめん）mist（きり）gem（ほうせき）
   acc：drip（どくの しずく）drool（よだれ）crown（かんむり）dots（ささやき）q（はてな） */
function drawMob(E, cx, by, zs) {
  const [dk, md, lt] = E.col, t = G.t + (E.ph || 0), O = '#08080e', acc = E.acc;
  const path = pts => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); };
  const P = (pts, fill, lw = 1.4) => { path(pts); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (lw) { ctx.strokeStyle = O; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); } };
  const C = (x, y, r, fill, lw = 1.4) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (lw) { ctx.strokeStyle = O; ctx.lineWidth = lw; ctx.stroke(); } };
  const El = (x, y, rx, ry, fill, lw = 0, rot = 0) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, 7); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (lw) { ctx.strokeStyle = O; ctx.lineWidth = lw; ctx.stroke(); } };
  const L = (pts, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); };
  const grad = (y0, y1, a, b, c) => { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(.5, b); g.addColorStop(1, c); return g; };
  const look = Math.sin(t * 1.7) * 1.4;
  // め：kind ＝ worry（しんぱい）angry（おこり）smug（えらそう）sleepy（ねむい）hollow（うつろ）
  const eyes = (y, gap, kind, r = 4.6) => [-1, 1].forEach(sd => {
    const x = sd * gap;
    if (kind === 'hollow') { El(x, y, r * .9, r * 1.2, O); glow(x, y + 1, r * 2, rgbaA(lt), .6 + .3 * Math.sin(t * 4)); El(x + look * .5, y + 1, 1.4, 1.8, lt); return; }
    if (kind === 'angry') {
      P([[x + sd * r * 1.4, y - r * 1.1], [x - sd * r * 1.1, y - r * .1], [x - sd * r * .9, y + r * .9], [x + sd * r * 1.1, y + r * .7]], "#fff26a", 1.3);
      ctx.fillStyle = O; ctx.fillRect(x + look - 1, y - 1, 2, 3.5); return;
    }
    El(x, y, r, r * 1.15, '#fff', 1.3);
    El(x + look, y + .8, r * .45, r * .6, O);
    ctx.fillStyle = '#fff'; ctx.fillRect(x + look - .8, y - .6, 1.2, 1.2);
    if (kind === 'smug' || kind === 'sleepy') { ctx.fillStyle = md; ctx.beginPath(); ctx.ellipse(x, y, r + .7, r * 1.15 + .7, 0, Math.PI, 0); ctx.fill(); L([[x - r - .5, y + (kind === 'sleepy' ? 1 : -.5)], [x + r + .5, y + (kind === 'sleepy' ? 1 : -.5)]], O, 1.4); }
    if (kind === 'worry') L([[x - sd * r * .2, y - r * 1.9], [x + sd * r * 1.3, y - r * 1.3]], O, 1.6);
  });
  const sc = zs * (.6 + .4 * Math.max(0, E.fade));
  ctx.save(); ctx.globalAlpha = Math.max(0, E.fade);
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(cx, 108 + by * .4, 26 * sc, 4.5 * Math.min(1, sc), 0, 0, 7); ctx.fill();
  ctx.translate(cx, 108 - 34 * zs + by + Math.sin(t * 2.4) * 2.5); ctx.scale(sc, sc);
  glow(0, 0, 44, rgbaA(lt), .2 + .07 * Math.sin(t * 3));

  if (E.look === 'cloud') { // しんぱいの くも
    for (let i = 0; i < 5; i++) { const y = 18 + ((t * 26 + i * 9) % 18); ctx.fillStyle = rgbaA(lt).replace('A', 1 - (y - 18) / 18); ctx.beginPath(); ctx.moveTo(-14 + i * 7, y - 3); ctx.quadraticCurveTo(-11.5 + i * 7, y + 2, -14 + i * 7, y + 2.5); ctx.quadraticCurveTo(-16.5 + i * 7, y + 2, -14 + i * 7, y - 3); ctx.fill(); }
    if ((t * .8) % 3 < .14) L([[6, 14], [2, 22], [8, 23], [3, 34]], '#fff27a', 2.2);
    const puffs = [[-17, 4, 11], [-7, -7, 14], [8, -9, 13], [19, 1, 10], [1, 5, 14], [-11, 10, 10], [13, 10, 10]];
    puffs.forEach(([x, y, r], i) => C(x + Math.sin(t * 2 + i) * .8, y, r + 1.5, O, 0));
    const g = grad(-24, 22, lt, md, dk);
    puffs.forEach(([x, y, r], i) => C(x + Math.sin(t * 2 + i) * .8, y, r, g, 0));
    puffs.slice(0, 4).forEach(([x, y, r], i) => { ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(x + Math.sin(t * 2 + i) * .8, y, r - 3, Math.PI * 1.15, Math.PI * 1.55); ctx.stroke(); });
    ctx.save(); ctx.translate(15, -25); ctx.rotate(t * 3); ctx.strokeStyle = lt; ctx.lineWidth = 1.2; ctx.beginPath(); for (let a = 0; a < 12; a += .3) { const r = a * .55; a ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(0, 0); } ctx.stroke(); ctx.restore();
    eyes(-1, 8, 'worry');
    L([[-6, 9], [-3, 7.5], [0, 9], [3, 7.5], [6, 9]], O, 1.5);
    El(-14, 4, 2.6, 1.4, 'rgba(255,140,160,.5)'); El(14, 4, 2.6, 1.4, 'rgba(255,140,160,.5)');
  } else if (E.look === 'thorn') { // いばらの かたまり
    for (let i = 0; i < 3; i++) { const a = i * 2.1 + .5, sw = Math.sin(t * 2 + i) * 4; const x1 = Math.cos(a) * 20, y1 = Math.sin(a) * 18;
      L([[x1, y1], [x1 * 1.5 + sw, y1 * 1.4], [x1 * 1.9, y1 * 1.3 + sw]], dk, 2.4); El(x1 * 1.6 + sw, y1 * 1.4 - 2, 3, 1.6, '#5a8a3a', 1, a); }
    const n = 14, rot = Math.sin(t * .8) * .15;
    const star = (ro, ri) => Array.from({ length: n * 2 }, (_, i) => { const a = rot + i * Math.PI / n, r = i % 2 ? ri : ro + Math.sin(t * 3 + i) * 1.2; return [Math.cos(a) * r, Math.sin(a) * r * .95]; });
    P(star(27, 17), dk, 1.6);
    P(star(22, 15), md, 0);
    const g = ctx.createRadialGradient(-5, -6, 2, 0, 0, 18); g.addColorStop(0, lt); g.addColorStop(1, rgbaA(md).replace('A', 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 17, 0, 7); ctx.fill();
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + 1, r = 9; L([[Math.cos(a) * r, Math.sin(a) * r], [Math.cos(a + .4) * (r + 5), Math.sin(a + .4) * (r + 5)]], dk, 1.2); }
    eyes(-3, 8, 'angry');
    P([[-9, 6], [9, 6], [6, 12], [-6, 12]], O, 0);
    ctx.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { const x = -7 + i * 4.5; P([[x, 6], [x + 3, 6], [x + 1.5, 9]], '#fff', 0); }
    if (acc === 'drip') for (let i = 0; i < 3; i++) { const x = -10 + i * 10, p = (t * .7 + i * .33) % 1, y = 24 + p * 12; ctx.globalAlpha = Math.max(0, E.fade) * (1 - p); El(x, y, 2, 3, '#b04ad0'); ctx.globalAlpha = Math.max(0, E.fade); }
  } else if (E.look === 'jar') { // ひびの はいった つぼ
    El(-10, 31, 6, 3, dk, 1.2); El(10, 31, 6, 3, dk, 1.2);
    ctx.beginPath(); ctx.moveTo(-10, -22); ctx.quadraticCurveTo(-30, -4, -22, 16); ctx.quadraticCurveTo(-16, 31, 0, 31); ctx.quadraticCurveTo(16, 31, 22, 16); ctx.quadraticCurveTo(30, -4, 10, -22); ctx.closePath();
    const g = ctx.createLinearGradient(-24, 0, 24, 0); g.addColorStop(0, md); g.addColorStop(.3, lt); g.addColorStop(1, dk);
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = O; ctx.lineWidth = 1.6; ctx.stroke();
    L([[-24, 18], [-16, 15], [-8, 19], [0, 15], [8, 19], [16, 15], [24, 18]], dk, 1.6);
    El(0, -23, 12, 4, dk, 1.4); El(0, -23, 9, 2.4, '#1a0a04');
    L([[12, -14], [6, -4], [13, 5], [8, 14]], O, 1.2);
    for (let i = 0; i < 4; i++) { const p = (t * .9 + i / 4) % 1; ctx.fillStyle = rgbaA(lt).replace('A', 1 - p); ctx.fillRect(8 + Math.sin(i) * 1.5, 14 + p * 18, 1.6, 1.6); }
    if (acc !== 'drool') for (let i = 0; i < 3; i++) { const x = -8 + i * 8; L(Array.from({ length: 6 }, (_, k) => [x + Math.sin(t * 4 + k + i) * 1.5, -30 - k * 3]), rgbaA(lt).replace('A', .5), 1); }
    eyes(-6, 8, acc === 'drool' ? 'normal' : 'sleepy', 4.2);
    if (acc === 'drool') {
      El(0, 9, 9, 6, O); El(0, 12, 5, 2.5, '#e05a6a');
      [-1, 1].forEach(sd => P([[sd * 6, 4.5], [sd * 3, 4.5], [sd * 4.5, 7.5]], '#fff', 0));
      const p = (t * .8) % 1; El(6, 15 + p * 8, 1.6, 2.4, 'rgba(180,230,255,.9)');
      [0, 1, 2].forEach(i => { ctx.strokeStyle = rgbaA(lt).replace('A', .6); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(0, 2, 26 + i * 3 + (t * 10) % 3, -.5, .5); ctx.stroke(); });
    } else {
      El(0, 9, 5, 4 + Math.abs(Math.sin(t * 5)) * 1.2, O); El(0, 12.5, 3, 2.2, '#e05a6a');
    }
  } else if (E.look === 'mask') { // えらそうな かめん
    [-1, 1].forEach(sd => { const w = Math.sin(t * 3 + sd) * 4; ctx.fillStyle = dk; ctx.beginPath(); ctx.moveTo(sd * 14, 16); ctx.quadraticCurveTo(sd * 24, 28 + w, sd * 20, 40); ctx.quadraticCurveTo(sd * 14, 30, sd * 8, 20); ctx.fill(); });
    [-1, 0, 1].forEach(i => { const sw = Math.sin(t * 2.5 + i) * 3; ctx.save(); ctx.translate(i * 7, -20); ctx.rotate(i * .35 + sw * .03); El(0, -12, 4, 13, i ? md : lt, 1.2); L([[0, -24], [0, 0]], dk, .8); ctx.restore(); });
    ctx.beginPath(); ctx.moveTo(0, -24); ctx.bezierCurveTo(24, -24, 24, 6, 12, 18); ctx.quadraticCurveTo(0, 28, -12, 18); ctx.bezierCurveTo(-24, 6, -24, -24, 0, -24); ctx.closePath();
    ctx.fillStyle = grad(-24, 24, lt, md, dk); ctx.fill(); ctx.strokeStyle = O; ctx.lineWidth = 1.6; ctx.stroke();
    [-1, 1].forEach(sd => { ctx.strokeStyle = dk; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(sd * 12, 6, 3.5, 0, Math.PI * 1.6); ctx.stroke(); });
    [-1, 1].forEach(sd => { P([[sd * 3, -5], [sd * 13, -7], [sd * 11, -2], [sd * 4, -2]], O, 0); El(sd * 8 + look * .4, -4, 1.6, 1.2, lt); L([[sd * 2, -10], [sd * 14, -13]], O, 1.8); });
    P([[0, -3], [3, 4], [-1, 5]], md, 1);
    L([[-6, 12], [0, 13], [7, 9]], O, 1.8);
    for (let i = 0; i < 4; i++) { const a = t * 1.2 + i * Math.PI / 2, x = Math.cos(a) * 30, y = Math.sin(a) * 12 - 4, s = 2 + Math.sin(t * 5 + i); ctx.fillStyle = '#fff6c0'; ctx.fillRect(x - s / 2, y - .5, s, 1); ctx.fillRect(x - .5, y - s / 2, 1, s); }
    if (acc === 'crown') { P([[-12, -22], [-14, -33], [-7, -27], [0, -37], [7, -27], [14, -33], [12, -22]], '#ffd24a', 1.3); El(0, -28, 1.8, 1.8, '#e83a5a'); }
  } else if (E.look === 'mist') { // ささやく きり
    ctx.fillStyle = rgbaA(md).replace('A', .8); ctx.beginPath(); ctx.moveTo(-12, 12);
    ctx.bezierCurveTo(-14, 30, 10 + Math.sin(t * 2) * 6, 26, 6 + Math.sin(t * 2) * 8, 40); ctx.bezierCurveTo(16, 30, 18, 20, 12, 12); ctx.fill();
    [-1, 1].forEach(sd => { const w = Math.sin(t * 3 + sd * 2) * 4; ctx.fillStyle = rgbaA(md).replace('A', .85); ctx.beginPath(); ctx.moveTo(sd * 14, 0); ctx.quadraticCurveTo(sd * 28, -4 + w, sd * 32, 8 + w); ctx.quadraticCurveTo(sd * 24, 6, sd * 14, 10); ctx.fill();
      [0, 1, 2].forEach(k => El(sd * (30 + k * 2), 6 + w + k * 2, 1.5, 3, md, 0, sd * .5)); });
    ctx.beginPath(); for (let i = 0; i <= 24; i++) { const a = Math.PI + i / 24 * Math.PI, r = 20 + Math.sin(i * 1.7 + t * 3) * 1.5; const x = Math.cos(a) * r, y = Math.sin(a) * 22 - 2; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    for (let i = 0; i <= 10; i++) { const x = 20 - i * 4, y = 12 + Math.sin(i * 1.3 + t * 4) * 3; ctx.lineTo(x, y); }
    ctx.closePath(); ctx.fillStyle = grad(-24, 14, lt, md, rgbaA(md).replace('A', .6)); ctx.fill(); ctx.strokeStyle = rgbaA(dk).replace('A', .9); ctx.lineWidth = 1.3; ctx.stroke();
    eyes(-6, 7, 'hollow', 4);
    if (acc === 'dots') { El(0, 6, 2.2, 1.6, O); const p = (t * .6) % 1; ctx.globalAlpha = Math.max(0, E.fade) * (1 - p); ctx.fillStyle = lt; [0, 1, 2].forEach(i => C(16 + i * 4 + p * 8, -2 - p * 10, 1.2, lt, 0)); ctx.globalAlpha = Math.max(0, E.fade); }
    else { El(0, 7, 3, 2.4 + Math.sin(t * 3), O); ctx.fillStyle = lt; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center'; for (let i = 0; i < 3; i++) { const a = t * 1.5 + i * 2.1; ctx.globalAlpha = Math.max(0, E.fade) * (.5 + .5 * Math.sin(a * 2)); ctx.fillText('?', Math.cos(a) * 30, Math.sin(a) * 10 - 18); } ctx.globalAlpha = Math.max(0, E.fade); ctx.textAlign = 'left'; }
  } else if (E.look === 'gem') { // めずらしい きんぴか
    for (let i = 0; i < 8; i++) { const a = t * 1.5 + i * Math.PI / 4, r = 30 + Math.sin(t * 4 + i) * 4; const x = Math.cos(a) * r, y = Math.sin(a) * r * .7, s = 2 + Math.abs(Math.sin(t * 6 + i)) * 2.5; ctx.fillStyle = `hsl(${(i * 45 + t * 120) % 360},90%,75%)`; ctx.fillRect(x - s / 2, y - .6, s, 1.2); ctx.fillRect(x - .6, y - s / 2, 1.2, s); }
    [-1, 1].forEach(sd => { const f = Math.sin(t * 9) * .35; ctx.save(); ctx.translate(sd * 16, -6); ctx.rotate(sd * (-.3 + f)); [0, 1, 2].forEach(k => El(sd * (6 + k * 5), -k * 2, 6 - k, 2.4, '#fffbe8', 1, sd * .3)); ctx.restore(); });
    const top = [[-18, -8], [-10, -20], [10, -20], [18, -8]], bot = [0, 26];
    P([...top, bot], null, 0);
    const g = ctx.createLinearGradient(-18, -20, 18, 26); g.addColorStop(0, '#fff6b0'); g.addColorStop(.4, '#ffd24a'); g.addColorStop(1, '#b07a10');
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = O; ctx.lineWidth = 1.6; ctx.stroke();
    L([[-18, -8], [18, -8]], '#8a5a08', 1); L([[-10, -20], [-6, -8], [0, 26]], '#c8901a', .9); L([[10, -20], [6, -8], [0, 26]], '#c8901a', .9); L([[-6, -8], [0, -20], [6, -8]], '#fff8d0', .9);
    const sh = (t * .5) % 1.6; if (sh < 1) { ctx.save(); path([...top, bot]); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.moveTo(-26 + sh * 52, -22); ctx.lineTo(-20 + sh * 52, -22); ctx.lineTo(-30 + sh * 52, 28); ctx.lineTo(-36 + sh * 52, 28); ctx.fill(); ctx.restore(); }
    [-1, 1].forEach(sd => { El(sd * 6, 0, 2.4, 3, O); ctx.fillStyle = '#fff'; ctx.fillRect(sd * 6 - 1.2, -1.8, 1.2, 1.2); });
    L([[-4, 7], [0, 9], [4, 7]], O, 1.4);
  } else if (E.look === 'wave') { // ざわざわ なみ（3しょう）
    for (let i = 0; i < 6; i++) { const p = (t * .8 + i / 6) % 1; C(-18 + i * 8 + Math.sin(t * 3 + i) * 2, -24 - p * 16, 2.2 * (1 - p) + .5, rgbaA('#f4fbff').replace('A', 1 - p), 0); }
    ctx.beginPath();
    ctx.moveTo(-30, 28); ctx.quadraticCurveTo(-34, -4, -14, -20); ctx.quadraticCurveTo(4, -32, 22, -22);
    ctx.quadraticCurveTo(32, -14, 26, -4); ctx.quadraticCurveTo(20, 2, 14, -4); ctx.quadraticCurveTo(10, -12, 18, -14);
    ctx.quadraticCurveTo(8, -18, 6, -6); ctx.quadraticCurveTo(8, 12, 30, 28); ctx.closePath();
    ctx.fillStyle = grad(-30, 28, lt, md, dk); ctx.fill(); ctx.strokeStyle = O; ctx.lineWidth = 1.6; ctx.stroke();
    [[-16, -18], [-8, -24], [0, -27], [8, -27], [16, -24], [23, -19]].forEach(([x, y], i) => C(x, y + Math.sin(t * 4 + i) * .8, 3.2, '#f4fbff', 1));
    for (let i = 0; i < 3; i++) { const y = 12 + i * 6; L(Array.from({ length: 8 }, (_, k) => [-26 + k * 7.5, y + Math.sin(t * 3 + k + i) * 1.4]), rgbaA('#ffffff').replace('A', .4), 1.2); }
    eyes(-4, 7, acc === 'storm' ? 'angry' : 'worry', 4.4);
    if (acc === 'storm') { P([[-8, 7], [8, 7], [5, 12], [-5, 12]], O, 0); [-5, -1, 3].forEach(x => P([[x, 7], [x + 2.5, 7], [x + 1.2, 9.5]], '#fff', 0)); if ((t * .9) % 2.4 < .16) L([[22, -30], [17, -18], [23, -16], [16, -2]], '#fff27a', 2); }
    else L([[-6, 10], [-3, 8.5], [0, 10], [3, 8.5], [6, 10]], O, 1.5);
  } else if (E.look === 'shell') { // とじこもり かい（3しょう）
    const g = 3 + Math.max(0, Math.sin(t * 1.4)) * 9;
    El(0, 2 - g / 2, 23, g / 2 + 2, '#140a14');
    if (g > 5) { [-1, 1].forEach(sd => { El(sd * 7, 2 - g / 2, 2.6, Math.min(3, g / 3), lt); El(sd * 7 + look * .4, 2 - g / 2, 1, 1.4, O); }); }
    if (acc === 'pearl' && g > 7) { glow(0, 2 - g / 2 + 2, 10, 'rgba(255,250,240,A)', .7); C(0, 2 - g / 2 + 2, 3, '#fffaf0', .8); }
    const fan = (dy, up) => {
      const s = up ? -1 : 1;
      ctx.beginPath(); ctx.moveTo(-27, dy);
      for (let i = 0; i <= 12; i++) { const a = Math.PI - i / 12 * Math.PI, r = 27 + (i % 2) * 1.6; ctx.lineTo(Math.cos(a) * r, dy + s * Math.sin(a) * (up ? 26 : 22)); }
      ctx.closePath(); ctx.fillStyle = up ? grad(dy - 26, dy, lt, md, dk) : grad(dy, dy + 22, md, dk, dk); ctx.fill(); ctx.strokeStyle = O; ctx.lineWidth = 1.6; ctx.stroke();
      for (let i = 1; i < 6; i++) { const a = Math.PI - i / 6 * Math.PI; L([[0, dy + s * 3], [Math.cos(a) * 24, dy + s * Math.sin(a) * (up ? 23 : 19)]], rgbaA(up ? dk : '#000000').replace('A', .45), 1.1); }
    };
    fan(2, false); fan(2 - g, true);
    if (!(g > 5)) { L([[-10, -6 - g], [-4, -8 - g]], O, 1.4); L([[10, -6 - g], [4, -8 - g]], O, 1.4); }
  }
  ctx.restore();
}
/* 中ボス・ボスの え（つくった 人から もらった え。img/bosses/○○.jpg）
   てきの データに img: 'rahab' の ように かくと、キャンバスでは なく え を かさねて 見せる（syncFoeImgs）。
   つかう え の いちらんは 計画.md の「ボスの え」。 */
const foeLayer = $('foeLayer'), FOE_IMG = new Map();
function syncFoeImgs() {
  if (!foeLayer) return;
  const list = G.scene === 'battle' ? ((G.foes && G.foes.length) ? G.foes : (G.enemy ? [G.enemy] : [])) : [];
  const want = list.filter(e => e.img && (e.hp > 0 || e.fade > 0));
  for (const [e, el] of FOE_IMG) if (!want.includes(e)) { el.remove(); FOE_IMG.delete(e); }
  // 下の まど（ことば・コマンド）に かくれない ように、まどの 上の 見える ところに あわせて 大きく する
  if (want.length) {
    const lay = foeLayer.getBoundingClientRect();
    let top = lay.bottom;
    [msgEl, menuEl].forEach(w => { if (w && !w.classList.contains('hidden')) top = Math.min(top, w.getBoundingClientRect().top); });
    const avail = lay.height ? Math.max(40, Math.min(100, (top - lay.top) / lay.height * 100)) : 62;
    const feet = 2 + Math.min(86, Math.max(66, avail * 1.3)); // うえは 2%。大きく 見せ、あしもとは まどの うしろに すこし かくれても よい
    G.foeFeet = G.foeFeet ? G.foeFeet + (feet - G.foeFeet) * .2 : feet; // まどが かわっても なめらかに
  }
  const FEET = G.foeFeet || 68, FH = FEET - 2;
  want.forEach(e => {
    let el = FOE_IMG.get(e);
    if (!el) { el = new Image(); el.className = 'foeimg'; el.alt = ''; el.src = `img/bosses/${e.img}.jpg`; foeLayer.appendChild(el); FOE_IMG.set(e, el); }
    const cx = e.bx != null ? e.bx : W / 2;
    const zs = (e.sz || 1) * (1 + (e.atkFx > 0 ? Math.sin(e.atkFx / .35 * Math.PI) * .14 : 0)) * (.75 + .25 * Math.max(0, Math.min(1, e.fade)));
    const bob = Math.sin(G.t * 1.6 + (e.ph || 0)) * .8; // すこし ゆれる（%）
    const blink = e.hit > 0 && Math.floor(e.hit * 20) % 2 === 0;
    el.style.left = (cx / W * 100) + '%';
    el.style.height = FH.toFixed(2) + "%";
    el.style.bottom = `calc(${(100 - FEET).toFixed(2)}% - ${((e.by || 0) / H * 100).toFixed(2)}% + ${bob.toFixed(2)}%)`;
    el.style.transform = `translateX(-50%) scale(${zs.toFixed(3)})`;
    el.style.opacity = blink ? 0 : (Math.max(0, Math.min(1, e.fade)) * (1 - .75 * Math.min(1, G.jesusIn || 0)) * (1 - Math.min(1, Math.max(0, G.fade || 0)))).toFixed(3);
    el.style.filter = G.flash > 0 ? `brightness(${(1 + G.flash * 1.5).toFixed(2)})` : '';
    el.classList.toggle('aim', G.aim === e);
  });
}
function drawEnemy(E) {
  if (E.img) { // え は syncFoeImgs で かさねる。ここでは あしもとの かげ だけ
    ctx.save(); ctx.globalAlpha = Math.max(0, E.fade) * .5; ctx.fillStyle = '#000';
    ctx.beginPath(); ctx.ellipse(E.bx != null ? E.bx : W / 2, H * (G.foeFeet || 68) / 100 - 2 + (E.by || 0) * .4, 44 * (E.sz || 1), 6, 0, 0, 7); ctx.fill(); ctx.restore();
    return;
  }
  if (E.hit > 0 && Math.floor(E.hit * 20) % 2 === 0) return;
  // なんびきも いる ときの いち・おおきさ（bx・by・sz）。こうげき する ときは すこし まえに でる
  const cx = E.bx != null ? E.bx : W / 2, zs = (E.sz || 1) * (1 + (E.atkFx > 0 ? Math.sin(E.atkFx / .35 * Math.PI) * .14 : 0)), by = E.by || 0;
  if (E.form) {
    ctx.save(); ctx.globalAlpha = Math.max(0, E.fade);
    const k = E.form === 'wraith' ? Math.sin(G.t * 37) * .8 : 0, sc = (E.fs || 1) * (.75 + .25 * E.fade) * zs;
    ctx.translate(cx + k, 108 - 22 * zs + by + Math.sin(G.t * 1.6) * 2); ctx.scale(sc, sc);
    drawForm(E, G.t); ctx.restore(); return;
  }
  if (E.look) { drawMob(E, cx, by, zs); return; }
  const [dk, md, lt] = E.col, t = G.t, k = E.boss ? 'dark' : (E.kind || 'anger');
  const s = (E.boss ? 1.7 : (E.big ? 1.45 : (1.0 + 0.2 * Math.max(0, E.hp) / E.max)) * (0.6 + 0.4 * E.fade)) * zs;
  const R = 22;
  ctx.save();
  ctx.globalAlpha = Math.max(0, E.fade);
  if (!E.boss) { ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(cx, 108 + by * .4, 30 * s, 5 * Math.min(1, s), 0, 0, 7); ctx.fill(); }
  const shiver = k === 'fear' ? Math.sin(t * 37) * .8 : 0;
  const droop = k === 'lazy' ? 4 : 0;
  ctx.translate(cx + shiver, (E.boss ? 78 : 108 - (E.big ? 38 : 36) * zs) + by + droop + Math.sin(t * (k === 'lazy' ? 1.2 : 2.5)) * 3);
  ctx.scale(s, s);
  glow(0, 0, E.boss ? 62 : 46, E.boss ? 'rgba(150,0,50,A)' : rgbaA(lt), (E.boss ? .35 : .22) + .08 * Math.sin(t * 3));

  if (k === 'mean' || k === 'dark' || E.wings) [-1, 1].forEach(sd => enemyWing(sd, dk, md, t, k === 'dark' ? 1.25 : 1));
  if (k === 'fear' || k === 'lonely') [-10, 0, 10].forEach((x, i) => {
    const sw = Math.sin(t * 5 + i * 2) * 4;
    ctx.fillStyle = dk; ctx.beginPath(); ctx.moveTo(x - 8, 8); ctx.quadraticCurveTo(x + sw, 26, x + sw * 1.5, 36); ctx.quadraticCurveTo(x + 3, 24, x + 8, 8); ctx.fill();
    ctx.fillStyle = md; ctx.beginPath(); ctx.moveTo(x - 5, 8); ctx.quadraticCurveTo(x + sw, 24, x + sw * 1.5, 32); ctx.quadraticCurveTo(x + 2, 22, x + 5, 8); ctx.fill();
  });
  if (k === 'anger' || k === 'mean' || k === 'dark' || E.horns) [-1, 1].forEach(sd => {
    const hl = k === 'dark' ? .8 : 1;
    ctx.fillStyle = dk; ctx.beginPath(); ctx.moveTo(sd * 6, -18); ctx.quadraticCurveTo(sd * 24, -22 * hl, sd * 22, -42 * hl); ctx.quadraticCurveTo(sd * 15, -28 * hl, sd * 15, -14); ctx.fill();
    ctx.fillStyle = k === 'dark' ? '#5a1020' : lt; ctx.beginPath(); ctx.moveTo(sd * 18, -30 * hl); ctx.quadraticCurveTo(sd * 22, -34 * hl, sd * 22, -42 * hl); ctx.quadraticCurveTo(sd * 19, -36 * hl, sd * 16, -33 * hl); ctx.fill();
  });

  const n = k === 'fear' || k === 'lonely' ? 6 : k === 'lazy' ? 5 : k === 'dark' ? 9 : 7;
  const ext = k === 'anger' ? 12 : k === 'dark' ? 10 : k === 'lazy' ? 3 : 8;
  ctx.fillStyle = dk; flamePath(R + 3, n, ext + 3, t, 0); ctx.fill();
  ctx.fillStyle = md; flamePath(R, n, ext, t, 0); ctx.fill();
  if (E.boss || E.big) { ctx.strokeStyle = E.boss ? `rgba(255,40,80,${.5 + .3 * Math.sin(t * 4)})` : rgbaA(lt).replace('A', .5 + .3 * Math.sin(t * 4)); ctx.lineWidth = 1.5; flamePath(R + 3, n, ext + 3, t, 0); ctx.stroke(); }
  const core = ctx.createRadialGradient(-4, -4, 2, 0, 2, R);
  core.addColorStop(0, rgbaA(lt).replace('A', E.boss ? .35 : .85)); core.addColorStop(1, rgbaA(lt).replace('A', 0));
  ctx.fillStyle = core; flamePath(R - 2, n, ext - 3, t, .5); ctx.fill();

  if (k === 'anger' || k === 'mean' || k === 'greed' || E.claws) [-1, 1].forEach(sd => {
    const wv = Math.sin(t * 4 + sd) * 3;
    ctx.fillStyle = dk; ctx.beginPath(); ctx.moveTo(sd * (R - 4), 0); ctx.lineTo(sd * (R + 14), -6 + wv); ctx.lineTo(sd * (R + 9), 2 + wv); ctx.lineTo(sd * (R + 15), 6 + wv); ctx.lineTo(sd * (R - 2), 10); ctx.fill();
    ctx.fillStyle = md; ctx.beginPath(); ctx.moveTo(sd * (R - 4), 2); ctx.lineTo(sd * (R + 10), -3 + wv); ctx.lineTo(sd * (R + 6), 3 + wv); ctx.lineTo(sd * (R - 3), 8); ctx.fill();
  });

  // かお
  const eyeCol = E.eye || { fear: '#e8f6ff', lonely: '#e8f6ff', anger: '#fff26a', greed: '#ffffff', mean: '#ff6ad0', lie: '#ffe14a', dark: '#ff3040', lazy: '#ffffff' }[k];
  const look = Math.sin(t * 1.3) * 1.2;
  if (k === 'dark') glow(0, 0, 22, 'rgba(255,30,60,A)', .5 + .2 * Math.sin(t * 3));
  if (k === 'lazy') {
    ctx.strokeStyle = '#08080e'; ctx.lineWidth = 2;
    [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(sd * 4, 1); ctx.quadraticCurveTo(sd * 9, 4, sd * 14, 1); ctx.stroke(); });
    ctx.fillStyle = '#08080e'; ctx.beginPath(); ctx.ellipse(0, 12, 3, 2, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 9px sans-serif';
    const zp = (t * .5) % 1; ctx.globalAlpha = Math.max(0, E.fade) * (1 - zp); ctx.fillText('Z', 14 + zp * 8, -18 - zp * 14); ctx.globalAlpha = Math.max(0, E.fade);
  } else {
    [-1, 1].forEach(sd => {
      const sl = (k === 'fear' || k === 'lonely') ? -1 : 1;
      ctx.save(); ctx.translate(sd * 9, 0);
      ctx.fillStyle = '#08080e'; ctx.beginPath();
      ctx.moveTo(sd * 7, -5 * sl - (sl < 0 ? 4 : 0)); ctx.lineTo(-sd * 6, sl > 0 ? -1 : -6); ctx.lineTo(-sd * 5, 4); ctx.lineTo(sd * 6, 3); ctx.fill();
      ctx.fillStyle = eyeCol; ctx.beginPath();
      ctx.moveTo(sd * 5, -3 * sl - (sl < 0 ? 3 : 0)); ctx.lineTo(-sd * 4, sl > 0 ? 0 : -4); ctx.lineTo(-sd * 3, 2.5); ctx.lineTo(sd * 4, 2); ctx.fill();
      if (k !== 'dark') { ctx.fillStyle = '#08080e'; ctx.fillRect(Math.round(look) - 1, -1, 2, 3); }
      ctx.restore();
    });
    if (k === 'lonely') { ctx.fillStyle = '#8fd4ff'; ctx.beginPath(); ctx.ellipse(-12, 8 + (t * 8) % 6, 1.5, 2.5, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#08080e';
    if (k === 'fear' || k === 'lonely') { ctx.beginPath(); ctx.ellipse(0, 12, 4, 3 + Math.abs(Math.sin(t * 9)), 0, 0, 7); ctx.fill(); }
    else if (k !== 'dark') {
      const wide = k === 'greed' ? 11 : 8;
      ctx.beginPath(); ctx.moveTo(-wide, 9); ctx.quadraticCurveTo(0, k === 'lie' ? 13 : 19, wide, k === 'lie' ? 6 : 9); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff';
      [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(sd * (wide - 5), 9.5); ctx.lineTo(sd * (wide - 2), 9.5); ctx.lineTo(sd * (wide - 3.5), 13); ctx.fill(); });
    }
  }

  if (k === 'greed' || E.crown) {
    ctx.fillStyle = '#2a1a04'; ctx.beginPath(); [[-15, -16], [-16, -31], [-8, -23], [0, -36], [8, -23], [16, -31], [15, -16]].forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.fill();
    ctx.fillStyle = '#ffd24a'; ctx.beginPath(); [[-13, -17], [-14, -28], [-8, -21], [0, -33], [8, -21], [14, -28], [13, -17]].forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.fill();
    ctx.fillStyle = '#e83a5a'; ctx.fillRect(-1.5, -24, 3, 3); ctx.fillStyle = '#3ad0ff'; ctx.fillRect(-10, -21, 2, 2); ctx.fillRect(8, -21, 2, 2);
  }
  if (k === 'greed') for (let i = 0; i < 3; i++) {
    const a = t * 1.8 + i * 2.1, cx = Math.cos(a) * 34, cy = Math.sin(a) * 10 + 4;
    ctx.fillStyle = '#7a5a10'; ctx.beginPath(); ctx.arc(cx, cy, 4, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffd24a'; ctx.beginPath(); ctx.arc(cx - .5, cy - .5, 3, 0, 7); ctx.fill();
  }
  if (k === 'lie') {
    const tilt = Math.sin(t * 1.5) * .08;
    ctx.save(); ctx.rotate(tilt);
    ctx.fillStyle = '#f4eee0'; ctx.strokeStyle = '#08080e'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(1, -17); ctx.quadraticCurveTo(-24, -16, -20, 4); ctx.quadraticCurveTo(-14, 19, 1, 17); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-9, 1, 4, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    ctx.beginPath(); ctx.arc(-6, 6, 6, Math.PI * .15, Math.PI * .7); ctx.stroke();
    ctx.fillStyle = '#ff9ab0'; ctx.fillRect(-17, 5, 4, 2);
    ctx.restore();
  }
  if (k === 'dark' || E.orbs) for (let i = 0; i < 6; i++) {
    const a = t * .9 + i * Math.PI / 3, cx = Math.cos(a) * 44, cy = Math.sin(a) * 18;
    ctx.fillStyle = k === 'dark' ? 'rgba(30,0,20,.9)' : dk; ctx.beginPath(); ctx.arc(cx, cy, 5, 0, 7); ctx.fill();
    ctx.fillStyle = k === 'dark' ? 'rgba(255,40,80,.6)' : lt; ctx.fillRect(cx - 1, cy - 1, 2, 2);
  }
  for (let i = 0; i < 6; i++) {
    const p = (t * .6 + i / 6) % 1, x = Math.sin(i * 2.4 + t) * (R - 4), y = -10 - p * 34;
    ctx.fillStyle = rgbaA(E.boss ? '#ff3050' : lt).replace('A', 1 - p);
    ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
  }
  ctx.restore();
}
const starsB = Array.from({ length: 40 }, () => ({ x: Math.random() * W, y: Math.random() * H * .55 }));
// アクティブ せんとうの のこり じかん（がめんの 上の ゲージ）
function drawAtb() {
  const k = clamp(G.atbLeft / ATB_SEC, 0, 1), x = 40, y = 4, w = W - 80, h = 7;
  ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
  ctx.fillStyle = '#222'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = k > .5 ? '#5ad06a' : k > .25 ? '#f0c040' : (Math.floor(G.t * 8) % 2 ? '#ff4a4a' : '#c02020');
  ctx.fillRect(x, y, w * k, h);
  ctx.fillStyle = '#fff'; ctx.font = '9px DotGothic16, monospace'; ctx.textAlign = 'right';
  ctx.fillText(`${Math.ceil(Math.max(0, G.atbLeft))}`, x - 4, y + 7.5); ctx.textAlign = 'left';
}
function drawBattle() {
  const bg = (G.enemy && G.enemy.boss) ? 'dark' : G.bbg;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  const C = { field: ['#2b5a9a', '#8ac0e8', '#4c9a3c'], night: ['#05061a', '#1a2050', '#1e3a2a'], cave: ['#120c0a', '#2a201a', '#3a2e26'],
              desert: ['#e08a40', '#f0c070', '#d8a860'], temple: ['#b0a080', '#e8dcc0', '#c8b890'], river: ['#3a78c0', '#b8e0f0', '#3a8a9a'], wild: ['#5a2a2a', '#d08a5a', '#8a6040'], lake: ['#3a80c8', '#cfe8f6', '#4a9aa8'], storm: ['#05080f', '#162236', '#0e2a36'], dark: ['#050008', '#100410', '#1a0a18'] }[bg] || ['#2b5a9a', '#8ac0e8', '#4c9a3c'];
  g.addColorStop(0, C[0]); g.addColorStop(.6, C[1]); g.addColorStop(1, C[2]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (bg === 'lake' || bg === 'storm') { // みずうみ（なみが ゆれる）
    const st = bg === 'storm';
    for (let i = 0; i < 4; i++) {
      const y = 92 + i * 9; ctx.strokeStyle = `rgba(255,255,255,${st ? .35 : .28})`; ctx.lineWidth = 1; ctx.beginPath();
      for (let x = 0; x <= W; x += 4) { const yy = y + Math.sin(x * .06 + G.t * (st ? 3 : 1.4) + i) * (st ? 3 : 1.5); x ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); }
      ctx.stroke();
    }
    if (st) { // あめ
      ctx.strokeStyle = 'rgba(170,200,255,.35)'; ctx.beginPath();
      for (let i = 0; i < 46; i++) { const x = ((i * 37 + G.t * 160) % (W + 40)) - 20, y = ((i * 53 + G.t * 420) % (H + 20)) - 10; ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 10); }
      ctx.stroke();
    }
  }
  if (bg === 'night') starsB.forEach((s, i) => { ctx.fillStyle = `rgba(255,250,220,${.4 + .5 * Math.abs(Math.sin(G.t + i))})`; ctx.fillRect(s.x, s.y, 1, 1); });
  if (bg !== 'dark') { ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(W / 2, 112, 70, 12, 0, 0, 7); ctx.fill(); }
  if (G.enemy && G.enemy.big) { // ボスせんは くらく、あらしの ように
    ctx.fillStyle = 'rgba(20,0,16,.55)'; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 7; i++) { const cx = ((i * 53 + G.t * 9) % (W + 80)) - 40; ctx.fillStyle = 'rgba(10,0,10,.55)'; ctx.beginPath(); ctx.ellipse(cx, 10 + (i % 3) * 9, 34, 10, 0, 0, 7); ctx.fill(); }
    const v = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 150); v.addColorStop(0, 'rgba(120,0,30,0)'); v.addColorStop(1, `rgba(120,0,30,${.45 + .12 * Math.sin(G.t * 2)})`);
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    const ph = G.t % 4.3;
    if (bg !== 'cave' && ph < .18) {
      const n = Math.floor(G.t / 4.3); let x = 30 + (n * 67) % 180, y = 0;
      ctx.fillStyle = `rgba(230,220,255,${.25 * (1 - ph / .18)})`; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#f0eaff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y);
      for (let i = 0; i < 6; i++) { x += ((n * 13 + i * 29) % 21) - 10; y += 12; ctx.lineTo(x, y); } ctx.stroke();
    }
  }
  if (G.foes && G.foes.length) {
    G.foes.slice().sort((a, b) => (a.by || 0) - (b.by || 0)).forEach(e => { if (e.fade > 0 || e.hp > 0) drawEnemy(e); });
    if (G.aim && G.aim.hp > 0) { // ねらって いる てきに やじるし
      const a = G.aim, x = a.bx, y = 30 + (a.by || 0) + Math.sin(G.t * 8) * 2;
      ctx.fillStyle = '#08080e'; ctx.beginPath(); ctx.moveTo(x - 7, y - 2); ctx.lineTo(x + 7, y - 2); ctx.lineTo(x, y + 8); ctx.fill();
      ctx.fillStyle = '#ffe14a'; ctx.beginPath(); ctx.moveTo(x - 5, y - 1); ctx.lineTo(x + 5, y - 1); ctx.lineTo(x, y + 6); ctx.fill();
    }
  } else if (G.enemy) drawEnemy(G.enemy);
  if (G.jesusIn > 0) {
    ctx.save(); ctx.globalAlpha = G.jesusIn;
    glow(W / 2, 120, 50, 'rgba(255,245,200,A)', .6);
    ctx.translate(W / 2 - 24, 96); ctx.scale(3, 3);
    drawPerson(0, 0, 'up', 0, 'jesus');
    ctx.restore();
  }
}

/* ========== えいがの ような 場面（あとの 章でも つかう） ========== */
const CUTS = {
  black: () => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); },
  cross: () => {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0a0410'); g.addColorStop(.7, '#3a1424'); g.addColorStop(1, '#5a2a2a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    glow(W / 2, 62, 46, 'rgba(255,220,170,A)', .18 + .05 * Math.sin(G.t * 1.5));
    ctx.fillStyle = '#100810'; ctx.beginPath(); ctx.ellipse(W / 2, H + 26, 150, 66, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#2a1a12'; ctx.fillRect(W / 2 - 3, 34, 7, 72); ctx.fillRect(W / 2 - 20, 50, 41, 6);
    ctx.fillStyle = '#3a2618'; ctx.fillRect(W / 2 - 3, 34, 2, 72); ctx.fillRect(W / 2 - 20, 50, 41, 2);
  },
  tomb: () => {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#6a8ad8'); g.addColorStop(.65, '#ffc890'); g.addColorStop(1, '#ffe0b0');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    glow(40, 120, 40, 'rgba(255,240,180,A)', .8);
    ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(40, 120, 12, 0, 7); ctx.fill();
    ctx.fillStyle = '#5aa04a'; ctx.fillRect(0, 122, W, H - 122);
    ctx.fillStyle = '#7a746a'; ctx.beginPath(); ctx.ellipse(160, 126, 78, 62, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#8e887c'; ctx.beginPath(); ctx.ellipse(150, 120, 60, 44, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#1a1612'; ctx.beginPath(); ctx.ellipse(160, 124, 15, 20, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(145, 104, 30, 20);
    if (G.tombLight > 0) { glow(160, 112, 70 * G.tombLight + 10, 'rgba(255,255,230,A)', .9 * G.tombLight); ctx.fillStyle = `rgba(255,255,235,${G.tombLight})`; ctx.beginPath(); ctx.ellipse(160, 124, 15, 20, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(145, 104, 30, 20); }
    ctx.fillStyle = '#5a564e'; ctx.beginPath(); ctx.arc(208, 108, 18, 0, 7); ctx.fill();
    ctx.fillStyle = '#6e6a60'; ctx.beginPath(); ctx.arc(206, 106, 14, 0, 7); ctx.fill();
  },
};
async function cut(drawFn, { fade = true } = {}) {
  if (fade) await fadeOut(.5);
  G.scene = 'cut'; G.cutDraw = drawFn; updateStatus();
  if (fade) await fadeIn(.8);
}
async function endCut({ fade = true } = {}) {
  if (fade) await fadeOut(.5);
  G.scene = 'map'; G.cutDraw = null; updateStatus();
  if (fade) await fadeIn(.6);
}

/* ========== バトル ========== */
function dmgCalc(atk, def, mul = 1, pierce = false) {
  return Math.max(1, Math.round((atk * mul - (pierce ? 0 : def / 2)) * (.88 + Math.random() * .24)));
}
async function quiz() {
  // その 章の もんだいから だす（章が かわったら つくりなおす）
  if (!G.qpool.length || G.qch !== G.save.ch) { const ch = G.qch = G.save.ch; let pool = QUIZ.filter(q => q.ch === ch); if (pool.length < 6) pool = QUIZ.filter(q => q.ch <= ch); G.qpool = shuffle(pool.slice()); }
  const q = G.qpool.pop();
  const ch = shuffle(q.c.map((t, i) => ({ t, ok: i === 0 })));
  for (;;) {
    const i = await choose([...ch.map(c => c.t), '💡 ヒントを きく'], { title: q.q, cls: 'wide grid2 hashint' });
    if (i === ch.length) { await say(`ページくん「${q.hint}」`); continue; }
    if (ch[i].ok) { sfx.good(); await say(['せいかい！', q.ex]); return true; }
    sfx.bad(); await say([`ざんねん！\nこたえは「${q.c[0]}」だよ。`, q.ex]); return false;
  }
}
const learnedSkills = (lv = G.save.lv) => SKILLS.filter(k => k.lv <= lv);
// わざの せつめい（メニューの よこに でる）
function skillDesc(k) {
  const t = k.heal ? (k.heal(G.save.lv) >= 9999 ? 'ひとりの HPを ぜんぶ かいふく' : `ひとりの HPを ${Math.round(k.heal(G.save.lv))}くらい かいふく`)
    : k.healAll ? 'みんなの HPを かいふく'
    : k.mul ? `ひかりで こうげき\n（ゆうきの ${k.mul}ばい くらい）`
    : k.calm ? `てきを ${k.calm}かい おとなしく させる\n（ボスには きかない ことも）`
    : k.guard ? `${k.one ? 'ひとり' : 'みんな'}を まもる\nつぎの ${k.guard}かい、うける ダメージが はんぶん` : '';
  return `${t}\n\nしんこう ${k.mp}を つかう`;
}
// みことばで ないと あまり きかない てき（resist：ゆうき・わざの ききめ／word：みことばの ききめ）
const resisted = (E, d) => E.resist ? Math.max(1, Math.round(d * E.resist)) : d;
async function resistTip(E) {
  if (!E.resist || E.hp <= 0 || E.tipR) return;
  E.tipR = true;
  await say(E.resistTip || `${E.name}には あまり きいて いない！\nページくん「『みことば』で たたかおう！」`);
}
// いきて いる てき
const foesAlive = () => (G.foes || []).filter(e => e.hp > 0);
// どの てきに する？（1ぴき だけなら えらばない）
async function pickFoe(u, what) {
  const a = foesAlive();
  if (a.length <= 1) return a[0] || null;
  const i = await choose(a.map(e => e.name).concat(['もどる']), { title: `${u.name}の ${what}　どの モヤモヤに？`, cls: 'wide grid2', onSel: k => { G.aim = a[k] || null; } });
  G.aim = null;
  return i >= a.length ? null : a[i];
}
// てきを たおした ときの えんしゅつ（なんびきも いる とき）
async function foeDown(e) {
  if (e.hp > 0 || e.gone || (G.foes || []).length < 2) return;
  e.gone = true; sfx.ok();
  await animate(.45, t => { e.fade = 1 - t; });
  await say(`${e.name}は はれて きえた！`);
}
/* むずかしさ：'gentle'（やさしい：ふつうより てきの こうげきと HPが 7わり）／'easy'（ふつう：じっくり えらべる。まえの「やさしい」）／'hard'（むずかしい：アクティブ せんとう）
   アクティブ せんとうでは、えらんで いる あいだ ATB_SEC びょう たつと、てきが かってに こうげき して くる。
   じかんは メニューが でて いる ときだけ へる（メッセージを よんで いる ときは とまる）。
   わざ・どうぐ・みことば（クイズ）を えらんで いる あいだも へる。 */
const ATB_SEC = 10, ATB = { atb: true };
const isHard = () => G.save.diff === 'hard' || G.save.diff === 'expert'; // もっと むずかしい（expert）も アクティブ せんとう
// ひとりの ばん（こうどう したら true、にげたら 'run'）
async function unitTurn(u, canRun) {
  G.atbLeft = ATB_SEC;
  for (;;) {
    G.atbOn = isHard();
    try { const r = await unitAct(u, canRun); G.atbOn = false; return r; }
    catch (e) {
      G.atbOn = false; G.aim = null;
      if (e !== ATB) throw e;
      // じかんぎれ：てきが 1かい こうげき して くる
      const F1 = pick(foesAlive());
      if (!F1) return true;
      sfx.bad(); G.shake = .3;
      await say(`じかんぎれ！\n${F1.name}が おそって きた！`);
      await foeAttack(F1);
      if (!units().some(x => x.d.hp > 0) || u.d.hp <= 0) return true;
      G.atbLeft = ATB_SEC;
    }
  }
}
async function unitAct(u, canRun) {
  const s = G.save, hero = u.id === 'hero', many = units().length > 1;
  for (;;) {
    const st = u.st, fs = foesAlive(), E1 = fs[0];
    const cmds = hero ? ['ゆうき', 'わざ', 'みことば', 'どうぐ', 'にげる'] : ['ゆうき', 'わざ', 'どうぐ', 'にげる'];
    const cn = u.d.cond && COND[u.d.cond] ? `（${COND[u.d.cond].name}）` : '';
    const who = fs.length > 1 ? `モヤモヤが ${fs.length}ひき いる！` : `${E1.name}が こちらを 見ている。`;
    const title = many ? `${u.name}${cn}の ばん　HP ${u.d.hp}/${st.hp}　しんこう ${u.d.mp}` : `${who}${cn ? '\n{name}は ' + cn.slice(1, -1) + 'に かかって いる。' : ''}`;
    const c = cmds[await choose(cmds, { title, cls: 'wide grid2' })];
    if (c === 'ゆうき') {
      const E = await pickFoe(u, 'ゆうき'); if (!E) continue;
      const d = resisted(E, dmgCalc(st.atk, E.def)); E.hp -= d; E.hit = .6; sfx.hit();
      await say(`${u.name}の ゆうき！\n${E.name}に ${d}の ダメージ！`); await resistTip(E); await foeDown(E); return true;
    }
    if (c === 'わざ') {
      const ks = u.skills;
      const i = await choose(ks.map(k => `${k.name}（${k.mp}）`).concat(['もどる']), { title: `${u.name}の しんこう ${u.d.mp}/${st.mp}`, cls: 'wide', desc: j => j < ks.length ? skillDesc(ks[j]) : 'もどる' });
      if (i === ks.length) continue;
      const k = ks[i];
      if (k.heal || k.healAll) { if (await castHeal(u, k)) return true; continue; }
      if (u.d.mp < k.mp) { sfx.bad(); await say('しんこうが たりない！'); continue; }
      if (k.mul || k.calm) {
        const E = await pickFoe(u, k.name); if (!E) continue;
        u.d.mp -= k.mp; updateStatus();
        if (k.mul) { const d = resisted(E, dmgCalc(st.atk, E.def, k.mul, k.pierce)); E.hp -= d; E.hit = .8; sfx.light(); await say(`${u.name}の ${k.name}！\n${E.name}に ${d}の ダメージ！`); await resistTip(E); await foeDown(E); }
        else if (E.big && Math.random() < .5) { await say(`${u.name}は ${k.name}を ささげた。\nしかし ${E.name}には きかなかった！`); }
        else { E.calm = k.calm; sfx.heal(); await say(`${u.name}は ${k.name}を ささげた。\n${E.name}は おとなしく なった！`); }
        return true;
      }
      if (k.guard) {
        // まもり：k.one なら ひとりだけ（だれを まもるか えらぶ）、そうで なければ みんな。まもられた 人は つぎの k.guard かい ダメージが はんぶん
        const t = k.one ? await chooseUnit(`${k.name}：だれを まもる？`) : null;
        if (k.one && !t) continue;
        u.d.mp -= k.mp; updateStatus(); sfx.heal();
        G.guards = G.guards || {};
        (t ? [t] : units().filter(x => x.d.hp > 0)).forEach(x => { G.guards[x.id] = k.guard; });
        await say(`${u.name}は ${k.name}を ささげた。\n神さまの まもりが ${t ? (many ? t.name : u.name) : 'みんな'}を つつんだ！`);
        return true;
      }
      u.d.mp -= k.mp; updateStatus();
      return true;
    }
    if (c === 'みことば') {
      const E = await pickFoe(u, 'みことば'); if (!E) continue;
      // クイズを かんがえて いる あいだも じかんは へる（わざ・どうぐを えらぶ ときも おなじ）
      if (await quiz()) {
        const d = dmgCalc(st.atk, E.def, 2.2 * (E.word || 1), true); E.hp -= d; E.hit = .8; sfx.hit();
        if (E.word > 1) { G.flash = .6; sfx.light(); }
        s.mp = Math.min(st.mp, s.mp + 2); updateStatus();
        await say(`ことばの 光！${E.word > 1 ? `\n${E.name}は みことばに ひるんだ！` : ''}\n${E.name}に ${d}の ダメージ！\n（しんこうが 2 かいふく）`);
        await foeDown(E);
      }
      return true;
    }
    if (c === 'どうぐ') {
      const ids = usableItems(true);
      if (!ids.length) { await say('つかえる どうぐが ない！'); continue; }
      const i = await choose(ids.map(id => `${ITEMS[id].name} ×${s.items[id]}`).concat(['もどる']), { title: 'どうぐ', cls: 'wide', desc: k => k < ids.length ? ITEMS[ids[k]].info || '' : 'もどる' });
      if (i === ids.length) continue;
      if (await useItem(ids[i], true)) return true;
      continue;
    }
    // にげる
    if (!canRun) { await say('にげられない！'); return true; }
    if (Math.random() < .7 + stats().run) { stopBgm(.3); await say(many ? 'みんなで にげだした！' : '{name}は にげだした！'); return 'run'; }
    await say(fs.length > 1 ? 'しかし モヤモヤたちに まわりこまれた！' : `しかし ${E1.name}に まわりこまれた！`); return true;
  }
}
// てきの こうげき 1かいぶん
async function foeAttack(F1) {
  const s = G.save, live = units().filter(u => u.d.hp > 0);
  if (!live.length) return;
  const t = pick(live);
  const mv = F1.moves && Math.random() < (F1.moveRate || .35) ? pick(F1.moves) : null;
  let d = dmgCalc(F1.atk, t.st.def, mv ? mv.mul || 1 : 1);
  const gd = G.guards || {};
  if (gd[t.id] > 0) { d = Math.ceil(d / 2); gd[t.id]--; }
  F1.atkFx = .35;
  t.d.hp = Math.max(0, t.d.hp - d); G.shake = F1.big ? .6 : .4; sfx.hurt();
  let extra = '', got = null;
  if (mv && mv.mp) { const m = Math.min(t.d.mp, mv.mp); t.d.mp -= m; if (m) extra = `\nしんこうが ${m} へった！`; }
  // やさしい では どく・まひに ならない
  if (mv && mv.st && G.save.diff !== 'gentle' && t.d.hp > 0 && t.d.cond !== mv.st && Math.random() < (mv.p || .6)) {
    t.d.cond = mv.st; got = mv.st;
    extra += mv.st === 'poison' ? `\n${t.name}は どくに おかされた！` : `\n${t.name}は からだが しびれて しまった！`;
  }
  updateStatus();
  await say(mv ? `${F1.name}の ${mv.name}！\n${t.name}は ${d}の ダメージを うけた！${extra}` : `${F1.name}の こうげき！\n${t.name}は ${d}の ダメージを うけた！`);
  if (got) {
    sfx.cond();
    if (!F().tipCond) { F().tipCond = true; await say(got === 'poison'
      ? 'ページくん「たいへん！ どくに なると、すこしずつ HPが へるんだ。\nきょうかいの ぼくしさんに お金を ささげると なおして もらえるよ。」'
      : 'ページくん「たいへん！ まひに なると、うごけなく なるんだ。\nきょうかいの ぼくしさんに お金を ささげると なおして もらえるよ。」'); }
  }
  if (t.d.hp <= 0) { sfx.sad(); await say(`${t.name}は たおれて しまった！`); }
  else if (t.id === 'hero' && s.hp > 0 && !G.tipHeal && s.hp < stats().hp * .4) {
    G.tipHeal = true;
    await say(s.mp >= 3
      ? 'ページくん「あぶない！『わざ』の『いやしの いのり』で\nHPを かいふく しよう！」'
      : 'ページくん「あぶない！『どうぐ』で パンを たべよう！\n『みことば』で せいかい すると しんこうも ふえるよ。」');
  }
}
// なんびきの グループで でるか（2しょうから）。ひとりの ときは 1〜3、なかまが いる ときは 1〜5
function groupSize() {
  const w = units().length > 1 ? [24, 27, 22, 16, 11] : [50, 32, 18];
  let r = Math.random() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < w.length; i++) { r -= w[i]; if (r < 0) return i + 1; }
  return 1;
}
// てきの ならびかた（ひだりから みぎへ。うしろの れつは すこし 上）
function placeFoes(foes) {
  const n = foes.length;
  const sz = n === 1 ? 1 : n === 2 ? .92 : n === 3 ? .8 : n === 4 ? .66 : .6;
  const gap = n === 1 ? 0 : n === 2 ? 90 : n === 3 ? 76 : n === 4 ? 56 : 46;
  foes.forEach((e, i) => { e.bx = W / 2 + (i - (n - 1) / 2) * gap; e.by = n >= 4 ? (i % 2 ? -10 : 8) : (n === 3 && i === 1 ? -6 : 0); e.sz = sz; });
}
// たたかう。key は てきの なまえ（いくつも なら はいれつ）。かえりち：'win' 'lose' 'run'
async function battle(key, opt = {}) {
  const s = G.save;
  const keys = Array.isArray(key) ? key : [key];
  const foes = keys.map(k => makeEnemy(k));
  // おなじ てきが いる ときは なまえに Ａ・Ｂ…を つける
  const cnt = {}, no = {};
  foes.forEach(e => { cnt[e.key] = (cnt[e.key] || 0) + 1; });
  foes.forEach(e => { if (cnt[e.key] > 1) { no[e.key] = (no[e.key] || 0) + 1; e.name += 'ＡＢＣＤＥ'[no[e.key] - 1]; } });
  const E = foes[0];
  const n0 = units().filter(u => u.d.hp > 0).length;
  foes.forEach(e => { e.acts = 1; });
  if (foes.length === 1) {
    // なかまが いる ときは てきも つよく なる（HPが ふえ、なんどか こうげき する）
    E.acts = 1 + Math.floor((n0 - 1) / 2);
    if (n0 > 1) { E.hp = E.max = Math.round(E.hp * (1 + .55 * (n0 - 1))); }
  }
  // なんびきも でる ときは 1ぴきずつを すこし よわく（HPは はんぶんくらい・こうげきは すこし ひかえめ）
  if (foes.length > 1) foes.forEach(e => { if (!e.big) { e.hp = e.max = Math.max(1, Math.round(e.hp * .5)); e.atk = Math.round(e.atk * .75); } });
  // のはらの ざこは けいけんちを すこし ひかえめに（2しょうからは なんびきも でるので さらに ひかえめ）
  if (opt.wild) foes.forEach(e => { if (!e.big && !e.rare) { e.exp = Math.max(1, Math.round(e.exp * (s.ch >= 2 ? .55 : .8))); if (foes.length > 1) e.gold = Math.max(1, Math.round(e.gold * .7)); } });
  // ボス（大きな てき）は すこし つよく（2026-12-12：HP 1.2ばい・こうげき 1.08ばい）
  foes.forEach(e => { if (e.big) { e.hp = e.max = Math.round(e.hp * 1.2); e.atk = Math.round(e.atk * 1.08); } });
  // ふつう・やさしいでは じっくり えらべる。てきの こうげきを すこし よわく（ふつう 0.85ばい）
  if (!isHard()) foes.forEach(e => { e.atk = Math.max(1, Math.round(e.atk * .85)); });
  // やさしい：てきの HPは 70%、こうげきは ふつうの 70%（ボスは 50%）、けいけんちは 2ばい
  if (G.save.diff === 'gentle') foes.forEach(e => { e.atk = Math.max(1, Math.round(e.atk * (e.big ? .5 : .7))); e.hp = e.max = Math.max(1, Math.round(e.hp * .7)); e.exp = e.exp * 2; });
  // もっと むずかしい：てきの HPと こうげきは むずかしいの 1.2ばい（ボスも ざこも）
  if (G.save.diff === 'expert') foes.forEach(e => { e.atk = Math.round(e.atk * 1.2); e.hp = e.max = Math.round(e.hp * 1.2); });
  placeFoes(foes);
  G.tipHeal = false; G.guards = {};
  G.bgmLock = true; stopBgm(.1);
  sfx.encounter();
  await animate(.5, t => G.flash = (Math.floor(t * 6) % 2) * .7); G.flash = 0;
  await fadeOut(.2);
  const prevScene = G.scene;
  G.scene = 'battle'; G.enemy = E; G.foes = foes; G.aim = null; G.guard = 0; G.bbg = opt.bg || (MAP && MAP.bbg) || 'field';
  if (E.big) E.fade = 0;
  updateStatus();
  await fadeIn(.3);
  if (E.big) { // ボスは やみの 中から あらわれる
    await wait(.3); sfx.roar(); G.shake = 1.4;
    await animate(1.3, t => { E.fade = t; G.flash = t < .15 ? .5 : 0; });
    G.flash = 0;
  }
  if (E.rare) { sfx.light(); await flash(.6, .5); }
  playBgm(opt.bgm || (E.big ? 'bigfight' : 'battle'));
  await say(opt.intro || (E.rare ? [`めずらしい ${E.name}が あらわれた！`, 'ページくん「キラキラ ひかってる！\nたおせば けいけんちが たくさん もらえるよ！」']
    : foes.length > 1 ? `モヤモヤが ${foes.length}ひき あらわれた！` : `${E.name}が あらわれた！`));
  let result = '';
  const canRun = opt.canRun != null ? opt.canRun : !E.big;
  const live = () => units().filter(u => u.d.hp > 0);
  // opt.hold：かてない たたかい（つみの やみ など）。hold かいの ターンが おわるか、みんなが たおれたら 'held' で おわる
  let rounds = 0;
  round: while (!result) {
    if (opt.hold && rounds++ >= opt.hold) { result = 'held'; break; }
    // みかたの ばん（主人公 → なかまの じゅん）
    for (const u of units()) {
      if (u.d.hp <= 0) continue;
      if (u.d.cond === 'poison' && u.d.hp > 1) {
        const pd = Math.min(u.d.hp - 1, Math.max(1, Math.round(u.st.hp / 14)));
        u.d.hp -= pd; G.shake = .2; sfx.poison(); updateStatus();
        await say(`${u.name}は どくで ${pd}の ダメージを うけた！`);
      }
      if (u.d.cond === 'para') {
        if (Math.random() < .3) { u.d.cond = null; updateStatus(); sfx.ok(); await say(`${u.name}の からだの しびれが とれた！`); }
        else { await say(`${u.name}は からだが しびれて うごけない！`); continue; }
      }
      const r = await unitTurn(u, canRun);
      if (r === 'run') { result = 'run'; break round; }
      if (!live().length) { result = opt.hold ? 'held' : 'lose'; break round; } // じかんぎれで たおれた とき
      if (!foesAlive().length) { result = 'win'; break round; }
    }
    // てきの ばん
    for (const F1 of foesAlive()) {
      if (result) break;
      if (F1.calm > 0) { F1.calm--; await say(`${F1.name}は おとなしく している。`); continue; }
      if (F1.flee && Math.random() < F1.flee) { // めずらしい てきは にげる ことが ある
        F1.fled = true; F1.gone = true; F1.hp = 0; F1.exp = 0; F1.gold = 0; F1.drop = null; sfx.move();
        const bx0 = F1.bx; await animate(.4, t => { F1.fade = 1 - t; F1.bx = bx0 + t * 40; });
        await say(`${F1.name}は にげだした！`);
        continue;
      }
      let acts = F1.acts;
      if (F1.double && Math.random() < F1.double) { acts++; G.shake = .5; sfx.roar(); await say(`${F1.name}は いかり くるって いる！\nすばやく うごいた！`); }
      for (let a = 0; a < acts && !result; a++) {
        if (!F1.big && Math.random() < .1) { await say(`${F1.name}は もじもじ して いる。`); continue; }
        await foeAttack(F1);
        if (!live().length) result = opt.hold ? 'held' : 'lose';
      }
    }
    if (!result && !foesAlive().length) result = foes.every(e => e.fled) ? 'fled' : 'win';
  }
  if (result === 'held') { units().forEach(u => { if (u.d.hp <= 0) u.d.hp = 1; }); updateStatus(); }
  else if (result !== 'lose' && s.hp <= 0) {
    s.hp = 1; updateStatus();
    await say('ページくん「{name}、しっかり！」\n{name}は なんとか おきあがった。');
  }

  if (result === 'win') {
    stopBgm(.15);
    const last = foes.filter(e => !e.gone);
    /* しれん（trial: true）：天の いきもの・ヨナの さかな・ゴリアテや オグの ような 人は たおさない。
       きえずに のこって「あなたを みとめよう」と みちを ひらく（E.trialWin で ことばを かえられる） */
    if (E.trial) { last.forEach(e => { e.hp = 1; e.fade = 1; }); sfx.fanfare(); await flash(.4, .4); }
    else { await animate(.9, t => last.forEach(e => { e.fade = 1 - t; })); sfx.win(); }
    const exp = foes.reduce((a, e) => a + e.exp, 0), gold = foes.reduce((a, e) => a + e.gold, 0);
    const winMsg = E.trial ? [].concat(E.trialWin || [`${E.name}「……みごとだ。\nあなたの ちからを みとめよう。」`, 'しれんを のりこえた！'])
      : [foes.length > 1 ? 'モヤモヤたちは みんな はれて きえた！' : `${E.name}は はれて きえた！`];
    await say(winMsg.concat([`けいけんち ${exp}と\n${gold} デナリを てに いれた！`]));
    s.exp += exp; s.gold += gold; updateStatus();
    for (const e of foes) if (e.drop && Math.random() < e.drop.p) { give(e.drop.item); sfx.item(); await say(`${ITEMS[e.drop.item].name}を ひろった！`); }
    await levelUps();
  }
  if (result === 'lose') {
    stopBgm(.4); sfx.sad();
    await say('{name}は たおれて しまった……');
    await fadeOut(1.0);
    G.enemy = null; G.foes = [];
    const cs = (CHAPTERS[s.ch] || CHAPTERS[1]).start;
    const r = s.rest || { map: cs.map, x: cs.x, y: cs.y };
    setMap(r.map, r.x, r.y, 'down');
    healFull(); clearConds(); writeSave();
    await fadeIn(1.0);
    await say(['ページくん「{name}、だいじょうぶ？\nここまで はこんで きたよ。」', 'ページくん「ゆっくり やすんだから、もう 元気いっぱいだ。\nレベルを あげて、また ちょうせん しよう！」']);
    if (Object.keys(s.team).some(id => s.team[id].hp <= 0)) await say('ページくん「たおれた なかまは、きょうかいの ぼくしさんに\nいきかえらせて もらおう！」');
    G.bgmLock = false;
    return 'lose';
  }
  if (units().some(u => u.d.hp <= 0) && !G.tipRevive) { G.tipRevive = true; await say('ページくん「たおれた なかまは、きょうかいの ぼくしさんに\nいきかえらせて もらおう！」'); }
  await fadeOut(.3);
  G.enemy = null; G.foes = []; G.scene = prevScene === 'battle' ? 'map' : prevScene; G.steps = 0; G.bgmLock = false; writeSave(); updateStatus();
  await fadeIn(.3);
  return result;
}
async function levelUps() {
  const s = G.save;
  while (s.exp >= expTo(s.lv + 1)) {
    const before = stats();
    s.lv++;
    const after = stats();
    for (const id in s.team) { const d = s.team[id]; if (d.hp > 0) { const a = dstats(id, s.lv - 1), b = dstats(id); d.hp += b.hp - a.hp; d.mp += b.mp - a.mp; } }
    s.hp += after.hp - before.hp; s.mp += after.mp - before.mp; updateStatus(); sfx.fanfare();
    const lines = [`${Object.keys(s.team).length ? 'みんなの レベルが あがった！\n' : ''}{name}は レベル ${s.lv}に あがった！`, `HP +${after.hp - before.hp}　しんこう +${after.mp - before.mp}\nこうげき +${after.atk - before.atk}　まもり +${after.def - before.def}`];
    const nk = SKILLS.find(k => k.lv === s.lv);
    if (nk) lines.push(`あたらしい わざ「${nk.name}」を おぼえた！`);
    await say(lines);
  }
  writeSave();
}

// むずかしさを えらぶ（はじめから の ときと、メニューから）
// えらぶ じゅん：やさしい（gentle）／ふつう（easy：まえの「やさしい」と おなじ）／むずかしい（hard）／もっと むずかしい（expert）
const DIFF_KEYS = ['gentle', 'easy', 'hard', 'expert'];
const DIFF_DESC = [
  'てきが とても\nよわい。\nどく・まひに\nならない。\nけいけんちは\n2ばい！',
  'じっくり えらんで たたかえる。\nてきの こうげきも すこし よわい。',
  `アクティブ せんとう！\nコマンドを ${ATB_SEC}びょう いないに\nえらばないと、てきが\nかってに こうげき して くる。\n\n（おにいさん・おねえさん むけ）`,
  'むずかしいより\nさらに きびしい！\n\n（おとな むけ）',
];
async function chooseDiff(canBack) {
  const opts = ['やさしい', 'ふつう', 'むずかしい', 'もっと むずかしい'].concat(canBack ? ['もどる'] : []);
  let start = Math.max(0, DIFF_KEYS.indexOf(G.save.diff)), i;
  for (;;) {
    i = await choose(opts, { title: canBack ? `いまの むずかしさ：${opts[start]}` : 'むずかしさを えらんでね', cls: 'wide', start, desc: k => DIFF_DESC[k] || 'もどる' });
    if (i > 3 || canBack) break;
    // さいしょに えらぶ ときは、まちがえて おして いないか「はい・いいえ」で たしかめる
    const ok = await choose(['はい', 'いいえ'], { cls: 'center', title: `むずかしさは「${opts[i]}」で いい？` });
    if (ok === 0) break;
    start = i; // いいえ → えらびなおし（いま えらんだ ところから）
  }
  if (i > 3) return;
  G.save.diff = DIFF_KEYS[i];
  if (G.save.diff === 'gentle') clearConds(); // やさしい では どく・まひに ならない
  if (canBack) await say(`むずかしさを「${opts[i]}」に したよ。`);
}

/* ========== フィールドの メニュー ========== */
async function fieldMenu() {
  for (;;) {
    const c = await choose(['ページくんに きく', 'どうぐ', 'わざ', 'つよさ', 'おぼえた ことば', 'むずかしさ', 'とじる'], { title: `${G.save.gold} デナリ　だい${G.save.ch}しょう` }) - 1;
    if (c === -1) {
      const ch = CHAPTERS[G.save.ch];
      const h = ch && ch.hint ? ch.hint(F()) : 'すきな ところを たんけん しよう！';
      await say(`ページくん「${h}」`);
      const keys = Object.keys(G.save.items).filter(id => ITEMS[id] && ITEMS[id].key && G.save.items[id] > 0);
      if (keys.length) await say('だいじな もの：' + keys.map(id => ITEMS[id].name).join('、'));
    } else if (c === 0) {
      const ids = usableItems(false);
      if (!ids.length) { await say('どうぐを もって いない。'); continue; }
      const i = await choose(ids.map(id => `${ITEMS[id].name} ×${G.save.items[id]}`).concat(['もどる']), { title: 'どうぐ', cls: 'wide', desc: k => k < ids.length ? ITEMS[ids[k]].info || '' : 'もどる' });
      if (i === ids.length) continue;
      const id = ids[i];
      await say(`${ITEMS[id].name}：${ITEMS[id].info}`, true);
      const u = await choose(['つかう', 'やめる']); hideMsg();
      if (u === 0) { const before = G.mapId; await useItem(id, false); if (G.mapId !== before) return; }
    } else if (c === 1) {
      const fieldOk = k => k.heal || k.healAll;
      const cs = units().filter(u => u.d.hp > 0 && u.skills.some(fieldOk));
      if (!cs.length) { await say('いま つかえる わざは ないよ。'); continue; }
      let u = cs[0];
      if (cs.length > 1) { const j = await choose(cs.map(x => `${x.name}（しんこう ${x.d.mp}）`).concat(['もどる']), { title: 'だれの わざを つかう？', cls: 'wide' }); if (j === cs.length) continue; u = cs[j]; }
      const ks = u.skills.filter(fieldOk);
      const i = await choose(ks.map(k => `${k.name}（${k.mp}）`).concat(['もどる']), { title: `${u.name}の しんこう ${u.d.mp}/${u.st.mp}`, cls: 'wide' });
      if (i === ks.length) continue;
      await castHeal(u, ks[i]);
    } else if (c === 2) {
      const s = G.save, st = stats();
      const gear = s.gear.length ? s.gear.map(g => esc(GEAR[g].name)).join('<br>') : 'まだ ない';
      const sk = learnedSkills().map(k => esc(k.name)).join('、');
      const nk = SKILLS.find(k => k.lv > s.lv);
      await showCard(`<div class="ctitle">${esc(s.name)} の つよさ</div><table class="st">
        <tr><td>レベル</td><td>${s.lv}</td></tr><tr><td>HP</td><td>${s.hp} / ${st.hp}</td></tr><tr><td>しんこう</td><td>${s.mp} / ${st.mp}</td></tr>
        <tr><td>こうげき</td><td>${st.atk}${s.vAtk ? `<br><span class="ref">（みことばの ちから +${s.vAtk}）</span>` : ''}</td></tr><tr><td>まもり</td><td>${st.def}</td></tr>
        <tr><td>けいけんち</td><td>${s.exp}（つぎまで ${expTo(s.lv + 1) - s.exp}）</td></tr><tr><td>お金</td><td>${s.gold} デナリ</td></tr>
        <tr><td>ぶき</td><td>${esc(ITEMS[s.wpn].name)}</td></tr><tr><td>ふく</td><td>${esc(ITEMS[s.arm].name)}</td></tr>
        <tr><td>神さまの ぶぐ</td><td>${gear}</td></tr><tr><td>わざ</td><td>${sk}${nk ? `<br><span class="ref">（Lv${nk.lv}で つぎの わざ）</span>` : ''}</td></tr>
        <tr><td>あそんだ じかん</td><td>${playTime()}</td></tr></table>` +
        Object.keys(s.team).map(id => {
          const d = s.team[id], ds = dstats(id), D = DISCIPLES[id];
          return `<div class="item drow">${PHOTO[id] ? `<img class="dface" src="img/faces/${id}.jpg" alt="">` : ''}<div><b>${esc(D.name)}</b>${s.active.includes(id) ? '（いっしょに いる）' : '（きょうかいで まっている）'}<br>` +
            (d.hp <= 0 ? '<span style="color:#ff8f8f">たおれている</span>' : `HP ${d.hp}/${ds.hp}　しんこう ${d.mp}/${ds.mp}`) +
            `<br>こうげき ${ds.atk}　まもり ${ds.def}<br>わざ：${D.skills.map(k => esc(k.name)).join('、')}</div></div>`;
        }).join(''));
    } else if (c === 3) {
      if (!G.save.verses.length) await say('まだ おぼえた ことばは ないよ。');
      else await showCard('<div class="ctitle">おぼえた ことば</div>' + G.save.verses.map(v => `<div class="item">${verseHTML(v)}</div>`).join(''));
    } else if (c === 4) {
      await chooseDiff(true);
    } else return;
  }
}

/* ========== マップで うごく ========== */
async function run(fn) {
  G.mode = 'busy'; held.length = 0;
  try { await fn(); } catch (e) { console.error(e); } finally { if (G.scene === 'map' && G.mode !== 'msg' && G.mode !== 'menu' && G.mode !== 'card') G.mode = 'map'; }
}
function tryMove(dir) {
  P.dir = dir;
  const [dx, dy] = DV[dir], nx = P.x + dx, ny = P.y + dy;
  const n = npcAt(nx, ny);
  if (n) { if (n.d.bump !== false) run(() => talkTo(n)); return; }
  const w = warpAt(nx, ny);
  if (w && w.when && !w.when(F())) { run(w.deny || (() => say('いまは そっちへ いけない みたいだ。'))); return; }
  if (chestAt(nx, ny)) { if (G.bumpCd <= 0) { sfx.bump(); G.bumpCd = .3; } return; }
  if (WALK.has(tileAt(nx, ny)) || w) {
    pushTrail();
    Object.assign(P, { fromX: P.x, fromY: P.y, tx: nx, ty: ny, mt: 0, moving: true });
  } else if (G.bumpCd <= 0) { sfx.bump(); G.bumpCd = .3; }
}
async function talkTo(n) {
  const back = { up: 'down', down: 'up', left: 'right', right: 'left' }[P.dir];
  if (!n.d.still && !String(n.pal).startsWith('sign')) n.dir = back;
  G.talkPal = n.pal;
  try { if (n.d.talk) await n.d.talk(n); } finally { G.talkPal = null; }
}
// ページくんの よびかけ：きろく してから REMIND_SEC びょう（15ふん）たつと、きょうかいで いのるように いう
const REMIND_SEC = 15 * 60;
const REMIND_MSG = [
  ['ページくん「ねえ、{name}。\nきょうかいで いのって、ぼうけんを きろく しているかい？」',
   'ページくん「きろく しないで モヤモヤに まけると、\nまえに きろくした ところまで もどって しまうんだ。」',
   'ページくん「きょうかいを 見つけたら、こまめに いのって きろく しようね！」',
   ...(IN_CLAUDE ? ['ページくん「スマホの ホームがめんから あそんで いる ときは、\n『ふっかつの じゅもん』も もらって おくと あんしんだよ。」'] : [])],
  ['ページくん「{name}、そろそろ きょうかいで いのろうよ。」',
   'ページくん「まけた ときは、さいごに きろくした ところから やりなおしに なるんだ。\nがんばった ぶんが きえたら かなしいよね。」'],
  ['ページくん「ひと やすみ しよう！\nきょうかいで いのって ぼうけんを きろく しておくと あんしんだよ。」',
   'ページくん「きろくは タイトルの『つづきから』で つかえるよ。」'],
];
function saveRemind() {
  if (G.remindAt == null || G.save.play < G.remindAt) G.remindAt = G.save.play;
  if (G.save.play - G.remindAt < REMIND_SEC) return false;
  G.remindAt = G.save.play;
  G.remindN = (G.remindN || 0) + 1;
  const pages = REMIND_MSG[(G.remindN - 1) % REMIND_MSG.length];
  run(() => say(pages));
  return true;
}
function onStep() {
  G.steps++;
  if (G.steps % 4 === 0) writeSave();
  const pz = units().filter(u => u.d.hp > 1 && u.d.cond === 'poison');
  if (pz.length) { pz.forEach(u => u.d.hp--); G.poisonFx = .22; sfx.poison(); updateStatus(); }
  const w = warpAt(P.x, P.y);
  if (w) { sfx.door(); run(() => w.to === 'church' ? enterChurch() : gotoMap(w.to, w.tx, w.ty, w.dir || P.dir)); return; }
  const tr = (MAP.triggers || []).find(t => P.x >= t.x && P.x < t.x + (t.w || 1) && P.y >= t.y && P.y < t.y + (t.h || 1) && (!t.when || t.when(F())));
  if (tr) { run(tr.run); return; }
  if (saveRemind()) return;
  const enc = MAP.enc;
  if (enc && (enc.tiles || 'd.C').includes(tileAt(P.x, P.y)) && G.steps >= 4 && Math.random() < (enc.rate || 1 / 14)) {
    const z = (enc.zones || []).find(z => P.x >= z.x && P.x < z.x + z.w && P.y >= z.y && P.y < z.y + z.h);
    const list = z ? z.list : enc.list;
    if (list && list.length) {
      const rare = enc.rare || (CHAPTERS[G.save.ch] || {}).rare;
      if (rare && ENEMIES[rare] && Math.random() < (G.save.diff === 'gentle' ? .1 : G.save.diff === 'expert' ? .02 : .03)) run(() => battle(rare, { wild: true }));
      else { const n = G.save.ch >= 2 ? groupSize() : 1; run(() => battle(Array.from({ length: n }, () => pick(list)), { wild: true })); }
    }
  }
}
async function examine() {
  const [dx, dy] = DV[P.dir], x = P.x + dx, y = P.y + dy;
  let n = npcAt(x, y);
  if (!n && tileAt(x, y) === 'X') n = npcAt(x + dx, y + dy); // カウンター ごしに はなす
  if (n) return talkTo(n);
  const c = chestAt(x, y);
  if (c) {
    if (G.save.opened[c.id]) return say('たからばこは からっぽだ。');
    G.save.opened[c.id] = true; sfx.item();
    if (c.gold) { giveGold(c.gold); return say(`たからばこを あけた！\n${c.gold} デナリ はいっていた！`); }
    const it = ITEMS[c.item];
    if (it.slot) {
      const cur = ITEMS[G.save[it.slot]];
      const better = it.slot === 'wpn' ? it.atk > (cur.atk || 0) : it.def > (cur.def || 0);
      if (better) { G.save[it.slot] = c.item; writeSave(); updateStatus(); return say(`たからばこを あけた！\n${it.name}を てに いれて、そうびした！`); }
      giveGold(Math.round(it.price / 2)); return say(`たからばこを あけた！\n${it.name}が はいっていたが、いまの ほうが つよいので\nうって ${Math.round(it.price / 2)} デナリに した。`);
    }
    give(c.item, c.n || 1);
    return say(`たからばこを あけた！\n${it.name}${(c.n || 1) > 1 ? ' ×' + c.n : ''}を てに いれた！`);
  }
  const ex = (MAP.looks || []).find(l => l.x === x && l.y === y) || (MAP.tileLooks && MAP.tileLooks[tileAt(x, y)] && { text: MAP.tileLooks[tileAt(x, y)] });
  if (ex) return ex.run ? ex.run() : say(ex.text);
}

/* ========== にゅうりょく ========== */
const held = [];
const KEYMAP = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right',
                 Enter: 'ok', ' ': 'ok', z: 'ok', Z: 'ok', Escape: 'menu', x: 'menu', X: 'menu', m: 'menu', M: 'menu' };
function pressDir(k) {
  if (G.mode === 'menu' && G.menu) G.menu.dir ? G.menu.dir(k) : G.menu.move(k === 'up' || k === 'left' ? -1 : 1);
  else if (G.mode === 'map' && G.scene === 'map' && !P.moving) tryMove(k);
}
function pressOk() {
  if (G.mode === 'msg') advanceMsg();
  else if (G.mode === 'menu' && G.menu) G.menu.ok();
  else if (G.mode === 'card' && G.card) G.card();
  else if (G.mode === 'shoot' && G.shoot) G.shoot.ok();
  else if (G.mode === 'map' && !P.moving) run(examine);
}
function pressMenu() {
  if (G.mode === 'map' && G.scene === 'map' && !P.moving) run(fieldMenu);
  else if (G.mode === 'menu' && G.menu && G.menu.back) G.menu.back();
}
addEventListener('keydown', e => {
  if (G.mode === 'name') return;
  const k = KEYMAP[e.key]; if (!k) return;
  e.preventDefault(); audio();
  if (k === 'ok') { if (!e.repeat) pressOk(); return; }
  if (k === 'menu') { if (!e.repeat) pressMenu(); return; }
  if (!held.includes(k)) held.push(k);
  if (!e.repeat) pressDir(k);
});
addEventListener('keyup', e => { const k = KEYMAP[e.key]; const i = held.indexOf(k); if (i >= 0) held.splice(i, 1); });
addEventListener('blur', () => { held.length = 0; });
document.querySelectorAll('.dpad button').forEach(b => {
  const k = b.dataset.dir;
  const up = () => { b.classList.remove('on'); const i = held.indexOf(k); if (i >= 0) held.splice(i, 1); };
  b.addEventListener('pointerdown', e => { e.preventDefault(); audio(); try { b.setPointerCapture(e.pointerId); } catch (_) {} b.classList.add('on'); if (!held.includes(k)) held.push(k); pressDir(k); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => b.addEventListener(ev, up));
  b.addEventListener('contextmenu', e => e.preventDefault());
});
$('btnA').addEventListener('pointerdown', e => { e.preventDefault(); audio(); pressOk(); });
$('btnMenu').addEventListener('pointerdown', e => { e.preventDefault(); audio(); pressMenu(); });
$('menuTop').addEventListener('click', () => { audio(); pressMenu(); });
msgEl.addEventListener('click', () => { audio(); pressOk(); });
chapEl.addEventListener('click', () => { audio(); pressOk(); });

/* ========== タイトル ========== */
const stars = Array.from({ length: 70 }, () => ({ x: Math.random() * W, y: Math.random() * H * .7, p: Math.random() * 7, s: Math.random() < .2 ? 2 : 1 }));
const titleArtEl = $('titleArt');
// ほうがく（画面の 左上）：北が 上。むいて いる ほうが きいろく ひかる
const compassEl = $('compass'), cpNeedle = $('cpNeedle'), CP_ROT = { up: 0, right: 90, down: 180, left: 270 };
let cpKey = '';
function syncCompass() {
  if (!compassEl) return;
  const show = G.scene === 'map' && !!MAP && $('msg').classList.contains('hidden') && $('menu').classList.contains('hidden') && $('card').classList.contains('hidden');
  const key = show ? P.dir : '';
  if (key === cpKey) return; cpKey = key;
  compassEl.classList.toggle('hidden', !show);
  if (!show) return;
  cpNeedle.setAttribute('transform', `rotate(${CP_ROT[P.dir] || 0} 50 50)`);
  compassEl.querySelectorAll('text[data-d]').forEach(t => t.classList.toggle('on', t.dataset.d === P.dir));
}
function drawTitle() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#05051a'); g.addColorStop(1, '#2a1d46'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  stars.forEach(s => { const a = .4 + .6 * Math.abs(Math.sin(G.t * 1.5 + s.p)); ctx.fillStyle = `rgba(255,250,220,${a})`; ctx.fillRect(s.x, s.y, s.s, s.s); });
  glow(196, 24, 16, 'rgba(255,250,200,A)', .7); ctx.fillStyle = '#fffbe0'; ctx.fillRect(195, 20, 3, 9); ctx.fillRect(192, 23, 9, 3);
  ctx.fillStyle = '#2a2440'; ctx.fillRect(0, H - 22, W, 22);
  ctx.save(); ctx.translate(W / 2 - 40, H - 52); ctx.scale(2, 2);
  drawPerson(0, 0, 'down', Math.floor(G.t * 2) % 2, 'hero');
  drawBook(16, 2 + Math.sin(G.t * 4) * 1.5);
  drawPerson(26, 0, 'down', 0, 'jesus');
  ctx.restore();
}
/* ブラウザは さいしょに 1かい さわるまで おとを ならせない。
   はじめて ひらいた ときは「タップして はじめよう」を 出して、さわった しゅんかんに タイトルの きょくを ならす */
let tapped = false;
const EVS = ['pointerdown', 'touchend', 'click', 'keydown']; // iPhone でも おとが でる ように いろいろな さわりかたで
function tapToStart() {
  if (tapped) return Promise.resolve();
  try { audio(); } catch (e) {} // ゆるされて いれば この まま ながれる
  if (muted || (ac && ac.state === 'running')) { tapped = true; return Promise.resolve(); }
  const el = $('tapStart'); if (el) el.classList.remove('hidden');
  return new Promise(res => {
    const go = e => {
      if (e && e.target && e.target.closest && e.target.closest('#sound')) return; // おとの ボタンは べつ
      tapped = true; EVS.forEach(t => removeEventListener(t, go, true));
      if (el) el.classList.add('hidden');
      audio();
      // おなじ タップの「クリック」で すぐに 出る メニューを えらんで しまわない ように、すこし まつ
      const until = performance.now() + 500;
      const block = ev => { if (performance.now() < until) { ev.stopPropagation(); ev.preventDefault(); } else removeEventListener('click', block, true); };
      addEventListener('click', block, true);
      setTimeout(res, 450);
    };
    EVS.forEach(t => addEventListener(t, go, true));
  });
}
async function titleScreen() {
  G.scene = 'title'; G.mode = 'none'; G.bgmLock = false; titleBox.classList.remove('hidden'); updateStatus();
  playBgm('title');
  await tapToStart();
  const hasSave = hasSaveFile();
  const opts = ['はじめから'];
  if (hasSave) opts.push('つづきから');
  if (IN_CLAUDE) opts.push('じゅもんで つづきから');
  opts.push('おぼえた ことば');
  const o = opts[await choose(opts, { cls: 'center' })];

  if (o === 'はじめから') {
    const n = await chooseSlot('どの きろくに ぼうけんを かく？');
    if (!n) return titleScreen();
    if (loadSlot(n)) {
      const c = await choose(['いいえ', 'はい'], { cls: 'center', title: `きろく${n}の まえの ぼうけんは きえるよ。\nいい？` });
      if (c !== 1) return titleScreen();
      try { localStorage.removeItem(slotKey(n)); } catch (e) {}
    }
    G.slot = n;
    titleBox.classList.add('hidden');
    const name = await askName();
    G.save = newSave(); G.save.name = name; G.qpool = []; G.remindAt = 0;
    await chooseDiff(false);
    await fadeOut(.4);
    G.scene = 'black'; updateStatus();
    G.fade = 0;
    if (RPG.prologue) await RPG.prologue();
    await chapterStart(1);
    G.mode = 'map';
    return;
  }
  if (o === 'つづきから') {
    const n = await chooseSlot('どの きろくから はじめる？', { onlyUsed: true });
    if (!n) return titleScreen();
    G.slot = n; G.save = loadSlot(n);
    return resumeGame();
  }
  if (o === 'じゅもんで つづきから') {
    titleBox.classList.add('hidden');
    for (;;) {
      const v = await spellDialog({ input: true, title: 'ふっかつの じゅもんを\nぜんぶ はりつけてね' });
      if (v == null) return titleScreen();
      const s = await readSpell(v);
      if (!s) { sfx.bad(); await say('じゅもんが ちがう みたい……。\nさいごまで ぜんぶ はりつけてね。'); continue; }
      // あいて いる きろくに いれる（ぜんぶ つかって いたら どこに いれるか きく）
      let n = [1, 2, 3].find(k => !loadSlot(k));
      if (!n) n = await chooseSlot(`${s.name}（Lv${s.lv}）の ぼうけんを\nどの きろくに いれる？（まえの きろくは きえるよ）`);
      if (!n) continue;
      G.slot = n; G.save = s;
      try { localStorage.setItem(slotKey(n), JSON.stringify(s)); } catch (e) {}
      sfx.fanfare();
      await say(`じゅもんが とどいた！\n${s.name}　Lv${s.lv}　だい${s.ch}しょう`);
      return resumeGame();
    }
  }
  const n = hasSave ? await chooseSlot('どの きろくの ことばを 見る？', { onlyUsed: true }) : 0;
  const vs = n ? loadSlot(n).verses : [];
  if (!vs.length) {
    if (!hasSave || n) await say('まだ おぼえた ことばは ないよ。\nぼうけんで あつめよう！');
  } else {
    titleBox.classList.add('hidden');
    await showCard('<div class="ctitle">おぼえた ことば</div>' + vs.map(v => `<div class="item">${verseHTML(v)}</div>`).join(''));
  }
  return titleScreen();
}
// つづきから はじめる（G.save と G.slot を きめて から よぶ）
async function resumeGame() {
  {
    G.qpool = []; G.remindAt = G.save.play;
    titleBox.classList.add('hidden');
    await fadeOut(.3);
    const s = G.save;
    if (!s.map || !MAPS[s.map]) { G.fade = 0; await chapterStart(CHAPTERS[s.ch] ? s.ch : 1); G.mode = 'map'; return; }
    if (s.ch > 1 && CHAPTERS[s.ch] && !s.flags[`ch${s.ch}_go`]) { // まえの 章を クリアした あとに、つぎの 章が できあがった とき
      G.fade = 0; G.scene = 'black'; updateStatus(); await fadeIn(.2);
      await say(`ページくん「おかえり、{name}！\nだい${s.ch}しょうが できあがったよ！ ページを めくろう！」`);
      await fadeOut(.3); await chapterStart(s.ch); G.mode = 'map'; return;
    }
    setMap(s.map, s.x, s.y, s.dir);
    await fadeIn(.6);
    await run(async () => {
      await say('ページくん「おかえり、{name}！\nつづきから いこう！」');
      if (!CHAPTERS[s.ch]) await say(`ページくん「だい${s.ch}しょうは いま じゅんびちゅう なんだ。\nできるまで、すきな ところを あるいてね。」`);
      if (MAP.onEnter) await MAP.onEnter();
    });
    return;
  }
}

/* ========== まいフレーム ========== */
let last = performance.now();
function frame(now) {
  const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now; G.t += dt;
  if (G.scene !== 'title' && G.save.name) G.save.play += dt;
  for (let i = G.anims.length - 1; i >= 0; i--) {
    const a = G.anims[i]; a.t += dt; const p = Math.min(1, a.t / a.dur); a.fn(p);
    if (p >= 1) { G.anims.splice(i, 1); a.res(); }
  }
  G.shake = Math.max(0, G.shake - dt); G.bumpCd -= dt;
  (G.foes || []).forEach(e => { if (e.hit > 0) e.hit = Math.max(0, e.hit - dt); if (e.atkFx > 0) e.atkFx = Math.max(0, e.atkFx - dt); });
  // アクティブ せんとう：メニューが でて いる あいだだけ じかんが へる
  if (G.atbOn && G.scene === 'battle' && G.mode === 'menu' && G.menu) { G.atbLeft -= dt; if (G.atbLeft <= 0 && G.menu.timeout) G.menu.timeout(); }

  if (G.scene === 'map' && MAP) {
    if (!G.bgmLock) { const b = typeof MAP.bgm === 'function' ? MAP.bgm(F()) : MAP.bgm; if (b) playBgm(b); }
    if (P.moving) {
      P.mt += dt / (P.spd || 0.17);
      if (P.mt >= 1) {
        P.mt = 1; P.moving = false; P.x = P.tx; P.y = P.ty;
        if (P.res) { const r = P.res; P.res = null; r(); }
        else if (G.mode === 'map') onStep();
      }
    }
    if (!P.moving && G.mode === 'map' && held.length) tryMove(held[held.length - 1]);
    for (const n of G.npcs) {
      if (n.moving) { n.mt += dt / (n.spd || .32); if (n.mt >= 1) { n.mt = 1; n.moving = false; if (n.res) { const r = n.res; n.res = null; r(); } } continue; }
      if (!n.d.wander || G.mode !== 'map' || !npcOn(n)) continue;
      n.cd -= dt; if (n.cd > 0) continue; n.cd = 1.5 + Math.random() * 2.5;
      const dir = ['up', 'down', 'left', 'right'][rand(4)], [dx, dy] = DV[dir], nx = n.x + dx, ny = n.y + dy;
      n.dir = dir;
      if (Math.abs(nx - n.d.x) > n.d.wander || Math.abs(ny - n.d.y) > n.d.wander) continue;
      if (!canStand(nx, ny) || (nx === P.x && ny === P.y) || (nx === P.tx && ny === P.ty) || npcAt(nx, ny)) continue;
      stepNpc(n, dir);
    }
    const [rx, ry] = heroPos(), [dx, dy] = DV[P.dir];
    const tx = rx + 4 - dx * 11 + (dy !== 0 ? 9 : 0), ty = ry - 2 - dy * 9;
    const k = Math.min(1, dt * 6); G.gx += (tx - G.gx) * k; G.gy += (ty - G.gy) * k;
  }

  ctx.save();
  if (G.shake > 0) ctx.translate(Math.round((Math.random() - .5) * 6), Math.round((Math.random() - .5) * 6));
  if (titleArtEl) titleArtEl.classList.toggle('hidden', G.scene !== 'title'); // タイトルの うしろの え
  if (G.scene === 'title') drawTitle();
  else if (G.scene === 'map' && MAP) drawMap();
  else if (G.scene === 'cut' && G.cutDraw) G.cutDraw(ctx);
  else if (G.scene === 'battle') { drawBattle(); if (G.atbOn && G.mode === 'menu') drawAtb(); }
  else if (G.scene === 'shoot' && G.shoot) { G.shoot.update(dt); G.shoot.draw(); }
  else { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }
  ctx.restore();
  if (G.flash > 0) { ctx.fillStyle = `rgba(255,253,235,${G.flash})`; ctx.fillRect(0, 0, W, H); }
  if (G.poisonFx > 0) { G.poisonFx -= dt; ctx.fillStyle = `rgba(150,40,200,${Math.max(0, G.poisonFx) * 1.6})`; ctx.fillRect(0, 0, W, H); }
  if (G.fade > 0) { ctx.fillStyle = `rgba(0,0,0,${G.fade})`; ctx.fillRect(0, 0, W, H); }
  syncFoeImgs(); syncCompass();
}
function loop(now) { frame(now); requestAnimationFrame(loop); }

/* ========== シューティング（中ボスとの たたかいを ミニゲームに する） ==========
   shooter('c4_ignoreBig', { minion: 'c4_ignore', lambs: 3, intro: [...] }) → 'win' か 'quit'
   ・←↑↓→（スマホは じゅうじボタン か 画面を なぞる）で うごく。ひかりの ことばは じどうで でる
   ・けってい：いのり（てきの たまを ぜんぶ けす。1かいの ちょうせんで 2かい）
   ・まいごの 子ひつじに さわると たすけられる。opt.lambs ひき たすけると ボスが でて くる。ボスの ときは ハートが 1つ もどる
   ・ひかりの まきもの を とると しばらく 3ほうこうに うてる
   ・まけても なにも へらない。「もう いちど」で すぐ やりなおせる */
let SHOOT_DRAG = null;
cv.addEventListener('pointerdown', e => { if (G.scene === 'shoot' && G.shoot) { SHOOT_DRAG = { id: e.pointerId }; shootPointer(e); try { cv.setPointerCapture(e.pointerId); } catch (_) {} } });
cv.addEventListener('pointermove', e => { if (SHOOT_DRAG && SHOOT_DRAG.id === e.pointerId) shootPointer(e); });
['pointerup', 'pointercancel'].forEach(ev => cv.addEventListener(ev, () => { SHOOT_DRAG = null; if (G.shoot) G.shoot.goal = null; }));
function shootPointer(e) {
  const S = G.shoot; if (!S) return;
  const r = cv.getBoundingClientRect(), sc = Math.min(r.width / W, r.height / H); // object-fit:contain（上よせ）
  const ox = r.left + (r.width - W * sc) / 2;
  // ゆびで ひーろーが かくれない ように すこし 上に
  S.goal = { x: (e.clientX - ox) / sc, y: (e.clientY - r.top) / sc - 14 };
}
async function shooter(key, opt = {}) {
  const s = G.save, D = ENEMIES[key];
  const diff = s.diff || 'easy';
  // ライフは どの むずかしさでも 5。やさしい・ふつうは たまを おそく・すくなく、ボスの HPを ひくく、いのりを おおく する
  const K = { gentle: { hearts: 5, spd: .5, hp: 50, rate: 1.75, bombs: 4, inv: 2.4, hitR: 1.2, ring: false, gap: 2, drop: .3 }, easy: { hearts: 5, spd: .68, hp: 72, rate: 1.3, bombs: 3, inv: 2, hitR: 1.8, ring: true, gap: 1, drop: .2 }, hard: { hearts: 5, spd: 1.1, hp: 120, rate: .8, bombs: 2, inv: 1.6, hitR: 2.5, ring: true, gap: 1, drop: .12 }, expert: { hearts: 3, spd: 1.2, hp: 144, rate: .72, bombs: 2, inv: 1.6, hitR: 2.5, ring: true, gap: 1, drop: .12 } }[diff] || { hearts: 5, spd: .68, hp: 72, rate: 1.3, bombs: 3, inv: 2, hitR: 1.8, ring: true, gap: 1, drop: .2 };
  const needLambs = opt.lambs || 3;
  // ひろう もの（ふつうは 子ひつじ。opt.pick で かえられる）と せいけい（opt.bg：'valley' たに／'slope' けわしい のぼりざか）
  const PK = Object.assign({ name: '子ひつじ', verb: 'たすけた', sprite: 'sheep', fall: false }, opt.pick || {});
  const SLOPE = opt.bg === 'slope';
  const prevScene = G.scene;
  const bossImg = D.img ? Object.assign(new Image(), { className: 'foeimg shootimg', alt: '', src: `img/bosses/${D.img}.jpg` }) : null;
  const team = (s.active || []).filter(id => s.team[id] && s.team[id].hp > 0 && DISCIPLES[id]);
  G.bgmLock = true; stopBgm(.1);
  sfx.encounter();
  await animate(.5, t => G.flash = (Math.floor(t * 6) % 2) * .7); G.flash = 0;
  await fadeOut(.2);

  const make = () => ({
    hx: W / 2, hy: H - 24, hearts: K.hearts, inv: 0, fireCd: 0, power: 0, bombs: K.bombs, bombFx: 0, saved: 0,
    shots: [], eb: [], foes: [], lambs: [], items: [], parts: [], trail: [], scroll: 0,
    spawnCd: 1.2, lambCd: 2.5, rockCd: 4, rocks: [], t: 0, state: 'wait', count: 3, goal: null,
    boss: { on: false, x: W / 2, y: -40, hp: K.hp, max: K.hp, t: 0, pat: 0, patCd: 2, hit: 0, fade: 0, rage: false },
  });
  let S;
  const B = () => S.boss;
  const near = (a, b, r) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2 < r * r;
  const burst = (x, y, col, n = 8) => { for (let i = 0; i < n; i++) { const a = Math.random() * 7, v = 20 + Math.random() * 50; S.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: .5, col }); } };
  const ebullet = (x, y, ang, v, r = 2.6, col = '#9af0e0') => S.eb.push({ x, y, vx: Math.cos(ang) * v * K.spd, vy: Math.sin(ang) * v * K.spd, r, col });
  const hurt = () => {
    if (S.inv > 0 || S.state !== 'play') return;
    S.hearts--; S.inv = K.inv; G.shake = .4; sfx.hurt(); burst(S.hx, S.hy, '#ff8080');
    if (S.hearts <= 0) { S.state = 'lose'; S.endT = 1.4; sfx.sad(); }
  };
  const bomb = () => {
    if (S.state !== 'play' || S.bombs <= 0) return;
    S.bombs--; S.bombFx = 1; sfx.light(); G.flash = .7;
    S.eb.forEach(b => burst(b.x, b.y, '#fff6c0', 2)); S.eb = [];
    S.foes.forEach(f => { burst(f.x, f.y, '#fff6c0'); }); S.foes = [];
    S.rocks.forEach(r => burst(r.x, r.y, '#fff6c0', 4)); S.rocks = [];
    if (B().on) { B().hp -= 6; B().hit = .3; }
  };
  const shootLine = text => { S.line = text; S.lineT = 2.6; };
  // なかまは ひーろーの よこと うしろに すこし おくれて ついて くる
  const MATE = [[-15, 7], [15, 7], [0, 15]];
  const matePos = i => { const p = S.trail[Math.min(S.trail.length - 1, 5 + i * 3)] || [S.hx, S.hy], o = MATE[i % 3]; return [Math.max(6, Math.min(W - 6, p[0] + o[0])), Math.min(H - 4, p[1] + o[1])]; };

  const update = dt => {
    S.t += dt; S.scroll += dt * (SLOPE ? 44 : 30);
    if (G.flash > 0) G.flash = Math.max(0, G.flash - dt * 1.8); // ひかりは すぐに きえる
    S.parts = S.parts.filter(p => (p.t -= dt) > 0); S.parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; });
    if (S.lineT > 0) S.lineT -= dt;
    if (S.bombFx > 0) S.bombFx -= dt * 1.5;
    if (S.state === 'wait') return;
    if (S.state === 'count') { S.count -= dt; if (S.count <= 0) { S.state = 'play'; sfx.ok(); } return; }
    if (S.state === 'win' || S.state === 'lose') { S.endT -= dt; if (S.state === 'win') { B().fade = Math.max(0, B().fade - dt * .8); if (Math.random() < .5) burst(B().x + (Math.random() - .5) * 50, B().y + (Math.random() - .5) * 50, '#a0f0e0', 3); } if (S.endT <= 0) S.done(S.state); return; }
    if (S.paused) return;
    // ひーろーを うごかす
    let mx = 0, my = 0;
    if (held.includes('left')) mx--; if (held.includes('right')) mx++; if (held.includes('up')) my--; if (held.includes('down')) my++;
    const sp = 95;
    if (mx || my) { const l = Math.hypot(mx, my); S.hx += mx / l * sp * dt; S.hy += my / l * sp * dt; }
    else if (S.goal) { const dx = S.goal.x - S.hx, dy = S.goal.y - S.hy, l = Math.hypot(dx, dy); if (l > 1) { const m = Math.min(l, sp * 1.4 * dt); S.hx += dx / l * m; S.hy += dy / l * m; } }
    S.hx = Math.max(8, Math.min(W - 8, S.hx)); S.hy = Math.max(H * .38, Math.min(H - 8, S.hy));
    S.trail.unshift([S.hx, S.hy]); if (S.trail.length > 40) S.trail.pop();
    if (S.inv > 0) S.inv -= dt;
    if (S.power > 0) S.power -= dt;
    // ひかりの ことば（じどう）
    S.fireCd -= dt;
    if (S.fireCd <= 0) {
      S.fireCd = .17;
      S.shots.push({ x: S.hx, y: S.hy - 8, vx: 0, vy: -230, d: 1 });
      if (S.power > 0) { S.shots.push({ x: S.hx - 3, y: S.hy - 6, vx: -60, vy: -215, d: 1 }, { x: S.hx + 3, y: S.hy - 6, vx: 60, vy: -215, d: 1 }); }
      // なかまも すこし うつ（ひとりずつ じゅんばんに）
      if (team.length && Math.floor(S.t / .17) % 2 === 0) team.forEach((id, i) => { const p = matePos(i); S.shots.push({ x: p[0], y: p[1] - 6, vx: 0, vy: -200, d: .5, mate: true }); });
      if (Math.floor(S.t / .17) % 6 === 0) sfx.blip();
    }
    S.shots.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; });
    S.shots = S.shots.filter(b => b.y > -8 && b.x > -8 && b.x < W + 8 && !b.gone);
    // ざこ（モヤモヤ）
    S.spawnCd -= dt;
    if (S.spawnCd <= 0) {
      S.spawnCd = (B().on ? 4.2 : 1.6) * K.rate;
      const n = B().on ? 2 : 2 + rand(2), x0 = 30 + Math.random() * (W - 60), side = Math.random() < .5 ? -1 : 1;
      for (let i = 0; i < n; i++) S.foes.push({ x: x0 + (i - (n - 1) / 2) * 22, y: -10 - i * 14, t: i * .3, side, hp: 3, shot: 1 + Math.random() * 1.5 });
    }
    S.foes.forEach(f => {
      f.t += dt; f.y += 26 * dt * (B().on ? .8 : 1); f.x += Math.sin(f.t * 2.2) * 30 * dt * f.side;
      f.shot -= dt;
      if (f.shot <= 0 && f.y > 0 && f.y < H * .6) { f.shot = 2.2 * K.rate + Math.random(); ebullet(f.x, f.y + 4, Math.atan2(S.hy - f.y, S.hx - f.x), 55, 2.2, '#c0e0d8'); }
      if (near(f, { x: S.hx, y: S.hy }, 9)) { f.hp = 0; hurt(); }
    });
    // ひろう もの（子ひつじは よこに あるく。fall の ものは 上から ながれて くる）
    S.lambCd -= dt;
    if (S.lambCd <= 0 && S.lambs.length < 2) {
      S.lambCd = B().on ? 7 : 3.2;
      if (PK.fall) S.lambs.push({ x: 24 + Math.random() * (W - 48), y: -10, vx: 0, vy: 26 + Math.random() * 8, t: 0 });
      else { const fromL = Math.random() < .5; S.lambs.push({ x: fromL ? -10 : W + 10, y: H * .5 + Math.random() * (H * .42), vx: (fromL ? 1 : -1) * (22 + Math.random() * 10), vy: 0, t: 0 }); }
    }
    S.lambs.forEach(l => {
      l.t += dt; l.x += l.vx * dt; l.y += l.vy * dt;
      if (near(l, { x: S.hx, y: S.hy }, 11)) {
        l.gone = true; S.saved++; sfx.item(); burst(l.x, l.y, '#ffffff', 10);
        if (B().on) { if (S.hearts < K.hearts) { S.hearts++; shootLine(`${PK.name}を ${PK.verb}！ ハートが 1つ もどった！`); } else shootLine(`${PK.name}を ${PK.verb}！`); }
        else if (S.saved < needLambs) shootLine(`${PK.name}を ${PK.verb}！（${S.saved}/${needLambs}）`);
        if (!B().on && S.saved >= needLambs) { B().on = true; B().y = -40; G.shake = 1.2; sfx.roar(); shootLine(`${D.name}が あらわれた！`); playBgm('bigfight'); }
      }
    });
    S.lambs = S.lambs.filter(l => !l.gone && l.x > -20 && l.x < W + 20 && l.y < H + 12);
    // のぼりざか：上から いわが ころがって くる（まえに「！」で しらせる。ひかりでは こわせない。いのりで けせる）
    if (SLOPE) {
      S.rockCd -= dt;
      if (S.rockCd <= 0) { S.rockCd = (B().on ? 5.5 : 3.4) * K.rate + Math.random() * 1.5; S.rocks.push({ x: 20 + Math.random() * (W - 40), y: -14, warn: 1, vy: 0, rot: 0, r: 7 }); }
      S.rocks.forEach(r => {
        if (r.warn > 0) { r.warn -= dt; if (r.warn <= 0) { r.vy = 70 * K.spd + 20; sfx.bump(); } return; }
        r.y += r.vy * dt; r.vy += 30 * dt; r.x += Math.sin(r.y * .08) * 12 * dt; r.rot += dt * 6;
        if (near(r, { x: S.hx, y: S.hy }, r.r + K.hitR)) { r.gone = true; burst(r.x, r.y, '#a8885a', 10); hurt(); }
      });
      S.rocks = S.rocks.filter(r => !r.gone && r.y < H + 16);
    }
    // ひかりの まきもの
    S.items.forEach(it => { it.y += 30 * dt; it.t = (it.t || 0) + dt; if (near(it, { x: S.hx, y: S.hy }, 11)) { it.gone = true; S.power = 9; sfx.good(); shootLine('ひかりの まきもの！ 3ほうこうに ひかりが でる！'); } });
    S.items = S.items.filter(it => !it.gone && it.y < H + 10);
    // ボス
    const b = B();
    if (b.on) {
      b.t += dt; b.fade = Math.min(1, b.fade + dt);
      const ty = 46; b.y += (ty - b.y) * Math.min(1, dt * 2);
      b.x = W / 2 + Math.sin(b.t * (b.rage ? .9 : .6)) * (W * .3);
      if (b.hit > 0) b.hit -= dt;
      if (!b.rage && b.hp < b.max / 2) { b.rage = true; G.shake = .8; sfx.roar(); shootLine(`${D.name}が おこりだした！`); }
      b.patCd -= dt;
      if (b.patCd <= 0 && b.y > 20) {
        const pats = b.rage && K.ring ? 4 : 3, p = b.pat++ % pats;
        b.patCd = (b.rage ? 1.7 : 2.3) * K.rate;
        const ang = Math.atan2(S.hy - b.y, S.hx - b.x);
        if (p === 0) for (let i = -1; i <= 1; i++) ebullet(b.x, b.y + 14, ang + i * .2, 70); // ねらいうち
        if (p === 1) for (let i = 0; i < 7; i++) ebullet(b.x, b.y + 14, Math.PI / 2 + (i - 3) * .28, 55, 3, '#a0f0e0'); // おうぎ
        if (p === 2) { const gap = 1 + rand(6); for (let i = 0; i < 9; i++) if (Math.abs(i - gap) > K.gap) S.eb.push({ x: 14 + i * 26.5, y: 50, vx: 0, vy: 42 * K.spd, r: 4, col: '#6ad0ff', wave: true }); } // つめたい なみ（すきまを くぐる）
        if (p === 3) for (let i = 0; i < 12; i++) ebullet(b.x, b.y, i / 12 * Math.PI * 2 + b.t, 48, 2.6, '#c0a0ff'); // わっか
      }
      if (near({ x: b.x, y: b.y }, { x: S.hx, y: S.hy }, 22)) hurt();
    }
    // あたりはんてい
    S.shots.forEach(sh => {
      for (const f of S.foes) if (f.hp > 0 && near(sh, f, 8)) { f.hp -= sh.d; sh.gone = true; if (f.hp <= 0) { burst(f.x, f.y, '#c0e0d8'); sfx.hit(); if (Math.random() < K.drop && S.power <= 0 && !S.items.length) S.items.push({ x: f.x, y: f.y }); } break; }
      if (!sh.gone && b.on && b.fade > .5 && Math.abs(sh.x - b.x) < 26 && Math.abs(sh.y - b.y) < 30) { sh.gone = true; b.hp -= sh.d; b.hit = .12; if (Math.random() < .3) burst(sh.x, sh.y, '#fff6c0', 2); }
    });
    S.foes = S.foes.filter(f => f.hp > 0 && f.y < H + 12);
    S.eb.forEach(e => { e.x += e.vx * dt; e.y += e.vy * dt; if (near(e, { x: S.hx, y: S.hy }, e.r + K.hitR)) { e.gone = true; hurt(); } });
    S.eb = S.eb.filter(e => !e.gone && e.y < H + 8 && e.y > -10 && e.x > -10 && e.x < W + 10);
    if (b.on && b.hp <= 0 && S.state === 'play') { b.hp = 0; S.state = 'win'; S.endT = 2.2; S.eb = []; S.foes = []; S.rocks = []; sfx.win(); G.flash = .8; }
  };

  const heart = (x, y, on) => {
    ctx.fillStyle = on ? '#ff5a6a' : '#4a3a48';
    ctx.fillRect(x + 1, y, 2, 1); ctx.fillRect(x + 4, y, 2, 1); ctx.fillRect(x, y + 1, 7, 2); ctx.fillRect(x + 1, y + 3, 5, 1); ctx.fillRect(x + 2, y + 4, 3, 1); ctx.fillRect(x + 3, y + 5, 1, 1);
  };
  // けわしい のぼりざか（いわやまの あいだを、ジグザグの さかみちが 上へ 上へと つづく）
  const drawSlope = () => {
    const sc = S.scroll, g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#b08a58'); g.addColorStop(1, '#5a4026');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // ななめの ちそう（しまもよう）
    ctx.fillStyle = 'rgba(60,40,20,.25)';
    for (let i = 0; i < 9; i++) { const y0 = ((i * 31 + sc * .8) % (H + 60)) - 40; ctx.beginPath(); ctx.moveTo(0, y0); ctx.lineTo(W, y0 - 34); ctx.lineTo(W, y0 - 30); ctx.lineTo(0, y0 + 4); ctx.fill(); }
    for (let y = 0; y < H; y += 3) {
      const v = y - sc, k = 1 - y / H * .35;
      // ジグザグの さかみち と きざんだ だんだん
      const pc = W / 2 + Math.sin(v * .022) * 46 + Math.sin(v * .061) * 8, pw = 30 + Math.sin(v * .05) * 4;
      ctx.fillStyle = `rgb(${Math.round(206 * k)},${Math.round(172 * k)},${Math.round(112 * k)})`; ctx.fillRect(pc - pw / 2, y, pw, 3);
      ctx.fillStyle = 'rgba(70,46,22,.5)'; ctx.fillRect(pc - pw / 2 - 2, y, 2, 3); ctx.fillRect(pc + pw / 2, y, 2, 3);
      if (((y - sc % 12) % 12 + 12) % 12 < 3) { ctx.fillStyle = 'rgba(90,60,30,.45)'; ctx.fillRect(pc - pw / 2, y, pw, 1); }
      // 左右の いわかべ（ごつごつ）
      const wl = 30 + Math.sin(v * .035) * 13 + Math.sin(v * .11) * 6, wr = 30 + Math.sin(v * .031 + 2) * 13 + Math.sin(v * .13 + 1) * 6;
      ctx.fillStyle = `rgb(${Math.round(96 * k)},${Math.round(70 * k)},${Math.round(44 * k)})`; ctx.fillRect(0, y, wl, 3); ctx.fillRect(W - wr, y, wr, 3);
      ctx.fillStyle = 'rgba(190,150,100,.55)'; ctx.fillRect(wl - 3, y, 3, 3);
      ctx.fillStyle = 'rgba(30,20,10,.45)'; ctx.fillRect(W - wr, y, 3, 3);
    }
    // こいし と かれくさ
    for (let i = 0; i < 18; i++) { const y = ((i * 41 + sc) % (H + 10)) - 5, x = 34 + ((i * 89) % (W - 68)); ctx.fillStyle = i % 3 ? 'rgba(80,56,30,.7)' : 'rgba(120,130,60,.7)'; ctx.fillRect(x, y, i % 3 ? 3 : 2, 2); }
    // 上の ほうは かすんで、まだまだ たかい
    const hz = ctx.createLinearGradient(0, 0, 0, 30); hz.addColorStop(0, 'rgba(240,220,170,.55)'); hz.addColorStop(1, 'rgba(240,220,170,0)');
    ctx.fillStyle = hz; ctx.fillRect(0, 0, W, 30);
  };
  const draw = () => {
    if (SLOPE) drawSlope();
    else {
      // たにの けしき（下へ ながれる）
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a1a22'); g.addColorStop(1, '#1a3038');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#2a4048';
      for (let i = 0; i < 14; i++) { const y = ((i * 37 + S.scroll) % (H + 20)) - 10, x = (i * 71) % W; ctx.fillRect(x, y, 3 + (i % 3) * 2, 2); }
      ctx.fillStyle = '#3a3a34';
      for (let i = 0; i < 12; i++) { const y = ((i * 29 + S.scroll * 1.6) % (H + 30)) - 15; ctx.fillRect(0, y, 8 + (i % 4) * 3, 14); ctx.fillRect(W - 8 - ((i + 2) % 4) * 3, (y + 60) % (H + 30) - 15, 8 + ((i + 2) % 4) * 3, 14); }
    }
    // ころがる いわ（「！」の しらせ → ごろごろ）
    S.rocks.forEach(r => {
      if (r.warn > 0) { if (Math.floor(r.warn * 8) % 2) { ctx.fillStyle = '#ff5a3a'; ctx.font = '10px DotGothic16, monospace'; ctx.textAlign = 'center'; ctx.fillText('！', r.x, 12); ctx.textAlign = 'left'; } return; }
      ctx.save(); ctx.translate(r.x, r.y); ctx.rotate(r.rot);
      ctx.fillStyle = '#3a2814'; ctx.beginPath(); ctx.arc(0, 0, r.r + 1, 0, 7); ctx.fill();
      ctx.fillStyle = '#8a6a42'; ctx.beginPath(); ctx.arc(0, 0, r.r, 0, 7); ctx.fill();
      ctx.fillStyle = '#b8945e'; ctx.fillRect(-4, -4, 3, 3); ctx.fillStyle = '#5a4026'; ctx.fillRect(1, 1, 4, 2);
      ctx.restore();
    });
    // ボス（え が ない ときは キャンバスに かく）
    const b = B();
    if (b.on && !bossImg) { ctx.save(); ctx.globalAlpha = b.fade; ctx.translate(b.x, b.y); ctx.scale(.35, .35); drawForm(Object.assign({}, D, { fade: b.fade }), G.t); ctx.restore(); }
    if (b.on && SLOPE) { // あかるい いわやまでは、ボスの まわりに くろい もやを かけて え に なじませる
      const mg = ctx.createRadialGradient(b.x, b.y - 6, 8, b.x, b.y - 6, 70);
      mg.addColorStop(0, `rgba(14,8,20,${.85 * b.fade})`); mg.addColorStop(.6, `rgba(14,8,20,${.5 * b.fade})`); mg.addColorStop(1, 'rgba(14,8,20,0)');
      ctx.fillStyle = mg; ctx.fillRect(b.x - 70, b.y - 76, 140, 140);
    }
    if (b.on) glow(b.x, b.y, 46, SLOPE ? 'rgba(255,200,90,A)' : 'rgba(120,240,220,A)', .18 * b.fade);
    // 子ひつじ
    S.lambs.forEach(l => {
      glow(l.x, l.y, 12, 'rgba(255,255,230,A)', .35 + .15 * Math.sin(G.t * 6));
      if (PK.sprite === 'water') { // 水の かわぶくろ
        const bob = Math.sin(l.t * 5) * 1.5;
        ctx.fillStyle = '#2a1a0a'; ctx.fillRect(l.x - 5, l.y - 4 + bob, 10, 9); ctx.fillRect(l.x - 2, l.y - 7 + bob, 4, 3);
        ctx.fillStyle = '#9a6a3a'; ctx.fillRect(l.x - 4, l.y - 3 + bob, 8, 7); ctx.fillStyle = '#c08a4a'; ctx.fillRect(l.x - 3, l.y - 2 + bob, 3, 3);
        ctx.fillStyle = '#7ad0ff'; ctx.fillRect(l.x - 1, l.y - 6 + bob, 2, 2);
      } else drawPerson(l.x - 8, l.y - 9, l.vx < 0 ? 'left' : 'right', Math.floor(l.t * 6) % 2, PK.sprite);
    });
    // まきもの
    S.items.forEach(it => { glow(it.x, it.y, 10, 'rgba(255,230,120,A)', .6); ctx.fillStyle = '#141420'; ctx.fillRect(it.x - 5, it.y - 3, 10, 7); ctx.fillStyle = '#f4e8c0'; ctx.fillRect(it.x - 4, it.y - 2, 8, 5); ctx.fillStyle = '#c08a4a'; ctx.fillRect(it.x - 5, it.y - 3, 2, 7); ctx.fillRect(it.x + 3, it.y - 3, 2, 7); });
    // ざこ
    const mini = ENEMIES[opt.minion];
    S.foes.forEach(f => { if (mini) drawMini(f.x - 8, f.y - 8, mini); else { ctx.fillStyle = '#4a6a6a'; ctx.beginPath(); ctx.arc(f.x, f.y, 6, 0, 7); ctx.fill(); } });
    // なかま（うしろから ついて くる）
    team.forEach((id, i) => { const p = matePos(i); ctx.globalAlpha = .85; drawPerson(p[0] - 8, p[1] - 8, 'up', Math.floor(S.t * 8) % 2, DISCIPLES[id].pal); ctx.globalAlpha = 1; });
    // ひーろー
    if (S.state !== 'lose' && !(S.inv > 0 && Math.floor(S.inv * 12) % 2)) {
      glow(S.hx, S.hy, 14, 'rgba(255,245,200,A)', .3);
      drawPerson(S.hx - 8, S.hy - 9, 'up', Math.floor(S.t * 8) % 2, 'hero');
      ctx.fillStyle = '#fff'; ctx.fillRect(S.hx - 1, S.hy - 1, 2, 2); // あたる ところ
    }
    // ひかりの ことば
    S.shots.forEach(sh => { ctx.fillStyle = sh.mate ? 'rgba(255,240,180,.8)' : '#fff6b0'; ctx.fillRect(sh.x - 1, sh.y - 3, 2, 6); });
    // てきの たま
    S.eb.forEach(e => { ctx.fillStyle = e.col; ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, 7); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(e.x - e.r * .3, e.y - e.r * .3, e.r * .35, 0, 7); ctx.fill(); });
    S.parts.forEach(p => { ctx.globalAlpha = Math.min(1, p.t * 2); ctx.fillStyle = p.col; ctx.fillRect(p.x - 1, p.y - 1, 2, 2); }); ctx.globalAlpha = 1;
    if (S.bombFx > 0) { ctx.fillStyle = `rgba(255,250,220,${S.bombFx * .5})`; ctx.beginPath(); ctx.arc(S.hx, S.hy, (1 - S.bombFx) * 260, 0, 7); ctx.fill(); }
    // ようす
    for (let i = 0; i < K.hearts; i++) heart(4 + i * 9, 4, i < S.hearts);
    ctx.font = '8px DotGothic16, monospace'; ctx.fillStyle = '#fff'; ctx.textAlign = 'right';
    ctx.fillText(`いのり ×${S.bombs}`, W - 4, 10);
    if (!b.on) ctx.fillText(`${PK.short || PK.name} ${Math.min(S.saved, needLambs)}/${needLambs}`, W - 4, 20);
    ctx.textAlign = 'left';
    if (S.power > 0) { ctx.fillStyle = '#ffe080'; ctx.fillText('ひかり ×3', 4, 20); }
    if (b.on) { const w = 120, x = (W - w) / 2; ctx.fillStyle = '#141420'; ctx.fillRect(x - 1, H - 7, w + 2, 5); ctx.fillStyle = b.rage ? '#ff7a5a' : '#6ad0c0'; ctx.fillRect(x, H - 6, w * Math.max(0, b.hp) / b.max, 3); }
    ctx.textAlign = 'center';
    if (S.lineT > 0) { ctx.globalAlpha = Math.min(1, S.lineT); ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(0, H * .3 - 9, W, 13); ctx.fillStyle = '#fff'; ctx.fillText(S.line, W / 2, H * .3); ctx.globalAlpha = 1; }
    if (S.state === 'count') { ctx.font = '24px DotGothic16, monospace'; ctx.fillStyle = '#ffe14a'; ctx.fillText(S.count > .1 ? String(Math.ceil(S.count)) : 'スタート！', W / 2, H / 2); }
    if (S.state === 'win') { ctx.font = '16px DotGothic16, monospace'; ctx.fillStyle = '#ffe14a'; ctx.fillText('やった！', W / 2, H / 2 + 10); }
    if (S.state === 'lose') { ctx.font = '16px DotGothic16, monospace'; ctx.fillStyle = '#ff9a9a'; ctx.fillText('ざんねん……', W / 2, H / 2); }
    ctx.textAlign = 'left';
    // ボスの え を うごきに あわせる
    if (bossImg) {
      if (!bossImg.parentNode && b.on) foeLayer.appendChild(bossImg);
      const hpct = 42;
      bossImg.style.height = hpct + '%';
      bossImg.style.left = (b.x / W * 100) + '%';
      bossImg.style.bottom = (100 - (b.y + 32) / H * 100) + '%';
      bossImg.style.transform = `translateX(-50%) scale(${(1 + (b.rage ? Math.sin(G.t * 10) * .02 : 0)).toFixed(3)})`;
      bossImg.style.opacity = (b.hit > 0 && Math.floor(b.hit * 30) % 2 ? .35 : b.fade * (1 - Math.min(1, G.fade || 0))).toFixed(3);
      bossImg.style.filter = b.rage ? 'saturate(1.4) hue-rotate(-20deg)' : '';
    }
  };

  let result;
  for (;;) {
    S = make();
    G.shoot = { update, draw, ok: bomb, get S() { return S; } };
    G.scene = 'shoot'; G.mode = 'shoot'; updateStatus();
    playBgm(opt.bgm || 'battle');
    await fadeIn(.3);
    if (opt.intro) { await say(opt.intro); G.mode = 'shoot'; opt.intro = null; }
    S.state = 'count';
    const r = await new Promise(res => { S.done = res; });
    if (r === 'win') { result = 'win'; break; }
    G.mode = 'none';
    await say(['ページくん「おしい！ あと すこし！」', `ページくん「${PK.name}を ${PK.tip || 'たすける'}と ハートが もどるよ。\nあぶない ときは『けってい』で いのろう！」`].concat(SLOPE ? ['ページくん「上に「！」が でたら、いわが ころがって くるよ。\nよこに よけよう！」'] : []));
    const c = await choose(['もう いちど', 'あとで']);
    if (c !== 0) { result = 'quit'; break; }
    await fadeOut(.2);
  }
  G.mode = 'none';
  if (result === 'win') {
    stopBgm(.15);
    const E = makeEnemy(key);
    const exp = Math.round(E.exp * (diff === 'gentle' ? 2 : 1)), gold = E.gold;
    await say([`${D.name}は はれて きえた！`, `けいけんち ${exp}と\n${gold} デナリを てに いれた！`]);
    s.exp += exp; s.gold += gold; updateStatus();
    await levelUps();
  }
  await fadeOut(.3);
  if (bossImg) bossImg.remove();
  G.shoot = null; SHOOT_DRAG = null; G.flash = 0;
  G.scene = prevScene === 'shoot' ? 'map' : prevScene; G.steps = 0; G.bgmLock = false; writeSave(); updateStatus();
  await fadeIn(.3);
  return result;
}

/* ========== 章の ファイルから つかう もの ========== */
const RPG = window.RPG = {
  ruby, TS, W, H, ctx, G, P, ANIMALS, GLOWY, LONG_HAIR, MAPS, CHAPTERS, ENEMIES, ITEMS, GEAR, SKILLS, QUIZ, TRACKS, PALS, CUTS,
  F, fmt, rand, pick, shuffle, say, hideMsg, choose, showCard, learnVerse, battle, gotoMap, setMap, run, fadeOut, fadeIn, animate, wait, flash,
  playBgm, stopBgm, sfx, cut, endCut, drawPerson, drawPix, drawBook, glow, npcWalk, npcFace, npcPlace, npcHide, npcById, heroWalk, heroFace,
  setParty, give, giveGold, hasItem, takeItem, shop, inn, setRest, healFull, restScene, chapterClear, chapterCard, chapterStart, bigArt, makeSpell, readSpell, writeSave, updateStatus,
  addChapter, stats, expTo, tileAt, levelUps, makeRoom, door, ROOM_T, clearConds, FACE_NAMES, FACE_DEF,
  DISCIPLES, joinTeam, leaveTeam, units, saveGame, dstats, drawForm, makeEnemy, shooter,
  get map() { return MAP; },
  shake: (s = .5) => { G.shake = s; },
  boot() {
    requestAnimationFrame(loop);
    // ブラウザによっては 画面の 書きかえが 止まることが あるので、そのときは タイマーで かわりに うごかす
    setInterval(() => { const now = performance.now(); if (now - last > 120) frame(now); }, 33);
    titleScreen();
  },
};
window.__G = G; window.__P = P; window.__BGM = BGM; // しらべる ため（あそびには かんけい ない）
})();
