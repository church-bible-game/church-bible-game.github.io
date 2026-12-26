/* =========================================================
   だい5しょう　十字架への みち（ナルドの こうゆ・ホサナの 入城・宮きよめ・さいごの ばんさん・ゲッセマネ・
   ペテロ・十字架）
   ベタニヤと オリーブ山（ナルドの こうゆ・ろばの 子・ホサナ）→ エルサレムの 町 → 神殿の 外庭（宮きよめ・
   やもめの ささげもの・ぜいきんの しつもん）→ 二階の 大広間（さいごの ばんさん）→ キデロンの たにと ゲッセマネ
   （いのり・うらぎりの かげ）→ 大祭司の 中庭と ピラトの かんてい（ペテロ・さばき）→ ゴルゴタへの みち（十字架）
   聖書の ことばは 子ども向けに やさしく 言いかえ、場所を そえて います。
   ボスも てきも 人では なく「心の 中の よくない 気もち」や「やみ」。人は たおさない。
   ========================================================= */
(() => {
'use strict';
const R = window.RPG;
const { say, choose, learnVerse, battle, gotoMap, fadeOut, fadeIn, wait, flash, sfx, cut, endCut, shop, inn,
        give, giveGold, hasItem, takeItem, playBgm, stopBgm, G, W, H } = R;
const F = R.F;
const set = (k, v = true) => { F()[k] = v; R.writeSave(); };
const hide = () => R.hideMsg();
const people = (id, x, y, pal, lines, extra = {}) => Object.assign({ id, x, y, pal, talk: () => say(typeof lines === 'function' ? lines(F()) : lines) }, extra);
const deny = text => () => say(text);
const count = (f, keys) => keys.filter(k => f[k]).length;

/* ---------- 人の いろ・え ---------- */
Object.assign(R.PALS, {
  maryB5:   { h: '#2a1a0a', g: '#4a6aa8', b: '#5a7ab8', d: '#3a4a7a', c: '#e8e0d0', B: '#3a4a7a' },
  martha5:  { h: '#3a2410', g: '#d8a040', b: '#a84a2a', d: '#6a2a16', c: '#e8c890', B: '#6a3a1a' },
  simonL:   { h: '#e8e4d8', g: '#e8e4d8', b: '#8a7a5a', d: '#5a4a3a', c: '#c8b890', B: '#5a4a2a' },
  widow:    { h: '#8a8a8a', g: '#3a3a3a', b: '#4a4a4a', d: '#2a2a2a', c: '#6a6a6a', B: '#2a2a2a' },
  jarman:   { h: '#3a2410', g: '#c8b890', b: '#8a9a6a', d: '#5a6a3a', c: '#c8b890', B: '#5a3a1a' },
  maid:     { h: '#2a1a0a', g: '#c8a060', b: '#a08a6a', d: '#6a5a3a', c: '#e8d8b0', B: '#6a4a2a' },
  pilate:   { h: '#6a5a4a', g: '#e8c060', b: '#f4f0e4', d: '#c8c0a8', c: '#a82a2a', B: '#e8c060' },
  roman:    { h: '#8a8a96', g: '#c8a040', b: '#a82a2a', d: '#6a1a1a', c: '#c8c8d0', B: '#6a6a72' },
  cyrene:   { h: '#1a1008', g: '#d8a040', b: '#c86a2a', d: '#8a3a16', c: '#e8c890', B: '#5a2a10' },
  mag:      { h: '#5a2410', g: '#a83a5a', b: '#c85a7a', d: '#8a3a52', c: '#f0d8d0', B: '#6a2a3a' },
  josephA:  { h: '#c8c4b8', g: '#ffffff', b: '#4a5a8a', d: '#2a3a5a', c: '#e8e0d0', B: '#c8a040' },
});
R.LONG_HAIR.add('maryB5'); R.LONG_HAIR.add('martha5'); R.LONG_HAIR.add('widow'); R.LONG_HAIR.add('maid'); R.LONG_HAIR.add('mag');
Object.assign(R.ANIMALS, {
  cross: { rows: ['....kk....', '...kwwk...', 'kkkkwwkkkk', 'kwwwwwwwwk', 'kkkkwwkkkk', '...kwwk...', '...kwwk...', '...kwwk...', '...kwwk...', '...kwwk...', '...kwwk...', '..kkwwkk..', '.kggggggk.'], pal: { w: '#5a3a1a', g: '#6a5a4a' } },
});

/* ---------- おぼえる ことば ---------- */
const V = {
  hosanna: { ref: 'マタイ 21:9', text: 'ホサナ。\n主の 名に よって こられる かたに、\nしゅくふくが ありますように。' },
  house:   { ref: 'マルコ 11:17', text: 'わたしの 家は、すべての 国の 人の\nいのりの 家と よばれる。' },
  love:    { ref: 'ヨハネ 13:34', text: 'わたしが あなたがたを あいした ように、\nあなたがたも たがいに あいしあいなさい。' },
  bread:   { ref: 'ルカ 22:19', text: 'これは、あなたがたの ために あたえる\nわたしの からだです。\nわたしを おぼえて、これを おこないなさい。' },
  watch:   { ref: 'マタイ 26:41', text: 'ゆうわくに おちいらない ように、\n目を さまして いのって いなさい。' },
  pray:    { ref: 'ルカ 22:42', text: '父よ、わたしの ねがいでは なく、\nみこころの とおりに して ください。' },
  forgive: { ref: 'ルカ 23:34', text: '父よ、かれらを おゆるし ください。\nかれらは なにを して いるのか\nわからずに いるのです。' },
  world:   { ref: 'ヨハネ 3:16', text: '神は、その ひとり子を おあたえに なったほどに\nせかいを あいされた。\nそれは 御子を しんじる 者が ひとりも ほろびないで、\nえいえんの いのちを もつ ためである。' },
};

/* ---------- てき（モヤモヤ） ---------- */
const enemies = {
  c5_fickle:   { name: 'ころころモヤモヤ', look: 'mist', kind: 'lie', L: 25, col: ['#1a2a3a', '#4a7a9a', '#c0e8ff'], moves: [{ name: 'きのうと ちがう ことば', mul: 1.1 }], drop: { item: 'pomegranate', p: .15 } },
  c5_profit:   { name: 'もうけモヤモヤ', look: 'jar', acc: 'drool', kind: 'greed', L: 25, goldMul: 2, col: ['#3a2a08', '#b0882a', '#ffe8a0'], moves: [{ name: 'ぼったくり', mul: 1.15 }], drop: { item: 'almond', p: .15 } },
  c5_haughty:  { name: 'えらぶりモヤモヤ', look: 'mask', acc: 'crown', kind: 'anger', L: 26, col: ['#2a0a2a', '#7a3a8a', '#f0c0ff'], moves: [{ name: 'みくだす め', mul: 1.2 }, { name: 'わなの しつもん', mul: .8, st: 'para', p: .3 }], drop: { item: 'grapejuice', p: .1 } },
  c5_sleepy:   { name: 'ねむねむモヤモヤ', look: 'cloud', kind: 'lazy', L: 27, col: ['#1a1a3a', '#4a4a8a', '#c8c8ff'], moves: [{ name: 'あくびの うた', mul: .7, st: 'para', p: .4 }, { name: 'まぶたが おもい', mul: 1.0, mp: 6 }], drop: { item: 'almond', p: .15 } },
  c5_coward:   { name: 'びくびくモヤモヤ', look: 'shell', kind: 'fear', L: 27, defMul: 1.5, col: ['#2a2a1a', '#7a7a4a', '#f0f0b0'], moves: [{ name: 'にげごし', mul: 1.0 }, { name: 'ふるえ', mul: .7, st: 'para', p: .35 }], drop: { item: 'unleavened', p: .15 } },
  c5_liar:     { name: 'しらないモヤモヤ', look: 'mask', acc: 'q', kind: 'lie', L: 28, col: ['#1a1a1a', '#5a5a5a', '#e0e0e0'], moves: [{ name: '「そんな 人 しらない」', mul: 1.25 }], drop: { item: 'pomegranate', p: .15 } },
  c5_mock:     { name: 'あざわらいモヤモヤ', look: 'thorn', kind: 'anger', L: 29, col: ['#3a0a0a', '#a82a2a', '#ffb0a0'], moves: [{ name: 'あざけりの ことば', mul: 1.2 }, { name: 'とげとげ', mul: 1.0, st: 'poison', p: .4 }], drop: { item: 'antidote', p: .2 } },
  c5_despair:  { name: 'ぜつぼうモヤモヤ', look: 'cloud', acc: 'storm', kind: 'fear', L: 30, col: ['#0a0a18', '#2a2a4a', '#9090c0'], moves: [{ name: 'もう だめだ', mul: 1.1, mp: 7 }, { name: 'くらい あめ', mul: 1.3 }], drop: { item: 'grapejuice', p: .15 } },
  c5_gloom:    { name: 'くらやみモヤモヤ', look: 'mist', kind: 'lonely', L: 30, col: ['#000000', '#1a1a2a', '#6a6a8a'], moves: [{ name: 'ひとりぼっちの やみ', mul: 1.2, st: 'poison', p: .4 }], drop: { item: 'unleavened', p: .15 } },
  // めずらしい きんぴか
  c5_rare:     { name: 'きんぴかモヤモヤ', look: 'gem', rare: true, flee: .2, kind: 'greed', L: 28, hpMul: 2, atkMul: 2, defMul: 1.6, expMul: 80, goldMul: 3.5, col: ['#5a3a08', '#d0a02a', '#fff0a0'], moves: [{ name: 'まぶしい ひかり', mul: .8, st: 'para', p: .3 }, { name: 'きんの たいあたり', mul: 1.3 }], drop: { item: 'grapejuice', p: .5 } },
  // 中ボス・ボス
  c5_fickleBig:  { name: 'うわべの 大モヤモヤ', img: 'landbeast', form: 'demon', kind: 'lie', L: 26, big: true, hpMul: 4.4, atkMul: 1.05, expMul: 2.8, goldMul: 3, col: ['#1a2a1a', '#4a7a4a', '#c0f0c0'],
                   moves: [{ name: 'ひつじの つの（にせもの）', mul: 1.3 }, { name: 'あまい ことば', mul: .8, st: 'para', p: .35 }, { name: '「ホサナ」から「……」へ', mul: 1.5 }] },
  c5_greedBig:   { name: 'もうけの 大モヤモヤ', img: 'beelzebub', form: 'demon', kind: 'greed', L: 27, big: true, hpMul: 4.6, atkMul: 1.06, expMul: 2.9, goldMul: 4, col: ['#2a2a08', '#7a7a1a', '#f0f080'],
                   moves: [{ name: 'ハエの むれ', mul: 1.2, st: 'poison', p: .45 }, { name: '「もっと もうけろ！」', mul: 1.4 }, { name: 'お金の あらし', mul: 1.1, st: 'para', p: .3 }] },
  c5_sleepBig:   { name: 'まどろみの 大モヤモヤ', img: 'seabeast', form: 'serpent', kind: 'lazy', L: 28, big: true, hpMul: 4.6, atkMul: 1.06, expMul: 3, goldMul: 3, col: ['#0a1a2a', '#2a4a7a', '#a0c8ff'],
                   moves: [{ name: 'ねむりの なみ', mul: 1.2, st: 'para', p: .35 }, { name: '7つの あたま', mul: 1.4 }] },
  c5_mockBig:    { name: 'あざけりの 大モヤモヤ', img: 'tenhorns', form: 'demon', kind: 'anger', L: 30, big: true, hpMul: 4.8, atkMul: 1.08, expMul: 3.1, goldMul: 3.2, double: .15, col: ['#2a0a0a', '#8a2a1a', '#ffb090'],
                   moves: [{ name: '「じぶんを すくって みろ！」', mul: 1.5 }, { name: '10本の つの', mul: 1.3 }, { name: 'てつの きば', mul: 1.2, st: 'poison', p: .4 }, { name: 'あざけりの わらい', mul: .8, mp: 8 }] },
  c5_boss:       { name: 'うらぎりの かげ', img: 'morningstar', form: 'wraith', fs: 1.05, kind: 'lie', L: 31, big: true, hpMul: 5.4, atkMul: 1.04, expMul: 3.4, goldMul: 4, double: .24, col: ['#0a0a1a', '#3a2a5a', '#d0b0ff'],
                   moves: [{ name: '30まいの ぎんか', mul: 1.4 }, { name: 'つめたい くちづけ', mul: 1.6 }, { name: 'あかりを けす', mul: 1.0, st: 'para', p: .35 }, { name: 'ささやき', mul: .7, mp: 8 }, { name: 'うたがいの どく', mul: .9, st: 'poison', p: .45 }] },
  // かてない（イエスさまが かわりに いく）
  c5_sin:        { name: 'つみの やみ', img: 'abaddon', form: 'wraith', fs: 1.1, kind: 'fear', L: 40, big: true, hpMul: 300, defMul: 60, atkMul: 1.5, expMul: 0, goldMul: 0, col: ['#000000', '#140814', '#5a2a5a'],
                   moves: [{ name: 'しの かげ', mul: 1.5 }, { name: 'つみの おもさ', mul: 1.7 }, { name: 'ぜつぼうの やみ', mul: 1.3, mp: 10 }] },
};

/* ---------- どうぐ・だいじな もの ---------- */
const items = {
  unleavened:  { name: 'たねなしパン', hp: 300, price: 90, info: 'HPが 300 かいふく。すぎこしの パン' },
  grapejuice:  { name: 'ぶどうの しる', mp: 55, price: 90, info: 'しんこうが 55 かいふく。あまい！' },
  olivestaff:  { name: 'オリーブの つえ', slot: 'wpn', atk: 50, price: 3400 },
  palmstaff:   { name: 'しゅろの えだの つえ', slot: 'wpn', atk: 58, price: 4600 },
  woolcloak:   { name: 'ひつじの けの マント', slot: 'arm', def: 44, price: 3200 },
  linenwhite:  { name: 'しろい あさの ころも', slot: 'arm', def: 52, price: 4400 },
  c5palm:  { name: 'しゅろの えだ', key: true, price: 0, info: 'イエスさまを むかえる ための えだ' },
  c5mite:  { name: 'レプタ 2まい', key: true, price: 0, info: 'いちばん ちいさな お金' },
  c5water: { name: 'みずがめ', key: true, price: 0, info: 'いどの みずが いっぱい。マルタに とどけよう' },
  c5bread: { name: 'やきたての パン', key: true, price: 0, info: 'パンやさんの パン。マルタに とどけよう' },
};

/* ---------- せいしょクイズ ---------- */
const quiz = [
  { q: 'マリアが イエスさまの 足に\nぬった ものは？', c: ['ナルドの こうゆ', 'オリーブ油', 'はちみつ', '水'], hint: 'とても たかくて いい かおり。', ex: 'マリアは ナルドの こうゆを イエスさまの 足に ぬり、\nじぶんの かみで ぬぐった。（ヨハネ 12:3）' },
  { q: 'イエスさまが エルサレムに 入るとき\nのった どうぶつは？', c: ['ろばの 子', 'うま', 'らくだ', 'ぞう'], hint: 'へいわの 王さまの のりもの。', ex: 'あなたの 王が ろばの 子に のって こられる。\n（ヨハネ 12:15）' },
  { q: 'イエスさまを むかえた 人たちが\nさけんだ ことばは？', c: ['ホサナ', 'ハレルヤ', 'アーメン', 'シャローム'], hint: '「どうか すくって ください」と いう いみ。', ex: 'ホサナ。主の 名に よって こられる かたに\nしゅくふくが あるように。（マタイ 21:9）' },
  { q: '人びとが みちに しいた ものは？', c: ['うわぎと えだ', 'じゅうたん', 'はなびら', 'すな'], hint: 'しゅろの えだも あったよ。', ex: 'おおぜいの 人が じぶんの うわぎを みちに しき、\nほかの 人は 木の えだを しいた。（マタイ 21:8）' },
  { q: '「わたしの 家は ○○○の 家と\nよばれる」', c: ['いのり', 'しょうばい', 'ごちそう', 'おまつり'], hint: '神殿は 神さまと はなす ところ。', ex: 'わたしの 家は、すべての 国の 人の\nいのりの 家と よばれる。（マルコ 11:17）' },
  { q: 'まずしい やもめが ささげたのは？', c: ['レプタ 2まい', 'きんか 100まい', 'ひつじ 1ぴき', 'なにも'], hint: 'いちばん ちいさな お金。でも……。', ex: 'この まずしい やもめは、だれよりも\nたくさん ささげたのです。（マルコ 12:43）' },
  { q: 'イエスさまが でしたちの 足を\nあらったのは なぜ？', c: ['あいして いたから', 'よごれが すきだから', 'めいれいされたから', 'あそびで'], hint: 'さいごまで……。', ex: 'イエスさまは、じぶんの ものを あいして、\nさいごまで あいされた。（ヨハネ 13:1）' },
  { q: 'イエスさまを うらぎった でしは？', c: ['イスカリオテの ユダ', 'ペテロ', 'ヨハネ', 'トマス'], hint: 'お金の ふくろを もって いた。', ex: 'イスカリオテの ユダは、イエスさまを わたそうと\nさいしちょうたちの ところへ いった。（マルコ 14:10）' },
  { q: 'ユダが うけとった お金は？', c: ['ぎんか 30まい', 'きんか 3まい', 'ぎんか 300まい', '1デナリ'], hint: 'さんじゅう……。', ex: 'かれらは ぎんか 30まいを はかって ユダに わたした。\n（マタイ 26:15）' },
  { q: 'イエスさまが いのった\n園の なまえは？', c: ['ゲッセマネ', 'エデン', 'ベツレヘム', 'カナ'], hint: '「あぶらしぼり」と いう いみ。', ex: 'イエスさまは でしたちと いっしょに\nゲッセマネと いう ところに きた。（マタイ 26:36）' },
  { q: 'ペテロは イエスさまを\nなんど「しらない」と 言った？', c: ['3ど', '1ど', '7ど', '10ど'], hint: 'にわとりが なく まえに……。', ex: 'きょう にわとりが なく まえに、あなたは\n3ど わたしを しらないと 言う。（ルカ 22:34）' },
  { q: 'イエスさまの 十字架を\nかわりに せおったのは？', c: ['クレネ人の シモン', 'ペテロ', 'ピラト', 'ヨセフ'], hint: 'いなかから でて きた 人。', ex: 'クレネ人 シモンを つかまえて、十字架を せおわせ、\nイエスさまの うしろから はこばせた。（ルカ 23:26）' },
  { q: '十字架の 上で イエスさまが\nさいごに 言った ことばは？（ヨハネ）', c: ['なしとげられた', 'さようなら', 'たすけて', 'まけた'], hint: 'ぜんぶ おわった、やりとげた。', ex: 'イエスさまは「なしとげられた」と 言われた。\n（ヨハネ 19:30）' },
  { q: '十字架の そばで「この かたは まことに\n神の 子で あった」と 言ったのは？', c: ['ローマの 百人隊長', '大祭司', 'ヘロデ王', 'ピラト'], hint: 'へいたいの たいちょう。', ex: 'まことに この かたは 神の 子で あった。\n（マルコ 15:39）' },
];

/* ---------- いろいろ ---------- */
const tileLooks = { T: 'オリーブの 木だ。', P: 'しゅろの 木だ。', r: 'ごつごつした いわだ。', x: 'さくだ。', w: 'いどだ。', R: 'かたい いわかべだ。', C: 'よこあなの おはかだ。', '~': 'キデロンの 小川だ。', b: 'いしの はしだ。', G: 'りっぱな はしらだ。', X: 'だいだ。', F: 'たきびだ。あたたかい……。', m: 'つるつるの いしだたみだ。' };

/* ========== マップ ========== */
const maps = {};

/* ---------- ベタニヤと オリーブ山 ---------- */
const PALMS = [[6, 2], [6, 6], [7, 13], [6, 20]];
const HIDERS = [[44, 4], [35, 17], [20, 21]];
maps.c5olive = {
  name: 'ベタニヤと オリーブ山', bgm: f => (f.c5_entry ? 'hope' : 'village'), bbg: 'field',
  src: [
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    'WW..T..T..P.^^^^^.....T......^^^^^^....KJK.....^',
    'WW.T..P..T..^^^....HHHH..T....^^^^.....QEQ..T..^',
    'WW..T..T..T.......HHDH...........,,,,,,,,,....^^',
    'WW.T..T..P..T.......,.............,..HHHHHH...^^',
    'WW..T..T..T...xxxxx.,....HHHH.....,..HHHHHH...^^',
    'WW.T..P..T....x.....,....HHDH.....,..HHHDHH...^^',
    'WW..T..T..T...xxxxx.,......,......,....,......^^',
    'WW.T..T..T..T.......,,,,,,,,,,,,,,,,,,,,,,,,,..^',
    'WW..T..P..T..T......,...........,.....,.....,..^',
    'WW.T..T..T..T.......,..HHHH.....,..w..,.HHHH,..^',
    ',,,,,,,,,,,,,,,,,,,,,..HHDH...,,,,,,,,,.HIDH,..^',
    'WW.T..T..T..T......,....,......,.:::.,..,,,,,..^',
    'WW..T..P..T..T.....,....,,,,,,,,.:::.,.........^',
    'WW.T..T..T..T......,...........,.....,.HHHH....^',
    'WW..T..T..T........,..HHHH.....,,,,,,,.HVDH....^',
    'WW.T..T..P..T......,..HYDH.....,.......,,,,....^',
    'WW..T..T..T........,....,......,..yyyy.....T...^',
    'WW.T..T..T..T......,,,,,,,,,,,,,..yyyy..RRRRR..^',
    'WW..T..T..T..T..........T......,........RRCRR..^',
    'WW.T..P..T..T......:::..........,,,,,,,,,,,,,..^',
    'WW..T..T..T..T.....:::.....T..............T....^',
    'WW.T..T..T..T..................................^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
  ],
  tileLooks: Object.assign({}, tileLooks, { W: 'エルサレムの まちの かべだ。' }),
  looks: PALMS.map(([x, y], i) => ({ x, y, run: () => palmLook(i) })).concat([
    { x: 35, y: 10, run: wellLook },
    { x: 42, y: 19, run: () => say(F().c5_tombV ? ['ラザロが ほうむられて いた おはかだ。', 'ページくん「からっぽの おはか……。\nイエスさまは いのちの 王さまなんだね。」'] : ['ラザロが ほうむられて いた よこあなの おはかだ。', 'いまは からっぽ！ いりぐちの まるい いしは\nわきに ころがした ままに なって いる。']) },
  ]),
  enc: { rate: 1 / 13, list: [], zones: [{ x: 2, y: 1, w: 12, h: 22, list: ['c5_fickle', 'c5_profit', 'c5_haughty'] }] },
  warps: [
    { x: 0, y: 11, to: 'jcity', tx: 28, ty: 10, dir: 'left', when: f => f.c5_entry, deny: () => say(F().c5_colt ? 'ページくん「イエスさまと いっしょに 入ろう！\nみちの とちゅうで イエスさまが まって いるよ。」' : 'ページくん「まずは イエスさまの ところへ いこう。」') },
    { x: 40, y: 2, to: 'church' },
    R.door(40, 6, 'c5_simonH', 'hall'),
    R.door(42, 11, 'ol_inn', 'inn'), R.door(41, 15, 'ol_shop', 'shop'), R.door(20, 3, 'ol_home'),
    R.door(27, 6, 'ol_home2'), R.door(25, 11, 'ol_marthaH'), R.door(24, 16, 'ol_bakery'),
  ],
  chests: [
    { x: 3, y: 1, id: 'c5_o1', item: 'unleavened', n: 2 }, { x: 11, y: 12, id: 'c5_o2', item: 'grapejuice', n: 2 }, { x: 46, y: 22, id: 'c5_o3', gold: 300 },
    { x: 26, y: 2, id: 'c5_o4', item: 'olivestaff' }, { x: 2, y: 9, id: 'c5_o5', item: 'antidote', n: 3 }, { x: 30, y: 4, id: 'c5_o6', item: 'almond', n: 3 },
    { x: 45, y: 4, id: 'c5_o7', gold: 220 }, { x: 13, y: 21, id: 'c5_o8', item: 'unleavened', n: 2 },
  ],
  npcs: [
    people('innSign5', 39, 11, 'signInn', ['かんばん「INN ― ベタニヤの やどや」'], { still: true }),
    people('shopSign5', 38, 15, 'signShop', ['かんばん「どうぐや」'], { still: true }),
    { id: 'jesusBe5', x: 41, y: 7, pal: 'jesus', dir: 'down', when: f => !f.c5_anoint, talk: () => say('イエスさま「シモンの 家で しょくじに よばれて いるんだ。\nいっしょに 入ろう、{name}。」\n（マルコ 14:3）') },
    { id: 'jesusCo', x: 41, y: 7, pal: 'jesus', dir: 'down', when: f => f.c5_anoint && !f.c5_colt, talk: () => say('イエスさま「きたにしの ベテパゲの 村に、\nまだ だれも のった ことの ない ろばの 子が\nつないで ある。ほどいて つれて きなさい。」\n（ルカ 19:30）') },
    { id: 'owner', x: 19, y: 7, pal: 'carpenter', dir: 'up', talk: ownerTalk },
    { id: 'colt', x: 17, y: 6, pal: 'donkey', when: f => !f.c5_colt, talk: () => say(F().c5_anoint ? 'ろばの 子「ブルル……。」\nつながれて いる。もちぬしの 人に はなしかけよう。' : 'ろばの 子が つながれて いる。') },
    { id: 'mama', x: 15, y: 6, pal: 'donkey', talk: () => say(F().c5_colt ? ['おかあさん ろば「ヒーン……。」', 'ページくん「子どもが イエスさまの おやくに たって いるよ。\nだいじょうぶ、すぐ かえって くるからね。」'] : ['おかあさん ろば「ヒーン。」\nろばの 子の おかあさんだ。', 'ページくん「『ろばと、その 子が つないで ある』って\nマタイの ふくいんしょに かいて あるよ。」\n（マタイ 21:2）']) },
    { id: 'coltJ', x: 13, y: 10, pal: 'donkey', when: f => f.c5_colt && !f.c5_entry, talk: () => say('ろばの 子は、イエスさまの そばで おとなしく して いる。') },
    { id: 'jesusRd', x: 14, y: 10, pal: 'jesus', dir: 'left', when: f => f.c5_colt && !f.c5_entry, talk: () => say(F().c5_mid1 ? 'イエスさま「さあ、エルサレムへ。」' : 'イエスさま「この 山を こえれば エルサレムだ。\n……みちの さきに、なにか いるね。」') },
    { id: 'mid1', x: 6, y: 11, pal: 'moya-c5_fickleBig', when: f => f.c5_colt && !f.c5_mid1, talk: mid1 },
    { id: 'jesusAfter', x: 2, y: 12, pal: 'jesus', dir: 'left', when: f => f.c5_entry, talk: () => say('イエスさま「まちの 中へ 入ろう。\nまずは 神殿へ いくよ。」') },
    people('palmKid', 32, 14, 'kid', [], { talk: palmKid }),
    people('palmKid2', 33, 16, 'kid', ['こども「おうさまが くるんだって！\nむかえに いかなくちゃ！」'], { wander: 1, when: f => !f.c5_palms }),
    people('martha5', 26, 12, 'martha5', [], { talk: marthaTalk }),
    people('lazarus5', 28, 11, 'lazarus', ['ラザロ「{name}！ ぼくは この とおり、げんきだよ。」', 'ラザロ「でも……ぼくを ころそうと して いる 人が\nいるんだって。イエスさまの ことを しんじる 人が\nふえて こまるからって。」\n（ヨハネ 12:10-11）']),
    people('oldOl', 36, 12, 'old', ['おじいさん「すぎこしの まつりが ちかい。\nせかいじゅうから 人が エルサレムに あつまって おるよ。」', 'おじいさん「むかし、よげんしゃ ゼカリヤが 言った。\n『見よ、あなたの 王が ろばの 子に のって こられる』と。」\n（ゼカリヤ 9:9）']),
    people('travOl', 12, 7, 'trav', ['たびびと「ここは オリーブ山。エルサレムが\nよく 見える だろう？」', 'たびびと「すぎこしの まつりの 日には、\nこの 山を こえて おおぜいが のぼって くるんだ。」']),
    // ホサナの うた（クイズ）
    people('singT', 34, 12, 'teacher', [], { dir: 'down', talk: singTalk }),
    people('singK1', 33, 13, 'kid', ['こども「ホサナ、ホサナ……♪\nつぎ、なんだっけ？」'], { dir: 'up' }),
    people('singK2', 35, 13, 'kid', ['こども「せんせいの クイズ、むずかしいんだよ！」'], { dir: 'up' }),
    // かくれんぼ
    people('hideBoss', 29, 7, 'kid', [], { talk: hideTalk }),
    ...HIDERS.map(([x, y], i) => people('hider' + i, x, y, 'kid', [], { talk: () => hiderFound(i), when: f => f.c5_hideQ && !f['c5_hide' + i] })),
    // ラザロを 見に きた 人たち（ヨハネ 12:9）
    people('tombV1', 41, 20, 'trav', [], { dir: 'up', talk: async () => { set('c5_tombV'); await say(['たびびと「ここが、ラザロさんが 4日も ほうむられて いた\nおはかですか……！」', 'たびびと「イエスさまが『ラザロ、出て きなさい』と\n言ったら、ほんとうに 出て きたんですって！」', 'たびびと「わたしたちは、イエスさまだけで なく\nラザロさんも 見たくて きたんです。」\n（ヨハネ 12:9）']); } }),
    people('tombV2', 44, 20, 'woman', ['おばさん「おおぜいの 人が、ラザロさんの ことを きいて\nイエスさまを しんじるように なったのよ。」\n（ヨハネ 12:11）'], { dir: 'up' }),
    // こうゆの しょうにん
    people('nardMan', 46, 9, 'merchant', ['しょうにん「ナルドの こうゆ、いかが？\nはるか とおい 東の 国の 山で とれる くさから\nつくるんだ。」', 'しょうにん「この ちいさな つぼ 1つで、300デナリ！\nはたらく 人の 1年ぶんの おきゅうりょうさ。」', 'しょうにん「さっき マリアさんが、うちで いちばん\nいい つぼを えらんで いったよ。」'], { when: f => !f.c5_anoint }),
    people('nardMan2', 46, 9, 'merchant', ['しょうにん「マリアさんが あの こうゆを ぜんぶ\nイエスさまに ぬったんだって？」', 'しょうにん「……ふしぎだね。もったいない どころか、\nなんだか むねが あつく なるよ。」'], { when: f => f.c5_anoint }),
    people('oliveMan', 8, 18, 'shepherd2', ['オリーブばたけの 人「この 山は オリーブの 木で いっぱいさ。」', 'オリーブばたけの 人「ふもとの『ゲッセマネ』は\n『あぶらしぼり』と いう いみ。オリーブの みを\nぎゅうっと しぼって、あぶらを とるんだ。」']),
  ],
  onEnter: async () => {
    const f = F();
    if (f.c5_mid1 && !f.c5_entry) return entryEvent();
  },
};
// マルタの しょくじ会の じゅんび（みずと パン）
async function marthaTalk() {
  const f = F();
  if (f.c5_mDone) return say(f.c5_anoint ? ['マルタ「マリアったら、あんなに たかい こうゆを……。\nでも、イエスさまは よろこんで くださったわね。」', 'マルタ「わたしも わたしに できる ことで、\nイエスさまに おつかえ するわ。」'] : ['マルタ「じゅんび ばっちりよ！ ありがとう！\nさあ、シモンさんの 家へ どうぞ。」']);
  if (f.c5_mQ) {
    const w = hasItem('c5water'), b = hasItem('c5bread');
    if (w && b) {
      takeItem('c5water'); takeItem('c5bread'); set('c5_mDone'); give('unleavened', 3); giveGold(120); sfx.fanfare();
      return say(['マルタ「みずがめと パン！ たすかったわ！」', 'マルタ「これ、おれいよ。たねなしパンを どうぞ。」\n（120デナリと たねなしパンを 3こ もらった！）', 'ページくん「マルタさんは まえも、イエスさまの ために\nいっしょうけんめい はたらいて いたね。」\n（ルカ 10:40）']);
    }
    return say(`マルタ「${w ? '' : 'いどの みずと、'}${b ? '' : 'パンやさんの パンを '}おねがいね！」`);
  }
  set('c5_mQ');
  await say(['マルタ「ラザロが 生きかえった おいわいに、\nシモンさんの 家で しょくじ会を するの！」', 'マルタ「でも、てが たりないの！\nひろばの いどで みずを くんで、\nパンやさんで パンを もらって きて くれない？」', 'ページくん「いどは ひろばの まんなか、\nパンやは みなみの ほうだね！」']);
}
async function wellLook() {
  const f = F();
  if (f.c5_mQ && !f.c5_mDone && !hasItem('c5water')) {
    give('c5water'); sfx.item();
    return say(['いどから みずを くみあげた。', 'みずがめ いっぱいの みずを てに いれた！']);
  }
  return say(['いどを のぞいた。ひんやり して いる。', 'ページくん「この 村で みんなが つかう だいじな いどだね。」']);
}
// ホサナの うた（クイズ）
const SING_Q = [
  { q: 'せんせい「だい1もん！\n『ホサナ！ ○○○の 子に ホサナ！』」\n（マタイ 21:9）', c: ['ダビデ', 'モーセ', 'ノア'] },
  { q: 'せんせい「だい2もん！\n『ホサナ』って どんな いみ？」', c: ['どうか すくって ください', 'おなかが すいた', 'さようなら'] },
  { q: 'せんせい「だい3もん！\nまことの 王さまは なにに のって くる？」\n（ゼカリヤ 9:9）', c: ['ろばの 子', 'りっぱな 白い うま', 'おおきな らくだ'] },
];
async function singTalk() {
  const f = F();
  if (f.c5_sing) return say(['せんせい「みんなで れんしゅう した うた、\n王さまが きたら いっしょに うたいましょうね！」', 'こどもたち「ホサナ！ ホサナ！ ♪」']);
  await say(['せんせい「わたしは この 村の こどもたちに\nうたを おしえて いるの。」', 'せんせい「まつりの 王さまを むかえる うたよ。\nあなたも クイズに こたえられるかしら？」'], true);
  for (const s of SING_Q) {
    await say(s.q, true);
    const order = [0, 1, 2].sort(() => Math.random() - .5);
    const c = await choose(order.map(i => s.c[i])); hide();
    if (order[c] !== 0) return say(['せんせい「ざんねん！ ちがうわ。」', 'せんせい「また いつでも ちょうせん してね。\nこどもたちと いっしょに おぼえましょう！」']);
    sfx.ok && sfx.ok();
  }
  set('c5_sing'); give('grapejuice', 3); giveGold(160); sfx.fanfare();
  await say(['せんせい「ぜんもん せいかい！ すばらしいわ！」', 'こどもたち「すごーい！」', 'せんせい「おれいに これを どうぞ。」\n（160デナリと ぶどうの しるを 3こ もらった！）', 'せんせい「『ホサナ』は『どうか すくって ください』。\nみんな、すくい主を まって いるのよ。」']);
}
// かくれんぼ
async function hideTalk() {
  const f = F(), n = count(f, HIDERS.map((_, i) => 'c5_hide' + i));
  if (f.c5_hideDone) return say('こども「また かくれんぼ しようね！\nこんどは ぼくが かくれる ばん！」');
  if (f.c5_hideQ && n >= 3) {
    set('c5_hideDone'); give('pomegranate', 2); giveGold(200); sfx.fanfare();
    return say(['こども「ぜんいん みつけたの！？ すごい！」', 'こども「おれいに、これ あげる！」\n（200デナリと ざくろを 2こ もらった！）', 'ページくん「ひとりも のこさず みつけたね。\nイエスさまも、まいごの ひとりを さがしだして\nくださる かただよ。」\n（ルカ 19:10）']);
  }
  if (f.c5_hideQ) return say(`こども「あと ${3 - n}人！ 村の どこかに かくれて いるよ！」`);
  set('c5_hideQ');
  await say(['こども「ねえ、かくれんぼ しよう！\nともだちが 3人 かくれて いるんだ。」', 'こども「ぼく、どうしても みつけられないの。\nいっしょに さがして くれる？」', 'ページくん「村は ひろいよ。きたの ほうや、むぎばたけ、\nみなみの はなばたけも さがして みよう！」']);
}
async function hiderFound(i) {
  set('c5_hide' + i); sfx.item();
  const n = count(F(), HIDERS.map((_, k) => 'c5_hide' + k));
  await say([['こども「あっ！ みつかっちゃった！」', 'こども「しーっ、ここなら ぜったい みつからないと\nおもったのに！」', 'こども「はなの においが して いい ばしょでしょ？\n……みつかっちゃったけど。」'][i], `ともだちを みつけた！（${n}/3）`].concat(n >= 3 ? ['ページくん「ぜんいん みつけたよ！\nかくれんぼの 子に しらせよう！」'] : []));
}
async function palmLook(i) {
  const f = F();
  if (!f.c5_palmQ || f.c5_palms) return say('しゅろの 木だ。たかい ところで えだが ゆれて いる。');
  if (f['c5_palm' + i]) return say('もう えだを もらった 木だ。');
  set('c5_palm' + i); give('c5palm'); sfx.item();
  const n = count(F(), PALMS.map((_, k) => 'c5_palm' + k));
  await say([`しゅろの えだを 1本 とった！（${Math.min(3, n)}/3）`].concat(n >= 3 ? ['ページくん「3本 あつまったよ！ こどもに もって いこう！」'] : []));
}
async function palmKid() {
  const f = F();
  if (f.c5_palms) return say('こども「ホサナ！ ホサナ！\nえだを ふる れんしゅう ちゅう！」');
  const n = count(f, PALMS.map((_, k) => 'c5_palm' + k));
  if (f.c5_palmQ && n >= 3) {
    for (let k = 0; k < 4; k++) takeItem('c5palm');
    set('c5_palms'); give('grapejuice', 2); giveGold(150); sfx.fanfare();
    return say(['こども「わあ！ しゅろの えだだ！\nこれで おうさまを むかえられる！」', 'こども「ありがとう！ これ、おかあさんから。」\n（150デナリと ぶどうの しるを 2こ もらった！）', 'ページくん「しゅろの えだは、かった 王さまを\nむかえる ときに ふるんだよ。」']);
  }
  if (f.c5_palmQ) return say(`こども「しゅろの えだ、あと ${3 - n}本！\nオリーブ山の しゅろの 木から とって きて！」`);
  set('c5_palmQ');
  return say(['こども「ねえねえ、しってる？ おうさまが\nエルサレムに くるんだって！」', 'こども「しゅろの えだを ふって むかえたいんだ。\nでも、ぼくの せじゃ とどかないの。」', 'こども「オリーブ山の しゅろの 木から、\n3本 とって きて くれない？」', 'ページくん「にしの 山に しゅろの 木が いくつか あったよ！」']);
}
async function ownerTalk() {
  const f = F();
  if (f.c5_colt) return say('もちぬし「主の おやくに たてるなんて、\nこんな うれしい ことは ないよ。」');
  if (!f.c5_anoint) return say('もちぬし「この ろばの 子は、まだ だれも\nのった ことが ないんだ。」');
  await say(['{name}は ろばの 子の つなを ほどきはじめた。', 'もちぬし「おいおい！ なぜ その ろばの 子を\nほどくんだい？」\n（ルカ 19:33）'], true);
  const c = await choose(['「主が お入り用なのです」', '「ちょっと かりるだけ」', '「……なんとなく」']); hide();
  if (c !== 0) return say(['もちぬし「かってに もって いかれちゃ こまるよ！」', 'ページくん「イエスさまは、なんて 言えばいいって\n言ってたっけ……？」']);
  set('c5_colt'); sfx.item();
  await say([
    '{name}「主が お入り用なのです。」\n（ルカ 19:34）',
    'もちぬし「……主が？ そうか、そうか！\nどうぞ つれて いって おくれ！」',
    '{name}は ろばの 子を イエスさまの ところへ つれて いった。',
    'ページくん「イエスさまは オリーブ山の みちで まって いるよ。\nにしへ いこう！」',
  ]);
}
async function mid1() {
  await say([
    'みちの まんなかに、2本の つのを もつ\n大きな けものが たちはだかった！',
    '？？？「ホサナ、ホサナ……ククク。きょうは ホサナと さけんでも、\n人の 心は すぐに かわる……。」',
    '？？？「わしは うわべの 大モヤモヤ。\nくちだけ いい ことを 言って、心は べつの ところに ある。」',
    'ページくん「うわべだけの きもちだ！\n神さまは 心の 中を 見て くださるんだ！」',
  ]);
  const r = await battle('c5_fickleBig', { intro: 'うわべの 大モヤモヤが おそいかかって きた！' });
  if (r !== 'win') return;
  set('c5_mid1');
  await entryEvent();
}
async function entryEvent() {
  G.bgmLock = true; stopBgm(.6);
  await say(['イエスさまは ろばの 子に のられた。', 'すると、まちの ほうから おおぜいの 人が\nしゅろの えだを もって でて きた！\n（ヨハネ 12:13）']);
  G.c5entry = 0;
  await R.bigArt('jesus', 'ホサナ！');
  await cut(drawEntryArt);
  playBgm('hope');
  await R.animate(4, t => { G.c5entry = t * .6; });
  await say([
    '人びと「ホサナ！ 主の 名に よって こられる かたに、\nしゅくふくが ありますように！」\n（マタイ 21:9）',
    'ある 人は じぶんの うわぎを みちに しき、\nある 人は 木の えだを きって みちに しいた。\n（マタイ 21:8）',
  ].concat(F().c5_palms ? ['しゅろの えだを もった こどもたちも、\nいっしょうけんめい えだを ふって いる！'] : []));
  await R.animate(3, t => { G.c5entry = .6 + t * .4; });
  await say([
    'パリサイ人「先生、あなたの でしたちを しかって ください！」',
    'イエスさま「もし この 人たちが だまれば、\nいしが さけびます。」\n（ルカ 19:40）',
  ]);
  await learnVerse(V.hosanna);
  await endCut();
  G.c5entry = 0;
  set('c5_entry');
  stopBgm(.6);
  await say([
    'まちが 見える ところに きた とき、\nイエスさまは エルサレムの ために なかれた。\n（ルカ 19:41）',
    'イエスさま「もし きょう、おまえも へいわの みちを\nしって いたら……。」\n（ルカ 19:42）',
    'ページくん「イエスさま……どうして なくの……？\nみんな、こんなに よろこんで いるのに。」',
    'ペテロ「……。」',
    'イエスさま「さあ、まちへ 入ろう。神殿へ いくよ。」',
  ]);
  G.bgmLock = false; playBgm('hope');
}
maps.c5_simonH = R.makeRoom('hall', { id: 'c5_simonH', name: 'シモンの 家', bgm: 'village', ret: { map: 'c5olive', x: 40, y: 7 },
  npcs: [
    { id: 'jesusS', x: 5, y: 2, pal: 'jesus', dir: 'down', when: f => !f.c5_anoint, talk: anointEvent },
    people('simonL', 3, 2, 'simonL', ['シモン「ようこそ、ようこそ。わたしは まえに\nおもい ひふの びょうきだったのを、\nイエスさまに なおして いただいたのです。」']),
    people('lazS', 7, 2, 'lazarus', ['ラザロ「イエスさまと おなじ テーブルで\nしょくじが できるなんて……。」'], { when: f => !f.c5_anoint }),
    people('maryS', 5, 5, 'maryB5', ['マリア「……。」\nマリアは ちいさな つぼを だいじそうに かかえて いる。'], { when: f => !f.c5_anoint }),
    people('judasS', 2, 5, 'd_judas', ['ユダ「……。」'], { when: f => !f.c5_anoint }),
    people('maryS2', 6, 5, 'maryB5', ['マリア「イエスさまの ために、わたしが できる\nいちばんの ことを したかったの。」'], { when: f => f.c5_anoint }),
  ] });
async function anointEvent() {
  G.bgmLock = true; stopBgm(.6);
  await say(['しょくじが はじまった。マルタは きゅうじを して いた。\n（ヨハネ 12:2）', 'そのとき、マリアが ちいさな つぼを もって\nイエスさまの そばに きた。']);
  G.c5oil = 0; G.c5oilJ = 0; G.c5oilK = 0;
  await cut(drawAnointArt);
  playBgm('sorrow');
  await R.animate(3.5, t => { G.c5oil = t * .75; });
  await say([
    'マリアは、たいへん たかい ナルドの こうゆを\nイエスさまの 足に ぬり、じぶんの かみで ぬぐった。',
  ]);
  await R.animate(3, t => { G.c5oil = .75 + t * .25; });
  await say(['家は こうゆの かおりで いっぱいに なった。\n（ヨハネ 12:3）']);
  await R.animate(2.2, t => { G.c5oilJ = t; });
  await say([
    'ユダ「なぜ この こうゆを 300デナリで うって、\nまずしい 人たちに あげなかったのか。」\n（ヨハネ 12:5）',
    'ページくん「300デナリ……！ 1年ぶんの おきゅうりょうだ……。」',
  ]);
  await R.animate(2.2, t => { G.c5oilK = t; });
  await say([
    'イエスさま「この 人の するままに させて おきなさい。\nわたしの ほうむりの 日の ために、\nそれを とって おいたのです。」\n（ヨハネ 12:7）',
    'イエスさま「この 人は、できる かぎりの ことを したのです。」\n（マルコ 14:8）',
  ]);
  await endCut();
  G.c5oil = 0; G.c5oilJ = 0; G.c5oilK = 0;
  set('c5_anoint');
  await say([
    'ユダは、くちびるを かみしめて へやを でて いった……。',
    'ページくん「ほうむり……？ イエスさまは なにを\n言って いるんだろう……。」',
    'イエスさま「{name}、あしたは エルサレムに 入る。」',
    'イエスさま「むこうの 村に いきなさい。\nまだ だれも のった ことの ない ろばの 子が\nつないで ある。ほどいて つれて きなさい。」\n（ルカ 19:30）',
    'イエスさま「もし『なぜ ほどくのか』と きかれたら、\n『主が お入り用なのです』と 言いなさい。」\n（ルカ 19:31）',
    'ページくん「きたにしの ベテパゲ村の、さくの ところだね！」',
  ]);
  G.bgmLock = false; playBgm('village');
}
maps.ol_inn = R.makeRoom('inn', { id: 'ol_inn', name: 'ベタニヤの やどや', bgm: 'village', ret: { map: 'c5olive', x: 42, y: 12 },
  keeper: { pal: 'inn', talk: () => inn(22, { text: 'やどや「INNへ ようこそ。ひとばん 22デナリ。\nすぎこしの まつりで エルサレムは いっぱいだから、\nみんな ここに とまるのさ。」' }) } });
maps.ol_shop = R.makeRoom('shop', { id: 'ol_shop', name: 'ベタニヤの どうぐや', bgm: 'village', ret: { map: 'c5olive', x: 41, y: 16 },
  keeper: { pal: 'merchant', talk: () => shop(['bread', 'driedfish', 'pomegranate', 'unleavened', 'almond', 'grapejuice', 'antidote', 'bookmark', 'olivestaff', 'woolcloak'], { greet: 'どうぐや「まつりの まえだから、たねなしパンが あるよ！」' }) } });
maps.ol_home = R.makeRoom('home', { id: 'ol_home', name: 'ベテパゲの 家', bgm: 'village', ret: { map: 'c5olive', x: 20, y: 4 },
  chests: [{ x: 7, y: 1, id: 'c5_oh', item: 'pomegranate', n: 2 }],
  npcs: [people('olWife', 2, 3, 'woman', ['おくさん「うちの ろばの 子、げんきに して いるかしら。\nだれも のった ことが ないのに、だいじょうぶかしら。」'])] });
maps.ol_home2 = R.makeRoom('home', { id: 'ol_home2', name: 'ベテパゲの こどもの 家', bgm: 'village', ret: { map: 'c5olive', x: 27, y: 7 },
  chests: [{ x: 7, y: 1, id: 'c5_oh2', item: 'grapejuice', n: 1 }],
  npcs: [people('hideMom', 2, 3, 'woman2', f => f.c5_hideDone ? ['おかあさん「かくれんぼ、ぜんいん みつけて くれたんですって？\nあの子、とっても よろこんで いたわ。」'] : ['おかあさん「うちの 子は かくれんぼが だいすきなの。\nあそんで あげて くれる？」'])] });
maps.ol_marthaH = R.makeRoom('home', { id: 'ol_marthaH', name: 'マルタと マリアと ラザロの 家', bgm: 'village', ret: { map: 'c5olive', x: 25, y: 12 },
  chests: [{ x: 7, y: 1, id: 'c5_mh', item: 'unleavened', n: 1 }, { x: 7, y: 4, id: 'c5_mh2', gold: 150 }],
  looks: [{ x: 3, y: 1, run: () => say(['きれいに たたまれた あまの ぬのが ある。', 'ページくん「ラザロさんが まかれて いた ぬのかな……。\nもう ひつようないね！」']) }],
  npcs: [people('mhGuest', 2, 3, 'old', ['きんじょの おばあさん「この 家では まえに、\nマリアが イエスさまの 足もとに すわって\nおはなしを きいて いたのよ。」\n（ルカ 10:39）', 'きんじょの おばあさん「マルタは いそがしくて\nぷんぷん して いたけどね。ふふふ。」'])] });
maps.ol_bakery = R.makeRoom('home', { id: 'ol_bakery', name: 'ベタニヤの パンや', bgm: 'village', ret: { map: 'c5olive', x: 24, y: 17 },
  chests: [{ x: 7, y: 1, id: 'c5_bk', item: 'bread', n: 3 }],
  npcs: [people('baker5', 3, 2, 'baker', [], { talk: async () => {
    const f = F();
    if (f.c5_mQ && !f.c5_mDone && !hasItem('c5bread')) { give('c5bread'); sfx.item(); return say(['パンや「マルタさんの おつかいだね！\nやきたてを もって いきな！」', 'やきたての パンを てに いれた！']); }
    return say(['パンや「すぎこしの まつりの あいだは、\nパンだねを 入れない『たねなしパン』を たべるんだ。」', 'パンや「むかし、エジプトを いそいで でた ときの\nことを わすれない ためさ。」\n（出エジプト 12:39）']);
  } })] });

/* ---------- エルサレムの 町 ---------- */
maps.jcity = {
  name: 'エルサレムの 町', bgm: f => (f.c5_supper && !f.c5_verdict ? 'night' : f.c5_verdict ? 'sorrow' : 'town'), bbg: 'temple', houseBase: 'c', fill: 'W',
  dark: f => (f.c5_supper && !f.c5_denial ? .55 : f.c5_verdict ? .25 : 0),
  src: [
    'WWWWWWWWWWWWWWccWWWWWWWWWWWWWW',
    'WccccccccccccccccccccccccccccW',
    'Wc.HHHH..HHHH.cc.....KJK....cW',
    'Wc.HIDH..HVDH.cc.....QEQ....cW',
    'WccccccccccccccccccccccccccccW',
    'Wc..T......c..cc..T.......T.cW',
    'Wc.HHHHH...c..cc...HHHHHH...cW',
    'Wc.HHHDH...c..cc...HHHHDH...cW',
    'WccccccccccccccccccccccccccccW',
    'Wc.....T......cc....w.......cW',
    'Wc............ccc...,.......cc',
    'WccccccccccccccccccccccccccccW',
    'Wc.HHHHHH.....cc...HHHHHH...cW',
    'Wc.HHHHHH.....cc...HHHHHH...cW',
    'Wc.HHDHHH.....cc...HHHDHH...cW',
    'WccccccccccccccccccccccccccccW',
    'Wc..T....T....cc....T....T..cW',
    'Wc.HHHH.......cc.......HHHH.cW',
    'Wc.HHDH.......cc.......HHDH.cc',
    'WccccccccccccccccccccccccccccW',
    'Wc............cc............cW',
    'WWWWWWWWWWWWWWWWWWWWWWWWWWWWWW',
  ],
  tileLooks: Object.assign({}, tileLooks, { W: 'エルサレムの まちの かべだ。' }),
  warps: [
    { x: 14, y: 0, to: 'c5temple', tx: 12, ty: 14, dir: 'up', when: f => !f.c5_supper, deny: deny('神殿の 門は しまって いる。') },
    { x: 15, y: 0, to: 'c5temple', tx: 13, ty: 14, dir: 'up', when: f => !f.c5_supper, deny: deny('神殿の 門は しまって いる。') },
    { x: 29, y: 10, to: 'c5olive', tx: 1, ty: 11, dir: 'right' },
    { x: 29, y: 18, to: 'kidron', tx: 6, ty: 14, dir: 'up', when: f => f.c5_supper, deny: deny('ページくん「この 門は キデロンの たにへの みちだよ。」') },
    { x: 22, y: 3, to: 'church' },
    R.door(5, 3, 'jc_inn', 'inn'), R.door(11, 3, 'jc_shop', 'shop'), R.door(6, 7, 'jc_homeA'), R.door(23, 7, 'jc_homeB'),
    Object.assign(R.door(5, 14, 'c5_upper', 'hall'), { when: f => f.c5_prep && !f.c5_supper, deny: () => say(F().c5_supper ? '大広間の 家だ。もう あかりは きえて いる。' : '大きな 家だ。2かいに ひろい へやが あるらしい。') }),
    { x: 22, y: 14, to: 'c5court', tx: 11, ty: 14, dir: 'up', when: f => f.c5_arrest, deny: deny('大祭司 カヤパの やしきだ。門番が いて 入れない。') },
    R.door(5, 18, 'jc_homeC'),
  ],
  chests: [{ x: 2, y: 20, id: 'c5_j1', item: 'unleavened', n: 2 }, { x: 27, y: 20, id: 'c5_j2', gold: 350 }, { x: 27, y: 5, id: 'c5_j3', item: 'grapejuice', n: 2 }, { x: 2, y: 9, id: 'c5_j4', item: 'woolcloak' }],
  npcs: [
    people('innSignJ', 7, 3, 'signInn', ['かんばん「INN ― 都の やどや」'], { still: true }),
    people('shopSignJ', 13, 3, 'signShop', ['かんばん「どうぐや ― 都いちばん！」'], { still: true }),
    { id: 'jesusJ1', x: 14, y: 2, pal: 'jesus', dir: 'down', when: f => !f.c5_cleanse, talk: () => say('イエスさま「神殿へ 入ろう。\n……わたしの 父の 家だ。」') },
    { id: 'jarman', x: 20, y: 10, pal: 'jarman', dir: 'down', when: f => !f.c5_prep, talk: jarTalk },
    { id: 'jarAfter', x: 6, y: 15, pal: 'jarman', dir: 'down', when: f => f.c5_prep && !f.c5_supper, talk: () => say('水がめの 人「2かいの 大広間は、もう ととのって いますよ。\nどうぞ 中へ。」') },
    { id: 'peterJ', x: 13, y: 10, pal: 'd_peter', dir: 'right', when: f => f.c5_prepQ && !f.c5_prep, talk: () => say('ペテロ「水がめを はこんで いる 男の人……。\nふつうは 女の人の しごと だから、すぐに わかるはず！」') },
    { id: 'jesusGate', x: 28, y: 17, pal: 'jesus', dir: 'right', when: f => f.c5_supper && !f.c5_valley, talk: () => say('イエスさま「オリーブ山へ いこう。\nいつも いのる あの 園へ。」\n（ルカ 22:39）') },
    people('cityKid', 17, 5, 'kid', f => f.c5_verdict ? ['こども「……イエスさま、どこへ つれて いかれるの？\nぼく、ホサナって さけんだのに……。」'] : ['こども「ろばに のった おうさまを 見た？\nぼく、えだを ふったんだ！」'], { wander: 1 }),
    people('merchantJ', 8, 9, 'merchant', ['しょうにん「すぎこしの まつりには、ひつじが\nたくさん うれるんだ。」', 'しょうにん「むかし エジプトで、ひつじの ちを\nいえの いりぐちに ぬった 家は、すくわれたんだよ。」\n（出エジプト記 12:13）']),
    people('pilgrimJ', 24, 9, 'crowd', f => f.c5_verdict ? ['じゅんれいの 人「みんなが『十字架に つけろ』と\nさけんで いた……。わたしも つい いっしょに……。」'] : ['じゅんれいの 人「とおくの 国から まつりに きたんだ。\nイエスさまと いう かたに あいたくて。」\n（ヨハネ 12:21）'], { wander: 1 }),
    people('soldierJ', 26, 15, 'roman', ['ローマの へいたい「まつりの あいだは、\nさわぎが おきない ように 見はって いるのだ。」'], { when: f => !f.c5_arrest }),
    people('gateKeepJ', 23, 15, 'guard', f => f.c5_arrest ? ['門番「……ああ、さっき つれて こられた 人の\nなかまか？ ……とおりな。」'] : ['門番「ここは 大祭司 カヤパさまの やしきだ。」']),
    people('womanJ', 10, 16, 'woman2', ['女の人「すぎこしの しょくじでは、ひつじと\nたねなしパンと にがい 草を たべるのよ。」', '女の人「エジプトから いそいで にげだした ことを\nわすれない ためにね。」']),
  ],
};
async function jarTalk() {
  const f = F();
  if (!f.c5_prepQ) return say('水がめを かついだ 男の人が、いどの そばで\nひと やすみ して いる。');
  set('c5_prep'); sfx.ok();
  await say([
    '水がめを かついだ 男の人だ！',
    'ペテロ「（この 人だ！）」',
    '{name}「先生が『わたしが でしたちと いっしょに\nすぎこしの しょくじを する へやは どこか』と\n言って います。」\n（ルカ 22:11）',
    '水がめの 人「……ああ！ おまちして いました。\nこちらへ どうぞ。2かいに ひろい へやが あります。」',
    '水がめの 人は、町の 南西の 大きな 家へ\nあるいて いった。',
    'ページくん「イエスさまが 言った とおりだ！\n町の 南西の 大きな 家だよ！」',
  ]);
}
maps.jc_inn = R.makeRoom('inn', { id: 'jc_inn', name: '都の やどや', bgm: 'town', ret: { map: 'jcity', x: 5, y: 4 },
  keeper: { pal: 'inn', talk: () => inn(24, { text: 'やどや「INNへ ようこそ。ひとばん 24デナリ。\nまつりの あいだは どこも まんいんさ。\n……でも、あんたの へやは あるよ。」' }) } });
maps.jc_shop = R.makeRoom('shop', { id: 'jc_shop', name: '都の どうぐや', bgm: 'town', ret: { map: 'jcity', x: 11, y: 4 },
  keeper: { pal: 'merchant', talk: () => shop(['bread', 'driedfish', 'pomegranate', 'unleavened', 'almond', 'grapejuice', 'honey', 'oil', 'antidote', 'bookmark', 'palmstaff', 'linenwhite'], { greet: 'どうぐや「都いちばんの みせへ ようこそ！」' }) } });
maps.jc_homeA = R.makeRoom('home', { id: 'jc_homeA', name: 'パンやの 家', bgm: 'town', ret: { map: 'jcity', x: 6, y: 8 },
  chests: [{ x: 7, y: 1, id: 'c5_ja', item: 'unleavened', n: 3 }],
  npcs: [people('bakerJ', 2, 3, 'carpenter', ['パンや「すぎこしの まえに、家じゅうの パンだねを\nすっかり すてて そうじ するんだ。」', 'パンや「イエスさまは『パリサイ人の パンだねに\n気を つけなさい』って 言ったそうだね。\nうわべだけの 心の ことさ。」\n（ルカ 12:1）'])] });
maps.jc_homeB = R.makeRoom('home', { id: 'jc_homeB', name: 'ニコデモの 家', bgm: 'town', ret: { map: 'jcity', x: 23, y: 8 },
  npcs: [people('nicodemus', 2, 3, 'teacher', f => f.c5_cross ? ['ニコデモ「わたしも……あの かたを ほうむる\nおてつだいを した。」', 'ニコデモ「あの かたは 言った。『人の 子も\n上げられなければ ならない』と。こういう ことだったのか。」\n（ヨハネ 3:14）'] : ['ニコデモ「わたしは ニコデモ。ユダヤの ぎいんだ。」', 'ニコデモ「むかし よるに こっそり イエスさまを たずねた。\n『あたらしく うまれなければ ならない』と 言われたよ。」\n（ヨハネ 3:3）'])] });
maps.jc_homeC = R.makeRoom('home', { id: 'jc_homeC', name: 'マルコの 家', bgm: 'town', ret: { map: 'jcity', x: 5, y: 19 },
  chests: [{ x: 7, y: 1, id: 'c5_jc', item: 'oil' }],
  npcs: [people('markBoy', 2, 3, 'kid', f => f.c5_arrest ? ['マルコ「ぼく、ゆうべ こっそり ついて いったんだ。\nでも、つかまりそうに なって、ぬのを すてて\nにげて きちゃった……。」\n（マルコ 14:51-52）'] : ['しょうねん「ぼくは ヨハネ・マルコ。\nイエスさまの おはなしを ぜんぶ おぼえて、\nいつか 本に かくのが ゆめなんだ！」'])] });

/* ---------- 神殿の 外庭 ---------- */
maps.c5temple = {
  name: '神殿の 外庭', bgm: 'temple', bbg: 'temple', fill: 'W', houseBase: 'c',
  src: [
    'WWWWWWWWWWWWWWWWWWWWWWWWWW',
    'WmmmmmmmmmmmmmmmmmmmmmmmmW',
    'WmGmmmmGmmmmmmmmmmGmmmmGmW',
    'WmmmmmmmmmmmmmmmmmmmmmmmmW',
    'WccccccccccccccccccccccccW',
    'WcXXXcccXXXccccccXXXcccXcW',
    'WccccccccccccccccccccccccW',
    'WcGcccccGcccccccccGccccGcW',
    'WccccccccccccccccccccccccW',
    'WcXXXccccccccccccccccXXXcW',
    'WccccccccccccccccccccccccW',
    'WcGcccccGcccccccccGccccGcW',
    'WccccccccccccccccccccccccW',
    'WccccccccccccccccccccccccW',
    'WccccccccccccccccccccccccW',
    'WWWWWWWWWWWWccWWWWWWWWWWWW',
  ],
  tileLooks: Object.assign({}, tileLooks, { X: 'しょうにんの だいだ。はとや お金が ならんで いる。' }),
  looks: [{ x: 13, y: 1, run: offerBox }, { x: 12, y: 1, run: offerBox }],
  warps: [
    { x: 12, y: 15, to: 'jcity', tx: 14, ty: 1, dir: 'down' },
    { x: 13, y: 15, to: 'jcity', tx: 15, ty: 1, dir: 'down' },
  ],
  npcs: [
    { id: 'jesusT', x: 12, y: 8, pal: 'jesus', dir: 'up', when: f => !f.c5_cleanse, talk: cleanseEvent },
    ...[[3, 6], [9, 6], [18, 6], [22, 10], [4, 10]].map(([x, y], i) => people('seller' + i, x, y, 'merchant', [['しょうにん「はとは いかが！ ささげものの はとだよ！\nたかい？ ここでしか かえないんだから しかたないね！」'], ['りょうがえや「りょうがえ、りょうがえ！ がいこくの お金は\n神殿では つかえないよ！ てすうりょうは たっぷり いただくがね！」'], ['しょうにん「ひつじ、ひつじ！ きずの ない ひつじだよ！」'], ['しょうにん「いのり？ そんな ことより、かいもの かいもの！」'], ['りょうがえや「ひひひ、まつりは もうかるねえ！」']][i], { when: f => !f.c5_cleanse })),
    ...[[6, 4], [10, 12], [20, 12], [16, 4]].map(([x, y], i) => ({ id: 'tdove' + i, x, y, pal: 'dove', wander: 2, when: f => !f.c5_cleanse, talk: () => say('はと「クルックー。」\nかごから にげだした はとだ。') })),
    { id: 'jesusT2', x: 13, y: 3, pal: 'jesus', dir: 'down', when: f => f.c5_cleanse && !f.c5_prepQ, talk: templeTeach },
    { id: 'pharisee', x: 16, y: 5, pal: 'pharisee', dir: 'left', when: f => f.c5_cleanse && !f.c5_tax, talk: taxEvent },
    people('pharisee2', 16, 5, 'pharisee', ['パリサイ人「……ぐぬぬ。なにも 言いかえせなかった。」'], { dir: 'left', when: f => f.c5_tax }),
    { id: 'widow', x: 10, y: 2, pal: 'widow', dir: 'up', when: f => f.c5_cleanse && !f.c5_widow, talk: widowTalk },
    people('widow2', 10, 3, 'widow', ['やもめ「神さまは、いつも わたしの ことを\n見て いて くださるのよ。」'], { when: f => f.c5_widow }),
    people('richman', 15, 2, 'ruler', ['お金もち「ほれ、きんか 10まいだ！\nみんな 見て いるかな？ ほっほっほ。」'], { dir: 'up', when: f => f.c5_cleanse }),
    ...[[5, 12], [7, 13], [9, 12]].map(([x, y], i) => people('tkid' + i, x, y, 'kid', [
      ['こども「ホサナ！ ダビデの 子に ホサナ！」\n（マタイ 21:15）'],
      ['こども「ホサナ！ ホサナ！」'],
      ['こども「イエスさまが ぼくの 足を なおして くれたんだ！\nほら、こんなに はしれるよ！」\n（マタイ 21:14）'],
    ][i], { wander: 1, when: f => f.c5_cleanse })),
    people('blindT', 21, 8, 'trav', ['もと 目の 見えなかった 人「見える！ 見える！\nあの かたが わたしの 目に さわったら……！」\n（マタイ 21:14）'], { when: f => f.c5_cleanse }),
    people('priestT', 4, 2, 'priest', f => f.c5_cleanse ? ['さいし「あの ナザレの 男……みんなが あの 男に\nついて いって しまう。なんとか しなければ。」\n（ルカ 19:47）'] : ['さいし「まつりの あいだ、神殿は\nたいへんな にぎわいだ。」']),
  ],
};
async function offerBox() {
  const f = F();
  if (!f.c5_widow) return say('ささげものを 入れる はこだ。\nラッパの ような かたちを して いる。');
  if (f.c5_gave) return say('ささげものの はこだ。');
  await say(['ささげものの はこだ。', 'ページくん「{name}も なにか ささげる？」'], true);
  const c = await choose(['10デナリ ささげる', '100デナリ ささげる', 'やめて おく']); hide();
  if (c === 2) return say('ページくん「ささげものは、心から ささげたい ときに\nささげれば いいんだよ。」');
  const amt = c === 0 ? 10 : 100;
  if (G.save.gold < amt) return say('お金が たりない……。');
  G.save.gold -= amt; R.updateStatus(); set('c5_gave'); sfx.coin();
  await say([`${amt}デナリを ささげた。`, 'ページくん「神さまは、どれだけ 入れたかより、\nどんな 心で 入れたかを 見て くださるんだって。」']);
  give('oil'); sfx.item();
  await say('しばらくして、はこの そばに いた さいしが\n「あなたに 神さまの しゅくふくを」と\nいやしの あぶらを わけて くれた！');
}
async function cleanseEvent() {
  G.bgmLock = true; stopBgm(.5);
  await say([
    '神殿の 外庭は、ひとごみと しょうにんの こえで\nいっぱいだった。',
    'イエスさまは しずかに、まわりを 見まわされた。',
    'イエスさま「…………。」',
  ]);
  G.c5cl = 0;
  await cut(drawCleanseArt);
  sfx.roar(); R.shake(1);
  await R.animate(4, t => { G.c5cl = t * .55; });
  await say([
    'イエスさまは、うりかい して いる 人たちを おいだし、\nりょうがえやの だいや、はとを うる 人の こしかけを\nひっくりかえされた！\n（マルコ 11:15）',
  ]);
  await R.animate(3.4, t => { G.c5cl = .55 + t * .45; });
  await say([
    'イエスさま「『わたしの 家は、すべての 国の 人の\nいのりの 家と よばれる』と かいて ある。\nそれなのに、あなたがたは ごうとうの すみかに した。」\n（マルコ 11:17）',
  ]);
  await endCut();
  G.c5cl = 0;
  await say([
    'ちらばった お金の 山から、くろい ハエの むれが\nぶわっと わきあがった！',
    '？？？「ブブブブ……わしの だいじな もうけを……！\nいのりなんぞ、1デナリにも ならん！」',
    'ページくん「もうけの 大モヤモヤだ！\nお金の ことしか かんがえない 気もちだ！」',
  ]);
  G.bgmLock = false;
  const r = await battle('c5_greedBig', { intro: 'もうけの 大モヤモヤが おそいかかって きた！' });
  if (r !== 'win') { G.bgmLock = false; return; }
  set('c5_cleanse');
  await learnVerse(V.house);
  await say([
    '神殿が しずかに なった。',
    'すると、目の 見えない 人や 足の わるい 人たちが\nイエスさまの ところへ きた。イエスさまは その 人たちを\nいやされた。\n（マタイ 21:14）',
    'こどもたち「ホサナ！ ダビデの 子に ホサナ！」',
    'ページくん「ここが ほんとうの『いのりの 家』に\nもどったんだね！」',
    'ページくん「イエスさまは 神殿の おくで おしえて いるよ。\nいろんな 人が はなしを ききに きて いる。」',
  ]);
}
async function taxEvent() {
  await say([
    'パリサイ人「先生。あなたは 正しい かたで、\nだれにも えんりょ しないと しって います。」',
    'パリサイ人「では おしえて ください。ローマの こうてい\nカイザルに ぜいきんを おさめるのは、\nよい ことですか、わるい ことですか？」\n（マルコ 12:14）',
    'ページくん「わなだ……！『よい』と 言えば みんなに きらわれる。\n『わるい』と 言えば ローマに つかまっちゃう！」',
    'イエスさま「デナリぎんかを もって きて 見せなさい。」',
  ], true);
  const c = await choose(['デナリぎんかを わたす', 'だまって 見て いる']); hide();
  if (c === 0) await say('{name}は デナリぎんかを 1まい イエスさまに わたした。');
  else await say('パリサイ人の ひとりが、デナリぎんかを さしだした。');
  set('c5_tax');
  await say([
    'イエスさま「これは だれの かおと だれの なまえか。」',
    'パリサイ人「……カイザルの です。」',
    'イエスさま「カイザルの ものは カイザルに かえしなさい。\nそして、神の ものは 神に かえしなさい。」\n（マルコ 12:17）',
    'パリサイ人「…………！」\nパリサイ人たちは びっくりして、なにも 言えなかった。',
    'ページくん「お金には カイザルの かおが ある。\nじゃあ、神さまの かおが かいて あるのは……？」',
    'ページくん「……そっか！ ぼくたち 人間だ！\n人は 神さまに にせて つくられたんだもん。」\n（創世記 1:27）',
  ]);
}
async function widowTalk() {
  set('c5_widow');
  await say([
    'まずしい やもめが、ささげものの はこに\nちいさな レプタぎんかを 2まい 入れた。',
    'お金もち「ふん、たったの 2レプタか。」',
    'イエスさまが でしたちを よんで 言われた。',
    'イエスさま「この まずしい やもめは、\nだれよりも たくさん ささげたのです。」',
    'イエスさま「みんなは あまって いる 中から 入れたが、\nこの 人は、生活の ための ぜんぶを 入れたのだから。」\n（マルコ 12:43-44）',
    'ページくん「ぜんぶ……。神さまを しんじて いるから\nできる ことなんだね。」',
  ]);
}
async function templeTeach() {
  const f = F();
  if (!f.c5_tax) return say(['イエスさまの まわりに、たくさんの 人が\nあつまって いる。', 'ページくん「パリサイ人が イエスさまに\nなにか ききたそうに して いるよ。」']);
  set('c5_prepQ');
  G.bgmLock = true; stopBgm(.5);
  await say([
    'イエスさま「あなたがたも しって いる とおり、\n2日 たつと すぎこしの まつりに なる。\n人の 子は 十字架に つけられる ために わたされます。」\n（マタイ 26:2）',
    'ペテロ「先生……！ なにを 言って いるのですか！」',
    'イエスさまは だまって、ペテロを 見つめられた。',
  ]);
  playBgm('temple');
  await say([
    'イエスさま「ペテロ、ヨハネ。すぎこしの しょくじの\nじゅんびを しに いきなさい。」',
    'イエスさま「まちに 入ると、水がめを はこんで いる\n男に あう。その 人に ついて いきなさい。」\n（ルカ 22:8-10）',
    'ページくん「水がめの 人……！ まちの いどの\nほうに いるかも しれないね！」',
  ]);
  G.bgmLock = false;
}

/* ---------- 二階の 大広間（さいごの ばんさん） ---------- */
maps.c5_upper = R.makeRoom('hall', { id: 'c5_upper', name: '二階の 大広間', bgm: 'night', ret: { map: 'jcity', x: 5, y: 15 },
  src: ['###########', '#BffffffBO#', '#fffffffff#', '#fXXXXXXXf#', '#fffffffff#', '#nnnnnnnnn#', '#fffffffff#', '#fffffffff#', '#####o#####'],
  dark: .35,
  npcs: [
    { id: 'jesusU', x: 5, y: 2, pal: 'jesus', dir: 'down', talk: supperEvent },
    ...[['d_peter', 3, 2], ['d_john', 4, 2], ['d_andrew', 6, 2], ['d_jamesZ', 7, 2], ['d_philip', 2, 4], ['d_bart', 3, 4], ['d_thomas', 4, 4], ['d_matthew', 5, 4], ['d_jamesA', 6, 4], ['d_thad', 7, 4], ['d_simon', 8, 4]].map(([pal, x, y], i) => people('dU' + i, x, y, pal, ['でし「……しずかな よるだね。」'], { dir: y === 2 ? 'down' : 'up', still: true })),
    people('judasU', 8, 2, 'd_judas', ['ユダ「…………。」\nユダは だれとも 目を あわせない。'], { dir: 'down', still: true, when: f => !f.c5_judasOut }),
  ],
});
async function supperEvent() {
  const f = F();
  if (f.c5_supper) return;
  G.bgmLock = true; stopBgm(.6);
  await say([
    'すぎこしの しょくじの 時が きた。\nイエスさまは 12人の でしたちと せきに つかれた。',
    'イエスさまは たちあがって うわぎを ぬぎ、\nてぬぐいを こしに まかれた。\n（ヨハネ 13:4）',
    'そして たらいに 水を いれて、でしたちの 足を\nあらいはじめられた。',
    'ペテロ「主よ！ あなたが わたしの 足を あらうなんて！\nけっして そんな ことは させません！」',
    'イエスさま「もし わたしが あらわなければ、\nあなたは わたしと なんの かかわりも なくなる。」',
    'ペテロ「……では 足だけで なく、手も あたまも！」\n（ヨハネ 13:8-9）',
  ]);
  await say(['イエスさまは {name}の まえに ひざを つかれた。'], true);
  const c = await choose(['足を だす', '「そんな、もったいない……」']); hide();
  if (c === 1) await say(['イエスさま「いいんだよ、{name}。」', 'イエスさまは にっこり して、{name}の 足を\nやさしく あらって くださった。']);
  else await say('イエスさまは {name}の 足を やさしく あらって くださった。\n水は つめたいのに、なぜか あたたかかった。');
  playBgm('night');
  await say([
    'イエスさま「主で あり 先生で ある わたしが、\nあなたがたの 足を あらったのだから、\nあなたがたも たがいに 足を あらいあいなさい。」\n（ヨハネ 13:14）',
    'イエスさま「あたらしい いましめを あなたがたに あたえます。」',
  ]);
  await learnVerse(V.love);
  stopBgm(.5);
  await say([
    'イエスさまは こころを いためて 言われた。',
    'イエスさま「あなたがたの うちの ひとりが、\nわたしを うらぎろうと して いる。」\n（ヨハネ 13:21）',
    'でしたち「主よ、まさか わたしでは ないでしょう？」\n「わたしですか？」「わたし？」',
    'イエスさまは パンきれを ひたして、ユダに わたされた。',
    'イエスさま「しようと して いる ことを、\nいますぐ しなさい。」\n（ヨハネ 13:27）',
    'ユダは パンを うけとると、すぐに でて いった。\n……時は よる で あった。\n（ヨハネ 13:30）',
  ]);
  set('c5_judasOut');
  R.leaveTeam('judas');
  sfx.sad();
  await say(['ユダが なかまから はなれた……。', 'ページくん「ユダさん……どこへ いくの……？」']);
  G.c5sup = 0;
  await R.bigArt('jesus', 'さいごの ばんさん');
  await cut(drawSupperArt);
  playBgm('night');
  await R.animate(2.4, t => { G.c5sup = t * .5; });
  await say([
    'イエスさまは パンを とり、かんしゃの いのりを して さき、\nでしたちに あたえて 言われた。',
    'イエスさま「これは、あなたがたの ために あたえる\nわたしの からだです。わたしを おぼえて、\nこれを おこないなさい。」\n（ルカ 22:19）',
  ]);
  await R.animate(2.4, t => { G.c5sup = .5 + t * .5; });
  await say([
    'しょくじの あと、さかずきも おなじ ように して 言われた。',
    'イエスさま「この さかずきは、あなたがたの ために ながされる\nわたしの ちに よる、あたらしい やくそくです。」\n（ルカ 22:20）',
  ]);
  await learnVerse(V.bread);
  await endCut();
  G.c5sup = 0;
  await say([
    'ペテロ「主よ、わたしは あなたと いっしょなら、\nろうやでも、しぬ ことに なっても かまいません！」',
    'イエスさま「ペテロ、あなたに 言って おく。\nきょう にわとりが なく まえに、あなたは 3ど\nわたしを しらないと 言うだろう。」\n（ルカ 22:33-34）',
    'ペテロ「そ、そんな こと……ぜったいに しません！」',
    'でしたちは さんびの うたを うたってから、\nオリーブ山へ でかけた。\n（マルコ 14:26）',
  ]);
  set('c5_supper');
  G.bgmLock = false;
  await gotoMap('jcity', 27, 17, 'right');
  await say('ページくん「よるに なった……。イエスさまは\n町の 南東の 門で まって いるよ。」');
}

/* ---------- キデロンの たにと ゲッセマネ ---------- */
const SLEEP = ['c5_wake0', 'c5_wake1', 'c5_wake2'];
maps.kidron = {
  name: 'キデロンの たにと ゲッセマネ', bgm: 'night', bbg: 'night', dark: .6,
  src: [
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^.T..T..T..T^',
    '^^^^^^^^^^^^^^^^^T...T..r..T.^',
    '^^^^^^^^^^^^^^^^^..T...T...T.^',
    '^^^^^^^^^^^^^^^,,,,,,,....T..^',
    '^^^^^^^^^^^^^^,,^^^^T..T..T..^',
    '^^^^^^^^^^^^^,,^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^r,,^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^.,,.^^^^^^^^^^^^^^^',
    '~~~~~~~~~~~~b~~~~~~~~~~~~~~~~~',
    '^^^^^^^^^^r.,.r^^^^^^^^^^^^^^^',
    '^^^^^^^^^^..,..^^^^^^^^^^^^^^^',
    '^^^^^^,,,,,,,..^^^^^^^^^^^^^^^',
    '^^^^^^,^^^^^^^^^^^^^^^^^^^^^^^',
    'WWWWWW,^^^^^^^^^^^^^^^^^^^^^^^',
    'WWWWWW,WWWWWWWWWWWWWWWWWWWWWWW',
  ],
  tileLooks: Object.assign({}, tileLooks, { T: 'ふるい オリーブの 木だ。ここは「ゲッセマネ（あぶらしぼり）」と いう 園。' }),
  enc: { rate: 1 / 11, list: ['c5_sleepy', 'c5_coward', 'c5_gloom'] },
  warps: [{ x: 6, y: 15, to: 'jcity', tx: 28, ty: 18, dir: 'down' }],
  chests: [{ x: 11, y: 8, id: 'c5_k1', item: 'grapejuice', n: 2 }, { x: 28, y: 1, id: 'c5_k2', item: 'unleavened', n: 3 }, { x: 18, y: 1, id: 'c5_k3', gold: 400 }],
  npcs: [
    { id: 'jesusG', x: 22, y: 4, pal: 'jesus', dir: 'down', when: f => !f.c5_pray1, talk: gardenEvent },
    { id: 'jesusPr', x: 24, y: 3, pal: 'jesus', dir: 'up', when: f => f.c5_pray1 && !f.c5_boss, talk: prayEvent },
    ...[['d_peter', 18, 3], ['d_jamesZ', 20, 3], ['d_john', 21, 3]].map(([pal, x, y], i) => ({ id: 'sleep' + i, x, y, pal, dir: 'down', still: true, when: f => f.c5_pray1 && !f.c5_boss, talk: () => wakeTalk(i) })),
    people('restDisc', 17, 3, 'd_andrew', ['アンデレ「ここで まって いるよう 言われた。\n……さむい よるだね。」'], { still: true, when: f => !f.c5_boss }),
  ],
  onEnter: async () => {
    const f = F();
    if (f.c5_valley) return;
    return valleyShooter();
  },
};
async function valleyShooter() {
  await say([
    'キデロンの たにを くだって いく。\nまっくらで、足もとも よく 見えない……。',
    'ページくん「ま、まって！ たにの 中に\nなにか いる……！」',
  ]);
  const r = await R.shooter('c5_sleepBig', {
    minion: 'c5_sleepy', lambs: 3,
    pick: { name: 'ともしび', verb: 'あつめた', sprite: 'lampOn' },
    intro: [
      'ページくん「まどろみの 大モヤモヤだ！\nみんなを ねむらせようと して いるよ！」',
      'ページくん「たにに おちて いる ともしびを\n3つ あつめよう！ ←↑↓→で うごくよ。」',
      'ページくん「あぶない ときは『けってい』で いのろう！」',
    ],
  });
  if (r !== 'win') { await gotoMap('jcity', 28, 18, 'down'); return say('ページくん「じゅんびが できたら、また いこう！」'); }
  set('c5_valley');
  await say(['ページくん「やった！ ともしびで みちが 見えるよ！」', 'ページくん「キデロンの 小川を わたった さきが、\nゲッセマネの 園だ。」']);
}
async function gardenEvent() {
  G.bgmLock = true; stopBgm(.8);
  await say([
    'イエスさまは ゲッセマネと いう ところに こられた。\n（マタイ 26:36）',
    'イエスさま「わたしが あそこへ いって いのる あいだ、\nここに すわって いなさい。」',
    'イエスさまは ペテロと ヤコブと ヨハネを つれて いかれた。',
    'イエスさま「わたしは かなしみの あまり、\nしぬほどです。ここに いて、わたしと いっしょに\n目を さまして いなさい。」\n（マタイ 26:38）',
    'イエスさまは すこし すすんで いき、\nうつぶせに なって いのられた。',
  ]);
  set('c5_pray1');
  await say(['ペテロ「……ふわぁ……。」', 'ヤコブ(大)「……すぅ……すぅ……。」', 'ページくん「みんな、ねむっちゃった……！\n{name}、おこして あげよう！」']);
  G.bgmLock = false; playBgm('night');
}
async function wakeTalk(i) {
  const f = F();
  const nm = ['ペテロ', 'ヤコブ(大)', 'ヨハネ'][i];
  if (f[SLEEP[i]]) return say(`${nm}「……ふぁ……ねむい……。\nでも、おきて いるよ……。」`);
  set(SLEEP[i]); sfx.ok();
  await say([`${nm}は ぐっすり ねむって いる。`, `{name}は ${nm}の かたを ゆすった。`, [`ペテロ「……はっ！ ね、ねて ないよ！\nぜったい ねて ない！」`, 'ヤコブ(大)「……う、うん……？ もう あさ……？」', 'ヨハネ「ごめん……まぶたが おもくて……。」'][i]]
    .concat(count(F(), SLEEP) >= 3 ? ['ページくん「3人とも おきたね！\nイエスさまの ところへ いこう。」'] : []));
}
async function prayEvent() {
  const f = F();
  if (count(f, SLEEP) < 3) return say(['イエスさまは ひとりで、かおを 地に つけて\nいのって おられる……。', 'ページくん「ペテロさんたちを おこさなきゃ！」']);
  if (!f.c5_pray2) {
    set('c5_pray2');
    G.bgmLock = true; stopBgm(.8);
    G.c5gar = 0;
    await R.bigArt('jesus', 'ゲッセマネの いのり');
    await cut(drawGarden);
    await R.animate(3, t => { G.c5gar = t * .5; });
    await say([
      'イエスさま「父よ、みこころ ならば、この さかずきを\nわたしから とりのけて ください。」',
      'イエスさま「しかし、わたしの ねがいでは なく、\nみこころの とおりに して ください。」\n（ルカ 22:42）',
    ]);
    playBgm('night');
    await R.animate(3, t => { G.c5gar = .5 + t * .5; });
    await say([
      'すると、天から 天使が あらわれて、\nイエスさまを ちからづけた。\n（ルカ 22:43）',
      'イエスさまは もだえ くるしんで、ますます せつに いのられた。\nあせが ちの しずくの ように 地に おちた。\n（ルカ 22:44）',
    ]);
    await learnVerse(V.pray);
    await endCut();
    G.c5gar = 0;
    await say([
      'イエスさまは たちあがって、でしたちの ところへ もどられた。',
      'でしたちは また ねむって いた……。',
      'イエスさま「なぜ ねむって いるのか。\nゆうわくに おちいらない ように、\n目を さまして いのって いなさい。」',
    ]);
    await learnVerse(V.watch);
    G.bgmLock = false;
  }
  return arrestEvent();
}
async function arrestEvent() {
  G.bgmLock = true; stopBgm(.4);
  await say([
    'イエスさま「さあ、たちなさい。いこう。\nわたしを うらぎる 者が ちかづいて きた。」\n（マタイ 26:46）',
    'たにの ほうから、たいまつの あかりが ゆれながら\nのぼって くる……！',
    'その せんとうに いたのは……ユダだった。',
    'ページくん「ユダさん……！」',
  ]);
  sfx.roar(); R.shake(1.2);
  await say([
    'ユダの せなかから、くろい かげが\nぐにゃりと たちあがった！',
    '？？？「ククク……わたしは うらぎりの かげ。\nかつては『あけの みょうじょう』と よばれた もの……。」\n（イザヤ 14:12）',
    'うらぎりの かげ「この 男の 心に、すこしずつ\nささやいて やったのさ。『お金が ほしいだろう』とな。」\n（ルカ 22:3）',
    'ページくん「ユダさんを はなせ！\n{name}、ユダさんじゃ なくて、あの かげと たたかうんだ！」',
  ]);
  G.bgmLock = false;
  const r = await battle('c5_boss', { intro: 'うらぎりの かげが おそいかかって きた！', bg: 'night', bgm: 'boss' });
  if (r !== 'win') return;
  set('c5_boss');
  G.bgmLock = true; stopBgm(.6);
  await say([
    'うらぎりの かげは ひめいを あげて、\nよるの やみに きえて いった。',
    'でも……ユダは もう とまらなかった。',
    'ユダ「先生、こんばんは。」\nユダは イエスさまに くちづけを した。',
    'イエスさま「ユダ、あなたは くちづけで\n人の 子を うらぎるのか。」\n（ルカ 22:48）',
    'へいたいたちが イエスさまを つかまえようと した とき、\nペテロが つるぎを ぬいて、大祭司の しもべ\nマルコスの みみを きりおとした！',
    'イエスさま「やめなさい。それまでに しなさい。」\nイエスさまは その みみに さわって、いやされた。\n（ルカ 22:51 ／ ヨハネ 18:10）',
    'ページくん「じぶんを つかまえに きた 人まで……\nイエスさまは いやして あげたんだ……。」',
  ]);
  playBgm('sorrow');
  await say([
    'イエスさまは しばられて、つれて いかれた。',
    'でしたちは みんな、イエスさまを みすてて にげて しまった。\n（マルコ 14:50）',
    'ペテロ「……{name}、ついて いこう。\nとおくから でも いい。」\n（ルカ 22:54）',
  ]);
  set('c5_arrest');
  G.bgmLock = false;
  await gotoMap('c5court', 11, 13, 'up');
  await say('ページくん「ここは 大祭司 カヤパの やしきの 中庭だ……。\nイエスさまは おくで しらべられて いる。」');
}

/* ---------- 大祭司の 中庭と ピラトの かんてい ---------- */
maps.c5court = {
  name: '大祭司の 中庭', bgm: f => (f.c5_denial ? 'passion' : 'night'), bbg: 'night', fill: 'W', houseBase: 'c',
  dark: f => (f.c5_denial ? 0 : .6),
  src: [
    'WWWWWWWWWWWWWWWWWWWWWWWW',
    'WmmmmmmmmmmmmmmmmmmmmmmW',
    'WmGmmmGmmmmmmmmmGmmmGmmW',
    'WmmmmmmmmmmmmmmmmmmmmmmW',
    'WWWWWWWWWWWmmWWWWWWWWWWW',
    'WccccccccccccccccccccccW',
    'WcXXccccccccccccccccXXcW',
    'WccccccccccccccccccccccW',
    'WccccccccccFcccccccccccW',
    'cccccccccccccccccccccccW',
    'WccccccccccccccccccccccW',
    'WcHHHHccccccccccccHHHHcW',
    'WcHHHHccccccccccccHHHHcW',
    'WccccccccccccccccccccccW',
    'WccccccccccccccccccccccW',
    'WWWWWWWWWWWccWWWWWWWWWWW',
  ],
  tileLooks: Object.assign({}, tileLooks),
  warps: [
    { x: 11, y: 15, to: 'jcity', tx: 22, ty: 15, dir: 'down' },
    { x: 12, y: 15, to: 'jcity', tx: 22, ty: 15, dir: 'down' },
    { x: 0, y: 9, to: 'c5road', tx: 28, ty: 13, dir: 'left', when: f => f.c5_verdict, deny: deny('ページくん「まだ、イエスさまが おくに いるよ……。」') },
  ],
  npcs: [
    { id: 'peterC', x: 12, y: 8, pal: 'd_peter', dir: 'left', when: f => !f.c5_denial, talk: denialEvent },
    people('maidC', 10, 8, 'maid', ['女中「さむいねえ。たきびに あたって いきなよ。」'], { dir: 'right', when: f => !f.c5_denial }),
    people('servantC', 11, 9, 'guard', ['しもべ「こんな よなかに しらべるなんて、\nよっぽど いそいで いるんだな。」'], { dir: 'up', when: f => !f.c5_denial }),
    people('servantC2', 11, 7, 'crowd', ['しもべ「あの 男、ずっと だまって いるそうだ。\nなにを きかれても……。」\n（マルコ 14:61）'], { dir: 'down', when: f => !f.c5_denial }),
    { id: 'rooster', x: 21, y: 13, pal: 'hen', wander: 1, talk: () => say(F().c5_denial ? 'にわとりが ないて いる。\nコケコッコー……。' : 'にわとりが うずくまって いる。') },
    people('gateGuardC', 11, 4, 'guard', ['へいたい「この おくは しらべの へやだ。\nだれも とおさん。」'], { when: f => !f.c5_denial, dir: 'down', still: true }),
    { id: 'pilate', x: 12, y: 2, pal: 'pilate', dir: 'down', when: f => f.c5_denial && !f.c5_verdict, talk: verdictEvent },
    { id: 'jesusPl', x: 11, y: 2, pal: 'jesus', dir: 'down', when: f => f.c5_denial && !f.c5_verdict, talk: () => say('イエスさまは だまって たって おられる。') },
    ...[[5, 6], [8, 7], [14, 7], [17, 6], [6, 9], [16, 9]].map(([x, y], i) => people('mob' + i, x, y, i % 2 ? 'crowd' : 'crowd2', ['ぐんしゅう「十字架に つけろ！ 十字架に つけろ！」'], { dir: 'up', when: f => f.c5_denial && !f.c5_verdict })),
    people('peterGone', 2, 13, 'd_peter', ['ペテロは かべに むかって、かたを ふるわせて いる……。', 'ペテロ「……あの かたは わたしを 見た。\nおこった 目じゃ なかった……。かなしそうな、\nやさしい 目だった……。」'], { dir: 'up', when: f => f.c5_denial }),
    people('johnC', 20, 9, 'd_john', f => f.c5_verdict ? ['ヨハネ「わたしは イエスさまの おかあさん マリアさまと\nいっしょに、十字架の そばへ いくよ。」\n（ヨハネ 19:26）'] : ['ヨハネ「わたしは 大祭司と しりあい だから、\n中へ 入れたんだ。」\n（ヨハネ 18:15）']),
  ],
};
async function denialEvent() {
  G.bgmLock = true; stopBgm(.6);
  await say([
    'ペテロは たきびに あたりながら、\nおくの ようすを うかがって いる。',
    'すると、女中が ペテロの かおを じっと 見た。',
    '女中「この 人も、あの 人と いっしょに いたよ。」',
    'ペテロ「……いや、わたしは あの 人を しらない。」\n（ルカ 22:56-57）',
  ], true);
  let c = await choose(['ペテロを 見つめる', 'だまって いる']); hide();
  await say([
    'しばらくして、ほかの 人が 言った。',
    'しもべ「あんたも あの なかまの ひとりだ！」',
    'ペテロ「ちがう！ わたしは ちがう！」\n（ルカ 22:58）',
  ], true);
  c = await choose(['「ペテロさん……」', 'だまって いる']); hide();
  if (c === 0) await say('ペテロは {name}の ほうを 見ようと しない……。');
  await say([
    '1じかん ほど たって、また べつの 人が 言いはった。',
    'しもべ「たしかに この 人も いっしょだった。\nガリラヤの なまりが ある！」',
    'ペテロ「あなたの 言って いる ことは わからない！\nあんな 人、しらない！」\n（ルカ 22:59-60）',
  ]);
  sfx.bad();
  await say('ペテロが まだ 言いおわらない うちに……');
  sfx.light(); await flash(.6, .4);
  await say([
    'にわとり「コケコッコーー！！」',
    'そのとき、主は ふりむいて ペテロを 見つめられた。\n（ルカ 22:61）',
    'ペテロは イエスさまの ことばを 思いだした。\n『きょう にわとりが なく まえに、あなたは 3ど\nわたしを しらないと 言う』',
    'ペテロは そとに でて、はげしく ないた。\n（ルカ 22:62）',
  ]);
  playBgm('sorrow');
  await say([
    'ページくん「……ペテロさん、あんなに\n『しぬ ことに なっても』って 言ってたのに……。」',
    'ページくん「でも、ぼくだって……こわい ときに\n『しらない』って 言っちゃうかも しれない……。」',
    'ページくん「イエスさまは、それも ぜんぶ しって いたんだね。\nしって いて、それでも ペテロさんを えらんだんだ。」',
  ]);
  await fadeOut(1.2);
  set('c5_denial');
  await fadeIn(1.2);
  await say(['よが あけた。', 'イエスさまは ローマの そうとく ピラトの ところへ\nつれて いかれた。\n（ルカ 23:1）', 'ページくん「中庭の おくに、ピラトが いる……。\nたくさんの 人が あつまって いるよ。」']);
  G.bgmLock = false; playBgm('sorrow');
}
async function verdictEvent() {
  G.bgmLock = true; stopBgm(.5);
  await say([
    'ピラト「あなたは ユダヤ人の 王なのか。」',
    'イエスさま「わたしの 国は この せかいの ものでは ない。」\n（ヨハネ 18:33,36）',
    'ピラト「……この 人には、なんの つみも 見つからない。」\n（ルカ 23:4）',
    'ピラト「まつりには ひとり ゆるして やる ならわしだ。\nイエスを ゆるすか、ろうやの バラバを ゆるすか。」',
    'ぐんしゅう「バラバを ゆるせ！」\n（ルカ 23:18）',
    'ピラト「では、イエスを どう しろと 言うのか。」',
    'ぐんしゅう「十字架に つけろ！ 十字架に つけろ！」\n（ルカ 23:21）',
  ], true);
  const c = await choose(['「やめて！ イエスさまは なにも わるく ない！」', 'こわくて こえが でない……']); hide();
  if (c === 0) await say(['{name}は ちからいっぱい さけんだ。', 'でも、その こえは ぐんしゅうの さけびに\nかきけされて しまった……。']);
  else await say(['{name}は こわくて、こえが でなかった……。', 'ページくん「……ぼくも だよ、{name}。」']);
  await say([
    'ピラトは 水を とって、ぐんしゅうの まえで 手を あらった。\n「この 人の ちに ついて、わたしには せきにんが ない。」\n（マタイ 27:24）',
    'イエスさまは へいたいたちに いばらの かんむりを かぶせられ、\nあざけられた。\n（マルコ 15:17-18）',
    'そして イエスさまは、じぶんで 十字架を せおって\nでて いかれた。\n（ヨハネ 19:17）',
  ]);
  set('c5_verdict');
  await say(['ページくん「……{name}、いこう。イエスさまに ついて いこう。」', 'ページくん「中庭の にしの 門から、ゴルゴタへの みちだよ。」']);
  G.bgmLock = false; playBgm('sorrow');
}

/* ---------- ゴルゴタへの みち ---------- */
maps.c5road = {
  name: 'ゴルゴタへの みち', bgm: f => (f.c5_cross ? 'night' : 'passion'), bbg: 'wild', houseBase: 'c',
  dark: f => (f.c5_cross ? .45 : f.c5_mid4 ? .3 : 0),
  src: [
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^rrrr...rrrr^^^^^^^^^^^^^^^^',
    '^^r...........r^^^^RRRRR^^^^^^',
    '^^r...........r^^^^RRCRR^^^^^^',
    '^^^r.........r^^^.T.....T.^^^^',
    '^^^^rr.....rr^^^^T..:...:.T^^^',
    '^^^^^^r...r^^^^^^...........^^',
    '^^^^^^^r.r^^^^^^^^.....,.....^',
    'WWWWWWWW,WWWWWWWWWWWWWW,WWWWWW',
    'Wccccccc,cccccccccccccc,cccccW',
    'WcHHHccccHHHHccccHHHHccccHHHcW',
    'WcHHHccccHHHHccccHHHHccccHHHcW',
    'WccccccccccccccccccccccccccccW',
    'Wccccccccccccccccccccccccccccc',
    'WWWWWWWWWWWWWWWWWWWWWWWWWWWWWW',
  ],
  tileLooks: Object.assign({}, tileLooks, { r: 'ごつごつした いわだ。この おかは「どくろ」と よばれて いる。', W: 'エルサレムの まちの かべだ。', ':': 'ちいさな 花が さいて いる。' }),
  enc: { rate: 1 / 12, list: ['c5_mock', 'c5_despair', 'c5_liar'], zones: [{ x: 1, y: 9, w: 28, h: 5, list: ['c5_mock', 'c5_liar', 'c5_coward'] }] },
  warps: [
    { x: 29, y: 13, to: 'c5court', tx: 1, ty: 9, dir: 'right' },
    { x: 23, y: 8, to: 'c5road', tx: 23, ty: 7, dir: 'up', when: f => f.c5_cross, deny: deny('かべの むこうに 園が 見える。……まだ いく ときでは ない。') },
  ],
  chests: [{ x: 28, y: 9, id: 'c5_r1', item: 'unleavened', n: 3 }, { x: 1, y: 12, id: 'c5_r2', item: 'grapejuice', n: 3 }, { x: 4, y: 2, id: 'c5_r3', item: 'oil' }],
  npcs: [
    { id: 'jesusR1', x: 17, y: 12, pal: 'jesus', dir: 'left', when: f => f.c5_verdict && !f.c5_cyrene, talk: cyreneEvent },
    people('romanR1', 18, 13, 'roman', ['ローマの へいたい「とまるな！ あるけ！」'], { when: f => !f.c5_cyrene, dir: 'left' }),
    { id: 'jesusR2', x: 10, y: 12, pal: 'jesus', dir: 'left', when: f => f.c5_cyrene && !f.c5_women, talk: womenEvent },
    { id: 'cyreneR', x: 11, y: 12, pal: 'cyrene', dir: 'left', when: f => f.c5_cyrene && !f.c5_cross, talk: () => say('クレネ人 シモン「おもい……。でも、この かたの\nうしろを あるいて いると、ふしぎと……。」') },
    ...[[7, 13], [6, 12], [8, 13]].map(([x, y], i) => people('weep' + i, x, y, i ? 'woman' : 'mag', ['女の人たち「ああ……イエスさま……。」\n女の人たちは むねを うって ないて いる。'], { dir: 'right', when: f => f.c5_cyrene && !f.c5_women })),
    { id: 'mid4', x: 8, y: 8, pal: 'moya-c5_mockBig', when: f => f.c5_women && !f.c5_mid4, talk: mid4 },
    { id: 'jesusTop', x: 8, y: 3, pal: 'jesus', dir: 'down', when: f => f.c5_mid4 && !f.c5_cross, talk: crossEvent },
    ...[[6, 2], [8, 2], [10, 2]].map(([x, y], i) => ({ id: 'cross' + i, x, y, pal: 'cross', still: true, when: f => f.c5_cross, talk: () => say(i === 1 ? 'イエスさまが かけられた 十字架だ……。\nいまは もう だれも いない。' : '十字架だ……。') })),
    people('centurion', 9, 4, 'roman', ['百人隊長「わたしは 見た。あの かたの さいごを。」', '百人隊長「まことに……この かたは 神の 子で あった。」\n（マルコ 15:39）'], { when: f => f.c5_cross }),
    people('maryCross', 7, 4, 'mary', ['イエスさまの おかあさん マリア「…………。」\nマリアさまは だまって、十字架を 見あげて いる。', 'ヨハネが そっと マリアさまを ささえて いる。\n（ヨハネ 19:27）'], { when: f => f.c5_cross }),
    people('josephA', 22, 6, 'josephA', ['アリマタヤの ヨセフ「わたしの あたらしい おはかに、\nあの かたを おさめた。」', 'アリマタヤの ヨセフ「わたしは ずっと こわくて、\nあの かたの でしだと 言えなかった。でも、もう かくさない。」\n（ヨハネ 19:38）'], { when: f => f.c5_cross }),
    people('magTomb', 21, 4, 'mag', ['マグダラの マリア「おはかの ばしょ、ちゃんと おぼえて おくわ。」', 'マグダラの マリア「あんそくびが あけたら、こうゆを もって\nまた こなくちゃ……。」\n（ルカ 23:55-56）'], { when: f => f.c5_cross && !f.c5_end }),
    people('travRd', 24, 12, 'trav', f => f.c5_verdict ? ['たびびと「……あの 人が、ホサナと むかえられた 人？\nほんの 5日まえ だったのに……。」'] : ['たびびと「この みちは ゴルゴタへ つづいて いるんだ。」']),
  ],
};
async function cyreneEvent() {
  G.bgmLock = true; stopBgm(.5);
  await say([
    'イエスさまが 十字架を せおって あるいて いる。',
    '{name}「イエスさま……！」',
    'イエスさまは よろめいて、ひざを つかれた……。',
    'ローマの へいたい「おい、そこの おまえ！\nこいつの かわりに 十字架を はこべ！」',
    'へいたいは いなかから でて きた クレネ人 シモンを\nつかまえて、十字架を せおわせた。\n（ルカ 23:26）',
  ], true);
  const c = await choose(['いっしょに もつ', 'うしろから ついて いく']); hide();
  if (c === 0) await say(['{name}も 十字架の はしに 手を かけた。', 'ずしり、と おもかった。\nページくん「……おもい……。これが、ぼくたちの……。」']);
  else await say('{name}は イエスさまの うしろを、しっかりと ついて いった。');
  set('c5_cyrene');
  await say(['クレネ人 シモン「わたしは ただ、まつりに きた だけなのに……。\nでも……なぜだろう。この かたの そばに いたい。」', 'ページくん「みちを にしへ。イエスさまに ついて いこう。」']);
  G.bgmLock = false; playBgm('sorrow');
}
async function womenEvent() {
  await say([
    'おおぜいの 人と、むねを うって なげき かなしむ\n女の人たちが イエスさまに ついて きた。',
    'イエスさまは ふりむいて 言われた。',
    'イエスさま「エルサレムの むすめたち、\nわたしの ために なかないで ください。」\n（ルカ 23:28）',
    'ページくん「じぶんが いちばん つらい ときなのに……\nイエスさまは まだ ほかの 人の ことを 心配 してる……。」',
  ]);
  set('c5_women');
  await say('ページくん「まちの 門の むこうが、ゴルゴタの おかだ。\n……あっ！ 門の ところに なにか いる！」');
}
async function mid4() {
  await say([
    '門の まえに、10本の つのを もつ けものが\nたちはだかった！',
    '？？？「ハハハハ！ ほかの 人は すくったのに、\nじぶんは すくえないのか！」\n（ルカ 23:35）',
    '？？？「神の 子なら、十字架から おりて みろ！\nわしは あざけりの 大モヤモヤ！」',
    'ページくん「ちがう！ イエスさまは おりられないんじゃ ない。\nおりないんだ！ ぼくたちの ために！」',
  ]);
  const r = await battle('c5_mockBig', { intro: 'あざけりの 大モヤモヤが おそいかかって きた！' });
  if (r !== 'win') return;
  set('c5_mid4');
  await say(['あざけりの 大モヤモヤは きえさった。', 'そらが、すこし ずつ くらく なって きた……。', 'ページくん「おかの 上へ いこう……。」']);
}
async function crossEvent() {
  G.bgmLock = true; stopBgm(1);
  await say([
    '「どくろ」と よばれる ところに ついた。\n（ルカ 23:33）',
    'そのとき、そらが まっくらに なった。',
    'ページくん「な、なに……？ ひるなのに……！」',
  ]);
  sfx.roar(); R.shake(1.6);
  await say([
    '地の そこから、そこなしの やみが わきあがった。',
    'ページくん「これは……人の 心の 中の『つみ』と、\nその さきに ある『し』の やみだ……！」',
    'ページくん「{name}、みんな、たちむかおう！」',
  ]);
  G.bgmLock = false;
  await battle('c5_sin', { intro: 'つみの やみが せまって きた！', bg: 'night', bgm: 'boss', hold: 3, canRun: false });
  G.bgmLock = true; stopBgm(1.2);
  await say([
    '{name}は もう うごけない……。',
    'ページくん「だめだ……ぼくたちの ちからでは、\nこの やみには かてない……。」',
    'そのとき、だれかが {name}の まえに たった。',
    'イエスさま「{name}、こわがらなくて いい。」',
    'イエスさま「あなたの ちからでは、この やみに かつ ことは\nできない。でも、わたしが あなたの かわりに いく。」',
    'ページくん「イエスさま……！」',
    'イエスさまは ひとりで、つみの やみの 中へ\nあるいて いかれた……。',
  ]);
  sfx.sad();
  G.c5cr = 0;
  await R.bigArt('jesus', '十字架');
  await cut(drawCross);
  playBgm('sorrow');
  await R.animate(3, t => { G.c5cr = t * .3; });
  await say([
    'イエスさまは 十字架に つけられた。\n右と 左にも ひとりずつ、つみを おかした 人が\n十字架に つけられた。\n（ルカ 23:33）',
    'イエスさまは なにも わるい ことを して いないのに、\nみんなの つみを ぜんぶ せおって くださったのです。\n（イザヤ 53:5）',
    'イエスさま「父よ、かれらを おゆるし ください。\nかれらは なにを して いるのか\nわからずに いるのです。」',
  ]);
  await learnVerse(V.forgive);
  await say([
    'となりの 十字架の ひとり「イエスさま、あなたが\n王と して こられる とき、わたしを 思いだして ください。」',
    'イエスさま「まことに、あなたに 言います。\nあなたは きょう、わたしと いっしょに パラダイスに います。」\n（ルカ 23:42-43）',
  ]);
  stopBgm(1);
  await R.animate(2.5, t => { G.c5cr = .3 + t * .3; });
  await say([
    'ひるの 12じ ごろ から 3じ まで、\nぜんち が くらく なった。\n（ルカ 23:44）',
    'イエスさまは 言われた。\n「なしとげられた。」\n（ヨハネ 19:30）',
    'そして、イエスさまは「父よ、わたしの れいを\nあなたの 手に ゆだねます」と 言って、\nいきを ひきとられた。\n（ルカ 23:46）',
  ]);
  sfx.roar(); R.shake(1.8);
  await R.animate(2.5, t => { G.c5cr = .6 + t * .4; });
  await say([
    'すると、神殿の まくが 上から 下まで まっぷたつに さけ、\n地が ゆれ、いわが さけた。\n（マタイ 27:51）',
    'ページくん「神殿の まく……神さまと 人を\nへだてて いた まくが……。」',
    'ローマの 百人隊長「まことに この かたは\n神の 子で あった。」\n（マルコ 15:39）',
  ]);
  await endCut();
  G.c5cr = 0;
  set('c5_cross');
  await fadeOut(1.5);
  await wait(.8);
  G.c5tomb = 0;
  await cut(drawBurial);
  playBgm('night');
  await R.animate(3, t => { G.c5tomb = t; });
  await say([
    'ゆうがた、アリマタヤの ヨセフと いう 人が、\nイエスさまの からだを ひきとった。',
    'ヨセフと ニコデモは、イエスさまを きれいな あさの ぬので\nつつみ、園の 中の あたらしい おはかに おさめた。\n（ヨハネ 19:38-42）',
    'そして、おはかの 入り口に 大きな いしを\nころがして ふさいだ。\n（マタイ 27:60）',
    'マグダラの マリアたちは、おはかの まえに すわって、\nその ようすを 見て いた。\n（マタイ 27:61）',
  ]);
  await endCut();
  G.c5tomb = 0;
  await gotoMap('c5road', 22, 5, 'up', { fade: false });
  await fadeIn(1.2);
  await say([
    'しずかな よるに なった。',
    'ページくん「…………。」',
    'ページくん「{name}……。イエスさまは、ぼくたちの\nかわりに なって くださったんだね。」',
    'ページくん「ぼくたちが まけた あの やみの 中へ、\nひとりで いって くださったんだ。」',
  ]);
  await learnVerse(V.world);
  await say([
    'ページくん「……ねえ、{name}。おぼえてる？\nイエスさまは まえに 言って いたよ。」',
    'ページくん「『人の 子は 十字架に つけられ、\n3日目に よみがえる』って。」\n（ルカ 24:7）',
    'ページくん「ほうむりの ために こうゆを ぬった マリアさん。\nパンを さいた イエスさま。ぜんぶ……\nこの ためだったんだね。」',
    'ページくん「エペソ人への てがみには、『すくいの かぶとを\nかぶりなさい』って かいて あるよ。」\n（エペソ 6:17）',
    'ページくん「イエスさまが くれた『すくい』は、\nどんな やみからも ぼくたちの あたまを まもって くれる。」',
  ]);
  set('c5_end');
  G.bgmLock = false;
  await say(['ページくん「{name}、だい5しょうは これで おしまい。」', 'ページくん「……でも、これで おわりじゃ ない。\n3日目の あさが くるんだ。ページを めくろう！」']);
  await R.chapterClear(5);
}

/* ========== 大きな 場面の え ========== */
const { figure, cloud, ART } = R.c2art;
const A5 = {
  maryB:  { robe: '#5a7ab8', robeL: '#8aa0d8', robeD: '#3a4a7a', hair: '#2a1a0a', hairD: '#140a04', skin: '#f0c090', skinD: '#c08a60' },
  judas:  { robe: '#6a5a2a', robeL: '#8a7a4a', robeD: '#3a3016', hair: '#1a1008', hairD: '#0a0604', beard: true, skin: '#d8a070', skinD: '#a87048' },
  peter:  { robe: '#4a6a8a', robeL: '#6a8aaa', robeD: '#2a4a6a', hair: '#8a8a8a', hairD: '#5a5a5a', beard: true, skin: '#d8a070', skinD: '#a87048' },
  john:   { robe: '#c84a3a', robeL: '#e06a5a', robeD: '#8a2a1a', hair: '#5a3418', hairD: '#2a180a', skin: '#f0c090', skinD: '#c08a60' },
  crowd:  { robe: '#a08060', robeL: '#c0a080', robeD: '#6a5038', hair: '#2a1a0a', hairD: '#140a04', beard: true, skin: '#d8a070', skinD: '#a87048' },
  crowd2: { robe: '#6a8a5a', robeL: '#8aaa7a', robeD: '#4a6a3a', hair: '#3a2410', hairD: '#1e1208', skin: '#e8b080', skinD: '#b88050' },
  kid:    { robe: '#e0604a', robeL: '#f08a6a', robeD: '#a03a2a', hair: '#3a2410', hairD: '#1e1208', skin: '#f0c090', skinD: '#c08a60' },
  woman:  { robe: '#3a4a6a', robeL: '#5a6a8a', robeD: '#22304a', hair: '#2a1a0a', hairD: '#140a04', skin: '#e8b080', skinD: '#b88050' },
  angel:  { robe: '#ffffff', robeL: '#ffffff', robeD: '#dfe6f0', hair: '#ffe9a0', hairD: '#e8c870', skin: '#fbe8d8', skinD: '#e0c0a8' },
};
const PSP = Array.from({ length: 60 }, (_, i) => ({ a: (i * 0.618) % 1, b: (i * 0.377 + .13) % 1, c: (i * 0.731 + .5) % 1 }));
function donkey(c, x, y, s, step = 0) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#7a6a5a'; c.strokeStyle = '#2a2018'; c.lineWidth = .8;
  const lg = (lx, ph) => { c.fillRect(lx, -10 + Math.sin(step + ph) * .6, 2.4, 10); };
  lg(-11, 0); lg(-7, 2); lg(6, 1); lg(10, 3);
  c.beginPath(); c.ellipse(0, -14, 14, 7, 0, 0, 7); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(11, -17); c.lineTo(19, -27); c.lineTo(24, -24); c.lineTo(15, -12); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.ellipse(23, -25, 4.5, 3, .5, 0, 7); c.fill(); c.stroke();
  c.fillStyle = '#5a4a3a'; c.beginPath(); c.ellipse(19, -32, 1.4, 4, -.2, 0, 7); c.fill(); c.beginPath(); c.ellipse(21.5, -31.5, 1.4, 4, .1, 0, 7); c.fill();
  c.fillStyle = '#d8c8b8'; c.beginPath(); c.ellipse(26, -24, 2, 1.6, 0, 0, 7); c.fill();
  c.fillStyle = '#c84a3a'; c.fillRect(-6, -21, 12, 4);
  c.restore();
}
function palmFrond(c, x, y, s, a) {
  c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = '#3a8a3a'; c.lineWidth = 1.2;
  c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -16 * s); c.stroke();
  for (let k = 0; k < 6; k++) { const yy = -4 * s - k * 2.2 * s; c.beginPath(); c.moveTo(0, yy); c.lineTo(-5 * s, yy + 3 * s); c.moveTo(0, yy); c.lineTo(5 * s, yy + 3 * s); c.stroke(); }
  c.restore();
}
// ナルドの こうゆ（ヨハネ 12）
function drawAnoint(c) {
  const t = G.t, o = G.c5oil || 0;
  c.fillStyle = '#1a120c'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#3a2a1c'; c.fillRect(0, 0, W, 120);
  c.fillStyle = '#2a1c12'; for (let i = 0; i < 6; i++) c.fillRect(i * 44 + 10, 0, 3, 120);
  c.fillStyle = '#5a4030'; c.fillRect(0, 120, W, H - 120);
  R.glow(60, 64, 50, 'rgba(255,200,120,A)', .45 + .05 * Math.sin(t * 5)); R.glow(190, 60, 46, 'rgba(255,200,120,A)', .4 + .05 * Math.sin(t * 4 + 1));
  c.fillStyle = '#ffd890'; c.beginPath(); c.ellipse(60, 64, 2, 4, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(190, 60, 2, 4, 0, 0, 7); c.fill();
  // テーブル
  c.fillStyle = '#6a4424'; c.fillRect(20, 112, 200, 10); c.fillStyle = '#8a5a34'; c.fillRect(20, 110, 200, 3);
  figure(c, 40, 150, .82, Object.assign({}, A5.crowd, { sit: true, turn: .4 }));
  figure(c, 210, 150, .82, Object.assign({}, A5.judas, { sit: true, turn: -.5, pose: o > .6 ? 'open' : 'side' }));
  R.glow(120, 100, 44, 'rgba(255,240,200,A)', .25 + .25 * o);
  figure(c, 120, 152, 1.05, Object.assign({}, ART.jesus, { sit: true, turn: -.2, halo: .5 * o }));
  figure(c, 150, 168, .95, Object.assign({}, A5.maryB, { pose: 'pour', turn: -.6 }));
  // かおりの けむり
  for (let i = 0; i < 30; i++) { const p = PSP[i], q = (t * (.18 + .1 * p.b) + p.a) % 1, x = 130 + Math.sin(q * 6 + i) * (20 + 60 * q) * o, y = 150 - q * 130;
    const a = .5 * o * Math.sin(q * Math.PI); if (a > 0) { c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,215,170,${a})`; c.beginPath(); c.arc(x, y, 1 + q * 1.6, 0, 7); c.fill(); c.globalCompositeOperation = 'source-over'; } }
}
// ホサナの 入城
function drawEntry(c) {
  const t = G.t, e = G.c5entry || 0;
  let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6aa0e0'); g.addColorStop(.6, '#f8e0b0'); g.addColorStop(1, '#e8c890');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  cloud(c, 40, 20, 60, '#ffffff', .6); cloud(c, 180, 14, 70, '#ffffff', .5);
  // エルサレムの かべと 門
  c.fillStyle = '#d8c090'; c.fillRect(150, 50, 90, 62); c.fillStyle = '#c0a070'; for (let i = 0; i < 9; i++) c.fillRect(150 + i * 10, 44, 6, 7);
  c.fillStyle = '#2a1a0a'; c.beginPath(); c.moveTo(186, 112); c.lineTo(186, 84); c.quadraticCurveTo(198, 72, 210, 84); c.lineTo(210, 112); c.fill();
  c.fillStyle = '#e8c890'; c.fillRect(0, 112, W, H - 112);
  // みちに しかれた うわぎ
  ['#c84a3a', '#3a6ab0', '#8a5ab0', '#5a9a4a', '#d8a040', '#c84a3a'].forEach((col, i) => { c.fillStyle = col; c.fillRect(i * 38 + 4, 150 + (i % 2) * 3, 30, 6); });
  // ぐんしゅう（うしろ）
  for (let i = 0; i < 8; i++) { const x = 10 + i * 30, sw = Math.sin(t * 4 + i) * .5;
    figure(c, x, 136, .62, Object.assign({}, i % 2 ? A5.crowd : A5.crowd2, { pose: 'open', turn: x < 120 ? .5 : -.5 })); palmFrond(c, x + 9, 106, .9, sw); }
  // ろばに のった イエスさま（ひだりから みぎへ）
  const jx = 20 + e * 130, step = t * 6;
  donkey(c, jx, 166, 1.25, step);
  R.glow(jx + 2, 112, 40, 'rgba(255,240,200,A)', .3 + .2 * e);
  figure(c, jx + 2, 150, .9, Object.assign({}, ART.jesus, { sit: true, turn: .6, halo: e }));
  // こどもたち（まえ）
  for (let i = 0; i < 3; i++) { const x = [196, 226, 10][i], sw = Math.sin(t * 5 + i * 2) * .6;
    figure(c, x, 178, .7, Object.assign({}, A5.kid, { pose: 'open', turn: -.4 })); palmFrond(c, x + 10, 146, 1.1, sw); }
  // はなびら・ひかり
  for (let i = 0; i < 20; i++) { const p = PSP[i], y = (p.a * 200 + t * 20) % 190 - 10, x = (p.c * W + Math.sin(t + i) * 12) % W;
    c.fillStyle = i % 2 ? 'rgba(255,240,180,.7)' : 'rgba(120,200,120,.7)'; c.fillRect(x, y, 2, 2); }
}
// 宮きよめ
function drawCleanse(c) {
  const t = G.t, k = G.c5cl || 0;
  c.fillStyle = '#e8dcc0'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#d8c8a0'; c.fillRect(0, 0, W, 30);
  for (let i = 0; i < 5; i++) { c.fillStyle = '#f4ecd8'; c.fillRect(10 + i * 52, 20, 14, 110); c.fillStyle = '#c8b890'; c.fillRect(10 + i * 52, 20, 3, 110); c.fillRect(6 + i * 52, 18, 22, 5); }
  c.fillStyle = '#c8b890'; c.fillRect(0, 130, W, H - 130);
  // ひっくりかえる だい
  [[50, 140, -1], [190, 142, 1]].forEach(([x, y, d]) => {
    c.save(); c.translate(x, y); c.rotate(d * Math.min(1, k * 1.6) * 1.4);
    c.fillStyle = '#7a4a24'; c.fillRect(-24, -6, 48, 6); c.fillRect(-20, 0, 3, 12); c.fillRect(17, 0, 3, 12); c.restore(); });
  // ちらばる お金
  for (let i = 0; i < 24; i++) { const p = PSP[i], q = Math.min(1, k * 1.4), x = (i < 12 ? 50 : 190) + (p.c - .5) * 120 * q, y = 140 - Math.sin(q * Math.PI) * 50 * p.b + q * 20 * p.a;
    c.fillStyle = '#f0c040'; c.beginPath(); c.ellipse(x, y, 2, 1.4, t * 3 + i, 0, 7); c.fill(); }
  // とびたつ はと
  for (let i = 0; i < 8; i++) { const p = PSP[i + 30], q = Math.min(1, k * 1.2), x = 120 + (p.c - .5) * 200 * q, y = 120 - q * 100 * (0.6 + p.b) + Math.sin(t * 8 + i) * 2;
    c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(x, y, 4, 2.2, 0, 0, 7); c.fill(); const w = Math.sin(t * 16 + i) * 3; c.beginPath(); c.moveTo(x - 1, y); c.lineTo(x - 5, y - 3 - w); c.lineTo(x + 3, y - 1); c.fill(); }
  figure(c, 30, 176, .8, Object.assign({}, A5.crowd, { pose: 'open', turn: .4 }));
  figure(c, 212, 176, .8, Object.assign({}, A5.crowd2, { pose: 'open', turn: -.4 }));
  R.glow(120, 110, 50, 'rgba(255,240,200,A)', .3 + .2 * k);
  figure(c, 120, 174, 1.12, Object.assign({}, ART.jesus, { pose: k > .2 ? 'command' : 'side', turn: .2, wind: k }));
}
// さいごの ばんさん
function drawSupper(c) {
  const t = G.t, s = G.c5sup || 0;
  c.fillStyle = '#140c08'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#2a1c12'; c.fillRect(0, 0, W, 110);
  c.fillStyle = '#1a3050'; c.fillRect(100, 20, 40, 40); c.fillStyle = '#e8e8d0'; c.beginPath(); c.arc(128, 32, 5, 0, 7); c.fill();
  c.strokeStyle = '#3a2a1c'; c.lineWidth = 2; c.strokeRect(100, 20, 40, 40); c.beginPath(); c.moveTo(120, 20); c.lineTo(120, 60); c.moveTo(100, 40); c.lineTo(140, 40); c.stroke();
  R.glow(120, 110, 110, 'rgba(255,190,110,A)', .35 + .04 * Math.sin(t * 5));
  // でしたち
  const D = [A5.peter, A5.john, A5.crowd, A5.crowd2, A5.peter, A5.john];
  [22, 52, 82, 158, 188, 218].forEach((x, i) => figure(c, x, 134, .78, Object.assign({}, D[i], { sit: true, turn: x < 120 ? .5 : -.5, pose: s > .2 && i % 2 ? 'pray' : 'side' })));
  R.glow(120, 90, 46, 'rgba(255,240,200,A)', .3 + .3 * s);
  figure(c, 120, 136, 1, Object.assign({}, ART.jesus, { sit: true, pose: 'open', halo: .4 + .4 * s }));
  // テーブル
  c.fillStyle = '#5a3a1c'; c.fillRect(0, 128, W, 14); c.fillStyle = '#e8e0c8'; c.fillRect(0, 126, W, 4);
  c.fillStyle = '#3a2410'; c.fillRect(0, 142, W, H - 142);
  // パンと さかずき
  const pb = Math.min(1, s * 2), cu = Math.max(0, s * 2 - 1);
  R.glow(104, 120, 20, 'rgba(255,240,190,A)', .7 * pb); c.fillStyle = '#d8a860'; c.beginPath(); c.ellipse(104, 122, 9, 4, 0, 0, 7); c.fill(); c.fillStyle = '#a87840'; c.fillRect(103, 118, 2, 7);
  R.glow(138, 118, 20, 'rgba(255,200,200,A)', .7 * cu); c.fillStyle = '#c8a040'; c.beginPath(); c.moveTo(132, 112); c.lineTo(144, 112); c.lineTo(140, 120); c.lineTo(136, 120); c.closePath(); c.fill(); c.fillRect(137, 120, 2, 5); c.fillRect(134, 124, 8, 2);
  c.fillStyle = '#8a1a2a'; c.fillRect(133, 112, 10, 2);
  // ろうそく
  [[30, 124], [210, 124]].forEach(([x, y], i) => { c.fillStyle = '#f0e8d0'; c.fillRect(x - 1, y - 8, 3, 8); c.fillStyle = '#ffd060'; c.beginPath(); c.ellipse(x + .5, y - 11 + Math.sin(t * 9 + i) * .5, 1.6, 3, 0, 0, 7); c.fill(); R.glow(x, y - 11, 18, 'rgba(255,210,120,A)', .5); });
}
// ゲッセマネの いのり
function drawGarden(c) {
  const t = G.t, gp = G.c5gar || 0, an = Math.max(0, gp * 2 - 1);
  let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a0e20'); g.addColorStop(1, '#1a2030'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 30; i++) { const p = PSP[i]; c.fillStyle = `rgba(255,255,240,${.4 + .4 * Math.sin(t * 2 + i)})`; c.fillRect(p.c * W, p.a * 70, 1, 1); }
  R.glow(200, 30, 30, 'rgba(230,240,255,A)', .5); c.fillStyle = '#f0f0e0'; c.beginPath(); c.arc(200, 30, 9, 0, 7); c.fill();
  // オリーブの 木
  [[30, 120], [80, 110], [210, 118]].forEach(([x, y], i) => { c.fillStyle = '#1a140c'; c.fillRect(x - 3, y - 30, 6, 32);
    c.fillStyle = '#1a2a1a'; c.beginPath(); c.ellipse(x + Math.sin(t * .7 + i) * 1.5, y - 40, 26, 16, 0, 0, 7); c.fill(); c.fillStyle = '#243a24'; c.beginPath(); c.ellipse(x - 4, y - 44, 16, 9, 0, 0, 7); c.fill(); });
  c.fillStyle = '#1a1a16'; c.fillRect(0, 130, W, H - 130);
  // いわ
  c.fillStyle = '#3a3a40'; c.beginPath(); c.ellipse(140, 150, 36, 16, 0, Math.PI, 0); c.fill(); c.fillRect(104, 150, 72, 30);
  // ひかり（天使）
  if (an > 0) {
    R.glow(170, 60, 70, 'rgba(255,250,220,A)', .5 * an);
    c.save(); c.globalAlpha = an; figure(c, 172, 110, .8, Object.assign({}, A5.angel, { pose: 'open', turn: -.5, halo: 1 })); c.restore();
    for (let i = 0; i < 16; i++) { const p = PSP[i + 30], q = (t * .3 + p.a) % 1; c.fillStyle = `rgba(255,250,220,${.7 * an * (1 - q)})`; c.fillRect(150 + p.c * 50, 30 + q * 100, 1.5, 1.5); }
  }
  R.glow(126, 120, 40, 'rgba(220,230,255,A)', .2 + .2 * gp);
  figure(c, 126, 150, 1, Object.assign({}, ART.jesus, { pose: 'pray', sit: true, turn: .4, halo: .3 + .3 * an }));
  // ねむる でしたち（とおく）
  [[30, 170], [56, 172], [80, 170]].forEach(([x, y], i) => { c.fillStyle = ['#4a6a8a', '#c84a3a', '#8a7a4a'][i]; c.beginPath(); c.ellipse(x, y, 11, 5, 0, 0, 7); c.fill(); c.fillStyle = '#d8a070'; c.beginPath(); c.arc(x - 10, y - 2, 3.4, 0, 7); c.fill(); });
  c.fillStyle = 'rgba(200,210,255,.7)'; c.font = '8px sans-serif'; c.fillText('z', 40 + Math.sin(t * 2) * 2, 156 - (t * 6) % 10);
}
// 十字架（とおくから。しずかに）
function drawCross(c) {
  const t = G.t, k = G.c5cr || 0, dk = k < .6 ? Math.min(1, k / .45) : 1 - (k - .6) / .4 * .6, light = Math.max(0, (k - .6) / .4);
  let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgb(${Math.round(90 - 80 * dk)},${Math.round(70 - 64 * dk)},${Math.round(90 - 76 * dk)})`); g.addColorStop(1, `rgb(${Math.round(120 - 90 * dk)},${Math.round(60 - 50 * dk)},${Math.round(50 - 40 * dk)})`);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (light > 0) { R.glow(120, 40, 140 * light + 10, 'rgba(255,240,200,A)', .6 * light);
    for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + (i - 3.5) * .28 + Math.sin(t * .4 + i) * .02; c.fillStyle = `rgba(255,240,200,${.12 * light})`; c.beginPath(); c.moveTo(120, 40); c.lineTo(120 + Math.cos(a - .05) * 260, 40 + Math.sin(a - .05) * 260 + 300); c.lineTo(120 + Math.cos(a + .05) * 260, 40 + Math.sin(a + .05) * 260 + 300); c.fill(); } }
  // おか
  c.fillStyle = '#0a0606'; c.beginPath(); c.moveTo(0, H); c.lineTo(0, 150); c.quadraticCurveTo(120, 100, W, 150); c.lineTo(W, H); c.fill();
  // 3つの 十字架（シルエット）
  [[64, 128, .8], [120, 112, 1], [176, 128, .8]].forEach(([x, y, s]) => { c.fillStyle = '#050304'; c.fillRect(x - 2.5 * s, y - 62 * s, 5 * s, 64 * s); c.fillRect(x - 18 * s, y - 50 * s, 36 * s, 4.5 * s); });
  if (light > 0) R.glow(120, 70, 30, 'rgba(255,250,230,A)', .5 * light);
  // ちいさな 人びと
  for (let i = 0; i < 9; i++) { const x = 30 + i * 22 + (i > 4 ? 20 : 0); c.fillStyle = '#050304'; c.beginPath(); c.ellipse(x, 160 - Math.abs(4 - i) * 1.5, 3, 7, 0, 0, 7); c.fill(); c.beginPath(); c.arc(x, 151 - Math.abs(4 - i) * 1.5, 2.6, 0, 7); c.fill(); }
  if (dk > .5) for (let i = 0; i < 14; i++) { const p = PSP[i]; c.fillStyle = `rgba(160,140,180,${.15 * (dk - .5)})`; c.fillRect(((p.c * W) + t * 6 * p.b) % W, p.a * 120, 20, 1); }
}
// ほうむり
function drawBurial(c) {
  const t = G.t, k = G.c5tomb || 0;
  let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3a2a4a'); g.addColorStop(.6, '#c87a5a'); g.addColorStop(1, '#5a4030');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  R.glow(40, 112, 40, 'rgba(255,180,120,A)', .5); c.fillStyle = '#ffb070'; c.beginPath(); c.arc(40, 114, 9, Math.PI, 0); c.fill();
  c.fillStyle = '#5a5248'; c.beginPath(); c.ellipse(160, 126, 82, 64, 0, Math.PI, 0); c.fill();
  c.fillStyle = '#6a6258'; c.beginPath(); c.ellipse(150, 120, 60, 44, 0, Math.PI, 0); c.fill();
  c.fillStyle = '#100c0a'; c.beginPath(); c.ellipse(160, 124, 15, 20, 0, Math.PI, 0); c.fill(); c.fillRect(145, 104, 30, 20);
  c.fillStyle = '#3a3a2a'; c.fillRect(0, 122, W, H - 122);
  // ころがる いし（ふさぐ）
  const sx = 208 - k * 48;
  c.save(); c.translate(sx, 106); c.rotate(-k * 2.6);
  c.fillStyle = '#5a564e'; c.strokeStyle = '#2a2620'; c.lineWidth = 1.2; c.beginPath(); c.arc(0, 0, 18, 0, 7); c.fill(); c.stroke();
  c.fillStyle = '#4a4640'; c.beginPath(); c.arc(-5, -4, 4, 0, 7); c.fill(); c.restore();
  figure(c, 40, 176, .82, Object.assign({}, A5.woman, { pose: 'pray', sit: true, turn: .6 }));
  figure(c, 68, 178, .8, Object.assign({}, A5.maryB, { pose: 'pray', sit: true, turn: .6 }));
  for (let i = 0; i < 10; i++) { const p = PSP[i + 40]; c.fillStyle = `rgba(255,255,240,${(.3 + .3 * Math.sin(t * 2 + i)) * k})`; c.fillRect(p.c * W, p.a * 60, 1, 1); }
}
// ナルドの こうゆ（ヨハネ 12:3）ユーザーの 絵を うごかす
const ANO_IMG = new Image(); ANO_IMG.src = 'img/scenes/anoint.jpg';
const AM = { w: 806, h: 1079, jFace: [593, 222], jHand: [419, 296], judas: [211, 207], judHand: [196, 385], mFace: [348, 556],
  jar: [244, 711], mouth: [307, 741], foot: [333, 822], footTop: [400, 807], basin: [311, 993],
  candles: [[26, 400], [384, 381], [498, 310], [522, 52]], drip: [302, 792] };
const ASP = Array.from({ length: 80 }, (_, i) => ({ a: (i * 0.618) % 1, b: (i * 0.377 + .13) % 1, c: (i * 0.731 + .5) % 1 }));
function drawAnointArt(c) {
  if (!ANO_IMG.complete || !ANO_IMG.naturalWidth) return drawAnoint(c);
  const t = G.t, ez = p => p * p * (3 - 2 * p), lerp = (a, b, p) => a + (b - a) * p;
  const o = Math.min(1, G.c5oil || 0), oj = Math.min(1, G.c5oilJ || 0), ok = Math.min(1, G.c5oilK || 0);
  const p1 = ez(Math.min(1, o / .45)), p2 = ez(Math.max(0, Math.min(1, (o - .45) / .3))), p3 = ez(Math.max(0, (o - .75) / .25));
  // カメラ：イエスさまと でしたち → こうゆを そそぐ マリア → 足と かみ → へや ぜんたい → ユダ → イエスさま
  const k0 = [560, 250, 520], k1 = [330, 600, 460], k2 = [345, 800, 300], k3 = [403, 410, 806], kJ = [250, 250, 440], kK = [560, 290, 480];
  const key = i => { let v = lerp(lerp(lerp(k0[i], k1[i], p1), k2[i], p2), k3[i], p3); v = lerp(v, kJ[i], ez(oj)); return lerp(v, kK[i], ez(ok)); };
  let cx = key(0), cy = key(1), vw = key(2) * (1 - .012 * Math.sin(t * .45));
  const s = W / vw, FY = 70;
  cx = Math.max(W / 2 / s, Math.min(AM.w - W / 2 / s, cx));
  cy = Math.max(FY / s, Math.min(AM.h - (H - FY) / s, cy));
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  c.save(); c.translate(W / 2 - cx * s, FY - cy * s); c.scale(s, s);
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  c.drawImage(ANO_IMG, 0, 0, AM.w, AM.h);
  const rad = (x, y, r, rgb, a) => { if (a <= 0 || r <= 0) return; const g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
  const pulse = .85 + .15 * Math.sin(t * 2), pour = Math.min(1, o * 4) * (1 - p3 * .7);
  c.globalCompositeOperation = 'lighter';
  // ろうそくの ほのお（ゆらゆら）
  AM.candles.forEach(([x, y], i) => { const fl = .75 + .25 * Math.sin(t * 9 + i * 2.3) * Math.sin(t * 5.3 + i); rad(x, y - 4, 26 + 6 * fl, '255,200,120', .22 * fl); rad(x, y - 6, 7, '255,240,200', .35 * fl); });
  // イエスさまの かおと 手
  rad(AM.jFace[0], AM.jFace[1], 85, '255,236,200', (.1 + .08 * p3 + .1 * ok) * pulse);
  rad(AM.jHand[0], AM.jHand[1], 40, '255,236,200', (.06 + .14 * ok) * pulse);
  // マリアの かお（しずかな いのり）
  rad(AM.mFace[0], AM.mFace[1], 60, '255,225,180', (.06 + .1 * p1) * pulse);
  // こうゆの ながれ（つぼの くちから 足へ）
  if (pour > 0) {
    for (let i = 0; i < 18; i++) { const q = (t * .9 + i / 18) % 1, x = lerp(AM.mouth[0] - 4, AM.drip[0], q) + Math.sin(q * 9 + t * 3) * .8, y = lerp(AM.mouth[1] + 4, AM.drip[1], q);
      c.fillStyle = `rgba(255,214,120,${.55 * pour * (1 - q * .4)})`; c.beginPath(); c.arc(x, y, 1.6 + q * .8, 0, 7); c.fill(); }
    rad(AM.mouth[0], AM.mouth[1], 16, '255,230,160', .3 * pour * pulse);
    rad(AM.drip[0], AM.drip[1], 40, '255,220,150', .28 * pour * pulse);
  }
  // かみで ぬぐう ところの つや（ゆっくり うごく ひかり）
  if (p2 > 0) for (let i = 0; i < 4; i++) { const q = (t * .4 + i / 4) % 1, x = AM.foot[0] - 40 + q * 80, y = AM.foot[1] + 6 - Math.sin(q * Math.PI) * 14;
    rad(x, y, 14, '255,235,190', .25 * p2 * Math.sin(q * Math.PI)); }
  // こうゆの かおりが 家 いっぱいに ひろがる（金いろの もや）
  const spread = Math.min(1, o * 1.3 + p3);
  for (let i = 0; i < 46; i++) { const p = ASP[i], q = (t * (.06 + .05 * p.b) + p.a) % 1;
    const r0 = 30 + spread * 520 * p.c, ang = p.b * 6.28 + t * .1 * (p.a - .5);
    const x = AM.foot[0] + Math.cos(ang) * r0 * q + Math.sin(t * .7 + i) * 10, y = AM.foot[1] - q * (120 + spread * 620) + Math.sin(ang) * 40;
    const a = .45 * spread * Math.sin(q * Math.PI) * (.6 + .4 * Math.sin(t * 2 + i));
    if (a > 0) { c.fillStyle = `rgba(255,215,160,${a})`; c.beginPath(); c.arc(x, y, 1.2 + p.c * 1.8, 0, 7); c.fill(); } }
  rad(AM.foot[0], AM.foot[1] - 200, 140 + 260 * spread, '255,210,150', .1 * spread);
  // ユダの ほうを 見る とき：まわりが すこし くらく つめたく
  c.globalCompositeOperation = 'source-over';
  if (oj > 0 && ok < 1) { const a = .25 * ez(oj) * (1 - ez(ok)); c.fillStyle = `rgba(10,15,40,${a})`; c.fillRect(0, 0, AM.w, AM.h);
    c.globalCompositeOperation = 'lighter'; rad(AM.judas[0], AM.judas[1], 90, '120,140,200', .1 * ez(oj) * (1 - ez(ok))); c.globalCompositeOperation = 'source-over'; }
  c.restore();
}
// ---- ユーザーの 絵を うごかす（ホサナ・宮きよめ・さいごの ばんさん） ----
const ezA = p => p * p * (3 - 2 * p), lerpA = (a, b, p) => a + (b - a) * p;
const RSP = Array.from({ length: 90 }, (_, i) => ({ a: (i * 0.618) % 1, b: (i * 0.377 + .13) % 1, c: (i * 0.731 + .5) % 1 }));
// カメラ：[cx, cy, vw] を えがく じゅんびを して、ひかりの ふで rad を かえす
function artCam(c, img, cam) {
  const t = G.t; let [cx, cy, vw] = cam; vw *= 1 - .012 * Math.sin(t * .45);
  const s = W / vw, FY = 70;
  cx = Math.max(W / 2 / s, Math.min(806 - W / 2 / s, cx));
  cy = Math.max(FY / s, Math.min(1079 - (H - FY) / s, cy));
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  c.save(); c.translate(W / 2 - cx * s, FY - cy * s); c.scale(s, s);
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  c.drawImage(img, 0, 0, 806, 1079);
  return (x, y, r, rgb, a) => { if (a <= 0 || r <= 0) return; const g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
}
const camPath = (keys, ps) => [0, 1, 2].map(i => { let v = keys[0][i]; ps.forEach((p, k) => { v = lerpA(v, keys[k + 1][i], ezA(Math.max(0, Math.min(1, p)))); }); return v; });
// みどりの はっぱ（ふられる えだから まう）
function leaf(c, x, y, r, a, rot) { c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = `rgba(110,160,60,${a})`; c.beginPath(); c.ellipse(0, 0, r * 2.2, r * .7, 0, 0, 7); c.fill(); c.restore(); }
// しろい はと（はばたき）
function dove(c, x, y, s, flap, a) {
  c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha = a; c.fillStyle = '#f6f2ea'; c.strokeStyle = 'rgba(120,110,100,.5)'; c.lineWidth = .8;
  const w = Math.sin(flap) * 9;
  c.beginPath(); c.moveTo(-2, 0); c.quadraticCurveTo(-10, -6 - w, -18, -2 - w * 1.4); c.quadraticCurveTo(-10, 2, -2, 3); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(2, 0); c.quadraticCurveTo(10, -6 - w, 18, -2 - w * 1.4); c.quadraticCurveTo(10, 2, 2, 3); c.fill(); c.stroke();
  c.beginPath(); c.ellipse(0, 1, 4, 6, 0, 0, 7); c.fill(); c.beginPath(); c.arc(0, -5, 2.6, 0, 7); c.fill();
  c.restore(); c.globalAlpha = 1;
}

// ホサナ（マタイ 21:8-9）
const HOS_IMG = new Image(); HOS_IMG.src = 'img/scenes/hosanna.jpg';
const HM = { jFace: [393, 256], jBody: [400, 420], donkey: [437, 593], hooves: [420, 850], cloak: [370, 926], cloakMan: [230, 630], city: [593, 244], gate: [637, 304], sun: [560, 80],
  palms: [[178, 370], [570, 444], [704, 311], [170, 150], [610, 560], [763, 963]], faces: [[111, 459], [111, 385], [763, 593], [770, 459], [511, 519], [650, 440], [770, 380]] };
function drawEntryArt(c) {
  if (!HOS_IMG.complete || !HOS_IMG.naturalWidth) return drawEntry(c);
  const t = G.t, e = Math.min(1, G.c5entry || 0);
  // まちの とおくから → ろばに のった イエスさま → うわぎを しく 人 → ぜんたい
  const cam = camPath([[600, 250, 430], [405, 300, 470], [300, 710, 560], [403, 300, 806]], [e / .4, (e - .4) / .2, (e - .6) / .4]);
  const rad = artCam(c, HOS_IMG, cam), pulse = .85 + .15 * Math.sin(t * 2);
  c.globalCompositeOperation = 'lighter';
  rad(HM.sun[0], HM.sun[1], 260, '255,240,200', .2 + .05 * Math.sin(t * .7));
  // ひかりの すじ（そらから）
  for (let i = 0; i < 5; i++) { const a = .05 + .03 * Math.sin(t * .8 + i * 1.7); c.fillStyle = `rgba(255,240,200,${a})`; c.beginPath(); c.moveTo(HM.sun[0] - 20 + i * 10, 0); c.lineTo(HM.sun[0] - 260 + i * 120, 700); c.lineTo(HM.sun[0] - 200 + i * 120, 700); c.closePath(); c.fill(); }
  rad(HM.city[0], HM.city[1], 140, '255,235,190', .1 * pulse);
  rad(HM.jFace[0], HM.jFace[1], 90, '255,244,215', (.14 + .08 * e) * pulse);
  rad(HM.jBody[0], HM.jBody[1], 170, '255,240,210', .07 * pulse);
  // よろこぶ 人びとの かお
  HM.faces.forEach(([x, y], i) => rad(x, y, 40, '255,230,190', (.05 + .07 * e) * (.6 + .4 * Math.sin(t * 3 + i * 1.3))));
  // ふられる えだの まわりの ひかり
  HM.palms.forEach(([x, y], i) => rad(x + Math.sin(t * 3 + i) * 12, y + Math.cos(t * 3 + i) * 6, 50, '230,255,180', .07 * (.6 + .4 * Math.sin(t * 4 + i))));
  c.globalCompositeOperation = 'source-over';
  // まいおちる はっぱ
  for (let i = 0; i < 40; i++) { const p = RSP[i], q = (t * (.05 + .05 * p.b) + p.a) % 1, x = (p.c * 806 + Math.sin(t * 1.2 + i) * 30) % 806, y = q * 1079;
    leaf(c, x, y, 2.4 + p.b * 2, .55 * Math.sin(q * Math.PI), t * (1 + p.a) + i); }
  // ろばの 足もとの すなぼこり
  for (let i = 0; i < 12; i++) { const p = RSP[i + 50], q = (t * .4 + p.a) % 1; c.fillStyle = `rgba(230,210,170,${.25 * (1 - q)})`; c.beginPath(); c.arc(HM.hooves[0] - 40 + p.c * 80 + q * 20, HM.hooves[1] + 40 - q * 50, 4 + q * 10, 0, 7); c.fill(); }
  // ホサナ！の こえ（きらきら のぼる）
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 26; i++) { const p = RSP[i + 60 > 89 ? i : i + 60], q = (t * (.2 + .2 * p.b) + p.a) % 1, x = HM.faces[i % HM.faces.length][0] + (p.c - .5) * 60, y = HM.faces[i % HM.faces.length][1] - q * 200;
    const a = .5 * Math.sin(q * Math.PI); c.fillStyle = `rgba(255,248,215,${a})`; c.fillRect(x - 1.5, y - 1.5, 3, 3); }
  c.globalCompositeOperation = 'source-over';
  c.restore();
}

// 宮きよめ（マルコ 11:15-17）
const CLN_IMG = new Image(); CLN_IMG.src = 'img/scenes/cleanse.jpg';
const CM = { jFace: [326, 222], hand: [585, 170], whip: [267, 437], table: [444, 760], coins: [415, 874], box: [519, 741], cage: [207, 519], temple: [170, 185], sun: [700, 60],
  doves: [[681, 37], [556, 104], [674, 170], [748, 230], [141, 444], [200, 563], [133, 652]] };
function drawCleanseArt(c) {
  if (!CLN_IMG.complete || !CLN_IMG.naturalWidth) return drawCleanse(c);
  const t = G.t, k = Math.min(1, G.c5cl || 0);
  // ぜんたい → イエスさまの かお → ひっくりかえった だいと お金 → とびたつ はと → ぜんたい
  const cam = camPath([[403, 330, 806], [340, 240, 400], [450, 800, 470], [600, 150, 480], [403, 320, 806]], [k / .15, (k - .2) / .25, (k - .6) / .2, (k - .85) / .15]);
  const rad = artCam(c, CLN_IMG, cam), pulse = .85 + .15 * Math.sin(t * 2);
  c.globalCompositeOperation = 'lighter';
  rad(CM.sun[0], CM.sun[1], 300, '255,236,190', .14);
  rad(CM.jFace[0], CM.jFace[1], 80, '255,240,210', (.12 + .1 * Math.min(1, k * 4)) * pulse);
  rad(CM.hand[0], CM.hand[1], 50, '255,240,210', .14 * pulse);
  // お金の きらめき
  for (let i = 0; i < 24; i++) { const p = RSP[i], x = CM.coins[0] - 160 + p.c * 300, y = CM.coins[1] - 60 + p.b * 200, a = .7 * Math.max(0, Math.sin(t * 4 + i * 2.1)) ** 6;
    if (a > .02) { c.fillStyle = `rgba(255,240,170,${a})`; c.fillRect(x - .7, y - 5, 1.4, 10); c.fillRect(x - 5, y - .7, 10, 1.4); } }
  c.globalCompositeOperation = 'source-over';
  // ころがる コイン（だいが たおれた とき）
  const fall = Math.max(0, Math.min(1, (k - .2) / .35));
  if (fall > 0 && fall < 1) for (let i = 0; i < 14; i++) { const p = RSP[i + 30], q = Math.min(1, fall * (1.2 + p.a)), x = CM.box[0] - 30 + (p.c - .5) * 260 * q, y = CM.box[1] + 10 + 120 * q - Math.sin(q * Math.PI) * 60;
    c.fillStyle = `rgba(230,190,80,${1 - q * .5})`; c.beginPath(); c.ellipse(x, y, 6, 4, q * 6 + i, 0, 7); c.fill(); }
  // ちり・ほこり
  if (fall > 0) for (let i = 0; i < 16; i++) { const p = RSP[i + 50], q = (fall * 1.5 + p.a) % 1; c.fillStyle = `rgba(220,200,160,${.3 * (1 - q) * (1 - fall * .6)})`; c.beginPath(); c.arc(CM.table[0] - 150 + p.c * 300, CM.table[1] + 100 - q * 120, 5 + q * 14, 0, 7); c.fill(); }
  // とびたつ はと（かごから そらへ）
  const fly = Math.max(0, (k - .45) / .55);
  for (let i = 0; i < 9; i++) { const p = RSP[i + 70], q = ((fly + t * .06) * (0.8 + p.b * .5) + p.a * .3) % 1.3;
    if (fly <= 0 || q > 1) continue;
    const x = lerpA(CM.cage[0] + (p.c - .5) * 60, 420 + p.c * 380, q), y = lerpA(CM.cage[1], -40, q) + Math.sin(q * 6 + i) * 20;
    dove(c, x, y, 1.1 + p.a * .6, t * 14 + i, Math.min(1, fly * 3) * (1 - Math.max(0, q - .85) / .15)); }
  // もとから いる はとの まわりに はばたきの ひかり
  c.globalCompositeOperation = 'lighter';
  CM.doves.forEach(([x, y], i) => rad(x + Math.sin(t * 5 + i) * 3, y + Math.cos(t * 4 + i) * 3, 26, '255,255,240', .14 * (.6 + .4 * Math.sin(t * 6 + i))));
  c.globalCompositeOperation = 'source-over';
  c.restore();
}

// さいごの ばんさん（ルカ 22:19-20）
const SUP_IMG = new Image(); SUP_IMG.src = 'img/scenes/supper.jpg';
const SM = { jFace: [400, 296], bread: [396, 504], cup: [496, 652], loaf: [426, 741], jug: [326, 681], window: [615, 185], judas: [67, 259], recv: [274, 630],
  candles: [[178, 790], [167, 125], [785, 213]] };
function drawSupperArt(c) {
  if (!SUP_IMG.complete || !SUP_IMG.naturalWidth) return drawSupper(c);
  const t = G.t, s = Math.min(1, G.c5sup || 0);
  // よるの まど → 天を あおぐ イエスさまと パン → さかずき → ぜんたい
  const cam = camPath([[600, 190, 480], [400, 330, 440], [460, 640, 470], [403, 360, 806]], [s / .4, (s - .5) / .3, (s - .85) / .15]);
  const rad = artCam(c, SUP_IMG, cam), pulse = .85 + .15 * Math.sin(t * 2);
  // ユダの いた すみは くらく（へやを でて いった）
  { const g = c.createRadialGradient(SM.judas[0], SM.judas[1], 10, SM.judas[0], SM.judas[1], 170); g.addColorStop(0, 'rgba(0,0,0,.7)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(SM.judas[0] - 170, SM.judas[1] - 170, 340, 340); }
  c.globalCompositeOperation = 'lighter';
  // ろうそく（ゆらゆら）
  SM.candles.forEach(([x, y], i) => { const fl = .75 + .25 * Math.sin(t * 9 + i * 2.3) * Math.sin(t * 5.3 + i); rad(x, y, 34 + 8 * fl, '255,200,120', .24 * fl); rad(x, y - 4, 8, '255,240,200', .4 * fl); });
  // まどの そとの ほし
  for (let i = 0; i < 10; i++) { const p = RSP[i], a = .6 * Math.max(0, Math.sin(t * 2 + i * 1.9)); c.fillStyle = `rgba(230,235,255,${a})`; c.fillRect(540 + p.c * 150 - .8, 120 + p.b * 150 - .8, 1.6, 1.6); }
  // イエスさまの まわりの ひかり
  rad(SM.jFace[0], SM.jFace[1] - 20, 110, '255,240,205', .2 * pulse);
  // パン → さかずき（ことばに あわせて ひかる）
  const pb = Math.min(1, s * 2.2) * (1 - Math.max(0, (s - .5) * 1.2)), pc = Math.max(0, Math.min(1, (s - .5) * 2.5));
  rad(SM.bread[0], SM.bread[1], 70, '255,236,190', .35 * pb * pulse);
  rad(SM.loaf[0], SM.loaf[1], 80, '255,230,180', .12 * pb);
  rad(SM.cup[0], SM.cup[1] - 20, 60, '255,170,150', .3 * pc * pulse);
  rad(SM.cup[0], SM.cup[1] - 34, 14, '255,240,230', .5 * pc * pulse);
  // ひかりの つぶが のぼる（パンから、そして さかずきから）
  for (let i = 0; i < 30; i++) { const p = RSP[i + 20], q = (t * (.2 + .2 * p.b) + p.a) % 1, src = i % 2 ? SM.bread : SM.cup, w = i % 2 ? pb : pc;
    if (w <= 0) continue; const x = src[0] + (p.c - .5) * 70 + Math.sin(t + i) * 6, y = src[1] - q * 220;
    c.fillStyle = `rgba(255,246,210,${.6 * w * Math.sin(q * Math.PI)})`; c.fillRect(x - 1.3, y - 1.3, 2.6, 2.6); }
  c.globalCompositeOperation = 'source-over';
  c.restore();
}
R.c5art = { drawAnoint, drawAnointArt, drawEntry, drawEntryArt, drawCleanse, drawCleanseArt, drawSupper, drawSupperArt, drawGarden, drawCross, drawBurial }; // たしかめ よう

/* ---------- BGM ---------- */
const tracks = {
  passion: { bpm: 66, chords: 'Dm:8 | Bb:8 | Gm:8 | A:8 | Dm:8 | Gm:8 | A:4 A7:4 | Dm:8', harm: 'soft', padType: 'triangle', padVol: .02, voices: [
    { type: 'triangle', vol: .08, gate: .95, seq: 'A4:4 F4:2 D4:2 | D5:4 C5:2 Bb4:2 | Bb4:4 A4:2 G4:2 | A4:8 | F5:4 E5:2 D5:2 | D5:4 Bb4:4 | C#5:2 E5:2 G5:2 E5:2 | D5:8' },
    { type: 'triangle', vol: .06, gate: .95, seq: 'D3:8 | Bb2:8 | G2:8 | A2:8 | D3:8 | G2:8 | A2:8 | D3:8' },
  ] },
};

/* ========== だい5しょう ========== */
R.addChapter({
  no: 5,
  rare: 'c5_rare',
  title: '十字架への みち ― ホサナから ゴルゴタへ',
  gear: 'helmet',
  start: { map: 'c5olive', x: 38, y: 9, dir: 'up' },
  maps, enemies, items, quiz, tracks,
  async intro() {
    R.setRest('c5olive', 40, 3);
    await say([
      '― ベタニヤの 村 ―',
      'ページくん「{name}、ラザロさんが 生きかえってから、\nベタニヤは おおさわぎ だよ。」',
      'ページくん「すぎこしの まつりの 6日まえ……。\nイエスさまは シモンさんの 家に まねかれて いるんだって。」\n（ヨハネ 12:1）',
      'ページくん「村の まん中の 家の まえで、\nイエスさまが まって いるよ。」',
    ]);
  },
  hint(f) {
    if (!f.c5_anoint) return 'ベタニヤの 村の まん中、シモンさんの 家に 入って、イエスさまに はなしかけよう。';
    if (!f.c5_colt) return 'にしの さくに つながれた ろばの 子の もちぬしに はなしかけよう。';
    if (!f.c5_mid1) return 'ろばの 子を つれて、オリーブ山の みちを にしへ。みちを ふさぐ 大きな モヤモヤを たおそう。';
    if (!f.c5_entry) return 'オリーブ山の にしの はしへ いこう。';
    if (!f.c5_cleanse) return 'エルサレムの 町の 北の 門から 神殿へ。イエスさまに はなしかけよう。';
    if (!f.c5_tax) return '神殿の パリサイ人に はなしかけよう。';
    if (!f.c5_prepQ) return '神殿の おくの イエスさまに はなしかけよう。';
    if (!f.c5_prep) return '町の いどの そばで、水がめを かついだ 男の人を さがそう。';
    if (!f.c5_supper) return '町の 南西の 大きな 家の 2かいへ。イエスさまに はなしかけよう。';
    if (!f.c5_valley) return '町の 南東の 門から キデロンの たにへ。';
    if (!f.c5_pray1) return 'たにを わたって ゲッセマネの 園へ。イエスさまに はなしかけよう。';
    if (count(f, SLEEP) < 3) return `ねむって いる ペテロたちを おこそう（${count(f, SLEEP)}/3）。`;
    if (!f.c5_boss) return 'いのって いる イエスさまの ところへ。じゅんびを わすれずに！';
    if (!f.c5_denial) return '中庭の たきびの そばの ペテロに はなしかけよう。';
    if (!f.c5_verdict) return '中庭の おくの ピラトに はなしかけよう。';
    if (!f.c5_cyrene) return '中庭の にしの 門から ゴルゴタへの みちへ。イエスさまに おいつこう。';
    if (!f.c5_women) return 'みちを にしへ。イエスさまに はなしかけよう。';
    if (!f.c5_mid4) return 'まちの 門の まえの 大きな モヤモヤを たおそう。';
    if (!f.c5_cross) return 'ゴルゴタの おかの 上の イエスさまの ところへ。';
    return 'ページを めくろう……。';
  },
});
})();
