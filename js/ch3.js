/* =========================================================
   だい3しょう　ガリラヤの きせき（でしを よぶ・カナの けっこんしき・5000人の パン・あらしを しずめる）
   カペナウム（シモンの あみ・たいりょう・ペテロの しゅうとめ）→ カナへの みち（ピリポと ナタナエル）
   → カナの 村（水を ぶどう酒に）→ カペナウム（やねから おろされた 人・マタイ）
   → 湖の ほとりの 丘（5000人の パン・12の かご）→ 夜の ガリラヤ湖（ボス「あらしの 大うず」・あらしを しずめる）
   聖書の ことばは 子ども向けに やさしく 言いかえ、場所を そえて います。
   ========================================================= */
(() => {
'use strict';
const R = window.RPG;
const { say, choose, learnVerse, battle, gotoMap, fadeOut, fadeIn, wait, flash, sfx, cut, endCut, shop, inn,
        give, giveGold, hasItem, takeItem, playBgm, stopBgm, G, W, H } = R;
const F = R.F;
const set = (k, v = true) => { F()[k] = v; R.writeSave(); };
const hide = () => R.hideMsg();
const sign = (x, y, text) => ({ id: `sign${x}_${y}`, x, y, pal: 'sign', still: true, talk: () => say(text) });
const people = (id, x, y, pal, lines, extra = {}) => Object.assign({ id, x, y, pal, talk: () => say(typeof lines === 'function' ? lines(F()) : lines) }, extra);

/* ---------- かお・人の いろ ---------- */
R.FACE_NAMES['シモン'] = 'peter';
R.FACE_NAMES['ヤコブ'] = 'jamesZ';
R.FACE_NAMES['ナタナエル'] = 'bartholomew';
Object.assign(R.PALS, {
  bride: { h: '#2a1a0a', g: '#ffffff', b: '#f8f4ec', d: '#d8d0c0', c: '#ffffff', B: '#e8c060' },
  groom: { h: '#2a1a0a', g: '#e8c060', b: '#3a4a8a', c: '#e8c060', B: '#e8c060' },
  servant: { h: '#2a1a0a', g: '#c8b890', b: '#c8b890', c: '#a89870', B: '#8a6a3a' },
  fisher: { h: '#4a3a2a', g: '#c8b890', b: '#5a7a9a', c: '#c8b890', B: '#5a3a1a' },
});
R.LONG_HAIR.add('bride');
// ちいさな もの（さかな・かご・あみの うき）
Object.assign(R.ANIMALS, {
  fish: { rows: ['....kkkk....', '..kkbbbbkk.k', '.kbebbbbbbkk', 'kbbbbbbbbbbk', '.kwwwwwwwwkk', '..kkwwwwkk.k', '....kkkk....'], pal: { b: '#8ab0d0', w: '#e8f0f8', e: '#141420' } },
  basket: { rows: ['..yy..yy..', '.yyyyyyyy.', 'kBBBBBBBBk', 'kbBbBbBbBk', 'kBbBbBbBbk', '.kbBbBbBk.', '..kkkkkk..'], pal: { y: '#e8b860', B: '#a0703a', b: '#7a5028' } },
  float: { rows: ['...kk...', '..kwwk..', '.kwrrwk.', '.krrrrk.', '.kwrrwk.', '..kwwk..', '...kk...'], pal: { w: '#f0f0e0', r: '#d84a3a' } },
});

/* ---------- おぼえる ことば ---------- */
const V = {
  follow: { ref: 'マタイ 4:19', text: 'わたしに ついて きなさい。\nあなたがたを、人を とる\nりょうしに して あげよう。' },
  come: { ref: 'ヨハネ 1:46', text: 'ピリポは 言った。\n「きて、見なさい。」' },
  obey: { ref: 'ヨハネ 2:5', text: 'あの かたが 言う ことは、\nなんでも して ください。' },
  doctor: { ref: 'マルコ 2:17', text: 'じょうぶな 人に いしゃは いらない。\nいるのは びょうきの 人です。\nわたしは つみびとを まねく ために きたのです。' },
  life: { ref: 'ヨハネ 6:35', text: 'わたしが いのちの パンです。\nわたしの ところに くる 人は\nけっして うえる ことが ありません。' },
  peace: { ref: 'ヨハネ 14:27', text: 'わたしは あなたがたに へいわを のこします。\n心を さわがせては なりません。\nおそれては なりません。' },
};

/* ---------- てき（モヤモヤ） ---------- */
const enemies = {
  c3_doubt:   { name: 'うたぐりモヤモヤ', look: 'mist', acc: 'q', kind: 'lonely', L: 13, col: ['#1a2a2a', '#4a7a7a', '#b0f0e0'], moves: [{ name: 'うたがいの きり', mul: .7, st: 'para', p: .35 }], drop: { item: 'dates', p: .1 } },
  c3_label:   { name: 'きめつけモヤモヤ', look: 'mask', kind: 'lie', L: 13, col: ['#2a1a2a', '#7a4a7a', '#f0b0f0'], moves: [{ name: '「どうせ ダメ」の ことば', mul: 1.1 }], drop: { item: 'bread', p: .2 } },
  c3_giveup:  { name: 'あきらめモヤモヤ', look: 'jar', kind: 'lazy', L: 14, col: ['#1a1a2a', '#4a4a6a', '#a0a0d0'], moves: [{ name: 'ふかい ためいき', mul: .6, mp: 4 }], drop: { item: 'driedfish', p: .1 } },
  c3_wave:    { name: 'ざわざわモヤモヤ', look: 'wave', kind: 'fear', L: 14, col: ['#0a2a4a', '#2a6aa8', '#a8d8ff'], moves: [{ name: 'ざぶーん', mul: 1.1 }], drop: { item: 'fish', p: .12 } },
  c3_shell:   { name: 'とじこもりモヤモヤ', look: 'shell', acc: 'pearl', kind: 'lonely', L: 15, hpMul: 1.1, defMul: 1.6, goldMul: 1.6, col: ['#3a2a3a', '#a07a9a', '#ffe0f0'], moves: [{ name: 'かたく とじこもる', mul: .5, st: 'para', p: .3 }], drop: { item: 'raisin', p: .08 } },
  c3_grumble: { name: 'ぶつぶつモヤモヤ', look: 'cloud', kind: 'anger', L: 15, col: ['#2a2a1a', '#7a7a4a', '#e8e8a0'], moves: [{ name: 'ぶつぶつ もんく', mul: .8, st: 'poison', p: .45 }], drop: { item: 'antidote', p: .2 } },
  c3_greed:   { name: 'ひとりじめモヤモヤ', look: 'jar', acc: 'drool', kind: 'greed', L: 16, goldMul: 1.8, col: ['#3a2a0a', '#b08a2a', '#ffe08a'], moves: [{ name: 'ぜんぶ ぼくの！', mul: 1.2 }], drop: { item: 'bread', p: .25 } },
  c3_storm:   { name: 'あらなみモヤモヤ', look: 'wave', acc: 'storm', kind: 'anger', L: 17, col: ['#0a1a2a', '#1a4a6a', '#7ac0e0'], moves: [{ name: 'おおなみ', mul: 1.3 }, { name: 'しおからい しぶき', mul: .8, st: 'poison', p: .4 }] },
  c3_panic:   { name: 'あわてモヤモヤ', look: 'cloud', kind: 'fear', L: 17, col: ['#101828', '#3a4a6a', '#c0d0ff'], moves: [{ name: 'パニックの いなずま', mul: 1.1, st: 'para', p: .35 }], drop: { item: 'fig', p: .15 } },
  // めずらしい きんぴか（5%で でる）
  c3_rare:    { name: 'きんぴかモヤモヤ', look: 'gem', rare: true, flee: .2, kind: 'greed', L: 15, hpMul: 2, atkMul: 2, defMul: 1.6, expMul: 60, goldMul: 3.5, col: ['#5a3a08', '#d0a02a', '#fff0a0'], moves: [{ name: 'まぶしい ひかり', mul: .8, st: 'para', p: .3 }, { name: 'きんの たいあたり', mul: 1.3 }], drop: { item: 'raisin', p: .5 } },
  // 中ボス・ボス
  c3_giveupBig: { name: 'あきらめの 大モヤモヤ', img: 'legion', form: 'golem', kind: 'lazy', L: 14, big: true, hpMul: 4, atkMul: 1.05, expMul: 2.6, goldMul: 3, col: ['#1a1a2a', '#4a4a6a', '#b0b0f0'],
                  moves: [{ name: '「もう むりだ」パンチ', mul: 1.5 }, { name: 'ためいきの かぜ', mul: .7, mp: 5 }, { name: 'おもたい ずしん', mul: 1.2, st: 'para', p: .35 }] },
  c3_greedBig:  { name: 'ひとりじめの 大モヤモヤ', img: 'blackhorse', form: 'demon', kind: 'greed', L: 16, big: true, hpMul: 4.4, atkMul: 1.08, expMul: 2.6, goldMul: 3.4, col: ['#2a1a04', '#8a6010', '#ffd860'],
                  moves: [{ name: 'かかえこみ', mul: 1.4 }, { name: 'きんの つめ', mul: 1.2, st: 'poison', p: .45 }, { name: 'よくばりの さけび', mul: .7, st: 'para', p: .3 }] },
  c3_boss:      { name: 'あらしの 大うず', img: 'rahab', form: 'whirl', fs: .95, kind: 'fear', L: 19, big: true, hpMul: 5, atkMul: 1, expMul: 3, goldMul: 4, double: .22, col: ['#0a1a2e', '#1e5a8a', '#9ad8ff'],
                  moves: [{ name: 'うずまき', mul: 1.3 }, { name: 'おおあらしの なみ', mul: 1.5 }, { name: 'いなずま', mul: 1.2, st: 'para', p: .35 }, { name: 'こわがらせる かぜ', mul: .7, mp: 6 }] },
};

/* ---------- どうぐ・だいじな もの ---------- */
const items = {
  driedfish:  { name: 'ほしざかな', hp: 130, price: 40, info: 'HPが 130 かいふく。ガリラヤの めいぶつ！' },
  dates:      { name: 'なつめやし', mp: 25, price: 40, info: 'しんこうが 25 かいふく。あまくて おいしい' },
  oarstaff:   { name: 'かしの かい', slot: 'wpn', atk: 22, price: 700 },
  maststaff:  { name: 'ほばしらの つえ', slot: 'wpn', atk: 28, price: 1200 },
  fishercoat: { name: 'りょうしの うわぎ', slot: 'arm', def: 18, price: 680 },
  galcloak:   { name: 'ガリラヤの マント', slot: 'arm', def: 24, price: 1150 },
  c3float: { name: 'あみの うき', key: true, price: 0, info: 'あみに つける うき。シモンさんの もの' },
  c3rope:  { name: 'じょうぶな ロープ', key: true, price: 0, info: 'ゼベダイさんに かりた ふねの ロープ' },
  c3jug:   { name: '水くみの つぼ', key: true, price: 0, info: 'いどから 水を はこぶ つぼ' },
  c3flute: { name: 'ふえ', key: true, price: 0, info: 'けっこんしきの がくたいの ふえ' },
  c3lunch: { name: 'おべんとう', key: true, price: 0, info: '5つの 大麦パンと 2ひきの さかな' },
};

/* ---------- せいしょクイズ（c の 1ばんめが せいかい） ---------- */
const quiz = [
  { q: 'シモン（ペテロ）の\nしごとは？', c: ['りょうし', '大工', 'ひつじかい', 'へいたい'], hint: 'ガリラヤ湖で ふねに のって いたよ。', ex: 'シモンと アンデレは りょうし だった。\n（マルコ 1:16）' },
  { q: '「ふかい ところへ こぎだして\n○○を おろしなさい」', c: ['あみ', 'いかり', 'つりざお', 'ほ'], hint: 'さかなを とる どうぐ。', ex: 'ふかい ところへ こぎだして、\nあみを おろして りょうを しなさい。\n（ルカ 5:4）' },
  { q: 'シモンたちは よどおし はたらいて\nどう だった？', c: ['なにも とれなかった', 'たくさん とれた', 'ねむって いた', 'ふねが こわれた'], hint: 'だから シモンは がっかり して いたんだ。', ex: '先生、わたしたちは よどおし はたらきましたが、\nなにも とれませんでした。（ルカ 5:5）' },
  { q: 'イエスさまは でしたちに\n「わたしに ○○○ きなさい」', c: ['ついて', 'おくれて', 'はしって', 'かくれて'], hint: 'いっしょに いこう と いう こと。', ex: 'わたしに ついて きなさい。\n人を とる りょうしに して あげよう。\n（マタイ 4:19）' },
  { q: 'ヤコブと ヨハネの\nおとうさんの なまえは？', c: ['ゼベダイ', 'ザカリア', 'ヨセフ', 'アブラハム'], hint: 'ふねで あみを つくろって いた おとうさん。', ex: 'ふたりは ふねと おとうさんの ゼベダイを\nのこして イエスさまに したがった。（マタイ 4:22）' },
  { q: 'ナタナエルが いた ところは？', c: ['いちじくの 木の 下', 'ふねの 上', 'いどの そば', 'やねの 上'], hint: 'あまい みの なる 木だよ。', ex: 'ピリポが よぶ まえに、あなたが いちじくの 木の\n下に いるのを 見ました。（ヨハネ 1:48）' },
  { q: 'ナタナエルを さそった ピリポの\nことばは？', c: ['きて 見なさい', 'あとで ね', 'こないで', 'ひみつだよ'], hint: '友だちを さそう ときに つかえる ことば。', ex: 'ピリポは「きて、見なさい」と 言った。\n（ヨハネ 1:46）' },
  { q: 'カナで ひらかれて いたのは？', c: ['けっこんしき', 'おまつり', 'うんどうかい', 'いちば'], hint: 'はなよめさんと はなむこさんの おいわい。', ex: '3日目に ガリラヤの カナで\nけっこんしきが あった。（ヨハネ 2:1）' },
  { q: 'カナで イエスさまは\n水を なにに かえた？', c: ['ぶどう酒', 'ミルク', 'あぶら', 'はちみつ'], hint: 'おいわいの せきで なくなって しまった のみもの。', ex: 'せわやくは ぶどう酒に なった 水を あじわった。\n（ヨハネ 2:9）' },
  { q: 'カナの 水がめは\nいくつ あった？', c: ['6つ', '3つ', '10こ', '12こ'], hint: 'きゅうしょく 1はん ぶん くらい……かな？', ex: 'そこには いしの 水がめが 6つ おいて あった。\n（ヨハネ 2:6）' },
  { q: 'マリアの ことば\n「あの かたが 言う ことは ○○○○ して ください」', c: ['なんでも', 'すこしだけ', 'あしたから', 'ときどき'], hint: 'ぜんぶ その とおりに する こと。', ex: 'あの かたが 言う ことは、\nなんでも して ください。（ヨハネ 2:5）' },
  { q: 'マタイの もとの しごとは？', c: ['ちょうぜいにん', 'りょうし', 'パンや', 'へいたい'], hint: 'ぜいきんを あつめる しごと。', ex: 'イエスさまは ぜいきんの じょに すわって いる\nマタイを 見て「ついて きなさい」と 言われた。（マタイ 9:9）' },
  { q: 'うごけない 人を 友だちが\nおろした ところは？', c: ['やねの あな', 'まど', 'いど', 'かいだん'], hint: '人が いっぱいで 入口から 入れなかったんだ。', ex: '人が おおくて ちかづけないので、やねを はがして\nねどこを つりおろした。（マルコ 2:4）' },
  { q: '少年の おべんとうは？', c: ['5つの パンと 2ひきの さかな', '2つの パンと 5ひきの さかな', 'いちじく 3こ', 'ぶどう 1ふさ'], hint: '5と 2 だよ。', ex: 'ここに 大麦の パン 5つと さかな 2ひきを\nもって いる 少年が います。（ヨハネ 6:9）' },
  { q: 'のこった パンは\nかご いくつに なった？', c: ['12', '5', '7', '100'], hint: 'でしの かずと おなじ。', ex: 'のこった パンを あつめると、\n12の かごが いっぱいに なった。（ヨハネ 6:13）' },
  { q: 'あらしに イエスさまが\n言った ことばは？', c: ['だまれ、しずまれ', 'もっと ふけ', 'にげろ', 'たすけて'], hint: '風と 湖に めいれい したよ。', ex: 'イエスさまは 風を しかり、湖に\n「だまれ、しずまれ」と 言われた。（マルコ 4:39）' },
];

/* ---------- いろいろ ---------- */
const tileLooks = { w: 'いどだ。つめたい 水が はいって いる。', '~': 'ガリラヤ湖だ。なみが きらきら ひかって いる。', y: 'むぎが みのって いる。', v: 'ぶどうの つるだ。', O: 'みずがめが ならんで いる。', r: 'ごつごつした いわだ。', L: 'たびびとの テントだ。', b: 'ふなつき場の いたの みちだ。', T: 'いちじくの 木だ。', P: 'しゅろの 木だ。', X: 'ぜいきんを あつめる つくえだ。', ':': 'のはなが さいて いる。' };
const deny = text => () => say(text);
const mix = (a, b, f) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * f)).join(',')})`; };

/* ========== マップ ========== */
const maps = {};

/* ---------- カペナウム（ガリラヤ湖の ほとりの 町） ---------- */
maps.cap = {
  name: 'カペナウム', bgm: 'lake', bbg: 'lake', houseBase: ',',
  src: [
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~bb~~~~~~~~~~~~~~~~~~~~bb~~~~~',
    '~~~~~bb~~~~~~~~~~~~~~~~~~~~bb~~~~~',
    '~~~~~bb~~~~~~~~~~~~~~~~~~~~bb~~~~~',
    'ssssssssssssssssssssssssssssssssss',
    'sssPssssssssssssssssssssPsssssssss',
    ',,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,',
    '..T....,............,.......X...T.',
    '.HHHH..,.HHHHH..KJK.,.HHHH........',
    '.HHDH..,.HHDHH..QEQ.,.HDHH........',
    '.,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,.',
    '..:.......w.........:.......T.....',
    '..HHHH....HHHH....HHHH....HHHH....',
    '..HIDH....HVDH....HYDH....HHDH....',
    '.,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,.',
    'T.........TT......yyyyyy......rr.T',
    '..:.....T.........yyyyyy.......r..',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
  ],
  tileLooks,
  looks: [{ x: 10, y: 11, run: () => say(['いどを のぞいた。', 'ページくん「湖の そばでも、のみ水は いどから くむんだね。」']) }],
  warps: [
    { x: 0, y: 6, to: 'galroad', tx: 28, ty: 10, dir: 'left', when: f => f.c3_fever, deny: deny('ページくん「まずは この 町で、イエスさまと いっしょに いよう！」') },
    { x: 33, y: 6, to: 'hill', tx: 1, ty: 5, dir: 'right', when: f => f.c3_matthew, deny: () => say(F().c3_wine ? 'ページくん「カペナウムで まだ する ことが あるよ。\nイエスさまの ところへ いこう！」' : 'ページくん「東の 丘は、もっと あとで いこう。」') },
    { x: 17, y: 9, to: 'church' },
    Object.assign(R.door(3, 9, 'cap_peter'), { when: f => !(f.c3_wine && !f.c3_roof), deny: deny('人が いっぱいで 入れない！') }),
    R.door(11, 9, 'cap_syn', 'hall'),
    Object.assign(R.door(23, 9, 'cap_matt'), { when: f => f.c3_matthew, deny: deny('かぎが かかって いる。\n「マタイ」と かいた ふだが ある。') }),
    R.door(4, 13, 'cap_inn', 'inn'), R.door(12, 13, 'cap_shop', 'shop'), R.door(20, 13, 'cap_fish', 'shop'), R.door(28, 13, 'cap_home'),
  ],
  chests: [{ x: 33, y: 16, id: 'c3_c1', gold: 80 }, { x: 0, y: 11, id: 'c3_c2', item: 'fish', n: 2 }, { x: 33, y: 9, id: 'c3_c3', item: 'antidote', n: 2 }, { x: 17, y: 16, id: 'c3_c4', item: 'dates', n: 2 }],
  npcs: [
    people('innSign3', 6, 13, 'signInn', ['かんばん「INN ― やどや。ガリラヤの さかな りょうり つき」'], { still: true }),
    people('shopSign3', 14, 13, 'signShop', ['かんばん「どうぐや ― パン・くすり・ぶき・ふく」'], { still: true }),
    people('fishSign3', 22, 13, 'signBread', ['かんばん「さかなや ― とれたて！ ほしざかなも あるよ」'], { still: true }),
    { id: 'simon', x: 6, y: 2, pal: 'd_peter', dir: 'up', when: f => !f.c3_catch, talk: simonTalk },
    { id: 'jamesC', x: 27, y: 2, pal: 'd_jamesZ', dir: 'down', when: f => !f.c3_catch, talk: jamesTalk },
    { id: 'zebedee', x: 26, y: 4, pal: 'old', talk: zebedeeTalk },
    { id: 'fl1', x: 14, y: 5, pal: 'float', when: f => f.c3_floatQ && !f.c3_f1, talk: () => pickFloat(1) },
    { id: 'fl2', x: 31, y: 4, pal: 'float', when: f => f.c3_floatQ && !f.c3_f2, talk: () => pickFloat(2) },
    { id: 'fl3', x: 1, y: 5, pal: 'float', when: f => f.c3_floatQ && !f.c3_f3, talk: () => pickFloat(3) },
    { id: 'jesusBeach', x: 10, y: 4, pal: 'jesus', dir: 'down', when: f => f.c3_netDone && !f.c3_catch, talk: catchEvent },
    people('beachC1', 9, 5, 'crowd', ['「イエスさまの おはなしが ききたくて、\n町じゅうの 人が あつまって きたんだ。」'], { when: f => f.c3_netDone && !f.c3_catch }),
    people('beachC2', 11, 5, 'woman', ['「おされて、湖に おちそう！」'], { when: f => f.c3_netDone && !f.c3_catch }),
    people('beachC3', 12, 4, 'crowd2', ['「イエスさまの ことばには、ちからが あるわ。」\n（ルカ 4:32）'], { when: f => f.c3_netDone && !f.c3_catch }),
    people('doorCrowd', 3, 10, 'crowd', ['「おしあい へしあい……！ イエスさまの いる 家に\n人が いっぱいで、もう 入れないよ。」'], { when: f => f.c3_wine && !f.c3_roof }),
    { id: 'friendL', x: 6, y: 10, pal: 'trav', when: f => f.c3_wine && !f.c3_roof, talk: friendsTalk },
    people('friend2', 5, 11, 'crowd2', ['「ぼくたちの 友だちは、あしが うごかないんだ。\nどうしても イエスさまに あわせたい！」'], { when: f => f.c3_wine && !f.c3_roof }),
    people('mat', 6, 11, 'old', ['ねどこに よこたわった おじさん「……イエスさまに、\nあわせて もらえるのかい……？」'], { when: f => f.c3_wine && !f.c3_roof }),
    people('friend3', 7, 11, 'shepherd', ['「入口が だめなら、ほかの ほうほうを かんがえよう！」'], { when: f => f.c3_wine && !f.c3_roof }),
    { id: 'matthewB', x: 28, y: 8, pal: 'd_matthew', dir: 'up', still: true, when: f => !f.c3_matthew, talk: matthewTalk },
    { id: 'jesusBooth', x: 26, y: 8, pal: 'jesus', dir: 'right', when: f => f.c3_roof && !f.c3_matthew, talk: () => jesusCap('ページくん「イエスさまは ぜいきんの つくえの ほうを\nじっと 見て いる……。」') },
    { id: 'jesusEast', x: 31, y: 7, pal: 'jesus', dir: 'left', when: f => f.c3_matthew && !f.c3_hillIn, talk: () => jesusCap('イエスさま「人びとが 東の 丘で まって いる。\nさあ、いこう。」') },
    { id: 'jesusAfter', x: 16, y: 5, pal: 'jesus', dir: 'down', when: f => f.c3_clear, talk: () => say(['イエスさま「{name}、わたしの へいわを あなたに あげよう。」', 'イエスさま「こわい ことが あっても、\nわたしは いつも あなたと いっしょだよ。」']) },
    { id: 'centurion', x: 15, y: 10, pal: 'soldier', when: f => f.c3_wine && !f.c3_centDone, talk: centurionTalk },
    people('oldFisher', 20, 5, 'fisher', f => f.c3_catch
      ? ['りょうし「シモンたちの たいりょうを 見たかい？\nあんな こと、はじめてだ！」', 'りょうし「しかも その あと、ふねも あみも ぜんぶ おいて\nイエスさまに ついて いっちまった……。」']
      : ['りょうし「ガリラヤ湖は きゅうに あれる ことが ある。\nまわりの 山から つよい 風が ふきおろすんだ。」', 'りょうし「りょうしは みんな、湖の あらしが こわいのさ。」']),
    people('kidCap', 18, 11, 'kid', ['こども「ぼく、おおきく なったら りょうしに なるんだ！」', 'こども「でも あらしは こわいなあ……。」'], { wander: 1 }),
    people('womanCap', 8, 11, 'woman2', f => f.c3_fever
      ? ['おばさん「シモンさんの おかあさん（しゅうとめ）が\nイエスさまに なおして いただいたんですって！」', 'おばさん「ゆうがたには びょうきの 人たちが みんな\nイエスさまの ところへ つれて こられたのよ。」\n（マルコ 1:32）']
      : ['おばさん「ここは カペナウム。ガリラヤ湖の きたがわの 町よ。」', 'おばさん「りょうしと しょうにんで、いつも にぎやかなの。」']),
    people('kidCap2', 25, 15, 'kid', ['こども「むぎばたけの かかしごっこ！ うごいちゃ だめだよ。」'], { wander: 1 }),
    people('pharisee', 13, 14, 'priest', f => f.c3_matthew
      ? ['ファリサイ派の 人「ちょうぜいにんや つみびとと いっしょに\nしょくじ するとは……。」', 'ページくん「でも イエスさまは、そういう 人の ためにこそ\nきたって 言って いたよね。」']
      : ['ファリサイ派の 人「わたしは きまりを ぜんぶ まもって いる。\nあんたは どうかね？」']),
  ],
  onEnter: async () => {
    const f = F();
    if (f.c3_back || !f.c3_wine) return;
    set('c3_back');
    await say(['イエスさまたちは カペナウムへ もどって きた。\n（ヨハネ 2:12）', 'ページくん「あれ？ シモンさんの 家の まえに\n人が いっぱい あつまって いるよ！」']);
  },
};

/* --- シモンと あみの うき --- */
async function simonTalk() {
  const f = F();
  if (!f.c3_simon) {
    set('c3_simon');
    await say([
      'さんばしで、ひとりの りょうしが あみを 見つめて ためいきを ついて いる。',
      'アンデレ「にいさん！ シモンにいさん！」',
      'シモン「アンデレ！ どこへ いって いたんだ。\nヨハネ先生の ところか？」',
      'アンデレ「にいさん、きいて！ わたしたちは メシア（すくいぬし）に\nあったんだ！」\n（ヨハネ 1:41）',
      'シモン「メシアだって？ ……そりゃあ すごいが、\nいまは それどころじゃ ないんだ。」',
      'シモン「よどおし あみを おろしたのに、さかなが\n1ぴきも とれなかった。しかも あみの うきが\n波に ながされて しまった……。」',
      'シモン「うきが ないと、あみが しずんで つかえない。\nはまべの どこかに うちあげられて いる はずだが……。」',
      'ページくん「{name}、さがして あげよう！\nうきは 3つ だって。」',
    ]);
    set('c3_floatQ');
    return;
  }
  if (f.c3_netDone) return say(['シモン「あみの しゅうりは ばっちりだ。\nでも ……さかなは とれないだろうなあ。」', 'シモン「おや？ はまべに 人が あつまって きたぞ。」']);
  const n = [f.c3_f1, f.c3_f2, f.c3_f3].filter(Boolean).length;
  if (n < 3) return say(`シモン「うきは あと ${3 - n}つ だ。\nはまべの 東と 西を さがして くれ。」`);
  takeItem('c3float', 9); set('c3_netDone'); sfx.item();
  await say(['シモン「おお、うきが 3つ そろった！ ありがとう！」', 'シモンは てぎわよく あみに うきを むすびつけた。', 'シモン「よし、これで いつでも りょうに でられる。」']);
  sfx.light();
  await say(['すると……はまべの ほうが さわがしく なった。', 'アンデレ「にいさん、見て！ あの かただよ！」', 'ページくん「イエスさまだ！ たくさんの 人が いっしょだよ。\nはまべへ いって みよう！」']);
}
async function pickFloat(n) {
  if (n === 2 && !F().c3_f2moya) {
    await say(['うきの まわりで、かいがらの ような モヤモヤが\nぴったり とじこもって いる！']);
    const r = await battle('c3_shell', { intro: 'とじこもりモヤモヤ「ここは ぼくの ばしょ……\nだれも こないで……！」' });
    if (r !== 'win') return;
    set('c3_f2moya');
  }
  set('c3_f' + n); give('c3float'); sfx.item();
  const f = F(), got = [f.c3_f1, f.c3_f2, f.c3_f3].filter(Boolean).length;
  await say([`あみの うきを ひろった！（${got}/3）`].concat(got === 3 ? ['ページくん「3つ そろった！ シモンさんの ところへ もどろう！」'] : []));
}
async function jamesTalk() {
  const f = F();
  if (f.c3_netDone) return say(['ヤコブ「ヨハネ、かえって きたのか！」', 'ヨハネ「にいさん、すごい かたに あったんだよ！」']);
  return say(['ヤコブ「わたしは ヤコブ。ゼベダイの 子で、\nヨハネの あにだ。」', 'ヤコブ「シモンたちとは りょうの なかまさ。\nゆうべは みんな さっぱり だったよ。」']);
}
async function zebedeeTalk() {
  const f = F();
  if (f.c3_wine && !f.c3_roof) {
    if (hasItem('c3rope')) return say('ゼベダイ「ロープは もって いったかい？\nわしの ふねで いちばん じょうぶな やつじゃ。」');
    if (f.c3_roofQ) { give('c3rope'); sfx.item(); return say(['ゼベダイ「なに、人を やねから おろす？\nはっはっは、とんでもない ことを かんがえるのう！」', 'ゼベダイ「よし、ふねの ロープを もって いけ。\nこれなら 大人 ひとりでも だいじょうぶじゃ。」', 'じょうぶな ロープを かりた！']); }
  }
  if (f.c3_catch) return say(['ゼベダイ「むすこたちは ふたりとも、\nイエスさまに ついて いって しまったわい。」', 'ゼベダイ「……じゃが、わしは うれしいんじゃ。\nあの子らの かおが、あんなに かがやいて いたからのう。」']);
  return say(['ゼベダイ「わしは ゼベダイ。この ふねの もちぬしじゃ。」', 'ゼベダイ「むすこの ヤコブと ヨハネと いっしょに、\nまいにち あみを つくろって おる。」']);
}

/* --- たいりょうの きせき（ルカ 5:1-11） --- */
async function catchEvent() {
  G.bgmLock = true; stopBgm(.8);
  await say([
    'イエスさまは 人びとに おされて、水べに たって いた。',
    'イエスさま「シモン、あなたの ふねを すこし\n岸から はなして くれないか。」',
    'イエスさまは ふねに すわって、岸の 人びとに\n神さまの ことを はなされた。\n（ルカ 5:3）',
    'はなしが おわると、イエスさまは シモンに 言われた。',
    'イエスさま「ふかい ところへ こぎだして、\nあみを おろして りょうを しなさい。」\n（ルカ 5:4）',
    'シモン「先生、わたしたちは よどおし はたらきましたが、\nなにも とれませんでした。」',
  ], true);
  const c = await choose(['「でも、おことば ですから……」', '「むだだと 思いますよ」']); hide();
  if (c === 1) await say(['ページくん「……{name}、シモンさんの かおを 見て。」', 'シモン「…………。」', 'シモン「いや。この かたの ことばだ。\nやって みよう。」']);
  await say('シモン「でも、おことば ですから、\nあみを おろして みましょう。」\n（ルカ 5:5）');
  G.c3net = 0; G.c3boat2 = 0; G.c3t0 = G.t; G.c3bow = 0; G.c3call = 0;
  await cut(drawCatchArt);
  G.c3t0 = G.t;
  playBgm('lake');
  await say('ふかい ところで あみを おろすと……。');
  sfx.light(); R.shake(.4);
  await R.animate(2.6, t => { G.c3net = t * .75; });
  await say(['ずしっ！！ あみが ものすごく おもく なった！', 'あみの 中は さかなで いっぱい！\nあみが やぶれそうに なった！\n（ルカ 5:6）']);
  await R.animate(1.2, t => { G.c3net = .75 + t * .25; });
  await say('シモン「たすけて くれ！ ヤコブ！ ヨハネ！\nもう 1そう ふねを もって きて くれ！」');
  await R.animate(2.2, t => { G.c3boat2 = t; });
  sfx.fanfare();
  await say('2そうの ふねは さかなで いっぱいに なって、\nしずみそうに なった。\n（ルカ 5:7）');
  G.c3bow = G.t;
  await say(['シモンは イエスさまの まえに ひれふした。', 'シモン「主よ、わたしから はなれて ください。\nわたしは つみぶかい 人間です。」\n（ルカ 5:8）']);
  G.c3call = G.t; sfx.light();
  await say(['イエスさま「こわがる ことは ない。」', 'イエスさま「わたしに ついて きなさい。\nあなたがたを、人を とる りょうしに して あげよう。」\n（マタイ 4:19）']);
  await learnVerse(V.follow);
  await endCut();
  G.c3net = 0; G.c3boat2 = 0;
  set('c3_catch');
  R.joinTeam('peter'); R.joinTeam('jamesZ'); sfx.fanfare();
  G.bgmLock = false; playBgm('lake');
  await say([
    'シモンたちは ふねを 岸に つけると、\nなにもかも すてて イエスさまに したがった。\n（ルカ 5:11）',
    'シモン（ペテロ）と ヤコブが なかまに なった！',
    'イエスさま「シモン、あなたを『ペテロ（いわ）』と よぼう。」\n（ヨハネ 1:42）',
    'ペテロ「ペテロ……。よろしくな、{name}！\nりょうしの うでっぷしを 見せて やるぜ！」',
    'ヤコブ「わたしも いっしょに いこう。よろしく！」',
    'ページくん「なかまが ふえたね！ いっしょに たたかえるのは\n3人まで。きょうかいで いれかえられるよ。」',
    'ペテロ「さあ、うちへ よって いって ください。\nしゅうとめが……すこし ぐあいが わるいんだが……。」',
    'ページくん「ペテロさんの 家は 町の 西がわ、\nいちばん はしの 家だよ。」',
  ]);
}

/* --- ペテロの 家 --- */
maps.cap_peter = R.makeRoom('home', {
  id: 'cap_peter', name: 'ペテロの 家', bgm: 'lake', ret: { map: 'cap', x: 3, y: 10 },
  chests: [{ x: 7, y: 4, id: 'c3_p1', item: 'dates' }],
  npcs: [
    { id: 'motherIL', x: 2, y: 2, pal: 'woman2', talk: motherTalk },
    people('peterWife', 6, 2, 'woman', f => f.c3_fever
      ? ['ペテロの おくさん「おかあさんが 元気に なって、ほんとうに よかった……！」', 'ペテロの おくさん「ペテロさんの こと、よろしくね。\nいっしょうけんめいだけど、ときどき あわてんぼう なのよ。」']
      : ['ペテロの おくさん「おかあさんが ひどい ねつで……。\nもう 3日も ねこんで いるの。」']),
    { id: 'jesusP', x: 4, y: 2, pal: 'jesus', dir: 'left', when: f => f.c3_catch && !f.c3_fever, talk: feverEvent },
  ],
});
async function motherTalk() {
  const f = F();
  if (f.c3_fever) return say(['ペテロの しゅうとめ「さあさあ、おなかが すいたでしょう。\nたくさん たべて いってね。」', 'ペテロの しゅうとめ「イエスさまが 手を とって くださったら、\nねつが すうっと ひいたの。」']);
  if (!f.c3_catch) return say('おばあさんは ねつで くるしそうに ねて いる……。');
  return say(['おばあさんは ひどい ねつで ねて いる……。', 'ページくん「イエスさまに おねがい しよう！」']);
}
async function feverEvent() {
  await say([
    'ペテロ「イエスさま、しゅうとめが ひどい ねつなんです。」',
    'イエスさまは そばに よって、おばあさんの 手を とって おこされた。\n（マルコ 1:31）',
  ]);
  sfx.heal(); await flash(.6, .5);
  await say([
    'すると、ねつは すっかり ひいた！',
    'ペテロの しゅうとめ「……まあ！ からだが かるいわ！」',
    'ペテロの しゅうとめ「さあさあ、みなさん すわって！\nすぐに ごはんの したくを しますからね。」',
    'おばあさんは すぐに おきあがって、みんなを もてなした。',
  ]);
  give('driedfish', 3); sfx.item();
  await say('ペテロの しゅうとめ「{name}も これを もって おいき。」\n（ほしざかなを 3こ もらった！）');
  await fadeOut(.6); await wait(.3); await fadeIn(.6);
  set('c3_fever');
  await say([
    'ゆうがたに なると、町じゅうの 人が\nびょうきの 人を つれて やって きた。',
    'イエスさまは ひとり ひとりに 手を おいて、\nびょうきを なおされた。\n（ルカ 4:40）',
    'つぎの 日の あさ はやく、イエスさまは\nさびしい ところで いのって おられた。\n（マルコ 1:35）',
    'イエスさま「ほかの 町や 村にも 神さまの ことを\nつたえに いこう。その ために わたしは きたのだから。」\n（マルコ 1:38）',
    'イエスさま「それに……カナの 村で、しりあいの\nけっこんしきが あるんだ。母も まねかれて いる。」',
    'ページくん「カナは 町の 西から でて、\nみちを ずっと 西へ すすんだ ところだよ！」',
  ]);
}

/* --- かいどう（シナゴーグ） --- */
maps.cap_syn = R.makeRoom('hall', {
  id: 'cap_syn', name: 'カペナウムの 会堂', bgm: 'temple', ret: { map: 'cap', x: 11, y: 10 },
  tileLooks: { B: 'せいしょの まきものが たいせつに しまわれて いる。' },
  keeper: { pal: 'teacher', talk: rabbi3 },
  npcs: [
    people('synMan', 2, 5, 'crowd', ['「イエスさまは あんそく日に この 会堂で おしえられた。」', '「りっしゃたちとは ちがって、ちからの ある\nおしえかたで、みんな おどろいたんだ。」\n（マルコ 1:22）']),
    people('synSoldier', 8, 5, 'soldier', ['ローマの へいたい「この 会堂は わたしたちの 百人隊長が\nたてたのだ。」\n（ルカ 7:5）', 'ローマの へいたい「隊長は、ユダヤの 人たちを\nたいせつに して いる りっぱな かただ。」']),
  ],
});
async function rabbi3() {
  const f = F();
  if (f.c3_syn) return say('ラビ「みことばを よく おぼえて いる 子は、\nかしこく なる。まことに よい ことじゃ。」');
  await say('ラビ「ようこそ。せいしょの クイズに ちょうせん するかね？\n3もん ぜんぶ こたえられたら ごほうびじゃ。」', true);
  if (await choose(['ちょうせん する', 'やめて おく']) !== 0) { hide(); return; }
  hide();
  const qs = [
    { q: 'ヨナを のみこんだのは？', c: ['大きな さかな', 'ライオン', 'へび', 'わし'], ex: '主は 大きな さかなを よういして\nヨナを のみこませた。（ヨナ書 1:17）' },
    { q: 'モーセが わけた うみは？', c: ['あかい うみ（こうかい）', 'しおの うみ', 'ガリラヤ湖', 'ちちゅうかい'], ex: 'モーセが 手を のばすと、\n主は うみを わけられた。（出エジプト記 14:21）' },
    { q: 'ダニエルが いれられた あなには？', c: ['ライオン', 'くま', 'へび', 'わに'], ex: '神さまは 天使を おくって\nライオンの 口を とじられた。（ダニエル書 6:22）' },
  ];
  for (const q of qs) {
    const ch = R.shuffle(q.c.map((t, i) => ({ t, ok: i === 0 })));
    const i = await choose(ch.map(c => c.t), { title: q.q, cls: 'wide grid2' });
    if (!ch[i].ok) { sfx.bad(); return say([`ラビ「ざんねん。こたえは『${q.c[0]}』じゃ。」`, q.ex, 'ラビ「また いつでも おいで。」']); }
    sfx.good(); await say(['ラビ「せいかい！」', q.ex]);
  }
  set('c3_syn'); give('oil'); sfx.fanfare();
  return say(['ラビ「みごと！ ぜんもん せいかいじゃ！」', 'いやしの あぶらを もらった！']);
}

/* --- やねから おろされた 人（マルコ 2:1-12） --- */
async function friendsTalk() {
  const f = F();
  if (hasItem('c3rope')) return roofEvent();
  if (f.c3_roofQ) return say('友だち「入口が だめなら……やねは どうだろう？\nロープが あれば、やねから おろせるんだけど……。」\nページくん「はまべの ゼベダイさんに きいて みよう！」');
  set('c3_roofQ');
  return say([
    '友だち「ぼくたちは、あしの うごかない 友だちを\nイエスさまの ところへ つれて きたんだ。」',
    '友だち「でも 人が いっぱいで、家に ちかづく ことも できない……。」',
    '友だち「……そうだ！ やねに のぼって、やねを はがして、\nそこから ねどこごと おろせば いいんだ！」',
    '友だち「でも、じょうぶな ロープが ないんだ……。」',
    'ページくん「りょうしの ゼベダイさんなら、ふねの ロープを\nもって いるかも！ はまべの 東の ほうだよ。」',
  ]);
}
async function roofEvent() {
  takeItem('c3rope');
  await say(['友だち「ロープだ！ ありがとう！ さあ、やねへ のぼろう！」', '{name}と 友だちは、そとの かいだんから\nたいらな やねに のぼった。']);
  await fadeOut(.5); sfx.door(); await wait(.3); sfx.door(); await wait(.3); sfx.door(); await fadeIn(.5);
  await say([
    'ガリガリ……ぽろぽろ……。\nやねの つちを はがして、あなを あけた。',
    'そして ロープで、ねどこを そうっと おろした。\n（マルコ 2:4）',
    'イエスさまは、友だちの しんこうを 見て 言われた。',
    'イエスさま「子よ、あなたの つみは ゆるされた。」\n（マルコ 2:5）',
    'りっしゃ「……つみを ゆるせるのは 神さま だけでは ないか！」',
    'イエスさま「人の 子が つみを ゆるす ちからを もって いる ことを、\nあなたがたに しらせよう。」',
    'イエスさま「おきなさい。ねどこを かついで、家へ かえりなさい。」\n（マルコ 2:11）',
  ]);
  sfx.heal(); await flash(.8, .6);
  await say([
    'その 人は すぐに おきあがり、ねどこを かついで\nみんなの まえを あるいて でて いった！',
    'みんな「こんな ことは、いままで 見た ことが ない！」\n（マルコ 2:12）',
    '友だち「やったあ！ ありがとう、{name}！」',
  ]);
  giveGold(80); give('raisin', 2); sfx.coin();
  await say(['友だち「これ、ぼくたちからの おれい！」\n（80デナリと ほしぶどうを 2こ もらった！）', 'ページくん「イエスさまは まず『つみの ゆるし』を くださったね。\nからだより もっと たいせつな ことなんだ。」', 'ページくん「イエスさまは 家を でて、\nぜいきんの つくえの ほうへ いったよ。」']);
  set('c3_roof');
}

/* --- マタイを よぶ（マタイ 9:9-13） --- */
async function matthewTalk() {
  const f = F();
  if (!f.c3_roof) return say(['ちょうぜいにん「……ぜいきんの はなしで ないなら、\nあっちへ いって くれ。」', 'ちょうぜいにん「どうせ みんな、わたしの ことを\nきらって いるんだ……。」']);
  G.bgmLock = true; stopBgm(.6);
  await say([
    'イエスさまが、ぜいきんの つくえの まえで たちどまった。',
    'ちょうぜいにん「……な、なんですか。ぜいきんですか？」',
    'イエスさま「マタイ。わたしに ついて きなさい。」\n（マタイ 9:9）',
    'マタイ「えっ……わたしを？ ちょうぜいにんの わたしを……？」',
  ]);
  playBgm('hope');
  await say(['マタイは たちあがり、つくえも お金も のこして\nイエスさまに したがった。', 'マタイ「イエスさま！ どうか わたしの 家で\nしょくじを して ください！ ともだちも よびます！」']);
  await fadeOut(.6); await wait(.4); await fadeIn(.6);
  await say([
    'マタイの 家では、たくさんの ちょうぜいにんや\nつみびとと よばれる 人たちが、イエスさまと\nいっしょに しょくじを した。',
    'ファリサイ派の 人「なぜ あなたたちの 先生は、\nちょうぜいにんや つみびとと いっしょに たべるのか。」',
    'イエスさま「じょうぶな 人に いしゃは いらない。\nいるのは びょうきの 人です。」',
    'イエスさま「わたしが きたのは、正しい 人を まねく ためでは なく、\nつみびとを まねく ためです。」\n（マルコ 2:17）',
  ]);
  await learnVerse(V.doctor);
  R.joinTeam('matthew'); sfx.fanfare();
  set('c3_matthew');
  G.bgmLock = false;
  await say([
    'マタイが なかまに なった！',
    'マタイ「{name}、よろしく。お金の けいさんなら まかせて ください。\n……これからは、人を しあわせに する ために つかいます。」',
    'ページくん「マタイさんは、のちに『マタイの ふくいんしょ』を\nかいた 人なんだよ！」',
    'イエスさま「東の 丘で、たくさんの 人が まって いる。\nじゅんびが できたら、町の 東から いこう。」',
  ]);
}
// ローマの 百人隊長（マタイ 8:5-13）
async function centurionTalk() {
  const f = F();
  if (f.c3_centHeal) {
    set('c3_centDone'); sfx.fanfare();
    const cur = R.ITEMS[G.save.arm];
    let msg = '「ガリラヤの マント」を もらった！\n……いまの ふくの ほうが つよいので、\nどうぐやで 500デナリに かえて もらった。';
    if ((cur.def || 0) < R.ITEMS.galcloak.def) { G.save.arm = 'galcloak'; R.updateStatus(); R.writeSave(); msg = '「ガリラヤの マント」を もらって、そうびした！\n（まもりが あがった）'; }
    else giveGold(500);
    return say(['百人隊長「きいて くれ！ しもべが なおったのだ！\nちょうど イエスさまが『いきなさい』と 言われた\nその じこくに！」\n（マタイ 8:13）', '百人隊長「ありがとう。これは わたしからの おれいだ。」', msg]);
  }
  if (f.c3_centQ) return say('百人隊長「イエスさまに つたえて もらえただろうか……。\nおことば ひとつで いいのだ。」');
  set('c3_centQ');
  return say([
    'ローマの 百人隊長「たのみが ある。わたしの しもべが\nうごけなく なって、ひどく くるしんで いるのだ。」',
    '百人隊長「イエスさまに おねがい したいのだが……\nわたしは、イエスさまを 家に おむかえ する\nねうちの ない 者だ。」',
    '百人隊長「ただ、おことばを ください。そうすれば\nしもべは なおります……と つたえて ほしい。」\n（マタイ 8:8）',
    'ページくん「イエスさまに つたえに いこう！」',
  ]);
}
async function jesusCap(normal) {
  const f = F();
  if (f.c3_centQ && !f.c3_centHeal) {
    set('c3_centHeal'); sfx.light();
    return say([
      '{name}は 百人隊長の ことばを イエスさまに つたえた。',
      'イエスさまは たいへん おどろかれた。',
      'イエスさま「これほどの しんこうは、イスラエルの 中でも\n見た ことが ない。」\n（マタイ 8:10）',
      'イエスさま「百人隊長に つたえて おくれ。\n『いきなさい。あなたが しんじた とおりに なるように』と。」\n（マタイ 8:13）',
    ]);
  }
  return say(normal);
}
maps.cap_matt = R.makeRoom('home', {
  id: 'cap_matt', name: 'マタイの 家', bgm: 'lake', ret: { map: 'cap', x: 23, y: 10 },
  chests: [{ x: 7, y: 2, id: 'c3_m1', gold: 120 }],
  npcs: [
    people('taxFriend', 2, 2, 'taxman', ['ちょうぜいにん「イエスさまは、わたしたちと いっしょに\nごはんを たべて くれたんだ。」', 'ちょうぜいにん「わたしも……やりなおせるかな。」']),
    people('sinner', 6, 3, 'crowd2', ['「みんなに きらわれて いた わたしたちに、\nイエスさまは わらいかけて くれたの。」']),
  ],
});
maps.cap_inn = R.makeRoom('inn', { id: 'cap_inn', name: 'カペナウムの やどや', bgm: 'lake', ret: { map: 'cap', x: 4, y: 14 },
  keeper: { pal: 'inn', talk: () => inn(12, { text: 'やどや「INNへ ようこそ。ひとばん 12デナリだよ。\nガリラヤの さかなりょうりも つくよ！」' }) } });
maps.cap_shop = R.makeRoom('shop', { id: 'cap_shop', name: 'カペナウムの どうぐや', bgm: 'lake', ret: { map: 'cap', x: 12, y: 14 },
  keeper: { pal: 'merchant', talk: () => shop(['bread', 'fish', 'driedfish', 'fig', 'raisin', 'dates', 'antidote', 'bookmark', 'oarstaff', 'fishercoat'], { greet: 'どうぐや「いらっしゃい！ りょうしの うわぎは\nかぜにも なみにも つよいよ！」' }) } });
maps.cap_fish = R.makeRoom('shop', { id: 'cap_fish', name: 'さかなや', bgm: 'lake', ret: { map: 'cap', x: 20, y: 14 },
  tileLooks: { B: 'ほしざかなが ずらりと つるして ある。' },
  keeper: { pal: 'fisher', talk: () => shop(['bread', 'fish', 'driedfish', 'fig', 'dates', 'honey'], { greet: F().c3_catch ? 'さかなや「シモンの たいりょうの おかげで、\nきょうは さかなが やすいよ！」' : 'さかなや「らっしゃい！ ガリラヤ湖の さかなだよ！」' }) } });
maps.cap_home = R.makeRoom('home', { id: 'cap_home', name: 'りょうしの 家', bgm: 'lake', ret: { map: 'cap', x: 28, y: 14 },
  chests: [{ x: 7, y: 2, id: 'c3_h1', item: 'driedfish', n: 2 }],
  npcs: [people('fisherKid', 2, 3, 'kid', ['こども「うちの とうちゃんも りょうしだよ。」', 'こども「あらしの よるは、とうちゃんが かえって くるまで\nずっと おいのり するんだ。」'])] });

/* ---------- カナへの みち ---------- */
maps.galroad = {
  name: 'カナへの みち', bgm: 'field', bbg: 'field', houseBase: ',',
  src: [
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^..T...r.......^^.T.T..T.T...^',
    '^.......TT.....^^..T.T.T..T..^',
    '^..r....TT.........:...T..T..^',
    '^.............^^...T.T....:..^',
    '^..TT.....r...^^.....,,,,,,..^',
    '^..TT.........^^.....,....T..^',
    '^..........,,,,,,,,,,,..r....^',
    '^...r......,.........,.......^',
    '^..........,....TT...,....TT.^',
    '^...TT.....,....TT...,,,,,,,,,',
    '^...TT.....,..........L......^',
    '^.r........,......r..........^',
    '^^^^^^^...,,.....r....TT...r.^',
    '^^^^^^^^..,.......,,,,,,,....^',
    '^^^^^^^^^.,....r..,....r.....^',
    ',,,,,,,,,,,......,,........T.^',
    '^^^^^^^^^.......T......r.....^',
    '^..T....^^..r.......TT.......^',
    '^........^^.........TT...r...^',
    '^..r.........T..........T....^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
  ],
  tileLooks,
  enc: { rate: 1 / 13, list: ['c3_doubt', 'c3_label', 'c3_giveup'], zones: [{ x: 0, y: 17, w: 30, h: 5, list: ['c3_giveup', 'c3_label', 'c3_shell'] }] },
  warps: [
    { x: 29, y: 10, to: 'cap', tx: 1, ty: 6, dir: 'right' },
    { x: 0, y: 16, to: 'cana', tx: 28, ty: 5, dir: 'left', when: f => f.c3_mid1, deny: deny('ページくん「大きな モヤモヤが いて すすめない……！」') },
  ],
  chests: [{ x: 1, y: 1, id: 'c3_r1', item: 'oarstaff' }, { x: 28, y: 1, id: 'c3_r2', item: 'dates', n: 2 }, { x: 6, y: 18, id: 'c3_r3', item: 'driedfish', n: 2 }, { x: 1, y: 20, id: 'c3_r4', gold: 90 }, { x: 28, y: 12, id: 'c3_r5', item: 'antidote', n: 2 }, { x: 14, y: 20, id: 'c3_r6', item: 'raisin' }],
  npcs: [
    sign(27, 9, 'かんばん「→ カペナウム　← カナ」'),
    { id: 'roadMerchant', x: 21, y: 11, pal: 'merchant', still: true, talk: () => shop(['bread', 'fish', 'driedfish', 'fig', 'raisin', 'antidote', 'bookmark', 'oarstaff', 'fishercoat'], { greet: 'たびの しょうにん「カナへ いくのかい？\nとちゅうで ひと休み して いきな。」' }) },
    { id: 'roadRest', x: 23, y: 11, pal: 'trav', still: true, talk: () => inn(8, { text: 'たびびと「この テントで ひとばん 8デナリ。\nやすんで いくかい？」' }) },
    { id: 'philipR', x: 22, y: 9, pal: 'd_philip', dir: 'right', when: f => !f.c3_philip, talk: () => say('ピリポ「……あの かたは、だれだろう？」') },
    { id: 'jesusRoad', x: 24, y: 10, pal: 'jesus', dir: 'left', when: f => !f.c3_nath, talk: jesusRoad },
    { id: 'nath', x: 22, y: 3, pal: 'd_bart', dir: 'down', when: f => !f.c3_nathCome, talk: nathTalk },
    { id: 'nathW', x: 23, y: 10, pal: 'd_bart', dir: 'right', when: f => f.c3_nathCome && !f.c3_nath, talk: () => say('ナタナエル「ナザレの 人が、メシア……？\nほんとうかなあ。」') },
    { id: 'jesusPass', x: 11, y: 16, pal: 'jesus', dir: 'left', when: f => f.c3_nath && !f.c3_mid1, talk: () => say('イエスさま「カナは この さきだ。\nあの モヤモヤが、とおせんぼ して いるね。」') },
    { id: 'mid1', x: 8, y: 16, pal: 'moya-c3_giveupBig', when: f => !f.c3_mid1, talk: mid1 },
    people('roadOld', 15, 8, 'old', ['おじいさん「わしは ナザレの ちかくの もんじゃ。」', 'おじいさん「ナザレは 小さな 村での。\n『あんな 村から なにが でる』と\nばかに される ことも あるんじゃ……。」']),
    people('roadShep', 5, 19, 'shepherd', ['ひつじかい「この みなみの のはらは、\nとじこもりモヤモヤが でるから 気を つけな。」', 'ひつじかい「かたい からに こもって、こうげきが\nききにくいんだ。『わざ』を つかうと いいよ。」']),
  ],
  onEnter: async () => {
    const f = F();
    if (f.c3_roadIn) return;
    set('c3_roadIn');
    await say(['カナへの みちを あるいて いると、\nイエスさまが ひとりの 人に 目を とめられた。', 'ページくん「イエスさまの ところへ いって みよう！」']);
  },
};
async function jesusRoad() {
  const f = F();
  if (!f.c3_philip) {
    await say([
      'イエスさま「ピリポ。わたしに ついて きなさい。」\n（ヨハネ 1:43）',
      'ピリポ「……！ はい！」',
      'ピリポ「わたしは ベツサイダの ピリポ。\nアンデレや ペテロと おなじ 町の 出だよ。」',
      'ペテロ「おう、ピリポ！ おまえも か！」',
      'ピリポ「そうだ、ナタナエルにも しらせなくちゃ！\nあいつは きっと、北の いちじくの 木の 下で\nいのって いるはずだ。」',
      'ピリポ「{name}、いっしょに よびに いこう！」',
    ]);
    set('c3_philip'); R.joinTeam('philip'); sfx.fanfare();
    return say(['ピリポが なかまに なった！', 'ページくん「北の いちじくの 木は、みちを\n北へ のぼった ところだね。」']);
  }
  if (!f.c3_nathCome) return say('イエスさま「ナタナエルを よびに いって おいで。」');
  await say([
    'イエスさまは ナタナエルが くるのを 見て 言われた。',
    'イエスさま「見なさい。この 人には、うそや ずるさが ない。」\n（ヨハネ 1:47）',
    'ナタナエル「どうして わたしの ことを しって いるのですか？」',
    'イエスさま「ピリポが よぶ まえに、あなたが いちじくの 木の\n下に いるのを 見たのです。」\n（ヨハネ 1:48）',
  ]);
  sfx.light(); await flash(.6, .5);
  await say([
    'ナタナエル「ラビ（先生）！ あなたは 神の 子です！」\n（ヨハネ 1:49）',
    'イエスさま「いちじくの 木の 下で 見たと 言ったから\nしんじるのですか。あなたは もっと 大きな ことを\n見る ことに なります。」\n（ヨハネ 1:50）',
  ]);
  set('c3_nath'); R.joinTeam('bartholomew'); sfx.fanfare();
  await say(['ナタナエル（バルトロマイ）が なかまに なった！', 'ナタナエル「うたがって ごめんよ。\n{name}、ピリポ、さそって くれて ありがとう。」', 'ページくん「ナタナエルさんは『バルトロマイ』とも よばれて いるよ。」', 'イエスさま「さあ、カナへ いこう。みちは 南西だ。」']);
}
async function nathTalk() {
  const f = F();
  if (!f.c3_philip) return say(['いちじくの 木の 下で、だれかが しずかに いのって いる。', '？？？「……神さま。すくいぬしは、いつ こられるのですか……。」']);
  if (!f.c3_nathMoya) {
    await say(['ナタナエル「……ん？ ピリポじゃ ないか。」', 'ピリポ「ナタナエル！ モーセや 預言者たちが かいて いた かたに\nあったんだ！ ナザレの イエスさまだよ！」', 'ナタナエル「ナザレだって？\nナザレから なにか よい ものが でるだろうか。」\n（ヨハネ 1:46）', 'すると、ナタナエルの まわりに モヤモヤが あつまって きた！']);
    const r = await battle(['c3_label', 'c3_doubt', 'c3_label'], { intro: 'きめつけモヤモヤたち「ナザレなんか、どうせ ダメさ……！」' });
    if (r !== 'win') return;
    set('c3_nathMoya');
    await say('モヤモヤは はれて きえた！');
  }
  await say('ナタナエル「……ほんとうに、ナザレの 人なのか？」', true);
  const c = await choose(['「きて 見なさい！」', '「しんじないなら いいよ」']); hide();
  if (c === 1) return say(['ピリポ「まって、{name}！ ナタナエルにも\nイエスさまに あって ほしいんだ。」', 'ページくん「ことばで せつめい するより、\nあって もらうのが いちばんだよね。」']);
  await say(['{name}と ピリポは 言った。\n「きて、見なさい！」', 'ナタナエル「……わかった。いって みよう。」']);
  await learnVerse(V.come);
  set('c3_nathCome');
  await say('ページくん「イエスさまの ところへ もどろう！\n東の みちに いるよ。」');
}
async function mid1() {
  const f = F();
  if (!f.c3_nath) return say(['大きな モヤモヤが みちに すわりこんで いる……。', 'ページくん「まずは イエスさまの ところへ いこう。」']);
  await say(['大きな モヤモヤが のそりと たちあがった！', '？？？「つかれた……もう むりだ……\nどうせ やっても ムダなんだ……。」', 'ページくん「『あきらめ』の 気もちだ！\nペテロさんの あみも、あきらめないで\nもう いちど おろしたら たいりょうだったよね！」']);
  const r = await battle('c3_giveupBig');
  if (r !== 'win') return;
  set('c3_mid1');
  await say(['あきらめの 大モヤモヤは はれて きえた！', 'ページくん「みちが ひらけた！ この さきが カナだよ！」']);
}

/* ---------- カナの 村 ---------- */
maps.cana = {
  name: 'カナの 村', bgm: 'village', bbg: 'field', houseBase: ',',
  src: [
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^.T....HHHHHH.....HHHH...T...^',
    '^......HHHHHH.....HHHH.......^',
    '^......HHHDHH.....HDHH...KJK.^',
    '^:.,,,,,,,,,,,,,,,,,,,,,,QEQ.^',
    '^.....w.....,,,,,,,,,,,,,,,,,,',
    '^..........,........:........^',
    '^.HHHH.....,....HHHH....HHHH.^',
    '^.HIDH.....,....HVDH....HHDH.^',
    '^,,,,,,,,,,,,,,,,,,,,,,,,,,,.^',
    '^.........,.................:^',
    '^.vvvv.vvvv.,..:::..yyyy..T..^',
    '^.vvvv.vvvv.,..:::..yyyy.....^',
    '^..........,.........T...r...^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
  ],
  tileLooks: Object.assign({}, tileLooks, { T: 'オリーブの 木だ。' }),
  looks: [{ x: 6, y: 5, run: wellFill }, { x: 15, y: 11, run: () => pickFlower(1) }, { x: 17, y: 11, run: () => pickFlower(2) }, { x: 16, y: 12, run: () => pickFlower(3) }],
  warps: [
    { x: 29, y: 5, to: 'galroad', tx: 1, ty: 16, dir: 'right' },
    { x: 26, y: 4, to: 'church' },
    R.door(10, 3, 'cana_feast', 'hall'), R.door(19, 3, 'cana_homeA'), R.door(4, 8, 'cana_inn', 'inn'), R.door(18, 8, 'cana_shop', 'shop'), R.door(26, 8, 'cana_homeB'),
  ],
  chests: [{ x: 1, y: 13, id: 'c3_k1', gold: 100 }, { x: 28, y: 13, id: 'c3_k2', item: 'honey' }, { x: 1, y: 1, id: 'c3_k3', item: 'fishercoat' }],
  npcs: [
    people('innSignK', 6, 8, 'signInn', ['かんばん「INN ― カナの やどや」'], { still: true }),
    people('shopSignK', 20, 8, 'signShop', ['かんばん「どうぐや ― たびの どうぐ・ぶき・ふく」'], { still: true }),
    { id: 'bridesmaid', x: 14, y: 6, pal: 'woman', talk: bridesmaid },
    people('canaKid', 8, 10, 'kid', ['こども「きょうは けっこんしき！\n1しゅうかんも おいわいが つづくんだよ！」'], { wander: 1 }),
    people('canaOld', 22, 10, 'old', f => f.c3_wine
      ? ['おじいさん「あの ぶどう酒は、わしが いままで のんだ\nどんな ぶどう酒よりも おいしかった……！」']
      : ['おじいさん「けっこんしきで ぶどう酒が なくなるのは、\nとても はずかしい ことなんじゃ。」', 'おじいさん「むすめむこの いえが こまって いなければ いいがのう。」']),
    people('canaWoman', 3, 6, 'woman2', ['おばさん「はなよめさん、とっても きれいよ！\n会堂の となりの 大きな 家で おいわいを して いるわ。」']),
    people('canaTrav', 27, 6, 'trav', ['たびびと「カナは ナザレから あるいて すぐの 村さ。」', 'たびびと「マリアさんも おいわいに きて いるそうだよ。」']),
    people('canaKid2', 24, 12, 'kid', ['こども「むぎばたけで かくれんぼ！\n……見つかっちゃった！」'], { wander: 1 }),
  ],
  onEnter: async () => {
    const f = F();
    if (f.c3_canaIn) return;
    set('c3_canaIn'); R.setRest('cana', 26, 5);
    await say(['ここは ガリラヤの カナ。\nきょうは 村じゅうで けっこんしきの おいわいだ。', 'ページくん「けっこんしきは 北の 大きな 家で\nやって いるみたい！ マリアさんも いるかな？」']);
  },
};
async function wellFill() {
  const f = F();
  if (!hasItem('c3jug')) return say('いどだ。つめたい 水が はいって いる。');
  if (f.c3_wine) return say('いどだ。つめたい 水が はいって いる。');
  if ((f.c3_jugFull || 0) > 0) return say('つぼは もう 水で いっぱいだ。\nけっこんしきの 家の 水がめに いれよう。');
  set('c3_jugFull', 2); sfx.heal();
  return say(['ざぶん……。いどから 水を くんで、つぼを いっぱいに した！', '（水がめ 2つぶんの 水だ）']);
}
async function pickFlower(n) {
  const f = F();
  if (!f.c3_flowerQ || f.c3_flowerDone) return say('のはなが さいて いる。');
  if (f['c3_fl' + n]) return say('もう つんだ ところだ。');
  set('c3_fl' + n); sfx.item();
  const got = [1, 2, 3].filter(i => F()['c3_fl' + i]).length;
  return say(`きれいな はなを つんだ！（${got}/3）`);
}
async function bridesmaid() {
  const f = F();
  if (f.c3_flowerDone) return say('むすめ「はなかんむり、はなよめさんに とても にあって いたわ！」');
  const got = [1, 2, 3].filter(i => f['c3_fl' + i]).length;
  if (f.c3_flowerQ && got === 3) {
    set('c3_flowerDone'); giveGold(60); give('dates', 3); sfx.coin();
    return say(['むすめ「まあ、きれいな はな！ これで はなかんむりが できるわ！」', 'むすめ「ありがとう！ おれいに これを どうぞ。」', '60デナリと なつめやしを 3こ もらった！']);
  }
  if (f.c3_flowerQ) return say(`むすめ「はなは あと ${3 - got}つ。\n村の 南の はなばたけに さいて いるわ。」`);
  set('c3_flowerQ');
  return say(['むすめ「はなよめさんに、はなかんむりを つくって あげたいの。」', 'むすめ「村の 南の はなばたけで、はなを 3つ\nつんで きて くれない？」']);
}

/* --- けっこんしきの 家 --- */
maps.cana_feast = R.makeRoom('hall', {
  id: 'cana_feast', name: 'けっこんしきの 家', bgm: 'wedding', ret: { map: 'cana', x: 10, y: 4 },
  src: ['###########', '#OOOfffOOO#', '#fffffffff#', '#fNNfXfNNf#', '#fffffffff#', '#fNNfffNNf#', '#fffffffff#', '#fffffffff#', '#####o#####'],
  tileLooks: { O: 'きよめの ための いしの 水がめだ。とても 大きい。', X: 'ごちそうが ならんだ テーブルだ。', N: 'おきゃくさんの ながいすだ。' },
  looks: [[1, 1], [2, 1], [3, 1], [7, 1], [8, 1], [9, 1]].map(([x, y], i) => ({ x, y, run: () => pourJar(i) })),
  keeper: { pal: 'teacher', talk: masterTalk },
  npcs: [
    { id: 'maryF', x: 4, y: 3, pal: 'mary', talk: maryFeast },
    { id: 'jesusF', x: 6, y: 3, pal: 'jesus', dir: 'left', talk: jesusFeast },
    { id: 'servant1', x: 2, y: 4, pal: 'servant', talk: servantTalk },
    people('servant2', 8, 4, 'servant', f => f.c3_wine ? ['めしつかい「わたしたちは 見ました！ 水が ぶどう酒に なるのを……！」\n（ヨハネ 2:9）'] : ['めしつかい「おきゃくさんが こんなに たくさん……。\nいそがしくて 目が まわりそう！」']),
    people('bride', 4, 6, 'bride', ['はなよめ「きて くださって ありがとう！\nきょうは さいこうの 日です！」']),
    people('groom', 6, 6, 'groom', f => f.c3_wine ? ['はなむこ「せわやくさんに ほめられたよ。\n『よい ぶどう酒を とって おいたのですね』って。」', 'はなむこ「……ぼくは なにも して いないのに。ふしぎだなあ。」'] : ['はなむこ「みなさん、たのしんで いって ください！」']),
    { id: 'musician', x: 9, y: 6, pal: 'trav', talk: musicianTalk },
    people('guest1', 2, 5, 'crowd', ['おきゃく「いや〜 めでたい めでたい！」']),
    people('guest2', 8, 5, 'woman2', ['おきゃく「マリアさんの むすこさんも きて いるのね。」']),
  ],
  onEnter: async () => {
    const f = F();
    if (f.c3_feastIn) return;
    set('c3_feastIn');
    await say(['にぎやかな おいわいの 音楽が きこえる。', 'ページくん「わあ、ごちそうが いっぱい！\nマリアさんも いるよ。はなしかけて みよう！」']);
  },
});
async function maryFeast() {
  const f = F();
  if (f.c3_wine) return say(['マリア「イエスが はじめての しるしを\nおこなったのね……。」', 'マリア「あの子が うまれた ときから、\nわたしは わかって いたのかも しれないわ。」']);
  if (f.c3_feast) return say('マリア「あの子が 言う ことは、\nなんでも して あげてね。」');
  set('c3_feast');
  await say([
    'マリア「まあ、{name}！ きて くれたのね。」',
    'マリア「……でも、こまった ことに なったの。\nおいわいの ぶどう酒が なくなって しまったのよ。」',
    'マリア「このままでは、はなむこさんの いえが\nはずかしい おもいを する ことに なるわ。」',
    'マリアは イエスさまの ところへ いった。',
    'マリア「イエス、ぶどう酒が ありません。」\n（ヨハネ 2:3）',
    'イエスさま「母上、わたしの ときは まだ きて いません。」\n（ヨハネ 2:4）',
    'でも マリアは、めしつかいたちに 言った。',
    'マリア「あの かたが 言う ことは、なんでも して ください。」\n（ヨハネ 2:5）',
  ]);
  await learnVerse(V.obey);
  await say(['イエスさま「水がめに 水を いっぱいに いれなさい。」\n（ヨハネ 2:7）', 'めしつかい「は、はい！ でも 6つも……\nだれか てつだって くれないかな……。」', 'ページくん「{name}、てつだおう！\nめしつかいさんに はなしかけよう！」']);
}
async function jesusFeast() {
  const f = F();
  if (f.c3_wine) return say(['イエスさま「おいわいは、よろこびの とき。\n神さまも いっしょに よろこんで おられるよ。」']);
  if (!f.c3_feast) return say('イエスさま「{name}、よく きたね。\nいっしょに おいわい しよう。」');
  const n = [0, 1, 2, 3, 4, 5].filter(i => f['c3_j' + i]).length;
  if (n < 6) return say(`イエスさま「水がめに 水を いっぱいに。\n（いま ${n}/6）」`);
  return wineEvent();
}
async function servantTalk() {
  const f = F();
  if (f.c3_wine) return say('めしつかい「あの 水がめの 水が……ぶどう酒に！\nわたしたち、たしかに 水を いれたんです！」');
  if (!f.c3_feast) return say('めしつかい「いらっしゃいませ！ どうぞ ごゆっくり。」');
  if (!hasItem('c3jug')) {
    give('c3jug'); sfx.item();
    return say(['めしつかい「てつだって くれるの？ たすかる！」', 'めしつかい「この つぼで、村の 西の いどから 水を くんで きて。\n1かいで 水がめ 2つぶん はいるよ。」', '水くみの つぼを かりた！']);
  }
  const n = [0, 1, 2, 3, 4, 5].filter(i => f['c3_j' + i]).length;
  if (n >= 6) return say('めしつかい「6つ ぜんぶ いっぱいに なった！\nイエスさまに しらせよう！」');
  return say(`めしつかい「水がめは あと ${6 - n}つ。\nいどは 村の 西だよ。」`);
}
async function pourJar(i) {
  const f = F();
  if (f.c3_wine) return say(f['c3_j' + i] ? '水がめの 中は、かおりの よい ぶどう酒で いっぱいだ。' : 'いしの 水がめだ。');
  if (f['c3_j' + i]) return say('この 水がめは もう 水で いっぱいだ。');
  if (!(f.c3_jugFull > 0)) return say(hasItem('c3jug') ? 'いしの 水がめだ。からっぽだ。\n（いどで 水を くんで こよう）' : 'いしの 水がめだ。からっぽだ。');
  set('c3_j' + i); set('c3_jugFull', f.c3_jugFull - 1); sfx.heal();
  const n = [0, 1, 2, 3, 4, 5].filter(k => F()['c3_j' + k]).length;
  await say(`じゃばじゃば……。水がめを 水で いっぱいに した！（${n}/6）`);
  if (n === 6) { takeItem('c3jug'); await say('ページくん「6つ ぜんぶ いっぱいに なった！\nイエスさまに しらせよう！」'); }
}
async function wineEvent() {
  G.bgmLock = true; stopBgm(.8);
  await say(['めしつかい「イエスさま、6つの 水がめを\nふちまで いっぱいに しました。」', 'イエスさま「では、いま くんで、\nせわやくの ところへ もって いきなさい。」\n（ヨハネ 2:8）']);
  G.c3wine = 0; G.c3t0 = G.t; G.c3joy = 0;
  await cut(drawWineArt);
  G.c3t0 = G.t;
  playBgm('night');
  await say('めしつかいが 水がめから くみだすと……。');
  sfx.light();
  await R.animate(3, t => { G.c3wine = t; });
  sfx.fanfare();
  await say(['水が、かおりの よい ぶどう酒に かわって いた！', 'せわやく「これは……！」']);
  G.c3joy = G.t;
  await say(['せわやく「だれでも はじめに よい ぶどう酒を だすのに、\nあなたは よい ぶどう酒を いままで とって おいたのですね！」\n（ヨハネ 2:10）']);
  await say(['イエスさまは この さいしょの しるしを、\nガリラヤの カナで おこなわれた。', 'こうして イエスさまは ごじぶんの えいこうを あらわされ、\nでしたちは イエスさまを しんじた。\n（ヨハネ 2:11）']);
  await endCut();
  G.c3wine = 0;
  set('c3_wine');
  G.bgmLock = false; playBgm('wedding');
  giveGold(100); sfx.coin();
  await say(['はなむこ「みなさん、ほんとうに ありがとう！\nおれいに 100デナリ どうぞ。」', 'ページくん「イエスさまの はじめての きせきは、\nみんなの よろこびを まもる ための きせき だったね。」', 'イエスさま「さあ、カペナウムへ もどろう。」\n（ヨハネ 2:12）', 'ページくん「カナの 東から でて、みちを もどろう！」']);
}
async function masterTalk() {
  const f = F();
  if (f.c3_wine) return say(['せわやく「あの ぶどう酒……いったい どこから？\nめしつかいたちは しって いるようだが……。」', 'せわやく「とにかく、さいこうの おいわいに なった！」']);
  if (f.c3_feast) return say('せわやく「ぶどう酒は まだかね？ おきゃくさまが まって いるぞ！」');
  return say('せわやく「わたしは きょうの おいわいの せわやくです。\nどうぞ たのしんで いって ください！」');
}
async function musicianTalk() {
  const f = F();
  if (f.c3_fluteDone) return say('がくたい「♪〜 ふえの おとが ひびくと、\nみんな おどりだすんだ！」');
  if (hasItem('c3flute')) {
    takeItem('c3flute'); set('c3_fluteDone'); give('honey', 2); giveGold(40); sfx.fanfare();
    return say(['がくたい「わたしの ふえ！ どこに あったんだい？」', 'がくたい「ありがとう！ これで おいわいの きょくが ふける！\nおれいに はちみつ 2こと 40デナリを どうぞ。」', '♪ピーヒャラ〜 ピーヒャラ〜♪', 'みんなが てを たたいて おどりだした！']);
  }
  set('c3_fluteQ');
  return say(['がくたい「こまった……ふえを どこかに おいて きて しまった。」', 'がくたい「きのう とまった 村の 家に わすれたのかも……。\n会堂の となりの 家だったかな。」']);
}
maps.cana_homeA = R.makeRoom('home', { id: 'cana_homeA', name: 'となりの 家', ret: { map: 'cana', x: 19, y: 4 },
  chests: [{ x: 7, y: 2, id: 'c3_flute', item: 'c3flute' }],
  npcs: [people('canaHost', 2, 2, 'woman', f => f.c3_fluteDone ? ['おばさん「ふえ、とどけて くれたのね。ありがとう！」'] : ['おばさん「ゆうべは がくたいの 人が とまって いったのよ。」', 'おばさん「なにか わすれものを したみたい。\nおくの たなの ほうかしら。」'])] });
maps.cana_homeB = R.makeRoom('home', { id: 'cana_homeB', name: 'ぶどうのうかの 家', ret: { map: 'cana', x: 26, y: 9 },
  chests: [{ x: 7, y: 4, id: 'c3_kh', item: 'raisin', n: 2 }],
  npcs: [people('vineFarmer', 2, 2, 'carpenter', ['ぶどうのうか「ぶどう酒は つくるのに なんか月も かかるんだ。」', 'ぶどうのうか「それが いっしゅんで できた だって？\n……それは 神さまの わざ だよ。」'])] });
maps.cana_inn = R.makeRoom('inn', { id: 'cana_inn', name: 'カナの やどや', ret: { map: 'cana', x: 4, y: 9 },
  keeper: { pal: 'inn', talk: () => inn(12, { text: 'やどや「INNへ ようこそ。きょうは おいわいで\nこんで いるけど、まだ へやは あるよ。12デナリ。」' }) } });
maps.cana_shop = R.makeRoom('shop', { id: 'cana_shop', name: 'カナの どうぐや', ret: { map: 'cana', x: 18, y: 9 },
  keeper: { pal: 'merchant', talk: () => shop(['bread', 'fish', 'driedfish', 'raisin', 'dates', 'antidote', 'bookmark', 'oarstaff', 'fishercoat', 'maststaff'], { greet: 'どうぐや「ほばしらの つえは かたくて じょうぶ！\nふねの ほばしらと おなじ 木で できて いるんだ。」' }) } });

/* ---------- 湖の ほとりの 丘 ---------- */
const BASKETS = [[3, 6], [12, 7], [27, 8], [6, 11], [20, 12], [11, 14], [25, 14], [4, 15], [14, 17], [21, 19], [30, 10], [2, 13]];
maps.hill = {
  name: '湖の ほとりの 丘', bgm: f => (f.c3_fed ? 'night' : 'lake'), bbg: 'field',
  dark: f => (f.c3_fed ? .22 : 0),
  src: [
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~bb~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~bb~~~~~~~',
    'sssssssssssssssssssssssbbsssssss',
    'ssssPsssssssssssssssssssssssPsss',
    ',,,,,,,,,,,,,,,,,,,,,,,,,.......',
    '......................,.........',
    '..:.....T.........:...,....T....',
    '..L...................,.........',
    '....TT.......::.......,.....TT..',
    '....TT................,.........',
    '.........,,,,,,,,,,,,,,,,,,,,...',
    '.........,......rr.....,......T.',
    '.:.......,.....r..r....,........',
    '.........,.............,....:...',
    '..T......,.............,........',
    '..T......,,,,,,,,,,,,,,,,,,,,...',
    '...........:..............,...TT',
    '^^^^^^^...................,..TTT',
    '^^^^^^^^......TT..........,.TTTT',
    '^^^^^^^^^........TTTT....,,,.TTT',
    '^^^^^^^^^^......TTTT...........T',
    '^^^^^^^^^^^..............TTT...T',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
  ],
  tileLooks: Object.assign({}, tileLooks, { T: 'しげった 木だ。', '.': 'あおい くさが いちめんに はえて いる。' }),
  enc: { rate: 1 / 13, list: ['c3_grumble', 'c3_wave', 'c3_doubt'], zones: [{ x: 0, y: 15, w: 32, h: 9, list: ['c3_greed', 'c3_grumble', 'c3_shell'] }] },
  warps: [
    { x: 0, y: 5, to: 'cap', tx: 32, ty: 6, dir: 'left' },
    { x: 23, y: 1, to: 'boat', tx: 7, ty: 3, dir: 'down', when: f => f.c3_toBoat && !f.c3_clear, deny: deny('ふなつき場だ。ペテロの ふねが つないで ある。') },
    { x: 24, y: 1, to: 'boat', tx: 7, ty: 3, dir: 'down', when: f => f.c3_toBoat && !f.c3_clear, deny: deny('ふなつき場だ。ペテロの ふねが つないで ある。') },
  ],
  chests: [{ x: 31, y: 5, id: 'c3_h2', item: 'driedfish', n: 2 }, { x: 0, y: 17, id: 'c3_h3', gold: 120 }, { x: 11, y: 22, id: 'c3_h4', item: 'maststaff' }, { x: 31, y: 12, id: 'c3_h5', item: 'oil' }],
  npcs: [
    { id: 'hillRest', x: 3, y: 8, pal: 'fisher', still: true, talk: () => inn(10, { text: 'りょうし「ここは りょうしの テントさ。\nひとばん 10デナリで やすんで いきな。」' }) },
    { id: 'hillMerchant', x: 5, y: 8, pal: 'merchant', still: true, talk: () => shop(['bread', 'fish', 'driedfish', 'raisin', 'dates', 'honey', 'antidote', 'bookmark', 'maststaff', 'galcloak'], { greet: 'しょうにん「こんなに 人が あつまるなんて！\nパンが いくら あっても たりないよ！」' }) },
    { id: 'jesusHill', x: 16, y: 13, pal: 'jesus', dir: 'down', when: f => !f.c3_toBoat || f.c3_clear, talk: jesusHill },
    { id: 'jesusPier', x: 22, y: 4, pal: 'jesus', dir: 'up', when: f => f.c3_toBoat && !f.c3_clear, talk: () => say('イエスさま「さあ、むこう岸へ わたろう。」\n（マルコ 4:35）\nページくん「ふなつき場から ふねに のろう！」') },
    people('hc1', 14, 12, 'crowd', f => f.c3_fed ? ['「おなかが いっぱいだ！ たった 5つの パンから……！」'] : ['「イエスさまの はなしを ききに、カペナウムから\nあるいて きたんだ。」']),
    people('hc2', 19, 12, 'woman', f => f.c3_fed ? ['「この かたこそ、世に くる はずの 預言者だわ！」\n（ヨハネ 6:14）'] : ['「びょうきの むすめを なおして いただいたの！」']),
    people('hc3', 13, 14, 'old', f => f.c3_fed ? ['「こんなに おいしい パンは はじめてじゃ。」'] : ['「おなかが すいたのう……。\nでも ここから 町までは とおいんじゃ。」']),
    people('hc4', 20, 14, 'crowd2', f => f.c3_fed ? ['「さかなも たくさん！ しあわせ〜。」'] : ['「もう ゆうがた……。こどもたちが\nおなかを すかせて いるわ。」']),
    people('hc5', 18, 15, 'kid', f => f.c3_fed ? ['こども「パン、おかわり したよ！」'] : ['こども「おなか ぺこぺこ〜。」'], { wander: 1 }),
    people('hc6', 10, 9, 'trav', ['「大ぜいの 人が イエスさまを おいかけて きた。\n5000人も いるって はなしだ！」\n（ヨハネ 6:10）']),
    people('hc7', 26, 10, 'shepherd2', f => f.c3_fed ? ['「イエスさまは、わたしたちを ひつじかいの いない\nひつじの ように かわいそうに 思って くださったんだ。」\n（マルコ 6:34）'] : ['「南の 森に、大きな モヤモヤが いるらしい。\nまいごの 子が いるって きいたけど……。」']),
    people('hc8', 7, 13, 'woman2', ['「みどりの くさの 上に、みんなで すわって\nイエスさまの おはなしを きいて いるの。」\n（マルコ 6:39）']),
    { id: 'boy', x: 29, y: 22, pal: 'kid', dir: 'left', when: f => f.c3_crowd && !f.c3_mid2, talk: boyTalk },
    { id: 'mid2', x: 28, y: 22, pal: 'moya-c3_greedBig', when: f => !f.c3_mid2, talk: boyTalk },
    ...BASKETS.map(([x, y], i) => ({ id: 'bk' + i, x, y, pal: 'basket', when: f => f.c3_fed && !f['c3_bk' + i], talk: () => pickBasket(i) })),
  ],
  onEnter: async () => {
    const f = F();
    if (f.c3_hillIn) return;
    set('c3_hillIn');
    await say(['湖の ほとりの 丘には、大ぜいの 人が あつまって いた。', 'ページくん「すごい 人！ 丘の まん中に イエスさまが いるよ。」']);
  },
};
async function jesusHill() {
  const f = F();
  if (f.c3_centQ && !f.c3_centHeal) return jesusCap('');
  if (f.c3_clear) return say('イエスさま「ここで みんなで パンを たべたね。\nわたしは いのちの パンだよ。」');
  if (!f.c3_crowd) {
    set('c3_crowd');
    await say([
      'イエスさまは 大ぜいの 人を 見て、かわいそうに 思われた。\n（マルコ 6:34）',
      'イエスさま「ピリポ、この 人たちに たべさせる パンを、\nどこで かえば いいだろうか。」\n（ヨハネ 6:5）',
      'ピリポ「200デナリ ぶんの パンが あっても、\nひとり すこしずつ にも たりません！」\n（ヨハネ 6:7）',
      'マタイ「200デナリ……。はたらく 人の 200日ぶんの\nおきゅうりょう ですよ……。」',
      'アンデレ「さっき 森の ほうで、おべんとうを もった\n少年を 見かけたんですが……。」',
      'アンデレ「でも その子、大きな モヤモヤに かこまれて\nこまって いた みたいです。」',
      'ページくん「たいへん！ {name}、南の 森へ いこう！\n丘の 南東の、木が しげった ところだよ。」',
    ]);
    return;
  }
  if (!f.c3_mid2) return say('イエスさま「森の 少年を たすけて あげて。」');
  if (!f.c3_fed) {
    if (!hasItem('c3lunch')) return say('イエスさま「…………。」');
    return feedEvent();
  }
  const n = BASKETS.filter((_, i) => f['c3_bk' + i]).length;
  if (n < 12) return say(`イエスさま「のこった パンを あつめなさい。\nなにも むだに ならない ように。」\n（ヨハネ 6:12）\n（かご ${n}/12）`);
  set('c3_toBoat');
  return say(['イエスさま「12の かご いっぱい……。ありがとう、{name}。」', 'イエスさま「さあ、もう ゆうがただ。\nふねで むこう岸へ わたろう。」\n（マルコ 4:35）', 'ページくん「北の ふなつき場に いこう！\nしたくが できたらね。」']);
}
async function boyTalk() {
  const f = F();
  if (!f.c3_crowd) return say(['大きな モヤモヤが、森の 中で なにかを まもって いる……。', 'ページくん「まずは 丘の イエスさまに あいに いこう。」']);
  if (!f.c3_mid2) {
    await say(['森の おくで、少年が モヤモヤに かこまれて いた！', '少年「たすけて！」', '？？？「その パンは おまえの ものだ……。\nだれにも あげるな……ぜんぶ ひとりじめ しろ……！」', 'ページくん「『ひとりじめ』の 気もちだ！\nやっつけよう！」']);
    const r = await battle('c3_greedBig');
    if (r !== 'win') return;
    set('c3_mid2');
    await say('ひとりじめの 大モヤモヤは はれて きえた！');
  }
  await say(['少年「ありがとう！ ぼく、おかあさんに\nおべんとうを もたされて、イエスさまの\nおはなしを ききに きたんだ。」', '少年「5つの 大麦パンと、2ひきの さかな……。\nでも みんな おなかが すいて いるのに、\nこれっぽっちじゃ……。」'], true);
  const c = await choose(['「イエスさまに もって いこう！」', '「だまって たべちゃおう」']); hide();
  if (c === 1) await say(['少年「…………。」', '少年「……ううん。ぼく、やっぱり\nイエスさまに あげたい！」']);
  else await say(['少年「……うん！ すこしだけど、\nイエスさまに あげる！」']);
  give('c3lunch'); sfx.item();
  await say(['少年と いっしょに おべんとうを あずかった！', 'ページくん「丘の イエスさまの ところへ もどろう！」']);
}
async function feedEvent() {
  takeItem('c3lunch');
  G.bgmLock = true; stopBgm(.8);
  await say([
    'アンデレ「ここに 5つの 大麦パンと 2ひきの さかなを\nもって いる 少年が います。」',
    'アンデレ「でも、こんなに 大ぜいの 人では、\nなんの やくにも たたないでしょう。」\n（ヨハネ 6:9）',
    'イエスさま「人びとを すわらせなさい。」',
    '人びとは みどりの くさの 上に、\n100人、50人ずつ まとまって すわった。\n（マルコ 6:39-40）',
    'イエスさまは パンを とり、天を 見あげて\n神さまに かんしゃの いのりを された。',
  ]);
  G.c3bread = 0; G.c3t0 = G.t; G.c3joy = 0; G.c3call = 0;
  await cut(drawLoavesArt);
  G.c3t0 = G.t;
  playBgm('hope');
  await R.animate(1.6, t => { G.c3bread = t * .4; });
  await say('そして パンを さいて、でしたちに わたされた。\nでしたちは それを 人びとに くばった。');
  sfx.light();
  await R.animate(4, t => { G.c3bread = .4 + t * .6; });
  sfx.fanfare();
  G.c3joy = G.t;
  await say(['くばっても くばっても、パンと さかなは なくならない！', 'みんなが おなかいっぱい たべた。\n男の 人だけで 5000人も いた。\n（ヨハネ 6:10-11）']);
  G.c3call = G.t; sfx.light();
  await say(['イエスさま「わたしが いのちの パンです。」', 'イエスさま「わたしの ところに くる 人は\nけっして うえる ことが ありません。」\n（ヨハネ 6:35）']);
  await learnVerse(V.life);
  await endCut();
  G.c3bread = 0;
  set('c3_fed');
  G.bgmLock = false; playBgm('night');
  await say(['少年「すごい……！ ぼくの おべんとうが……！」', 'イエスさま「ありがとう。あなたが ささげて くれたからだよ。」', 'イエスさま「さあ、のこった パンくずを あつめなさい。\nなにも むだに ならない ように。」\n（ヨハネ 6:12）', 'ページくん「丘の あちこちに、パンの かごが あるよ！\n12こ あつめよう！」']);
}
async function pickBasket(i) {
  set('c3_bk' + i); sfx.item();
  const n = BASKETS.filter((_, k) => F()['c3_bk' + k]).length;
  await say([`のこった パンを かごに あつめた！（${n}/12）`].concat(n === 12 ? ['ページくん「12の かごが いっぱいに なった！\nイエスさまに しらせよう！」'] : []));
}

/* ---------- 夜の ガリラヤ湖（ふねの 上） ---------- */
maps.boat = {
  name: '夜の ガリラヤ湖', bgm: f => (f.c3_storm && !f.c3_boss ? 'storm' : 'night'), bbg: 'storm', fill: '~',
  dark: f => (f.c3_boss ? .2 : (f.c3_storm ? .5 : .32)),
  src: [
    '~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~',
    '~~~~~~~b~~~~~~~',
    '~~~~~~bbb~~~~~~',
    '~~~~~bbbbb~~~~~',
    '~~~~bbbbbbb~~~~',
    '~~~~bbObbbb~~~~',
    '~~~bbbbbbbbb~~~',
    '~~~bbbbbbObb~~~',
    '~~~bbbbbbbbb~~~',
    '~~~bbbbXbbbb~~~',
    '~~~bbbbbbbbb~~~',
    '~~~bObbbbbbb~~~',
    '~~~bbbbbbbbb~~~',
    '~~~bbbbbbbbb~~~',
    '~~~bbbbbbObb~~~',
    '~~~bbbbbbbbb~~~',
    '~~~bbbbbbbbb~~~',
    '~~~~bbbbbbb~~~~',
    '~~~~bbbbbbb~~~~',
    '~~~~~bbbbb~~~~~',
    '~~~~~bbZbb~~~~~',
    '~~~~~~bbb~~~~~~',
    '~~~~~~~b~~~~~~~',
    '~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~',
  ],
  tileLooks: Object.assign({}, tileLooks, { b: 'ふねの ゆかいただ。', O: 'みずがめだ。のみ水が はいって いる。', X: 'ほばしらだ。ぎしぎし ゆれて いる。', Z: 'ふねの うしろの まくらだ。' }),
  enc: { rate: 1 / 9, tiles: 'b', list: [], zones: [{ x: 0, y: 7, w: 15, h: 10, list: ['c3_storm', 'c3_panic', 'c3_wave'] }] },
  triggers: [
    { x: 0, y: 7, w: 15, h: 1, when: f => !f.c3_storm, run: stormStart },
    { x: 0, y: 17, w: 15, h: 1, when: f => f.c3_storm && !f.c3_boss, run: bossEvent },
  ],
  warps: [],
  chests: [{ x: 4, y: 7, id: 'c3_b1', item: 'oil' }, { x: 11, y: 13, id: 'c3_b2', item: 'raisin', n: 2 }],
  npcs: [
    { id: 'jesusSleep', x: 7, y: 21, pal: 'jesus', dir: 'down', still: true, when: f => !f.c3_clear, talk: () => say(F().c3_storm ? 'イエスさまは ふねの うしろで、まくらを して\nぐっすり ねむって いる……。\n（マルコ 4:38）' : 'イエスさまは ふねの うしろで やすんで いる。') },
  ],
  drawSky(c) {
    const f = F(); if (!f.c3_storm || f.c3_boss) return;
    c.strokeStyle = 'rgba(170,200,255,.4)'; c.lineWidth = 1; c.beginPath();
    for (let i = 0; i < 50; i++) { const x = ((i * 37 + G.t * 150) % (W + 40)) - 20, y = ((i * 53 + G.t * 400) % (H + 20)) - 10; c.moveTo(x, y); c.lineTo(x - 4, y + 10); }
    c.stroke();
    const ph = G.t % 5.3; if (ph < .14) { c.fillStyle = `rgba(230,235,255,${.35 * (1 - ph / .14)})`; c.fillRect(0, 0, W, H); }
  },
  onEnter: async () => {
    const f = F();
    if (f.c3_boatIn) return;
    set('c3_boatIn');
    await say(['みんなは ふねに のりこんだ。\nほかの ふねも いっしょに でた。\n（マルコ 4:36）', 'しずかな 夜の 湖を、ふねは ゆっくり すすんで いく。', 'イエスさまは ふねの うしろで やすまれた。', 'ページくん「つかれて いたんだね。\nきょうは ずっと 人びとの ために はたらいて いたから。」']);
  },
};
async function stormStart() {
  set('c3_storm');
  G.bgmLock = true; stopBgm(.3);
  sfx.dark(); R.shake(1); await flash(.4, .7);
  playBgm('storm');
  await say([
    'ゴオオオオ……！！',
    'とつぜん、山から はげしい 風が ふきおろして、\n大あらしに なった！',
    'なみが ふねに うちこんで、ふねは 水びたしに なった！\n（マルコ 4:37）',
    'ペテロ「みんな、水を かきだせ！ ほを たため！」',
    'ヤコブ「こんな あらし、はじめてだ……！」',
    'ページくん「なみの 中から モヤモヤが とびのって くる！\n{name}、ふねの うしろの イエスさまの ところへ！」',
  ]);
  G.bgmLock = false;
}
async function bossEvent() {
  G.bgmLock = true; stopBgm(.3);
  sfx.roar(); R.shake(1.4);
  await say([
    'ふねの まえに、ものすごい うずまきが あらわれた！',
    '？？？「ゴゴゴゴ……しずめ……しずめ……！\nみんな 湖の そこへ しずんで しまえ……！」',
    'ペテロ「うわあああ！ もう だめだ！」',
    'ページくん「『こわい』きもちが あつまって、\n大きな うずに なったんだ……！」',
    'ページくん「{name}、ふねを まもろう！」',
  ]);
  G.bgmLock = false;
  const r = await battle('c3_boss', { intro: 'あらしの 大うずが おそいかかって きた！', bg: 'storm' });
  if (r !== 'win') return;
  set('c3_boss');
  G.bgmLock = true; stopBgm(.4);
  await say([
    'あらしの 大うずは ちいさく なった……！',
    '……でも、風は まだ やまない！ なみは ますます 高く なる！',
    'ペテロ「まだだ！ 風が やまない！ しずむ……！」',
    'でしたちは、ねむって いる イエスさまを おこした。',
  ]);
  return calmEvent();
}
async function calmEvent() {
  G.c3calm = 0; G.c3wake = 0;
  await cut(drawStormArt);
  playBgm('storm');
  await say(['でしたち「先生！ わたしたちが おぼれても\nかまわないのですか！」\n（マルコ 4:38）']);
  await R.animate(1, t => { G.c3wake = t; });
  await say('イエスさまは おきあがって、風を しかり、\n湖に 言われた。');
  stopBgm(.2);
  sfx.light(); await flash(1, .8);
  await say('イエスさま「だまれ、しずまれ！」\n（マルコ 4:39）');
  await R.animate(3, t => { G.c3calm = t; });
  playBgm('night');
  await say(['すると 風は やみ、すっかり なぎに なった。', 'しずかな 湖に、月が うつって いる……。']);
  await say([
    'イエスさま「どうして こわがるのですか。\nまだ しんじないのですか。」\n（マルコ 4:40）',
    'でしたちは ふかく おそれて、たがいに 言いあった。',
    'ペテロ「風も 湖も この かたに したがう……。\nいったい、この かたは どなたなのだろう。」\n（マルコ 4:41）',
  ]);
  await endCut();
  G.c3calm = 0; G.c3wake = 0;
  await say([
    'イエスさまは {name}の ほうを 見て、やさしく 言われた。',
    'イエスさま「{name}、こわかったね。」',
    'イエスさま「これからも、あらしの ような ことが\nあるかも しれない。でも おぼえて おいて。」',
    'イエスさま「わたしは あなたと いっしょの ふねに いる。」',
    'イエスさま「わたしは あなたがたに へいわを のこします。\n心を さわがせては なりません。\nおそれては なりません。」\n（ヨハネ 14:27）',
  ]);
  await learnVerse(V.peace);
  await say([
    'ページくん「イエスさまが いっしょに いれば、\nどんな あらしの 中でも だいじょうぶ なんだね。」',
    'ページくん「エペソ人への てがみには、『へいわの ふくいんの\nじゅんびを くつと して はきなさい』って かいて あるよ。」\n（エペソ 6:15）',
  ]);
  await fadeOut(.8);
  set('c3_clear');
  await gotoMap('cap', 6, 4, 'down', { fade: false });
  await fadeIn(.8);
  G.bgmLock = false;
  await say(['あくる日、みんなは ぶじに カペナウムへ もどって きた。', 'ページくん「{name}、だい3しょうは これで おしまい！」', 'ページくん「つぎは、イエスさまと エルサレムへ むかう\nたびの おはなしだよ。ページを めくろう！」']);
  await R.chapterClear(3);
}

/* ========== 大きな 場面の え ========== */
const { figure, cloud, ART } = R.c2art;
const A3 = {
  peter:   { robe: '#3a6aa8', robeL: '#6a9ad8', robeD: '#22446e', hair: '#5a5a5a', hairD: '#333333', beard: true, skin: '#d49a68', skinD: '#a06a40' },
  james:   { robe: '#c0702a', robeL: '#e09a50', robeD: '#7a4416', hair: '#3a2410', hairD: '#1e1208', beard: true, skin: '#d8a070', skinD: '#a87048' },
  disc:    { robe: '#4a8a3a', robeL: '#7ab86a', robeD: '#2a5a22', hair: '#6a3a1a', hairD: '#3a200c', beard: true, skin: '#d8a070', skinD: '#a87048' },
  servant: { robe: '#c8b890', robeL: '#e8dcb8', robeD: '#9a8a68', hair: '#2a1a0a', hairD: '#140a04', skin: '#c8905e', skinD: '#8e5e36' },
  boy:     { robe: '#3aa86a', robeL: '#6ad08a', robeD: '#2a7a4a', hair: '#2a1a0a', hairD: '#140a04', skin: '#f0c090', skinD: '#c08a60' },
};
function hull(c, x, y, w, ang = 0) {
  c.save(); c.translate(x, y); c.rotate(ang);
  c.fillStyle = '#2a160a'; c.beginPath(); c.moveTo(-w / 2 - 8, -7); c.quadraticCurveTo(-w / 2, 14, -w / 4, 16); c.lineTo(w / 4, 16); c.quadraticCurveTo(w / 2, 14, w / 2 + 8, -7); c.closePath(); c.fill();
  const g = c.createLinearGradient(0, -6, 0, 15); g.addColorStop(0, '#a06a36'); g.addColorStop(1, '#5a3418');
  c.fillStyle = g; c.beginPath(); c.moveTo(-w / 2 - 6, -6); c.quadraticCurveTo(-w / 2 + 1, 12, -w / 4, 14); c.lineTo(w / 4, 14); c.quadraticCurveTo(w / 2 - 1, 12, w / 2 + 6, -6); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(40,20,8,.6)'; c.lineWidth = .7; [0, 5, 10].forEach(k => { c.beginPath(); c.moveTo(-w / 2 + k * .6, -2 + k); c.lineTo(w / 2 - k * .6, -2 + k); c.stroke(); });
  c.fillStyle = '#c08a50'; c.fillRect(-w / 2 - 6, -7, w + 12, 2);
  c.restore();
}
function fishArt(c, x, y, d, i) {
  c.save(); c.translate(x, y); c.scale(d, 1); c.rotate(Math.sin(G.t * 8 + i) * .25);
  c.fillStyle = i % 3 ? '#c8d8e8' : '#e0a060'; c.strokeStyle = '#2a3a4a'; c.lineWidth = .4;
  c.beginPath(); c.ellipse(0, 0, 4, 1.8, 0, 0, 7); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(3.5, 0); c.lineTo(6.5, -2); c.lineTo(6.5, 2); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#141420'; c.fillRect(-2.6, -.8, .8, .8);
  c.restore();
}
function waves(c, y0, amp, col, sp, ph) {
  c.fillStyle = col; c.beginPath(); c.moveTo(0, H);
  for (let x = 0; x <= W; x += 4) c.lineTo(x, y0 + Math.sin(x * .045 + G.t * sp + ph) * amp + Math.sin(x * .11 + G.t * sp * 1.7) * amp * .3);
  c.lineTo(W, H); c.closePath(); c.fill();
}
/* たいりょう（ユーザーの 絵 img/scenes/catch.jpg を そのまま つかって うごかす）
   G.c3t0：はじまり（イエスさまが ゆびさす）　G.c3net：あみが おもく なる（0〜1）　G.c3boat2：もう 1そう（0〜1）
   G.c3bow：シモンが ひれふす　G.c3call：「わたしに ついて きなさい」 */
const CATCH_IMG = new Image(); CATCH_IMG.src = 'img/scenes/catch.jpg';
const CT = { w: 806, h: 1080, jHead: [593, 126], jBody: [593, 333], hand: [485, 285], sun: [713, 202], peter: [348, 378],
  fish: [[400, 726], [415, 874], [504, 808], [578, 874], [697, 926], [474, 985], [741, 882], [622, 956], [560, 820], [650, 1000]],
  splash: [[741, 882], [652, 1030], [785, 985], [689, 956], [600, 1050]] };
const CSP = Array.from({ length: 36 }, (_, i) => ({ a: (i * 0.618) % 1, b: (i * 0.377 + .13) % 1, c: (i * 0.731 + .5) % 1 }));
function drawCatchArt(c) {
  if (!CATCH_IMG.complete || !CATCH_IMG.naturalWidth) return drawCatch(c);
  const t = G.t, t0 = G.c3t0 || t, ez = p => p * p * (3 - 2 * p), lerp = (a, b, p) => a + (b - a) * p;
  const ph = (k, s = 1.8) => G[k] ? ez(Math.min(1, (t - G[k]) / s)) : 0;
  const net = ez(Math.min(1, G.c3net || 0)), b2 = ez(Math.min(1, G.c3boat2 || 0)), bow = ph('c3bow'), call = ph('c3call');
  // カメラ：イエスさまと 夕日 → あみと さかな → ぜんたい → シモンと イエスさま
  const z = ez(Math.min(1, (t - t0) / 8));
  const s0 = [lerp(700, 640, z), lerp(220, 260, z), lerp(440, 540, z)], s1 = [560, 740, 620], s2 = [420, 360, 806], s3 = [470, 300, 640];
  const lp = (i) => lerp(lerp(lerp(s0[i], s1[i], net), s2[i], b2), s3[i], bow);
  let cx = lp(0), cy = lp(1), vw = lp(2) + Math.sin(t * .5) * 5;
  const s = W / vw, FY = 70;
  cx = Math.max(W / 2 / s, Math.min(CT.w - W / 2 / s, cx));
  cy = Math.max(FY / s, Math.min(CT.h - (H - FY) / s, cy));
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  c.save(); c.translate(W / 2 - cx * s, FY - cy * s); c.scale(s, s);
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  // あみが おもく なる ときは ふねが すこし ゆれる
  const rock = Math.sin(t * 1.3) * 1.5 + (net > 0 && net < 1 ? Math.sin(t * 9) * 2 * (1 - net) : 0);
  c.drawImage(CATCH_IMG, 0, rock * .3, CT.w, CT.h);
  const rad = (x, y, r, rgb, a) => { if (a <= 0 || r <= 0) return; const g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
  // あみを おろす まえは さかなの ところを うすく くらく（まだ とれて いない）
  if (net < 1) rad(560, 880, 300, '4,6,16', .55 * (1 - net));
  c.globalCompositeOperation = 'lighter';
  // 夕日と 水に うつる 光の みち
  const [sx, sy] = CT.sun, pulse = .85 + .15 * Math.sin(t * 1.5);
  rad(sx, sy, 110 * pulse, '255,200,110', .45);
  for (let i = 0; i < 30; i++) {
    const p = CSP[i], y = 280 + p.a * 560, x = sx + (p.c - .5) * (20 + (y - 280) * .12) + Math.sin(t * 1.2 + i) * 4;
    const a = .5 * Math.max(0, Math.sin(t * 2.2 + p.b * 13)) * (1 - (y - 280) / 700);
    if (a > 0) { c.fillStyle = `rgba(255,220,150,${a})`; c.fillRect(x - 6, y - .8, 12, 1.6); }
  }
  // イエスさまの 光と、さしのべる 手
  rad(CT.jHead[0], CT.jHead[1], 60 + 50 * call, '255,240,200', (.15 + .4 * call) * pulse);
  rad(CT.jBody[0], CT.jBody[1], 150 + 200 * call, '255,220,150', .05 + .2 * call);
  rad(CT.hand[0], CT.hand[1], 34, '255,236,190', (.25 + .2 * Math.sin(t * 2)) * (1 - net * .6) + .3 * call);
  // さかなが きらっと ひかる
  CT.fish.forEach(([x, y], i) => {
    const a = net * .7 * Math.max(0, Math.sin(t * 3 + i * 2.3));
    if (a > 0) { rad(x, y, 22, '235,245,255', a * .6); c.strokeStyle = `rgba(255,255,255,${a})`; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x - 9, y); c.lineTo(x + 9, y); c.moveTo(x, y - 9); c.lineTo(x, y + 9); c.stroke(); }
  });
  // 水しぶき（さかなが はねる）
  CT.splash.forEach(([x, y], i) => {
    for (let j = 0; j < 5; j++) {
      const k = ((t * .9 + i * .37 + j * .2) % 1), dx = (j - 2) * 9 * k, dy = -Math.sin(k * Math.PI) * (26 + 10 * (j % 2));
      const a = net * .6 * (1 - k);
      if (a > 0) { c.fillStyle = `rgba(230,240,255,${a})`; c.beginPath(); c.arc(x + dx, y + dy, 2.2, 0, 7); c.fill(); }
    }
    const k = (t * .5 + i * .3) % 1;
    c.strokeStyle = `rgba(220,235,255,${.35 * net * (1 - k)})`; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y + 6, 14 + k * 40, (14 + k * 40) * .25, 0, 0, 7); c.stroke();
  });
  // 光の つぶ（「ついて きなさい」で イエスさまから ひろがる）
  CSP.forEach((p, i) => {
    const k = (p.a + t * (.03 + .03 * p.b)) % 1, x = CT.jBody[0] + (p.c - .5) * 300 * (.3 + k), y = CT.jBody[1] + 80 - k * 320;
    const a = (.1 + .55 * call) * Math.sin(k * Math.PI);
    if (a > 0) { c.fillStyle = `rgba(255,240,195,${a})`; c.beginPath(); c.arc(x, y, 1.4 + p.b * 1.8, 0, 7); c.fill(); }
  });
  c.globalCompositeOperation = 'source-over';
  c.restore();
}
// たいりょう（ルカ 5）
function drawCatch(c) {
  const t = G.t, n = G.c3net || 0, b2 = G.c3boat2 || 0;
  let g = c.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, '#4a7ac8'); g.addColorStop(.7, '#f0c088'); g.addColorStop(1, '#ffe2b4');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  R.glow(196, 50, 46, 'rgba(255,226,150,A)', .75); c.fillStyle = '#fff2c4'; c.beginPath(); c.arc(196, 54, 10, 0, 7); c.fill();
  cloud(c, 60, 18, 70, '#fff4e4', .55); cloud(c, 150, 26, 60, '#fff4e4', .45);
  c.fillStyle = '#7a86a8'; c.beginPath(); c.moveTo(0, 60); c.quadraticCurveTo(50, 44, 100, 56); c.quadraticCurveTo(160, 40, W, 54); c.lineTo(W, 66); c.lineTo(0, 66); c.fill();
  g = c.createLinearGradient(0, 64, 0, H); g.addColorStop(0, '#8ab8dc'); g.addColorStop(1, '#1c4e80'); c.fillStyle = g; c.fillRect(0, 64, W, H - 64);
  c.fillStyle = 'rgba(255,236,190,.5)'; for (let i = 0; i < 7; i++) c.fillRect(186 + Math.sin(t * 2 + i) * 6 - i, 68 + i * 5, 20 - i * 2, 1);
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = .6;
  for (let i = 0; i < 16; i++) { const px = (i * 37 + t * 8) % (W + 30) - 15, py = 72 + (i * 11) % 60; c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px + 6, py - 1.5, px + 12, py); c.stroke(); }
  if (b2 > 0) { // ヤコブと ヨハネの ふね
    const bx = 250 - b2 * 50, by2 = 74 + Math.sin(t * 1.3 + 1) * 1.2;
    figure(c, bx - 8, by2 + 4, .7, Object.assign({}, A3.james, { pose: 'open' }));
    figure(c, bx + 10, by2 + 4, .68, Object.assign({}, A3.disc, { pose: 'open', robe: '#e04a4a', robeL: '#f07a6a', robeD: '#a02a2a', beard: false }));
    hull(c, bx, by2, 46, Math.sin(t * 1.3) * .03);
  }
  const by = 84 + Math.sin(t * 1.2) * 1.4, ang = -n * .05 + Math.sin(t * 1.2) * .02;
  // あみ（ふねの ひだりから 水の 中へ）
  if (n > 0) {
    const nx = 70, ny = by, depth = 10 + n * 20, wide = 24 + n * 40;
    c.save();
    c.beginPath(); c.moveTo(nx, ny); c.quadraticCurveTo(nx - wide, ny + depth * .4, nx - wide * .7, ny + depth); c.quadraticCurveTo(nx - wide * .1, ny + depth + 8, nx + 12, ny + 6); c.closePath();
    c.fillStyle = 'rgba(30,50,70,.3)'; c.fill();
    c.save(); c.clip();
    const nf = Math.floor(n * 36);
    for (let i = 0; i < nf; i++) fishArt(c, nx - wide * .8 + ((i * 37) % 100) / 100 * wide + Math.sin(t * 6 + i) * 1.5, ny + 5 + ((i * 53) % 100) / 100 * depth * .9, i % 2 ? 1 : -1, i);
    c.strokeStyle = 'rgba(235,230,210,.55)'; c.lineWidth = .5;
    for (let k = -14; k < 14; k++) { const x0 = nx - wide + k * 5; c.beginPath(); c.moveTo(x0, ny - 4); c.lineTo(x0 + 60, ny + depth + 10); c.moveTo(x0, ny + depth + 10); c.lineTo(x0 + 60, ny - 4); c.stroke(); }
    c.restore();
    c.strokeStyle = '#f0ecd8'; c.lineWidth = 1; c.stroke();
    c.restore();
    for (let i = 0; i < Math.floor(n * 6); i++) { const p = (t * 1.3 + i / 6) % 1; fishArt(c, 40 + i * 6, by + 6 - Math.sin(p * Math.PI) * 18, i % 2 ? 1 : -1, i + 3); }
  }
  figure(c, 92, by + 6, 1.05, Object.assign({}, A3.peter, { pose: 'open', turn: -1.2 }));
  figure(c, 116, by + 6, .98, Object.assign({}, A3.disc, { pose: n > 0 ? 'open' : 'pray', turn: -.8 }));
  R.glow(150, by - 40, 30, 'rgba(255,240,200,A)', .45);
  figure(c, 152, by + 6, 1.08, Object.assign({}, ART.jesus, { pose: n > 0 ? 'open' : 'command', turn: -.8 }));
  hull(c, 120, by, 96, ang);
  c.fillStyle = 'rgba(30,80,130,.35)'; c.fillRect(0, by + 15, W, H);
}
/* カナの こんれい（ユーザーの 絵 img/scenes/cana.jpg を そのまま つかって うごかす）
   G.c3t0：はじまり　G.c3wine：水が ぶどう酒に かわる（0〜1。まえは 水がめが 水の いろ）　G.c3joy：みんなが おどろき よろこぶ */
const CANA_IMG = new Image(); CANA_IMG.src = 'img/scenes/cana.jpg';
const CN = { w: 806, h: 1080, jHead: [215, 174], jHand: [200, 311], jBody: [200, 445], ladle: [396, 682],
  stream: [[398, 700], [402, 735], [406, 765], [412, 782]],
  jars: [[422, 771, 111, 26, 0], [204, 730, 70, 14, .25], [511, 685, 55, 10, .35], [719, 774, 72, 16, .45], [741, 911, 78, 22, .6], [40, 689, 42, 10, .7]],
  candles: [[708, 104], [734, 96], [760, 89], [785, 100], [804, 93], [70, 130]], arch: [422, 110] };
const WSP = Array.from({ length: 36 }, (_, i) => ({ a: (i * 0.618) % 1, b: (i * 0.377 + .13) % 1, c: (i * 0.731 + .5) % 1 }));
function drawWineArt(c) {
  if (!CANA_IMG.complete || !CANA_IMG.naturalWidth) return drawWine(c);
  const t = G.t, t0 = G.c3t0 || t, ez = p => p * p * (3 - 2 * p), lerp = (a, b, p) => a + (b - a) * p;
  const wine = Math.min(1, G.c3wine || 0), wz = ez(Math.min(1, wine * 1.6)), joy = G.c3joy ? ez(Math.min(1, (t - G.c3joy) / 2.5)) : 0;
  // カメラ：イエスさまと 水がめ → ひしゃくと 水がめ → みんなの よろこび
  const z = ez(Math.min(1, (t - t0) / 8));
  const s0 = [lerp(250, 330, z), lerp(290, 520, z), lerp(560, 700, z)], s1 = [420, 690, 500], s2 = [430, 380, 806];
  const lp = i => lerp(lerp(s0[i], s1[i], wz), s2[i], joy);
  let cx = lp(0), cy = lp(1), vw = lp(2) + Math.sin(t * .5) * 5;
  const s = W / vw, FY = 70;
  cx = Math.max(W / 2 / s, Math.min(CN.w - W / 2 / s, cx));
  cy = Math.max(FY / s, Math.min(CN.h - (H - FY) / s, cy));
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  c.save(); c.translate(W / 2 - cx * s, FY - cy * s); c.scale(s, s);
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  c.drawImage(CANA_IMG, 0, 0, CN.w, CN.h);
  const rad = (x, y, r, rgb, a) => { if (a <= 0 || r <= 0) return; const g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
  // かわる まえは 水がめの 中も ながれも 水の いろ（ひしゃくの ものから じゅんに ぶどう酒に）
  CN.jars.forEach(([x, y, rx, ry, d], i) => {
    const k = ez(Math.max(0, Math.min(1, (wine - d * .55) / .45))), a = .82 * (1 - k);
    if (a <= 0) return;
    c.fillStyle = `rgba(118,150,170,${a})`; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill();
    c.strokeStyle = `rgba(225,240,250,${a * .7})`; c.lineWidth = 1.6;
    for (let j = 0; j < 2; j++) { const q = (t * .4 + j * .5 + i * .2) % 1; c.beginPath(); c.ellipse(x + Math.sin(t + i) * 3, y, rx * (.25 + .6 * q), ry * (.25 + .6 * q), 0, 0, 7); c.globalAlpha = 1 - q; c.stroke(); c.globalAlpha = 1; }
  });
  { const k = ez(Math.min(1, wine / .45)), a = .78 * (1 - k);
    if (a > 0) { c.fillStyle = `rgba(118,150,170,${a * .9})`; c.beginPath(); c.ellipse(CN.ladle[0], CN.ladle[1] - 6, 24, 18, -.3, 0, 7); c.fill(); }
    if (a > 0) { c.strokeStyle = `rgba(150,185,205,${a})`; c.lineWidth = 15; c.lineCap = 'round'; c.beginPath(); CN.stream.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); } }
  c.globalCompositeOperation = 'lighter';
  // ろうそくの ほのおと、まどの 光が ゆらめく
  CN.candles.forEach(([x, y], i) => rad(x, y, 16 + 4 * Math.sin(t * 7 + i * 2), '255,190,90', .4 + .2 * Math.sin(t * 9 + i)));
  rad(CN.arch[0], CN.arch[1], 120, '255,235,190', .12 + .05 * Math.sin(t * .8));
  // イエスさまの 光と、しゅくふくの 手
  const pulse = .85 + .15 * Math.sin(t * 2);
  rad(CN.jHead[0], CN.jHead[1], 70 + 40 * wz, '255,236,190', (.15 + .3 * wz) * pulse);
  rad(CN.jHand[0], CN.jHand[1], 40 + 30 * wz, '255,230,170', (.2 + .35 * wz) * pulse);
  // ぶどう酒に かわる しゅんかん：ひしゃくから 赤い 光が ひろがる
  rad(CN.ladle[0] + 15, CN.ladle[1] + 90, 70 + 140 * wz, '255,90,60', .4 * wz * (1 - joy * .4) * pulse);
  CN.jars.forEach(([x, y, rx, ry, d]) => { const k = Math.max(0, Math.min(1, (wine - d * .55) / .45)); rad(x, y, rx * 1.1, '255,110,70', .28 * Math.sin(k * Math.PI)); });
  // ぶどう酒の 水めんが きらめく
  CN.jars.forEach(([x, y, rx, ry], i) => { for (let j = 0; j < 3; j++) { const a = .5 * wz * Math.max(0, Math.sin(t * 2.6 + i * 1.9 + j * 2.4)); if (a > 0) { c.fillStyle = `rgba(255,200,170,${a})`; c.fillRect(x + (j - 1) * rx * .45 - 6, y + (j % 2 ? -1 : 1) * ry * .3, 12, 1.6); } } });
  // 光の つぶ（かわる ときに 水がめから のぼる。よろこびで まわり いっぱいに）
  WSP.forEach((p, i) => {
    const k = (p.a + t * (.04 + .03 * p.b)) % 1;
    const [jx, jy] = CN.jars[i % 3];
    const x = lerp(jx + (p.c - .5) * 160, p.c * CN.w, joy), y = lerp(jy, 700, joy) - k * lerp(240, 560, joy);
    const a = (.6 * Math.sin(wine * Math.PI) + .35 * joy + .08) * Math.sin(k * Math.PI);
    if (a > 0) { c.fillStyle = `rgba(255,232,190,${a})`; c.beginPath(); c.arc(x, y, 1.5 + p.b * 1.8, 0, 7); c.fill(); }
  });
  c.globalCompositeOperation = 'source-over';
  c.restore();
}
// 水を ぶどう酒に（ヨハネ 2）
function drawWine(c) {
  const t = G.t, w = G.c3wine || 0;
  let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3a2418'); g.addColorStop(.6, '#7a5434'); g.addColorStop(1, '#5a3a22');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(30,16,8,.45)'; c.lineWidth = .7;
  for (let r = 0; r < 8; r++) { const y = r * 12; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); for (let k = 0; k < 12; k++) { const x = k * 24 + (r % 2) * 12; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 12); c.stroke(); } }
  c.fillStyle = '#4a2e1a'; c.fillRect(0, 96, W, H - 96);
  [[30, 30], [210, 30]].forEach(([x, y], i) => { R.glow(x, y, 34, 'rgba(255,200,110,A)', .55 + .08 * Math.sin(t * 7 + i)); c.fillStyle = '#6a4a2a'; c.fillRect(x - 5, y + 3, 10, 3); c.fillStyle = '#ffe08a'; c.beginPath(); c.ellipse(x, y, 2.2, 3.6 + Math.sin(t * 9 + i) * .6, 0, 0, 7); c.fill(); });
  c.fillStyle = 'rgba(200,60,80,.6)'; c.beginPath(); c.moveTo(0, 0); for (let x = 0; x < W; x += 30) c.quadraticCurveTo(x + 15, 16, x + 30, 4); c.lineTo(W, 0); c.closePath(); c.fill();
  R.glow(150, 40, 30, 'rgba(255,240,200,A)', .3 + .4 * w);
  figure(c, 150, 92, 1.05, Object.assign({}, ART.jesus, { pose: w > 0 ? 'open' : 'command', turn: -.6 }));
  figure(c, 196, 94, .98, Object.assign({}, A3.servant, { pose: 'pray', turn: -1 }));
  figure(c, 64, 94, .98, Object.assign({}, A3.servant, { pose: 'pour', turn: 1, robe: '#b0a078', robeL: '#d0c49c', robeD: '#80704e' }));
  for (let i = 0; i < 6; i++) {
    const x = 22 + i * 39, y = 114, wi = Math.max(0, Math.min(1, w * 1.7 - i * .14));
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(x + 2, y + 1, 13, 3, 0, 0, 7); c.fill();
    const jg = c.createLinearGradient(x - 12, 0, x + 12, 0); jg.addColorStop(0, '#9a9488'); jg.addColorStop(.35, '#dcd6c8'); jg.addColorStop(1, '#6a665c');
    c.fillStyle = jg; c.strokeStyle = '#2a2620'; c.lineWidth = .8;
    c.beginPath(); c.moveTo(x - 8, y - 28); c.quadraticCurveTo(x - 15, y - 15, x - 11, y - 3); c.quadraticCurveTo(x, y + 2, x + 11, y - 3); c.quadraticCurveTo(x + 15, y - 15, x + 8, y - 28); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#b8b2a4'; c.beginPath(); c.ellipse(x, y - 28, 9, 3, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = mix('#6ab0e0', '#8a1a4a', wi); c.beginPath(); c.ellipse(x, y - 28, 7, 2, 0, 0, 7); c.fill();
    if (wi > 0 && wi < 1) R.glow(x, y - 30, 22, 'rgba(255,220,240,A)', .8 * Math.sin(wi * Math.PI));
    if (wi > 0) for (let k = 0; k < 4; k++) { const p = (t * .8 + k / 4 + i * .1) % 1; c.fillStyle = `rgba(255,240,220,${(1 - p) * wi})`; c.fillRect(x - 6 + k * 4, y - 30 - p * 16, 1.2, 1.2); }
  }
}
/* 5000人の パン（ユーザーの 絵 img/scenes/loaves.jpg を そのまま つかって うごかす）
   G.c3t0：はじまり　G.c3bread：0〜.4 いのって パンを さく・.4〜1 かごが つぎつぎ パンで いっぱいに
   G.c3joy：みんな おなかいっぱい　G.c3call：「わたしが いのちの パンです」 */
const LOAF_IMG = new Image(); LOAF_IMG.src = 'img/scenes/loaves.jpg';
const LF = { w: 806, h: 1080, jHead: [378, 245], bread: [370, 437], jBody: [380, 470], boy: [630, 319], fish: [526, 482], sun: [771, 70],
  baskets: [[304, 667, 82, 33, 0], [289, 830, 104, 44, .15], [296, 978, 104, 37, .3], [56, 378, 52, 19, .45], [37, 133, 37, 15, .55], [170, 252, 30, 13, .6]] };
const LSP = Array.from({ length: 40 }, (_, i) => ({ a: (i * 0.618) % 1, b: (i * 0.377 + .13) % 1, c: (i * 0.731 + .5) % 1 }));
function drawLoavesArt(c) {
  if (!LOAF_IMG.complete || !LOAF_IMG.naturalWidth) return drawLoaves(c);
  const t = G.t, t0 = G.c3t0 || t, ez = p => p * p * (3 - 2 * p), lerp = (a, b, p) => a + (b - a) * p;
  const br = G.c3bread || 0, pray = ez(Math.min(1, br / .4)), dist = ez(Math.max(0, Math.min(1, (br - .4) / .6)));
  const joy = G.c3joy ? ez(Math.min(1, (t - G.c3joy) / 2.5)) : 0, life = G.c3call ? ez(Math.min(1, (t - G.c3call) / 2)) : 0;
  // カメラ：イエスさまと パン → かごが いっぱいに → みんなの よろこび → イエスさま
  const z = ez(Math.min(1, (t - t0) / 8));
  const s0 = [380, lerp(330, 360, z), lerp(560, 480, z)], s1 = [330, 760, 640], s2 = [420, 430, 806], s3 = [400, 300, 560];
  const lp = i => lerp(lerp(lerp(s0[i], s1[i], dist), s2[i], joy), s3[i], life);
  let cx = lp(0), cy = lp(1), vw = lp(2) + Math.sin(t * .5) * 5;
  const s = W / vw, FY = 70;
  cx = Math.max(W / 2 / s, Math.min(LF.w - W / 2 / s, cx));
  cy = Math.max(FY / s, Math.min(LF.h - (H - FY) / s, cy));
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  c.save(); c.translate(W / 2 - cx * s, FY - cy * s); c.scale(s, s);
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  c.drawImage(LOAF_IMG, 0, 0, LF.w, LF.h);
  const rad = (x, y, r, rgb, a) => { if (a <= 0 || r <= 0) return; const g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
  // くばる まえは かごが からっぽ（パンの ところを かげで かくす）。じゅんばんに パンで いっぱいに なる
  const fill = i => ez(Math.max(0, Math.min(1, (dist - .25 - LF.baskets[i][4] * .8) / .27)));
  LF.baskets.forEach(([x, y, rx, ry], i) => {
    const a = .9 * (1 - fill(i));
    if (a <= 0) return;
    const g = c.createRadialGradient(x, y, 2, x, y, rx);
    g.addColorStop(0, `rgba(34,22,12,${a})`); g.addColorStop(.75, `rgba(44,30,16,${a * .9})`); g.addColorStop(1, 'rgba(44,30,16,0)');
    c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rx * 1.05, ry * 1.25, 0, 0, 7); c.fill();
  });
  c.globalCompositeOperation = 'lighter';
  // 夕日と みずうみの きらめき
  const pulse = .85 + .15 * Math.sin(t * 1.6);
  rad(LF.sun[0], LF.sun[1], 90 * pulse, '255,210,130', .45);
  for (let i = 0; i < 18; i++) { const p = LSP[i], x = 620 + p.a * 186, y = 140 + p.b * 55, a = .5 * Math.max(0, Math.sin(t * 2.3 + p.c * 13)); if (a > 0) { c.fillStyle = `rgba(255,230,170,${a})`; c.fillRect(x - 5, y - .7, 10, 1.4); } }
  // かんしゃの いのり：天からの 光が イエスさまと パンに
  const beam = c.createLinearGradient(LF.jHead[0], 0, LF.bread[0], LF.bread[1]);
  beam.addColorStop(0, `rgba(255,236,180,${.18 * pray * (1 - joy * .6)})`); beam.addColorStop(1, 'rgba(255,226,160,0)');
  c.fillStyle = beam; c.beginPath(); c.moveTo(LF.jHead[0] - 40, 0); c.lineTo(LF.jHead[0] + 40, 0); c.lineTo(LF.bread[0] + 90, LF.bread[1]); c.lineTo(LF.bread[0] - 90, LF.bread[1]); c.fill();
  rad(LF.jHead[0], LF.jHead[1], 70 + 50 * life, '255,238,195', (.12 + .25 * pray + .35 * life) * pulse);
  rad(LF.bread[0], LF.bread[1], 50 + 30 * pray, '255,220,150', (.15 + .4 * pray) * pulse);
  rad(LF.jBody[0], LF.jBody[1], 140 + 200 * life, '255,220,150', .2 * life);
  rad(LF.fish[0], LF.fish[1], 50, '255,230,180', (.1 + .25 * pray) * pulse);
  // パンが あらわれる しゅんかんの 光
  LF.baskets.forEach(([x, y, rx], i) => { const k = fill(i); rad(x, y, rx * 1.5, '255,210,130', .5 * Math.sin(k * Math.PI)); rad(x, y, rx, '255,220,160', .08 * k * pulse); });
  // 光の つぶ（さいた パンから → かごから → みんなの 上に）
  LSP.forEach((p, i) => {
    const k = (p.a + t * (.035 + .03 * p.b)) % 1, bk = LF.baskets[i % 3];
    const ox = lerp(LF.bread[0], bk[0], dist), oy = lerp(LF.bread[1], bk[1], dist);
    const x = lerp(ox + (p.c - .5) * 160, p.c * LF.w, joy), y = lerp(oy, 900, joy) - k * lerp(220, 700, joy);
    const a = (.15 + .4 * pray * (1 - joy) + .3 * joy) * Math.sin(k * Math.PI);
    if (a > 0) { c.fillStyle = `rgba(255,236,190,${a})`; c.beginPath(); c.arc(x, y, 1.5 + p.b * 1.8, 0, 7); c.fill(); }
  });
  c.globalCompositeOperation = 'source-over';
  c.restore();
}
// 5000人の パン（ヨハネ 6）
const GROUPS =[[30, 78], [70, 70], [176, 70], [214, 80], [40, 100], [100, 98], [150, 100], [205, 104], [20, 124], [90, 122], [160, 124], [226, 128]];
function drawLoaves(c) {
  const t = G.t, b = G.c3bread || 0;
  let g = c.createLinearGradient(0, 0, 0, 60); g.addColorStop(0, '#6a8ad0'); g.addColorStop(1, '#f8d8a0'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  cloud(c, 50, 14, 60, '#fff6e8', .5); cloud(c, 190, 20, 70, '#fff6e8', .45);
  c.fillStyle = '#6a9ac8'; c.fillRect(0, 44, W, 16); c.fillStyle = 'rgba(255,255,255,.4)'; for (let i = 0; i < 8; i++) c.fillRect((i * 37 + t * 5) % W, 48 + (i % 3) * 3, 10, .8);
  c.fillStyle = '#6aaa42'; c.beginPath(); c.moveTo(0, 62); c.quadraticCurveTo(120, 34, W, 62); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
  c.fillStyle = '#5a9a36'; c.beginPath(); c.moveTo(0, 90); c.quadraticCurveTo(120, 74, W, 90); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
  const cols = ['#c05a3a', '#3a8ac0', '#e8c860', '#5aa05a', '#a05ac0', '#f0f0e0', '#c08a3a', '#d8c8a8'];
  GROUPS.forEach(([gx, gy], i) => { for (let k = 0; k < 9; k++) { const x = gx + (k % 3) * 6 - 6 + ((k / 3 | 0) % 2) * 3, y = gy + (k / 3 | 0) * 4;
    c.fillStyle = cols[(i * 9 + k) % cols.length]; c.beginPath(); c.moveTo(x - 2.6, y + 3); c.lineTo(x, y - 1); c.lineTo(x + 2.6, y + 3); c.closePath(); c.fill();
    c.fillStyle = '#e0a878'; c.beginPath(); c.arc(x, y - 2, 1.4, 0, 7); c.fill(); } });
  R.glow(120, 34, 36, 'rgba(255,244,200,A)', .45 + .35 * b);
  figure(c, 120, 82, .92, Object.assign({}, ART.jesus, { pose: 'open', halo: b }));
  figure(c, 96, 84, .58, Object.assign({}, A3.boy, { pose: 'pray', turn: .8 }));
  // かご（パンが ふえる）
  c.fillStyle = '#7a5028'; c.strokeStyle = '#2a1608'; c.lineWidth = .7; c.beginPath(); c.moveTo(110, 80); c.lineTo(130, 80); c.lineTo(127, 90); c.lineTo(113, 90); c.closePath(); c.fill(); c.stroke();
  for (let i = 0; i < 2 + Math.floor(b * 5); i++) { c.fillStyle = '#d8a050'; c.beginPath(); c.ellipse(113 + (i % 4) * 5, 79 - (i / 4 | 0) * 3, 3, 2, 0, 0, 7); c.fill(); }
  if (b > 0) for (let i = 0; i < 36; i++) {
    const gi = GROUPS[i % GROUPS.length], p = (t * .45 + i / 36) % 1, x = 120 + (gi[0] - 120) * p, y = 40 + (gi[1] - 40) * p - Math.sin(p * Math.PI) * 26;
    c.globalAlpha = Math.min(1, b * 1.5) * Math.min(1, (1 - p) * 4);
    if (i % 3) { c.fillStyle = '#d8a050'; c.beginPath(); c.ellipse(x, y, 3, 2, 0, 0, 7); c.fill(); c.fillStyle = '#f0c880'; c.fillRect(x - 1.5, y - 1.2, 2, .8); }
    else fishArt(c, x, y, 1, i);
    c.globalAlpha = 1;
  }
}
/* あらしを しずめる（ユーザーの 絵 img/scenes/storm.jpg を そのまま つかって うごかす）
   G.c3t0：はじまり（あらし）　G.c3wake：イエスさまが おきあがる（0〜1）　G.c3calm：なぎに なる（0〜1） */
const STORM_IMG = new Image(); STORM_IMG.src = 'img/scenes/storm.jpg';
const SM = { w: 806, h: 1080, moon: [682, 95], jHead: [474, 296], hand: [641, 282], jBody: [489, 445], men: [300, 470], bail: [148, 667],
  spray: [[59, 333], [22, 519], [111, 741], [222, 852], [408, 800], [563, 726], [300, 900]] };
const SSP = Array.from({ length: 70 }, (_, i) => ({ a: (i * 0.618) % 1, b: (i * 0.377 + .13) % 1, c: (i * 0.731 + .5) % 1 }));
function drawStormArt(c) {
  if (!STORM_IMG.complete || !STORM_IMG.naturalWidth) return drawStorm(c);
  const t = G.t, ez = p => p * p * (3 - 2 * p), lerp = (a, b, p) => a + (b - a) * p;
  const cm = ez(Math.min(1, G.c3calm || 0)), k = 1 - cm, wk = ez(Math.min(1, G.c3wake || 0));
  // カメラ：あらしの 中の でしたち → 手を あげる イエスさま → しずかな 湖と 月
  const s0 = [290, 480, 600], s1 = [480, 330, 520], s2 = [470, 300, 806];
  const lp = i => lerp(lerp(s0[i], s1[i], wk), s2[i], cm);
  let cx = lp(0), cy = lp(1), vw = lp(2) + Math.sin(t * .5) * 5;
  const s = W / vw, FY = 70;
  cx = Math.max(W / 2 / s, Math.min(SM.w - W / 2 / s, cx));
  cy = Math.max(FY / s, Math.min(SM.h - (H - FY) / s, cy));
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  c.save(); c.translate(W / 2 - cx * s, FY - cy * s); c.scale(s, s);
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  // あらしの あいだは ふねが ゆれる（なぎで とまる）
  const sway = Math.sin(t * 1.7) * .012 * k + Math.sin(t * 4.3) * .004 * k, bob = (Math.sin(t * 2.1) * 8 + Math.sin(t * 5.3) * 3) * k;
  c.save(); c.translate(SM.w / 2, SM.h); c.rotate(sway); c.translate(-SM.w / 2, -SM.h + bob);
  c.drawImage(STORM_IMG, -12, -12, SM.w + 24, SM.h + 24);
  c.restore();
  const rad = (x, y, r, rgb, a) => { if (a <= 0 || r <= 0) return; const g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
  if (k > 0) {
    // ぜんたいを くらく、月を くろい くもが かくす
    c.fillStyle = `rgba(4,8,22,${.38 * k})`; c.fillRect(0, 0, SM.w, SM.h);
    for (let i = 0; i < 8; i++) { const p = SSP[i], x = ((p.a * 900 + t * (40 + 30 * p.b)) % 1100) - 150, y = 40 + p.c * 260; rad(x, y, 150 + 80 * p.b, '6,10,24', .55 * k); }
    rad(SM.moon[0], SM.moon[1], 90, '6,10,24', .7 * k);
    // 右の しずかな 海も あれて 見える ように：くらく して 白い なみがしら
    const sg = c.createLinearGradient(0, 470, 0, 800); sg.addColorStop(0, 'rgba(6,12,28,0)'); sg.addColorStop(.3, `rgba(6,12,28,${.55 * k})`); sg.addColorStop(1, `rgba(6,12,28,${.55 * k})`);
    c.fillStyle = sg; c.fillRect(560, 470, SM.w - 560, SM.h - 470);
    c.strokeStyle = `rgba(220,235,255,${.45 * k})`; c.lineWidth = 2.5;
    for (let i = 0; i < 16; i++) { const p = SSP[i + 8], x = 560 + ((p.a * 260 + t * 60 * (1 + p.b)) % 280), y = 540 + p.c * 520, l = 20 + 26 * p.b; c.beginPath(); c.moveTo(x - l, y + 4); c.quadraticCurveTo(x, y - 6 - 4 * Math.sin(t * 3 + i), x + l, y + 4); c.stroke(); }
    // つよい 雨
    c.strokeStyle = `rgba(200,215,240,${.32 * k})`; c.lineWidth = 1.6;
    for (let i = 0; i < 60; i++) { const p = SSP[i], y = ((p.a * SM.h + t * (700 + 300 * p.b)) % (SM.h + 80)) - 40, x = ((p.c * SM.w + y * .35) % SM.w); c.beginPath(); c.moveTo(x, y); c.lineTo(x - 10, y - 32); c.stroke(); }
  }
  c.globalCompositeOperation = 'lighter';
  // なみしぶき
  SM.spray.forEach(([x, y], i) => {
    for (let j = 0; j < 6; j++) {
      const q = (t * 1.1 + i * .29 + j * .17) % 1, dx = (j - 2.5) * 12 * q, dy = -Math.sin(q * Math.PI) * (40 + 14 * (j % 3));
      const a = (.15 + .55 * k) * (1 - q);
      c.fillStyle = `rgba(220,235,255,${a})`; c.beginPath(); c.arc(x + dx, y + dy, 2.4, 0, 7); c.fill();
    }
  });
  // かみなり（あらしの あいだ ときどき）
  const lt = (t * .37) % 1;
  if (k > .3 && lt < .035) { c.fillStyle = `rgba(210,220,255,${.35 * k * (1 - lt / .035)})`; c.fillRect(0, 0, SM.w, SM.h); }
  // イエスさまの 光と、あげた 手（おきあがって しかる とき かがやく）
  const pulse = .85 + .15 * Math.sin(t * 2);
  rad(SM.jHead[0], SM.jHead[1], 60 + 40 * wk, '255,240,205', (.1 + .3 * wk + .15 * cm) * pulse);
  rad(SM.hand[0], SM.hand[1], 40 + 60 * wk * k + 30 * cm, '255,245,215', (.15 + .5 * wk) * pulse * (1 - .4 * cm));
  rad(SM.jBody[0], SM.jBody[1], 120 + 150 * cm, '230,235,255', .05 + .12 * cm);
  // 光の わ（「だまれ、しずまれ！」で 手から ひろがる）
  if (cm > 0 && cm < 1) { c.strokeStyle = `rgba(235,240,255,${.6 * (1 - cm)})`; c.lineWidth = 6; c.beginPath(); c.arc(SM.hand[0], SM.hand[1], 30 + cm * 800, 0, 7); c.stroke(); }
  // なぎ：月が かがやき、湖に 月の みちが きらめく
  rad(SM.moon[0], SM.moon[1], 80 + 40 * cm, '235,240,255', .15 + .45 * cm * pulse);
  for (let i = 0; i < 40; i++) {
    const p = SSP[i], y = 515 + p.a * 450, x = 711 + (p.c - .5) * (24 + (y - 515) * .18) + Math.sin(t * 1.4 + i) * 3;
    const a = (.1 + .5 * cm) * Math.max(0, Math.sin(t * 2 + p.b * 13));
    if (a > 0) { c.fillStyle = `rgba(235,240,255,${a})`; c.fillRect(x - 7, y - .8, 14, 1.6); }
  }
  for (let i = 0; i < 26; i++) { const p = SSP[i + 30], x = 500 + p.a * 300, y = 20 + p.b * 260, a = .6 * cm * Math.max(0, Math.sin(t * (1 + p.c) + i * 2)); if (a > 0) { c.fillStyle = `rgba(240,245,255,${a})`; c.fillRect(x - 1.2, y - 1.2, 2.4, 2.4); } }
  c.globalCompositeOperation = 'source-over';
  c.restore();
}
// あらしを しずめる（マルコ 4）
function drawStorm(c) {
  const t = G.t, cm = G.c3calm || 0, k = 1 - cm, wk = G.c3wake || 0;
  let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mix('#04060c', '#0c1838', cm)); g.addColorStop(.6, mix('#141e30', '#24407a', cm)); g.addColorStop(1, mix('#0a1a24', '#102a50', cm));
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (cm > 0) {
    for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255,250,220,${cm * (.4 + .5 * Math.abs(Math.sin(t + i)))})`; c.fillRect((i * 53) % W, (i * 29) % 70, 1, 1); }
    R.glow(196, 26, 30, 'rgba(255,250,220,A)', .6 * cm); c.fillStyle = `rgba(255,250,225,${cm})`; c.beginPath(); c.arc(196, 26, 8, 0, 7); c.fill();
  }
  if (k > 0) for (let i = 0; i < 8; i++) { const x = ((i * 41 + t * 14) % (W + 80)) - 40; c.fillStyle = `rgba(8,10,18,${.8 * k})`; c.beginPath(); c.ellipse(x, 12 + (i % 3) * 10, 40, 14, 0, 0, 7); c.fill(); }
  const ph = t % 3.1;
  if (k > .5 && ph < .16) {
    c.fillStyle = `rgba(220,230,255,${.4 * (1 - ph / .16)})`; c.fillRect(0, 0, W, H);
    const n = Math.floor(t / 3.1); let x = 40 + (n * 71) % 160, y = 0;
    c.strokeStyle = '#f4f0ff'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y); for (let i = 0; i < 6; i++) { x += ((n * 17 + i * 23) % 19) - 9; y += 11; c.lineTo(x, y); } c.stroke();
  }
  waves(c, 82, 3 + 12 * k, mix('#0e2c48', '#1a3c6a', cm), 1.4, 0);
  const ang = Math.sin(t * 1.7) * .2 * k, by = 96 + Math.sin(t * 1.7 + 1) * 6 * k;
  c.save(); c.translate(120, by); c.rotate(ang);
  figure(c, -32, 4, .82, Object.assign({}, A3.peter, { pose: wk > 0 ? 'open' : 'pray', wind: 3 * k }));
  figure(c, -10, 4, .78, Object.assign({}, A3.disc, { pose: 'pray', wind: 3 * k }));
  if (wk > 0) {
    R.glow(24, -40, 40, 'rgba(255,244,200,A)', .55 * wk);
    c.globalAlpha = wk; figure(c, 24, 4, .9, Object.assign({}, ART.jesus, { pose: 'command', wind: 3 * k, turn: -.4 })); c.globalAlpha = 1;
  } else {
    c.fillStyle = '#c8b890'; c.beginPath(); c.ellipse(46, -10, 6, 3, 0, 0, 7); c.fill();
    c.save(); c.translate(4, -12); c.rotate(Math.PI / 2 - .05); figure(c, 0, 0, .66, Object.assign({}, ART.jesus, { pose: 'pray', closed: true })); c.restore();
  }
  hull(c, 0, 0, 100, 0);
  c.restore();
  waves(c, 108, 2 + 10 * k, mix('#0a2238', '#163056', cm), 1.9, 2);
  if (k > 0) { c.strokeStyle = `rgba(230,240,255,${.6 * k})`; c.lineWidth = 1; c.beginPath(); for (let x = 0; x <= W; x += 3) { const y = 108 + Math.sin(x * .045 + t * 1.9 + 2) * (2 + 10 * k) + Math.sin(x * .11 + t * 3.2) * (2 + 10 * k) * .3; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
  if (k > 0) { c.strokeStyle = `rgba(170,200,255,${.45 * k})`; c.lineWidth = 1; c.beginPath(); for (let i = 0; i < 50; i++) { const x = ((i * 37 + t * 150) % (W + 40)) - 20, y = ((i * 53 + t * 400) % (H + 20)) - 10; c.moveTo(x, y); c.lineTo(x - 4, y + 10); } c.stroke(); }
  if (cm > 0) { c.fillStyle = `rgba(255,250,220,${.35 * cm})`; for (let i = 0; i < 6; i++) c.fillRect(190 + Math.sin(t + i) * 3, 112 + i * 4, 12 - i, .8); }
}
R.c3art = { drawCatch, drawCatchArt, drawWine, drawWineArt, drawLoaves, drawLoavesArt, drawStorm, drawStormArt }; // たしかめ よう

/* ---------- BGM（オリジナル曲） ---------- */
const tracks = {
  lake: { bpm: 92, chords: 'F:6 | Bb:6 | F:6 | C:6 | Dm:6 | Bb:6 | C7:6 | F:6', harm: true, drums: 'lilt', arp: 'up', arpType: 'sine', arpVol: .03, arpLo: 60, padType: 'triangle', padVol: .014, voices: [
    { type: 'square', vol: .022, gate: .85, seq: 'A4:2 C5:1 F5:2 E5:1 | D5:3 F5:3 | C5:2 A4:1 C5:2 F5:1 | E5:3 G5:3 | F5:2 D5:1 A5:2 F5:1 | D5:2 F5:1 Bb5:2 A5:1 | G5:2 E5:1 C5:2 E5:1 | F5:6' },
    { type: 'triangle', vol: .07, gate: .9, seq: 'F2:3 C3:3 | Bb2:3 F3:3 | F2:3 C3:3 | C3:3 G2:3 | D3:3 A2:3 | Bb2:3 F3:3 | C3:3 G2:3 | F2:6' },
  ] },
  wedding: { bpm: 138, chords: 'G:8 | C:8 | G:8 | D:8 | G:8 | C:8 | D:4 D7:4 | G:8', harm: true, drums: 'market', arp: 'pulse', arpType: 'triangle', arpVol: .028, voices: [
    { type: 'square', vol: .024, gate: .8, seq: 'G4:1 B4:1 D5:2 B4:1 D5:1 G5:2 | E5:2 C5:1 E5:1 G5:2 E5:2 | D5:1 B4:1 G4:1 B4:1 D5:2 B4:2 | A4:2 F#4:1 A4:1 D5:2 C5:2 | B4:1 D5:1 G5:2 F#5:1 G5:1 A5:2 | G5:2 E5:1 C5:1 E5:2 G5:2 | F#5:2 D5:1 E5:1 F#5:2 A5:2 | G5:4 D5:2 G4:2' },
    { type: 'triangle', vol: .07, gate: .8, seq: 'G2:2 D3:2 G2:2 D3:2 | C3:2 G2:2 C3:2 G2:2 | G2:2 D3:2 G2:2 D3:2 | D3:2 A2:2 D3:2 A2:2 | G2:2 D3:2 G2:2 D3:2 | C3:2 G2:2 C3:2 G2:2 | D3:2 A2:2 D3:2 F#2:2 | G2:4 G2:4' },
  ] },
  storm: { bpm: 132, chords: 'Em:8 | C:8 | Am:8 | B7:8 | Em:8 | C:8 | Am:4 B:4 | Em:8', harm: 'soft', drums: 'big', arp: 'up', arpStep: .5, arpVol: .007, padLp: 1400, padLo: 45, padVol: .01, voices: [
    { type: 'square', vol: .022, gate: .75, seq: 'E5:1 F#5:1 G5:2 F#5:1 E5:1 B4:2 | C5:1 D5:1 E5:2 G5:2 E5:2 | A5:2 G5:1 F#5:1 E5:2 C5:2 | B4:2 D#5:2 F#5:2 B5:2 | E5:1 G5:1 B5:2 A5:1 G5:1 F#5:2 | G5:2 E5:1 C5:1 E5:2 G5:2 | A5:2 C6:2 B5:2 D#5:2 | E5:6 B4:2' },
    { type: 'triangle', vol: .08, gate: .7, seq: 'E2:2 E3:2 E2:2 E3:2 | C2:2 C3:2 C2:2 C3:2 | A2:2 A3:2 A2:2 A3:2 | B2:2 B3:2 B2:2 B3:2 | E2:2 E3:2 E2:2 E3:2 | C2:2 C3:2 C2:2 C3:2 | A2:2 A3:2 B2:2 B3:2 | E2:4 E2:4' },
  ] },
};

/* ========== だい3しょう ========== */
R.addChapter({
  no: 3,
  rare: 'c3_rare',
  title: 'ガリラヤの きせき ― でしを よぶ・パンと あらし',
  gear: 'shoes',
  start: { map: 'cap', x: 16, y: 5, dir: 'up' },
  maps, enemies, items, quiz, tracks,
  async intro() {
    R.setRest('cap', 17, 10);
    await say([
      '― ガリラヤ湖の ほとり、カペナウムの 町 ―',
      'ページくん「イエスさまは ガリラヤに もどって、\nこの カペナウムの 町で くらす ことに したんだ。」\n（マタイ 4:13）',
      'アンデレ「ここが わたしの 町だよ！\nにいさんの シモンは、きっと さんばしに いる。」',
      'ページくん「西の さんばしに いって みよう！」',
    ]);
  },
  hint(f) {
    if (!f.c3_simon) return '湖の 西の さんばしで、アンデレの にいさん シモンに はなしかけよう。';
    if (!f.c3_netDone) {
      const n = [f.c3_f1, f.c3_f2, f.c3_f3].filter(Boolean).length;
      return n < 3 ? `はまべで あみの うきを さがそう（${n}/3）。東の はしと 西の はし、まん中あたりに あるよ。` : 'うきを シモンさんに わたそう。';
    }
    if (!f.c3_catch) return 'はまべの イエスさまに はなしかけよう。';
    if (!f.c3_fever) return '町の 西の はしの ペテロの 家へ。イエスさまが いるよ。';
    if (!f.c3_philip) return '町の 西から カナへの みちへ。みちの イエスさまに はなしかけよう。';
    if (!f.c3_nathCome) return f.c3_nathMoya ? '北の いちじくの 木の ナタナエルに こたえよう。' : 'みちを 北へ のぼった いちじくの 木の 下の ナタナエルを よびに いこう。';
    if (!f.c3_nath) return 'ナタナエルと いっしょに、みちの イエスさまの ところへ もどろう。';
    if (!f.c3_mid1) return 'みちの 南西の せまい ところの 大きな モヤモヤを たおそう。レベルを あげて いこう。';
    if (!f.c3_feast) return 'カナの 北の けっこんしきの 家で、マリアさんに はなしかけよう。';
    if (!f.c3_wine) {
      const n = [0, 1, 2, 3, 4, 5].filter(i => f['c3_j' + i]).length;
      if (n >= 6) return 'けっこんしきの 家の イエスさまに はなしかけよう。';
      if (!hasItem('c3jug')) return 'けっこんしきの 家の めしつかいさんに はなしかけよう。';
      return `村の 西の いどで 水を くんで、水がめを いっぱいに しよう（${n}/6）。`;
    }
    if (!f.c3_roof) return F().c3_roofQ ? (hasItem('c3rope') ? 'ロープを もって、ペテロの 家の まえの 友だちに はなしかけよう。' : 'はまべの 東の ゼベダイさんに ロープを かりよう。') : 'カペナウムへ もどって、ペテロの 家の まえの 人たちに はなしかけよう。';
    if (!f.c3_matthew) return 'ぜいきんの つくえの マタイに はなしかけよう（町の 東）。';
    if (!f.c3_crowd) return '町の 東から 湖の ほとりの 丘へ。丘の まん中の イエスさまに はなしかけよう。';
    if (!f.c3_mid2) return '丘の 南東の 森で、少年を たすけよう。';
    if (!f.c3_fed) return 'おべんとうを もって、丘の イエスさまの ところへ。';
    const n = BASKETS.filter((_, i) => f['c3_bk' + i]).length;
    if (n < 12) return `丘の あちこちの パンの かごを あつめよう（${n}/12）。`;
    if (!f.c3_toBoat) return '丘の イエスさまに はなしかけよう。';
    if (!f.c3_boss) return '丘の 北の ふなつき場から ふねに のろう。ふねの うしろの ほうへ すすもう。あらしに そなえて じゅんびを わすれずに！';
    return 'イエスさまと いっしょに、ふねの 上で……。';
  },
});
})();
