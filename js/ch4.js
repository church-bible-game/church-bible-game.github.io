/* =========================================================
   だい4しょう　エルサレムへの たび（12人の でし・まいごの ひつじ・10人の びょうきの 人・子どもを しゅくふく・
   ザアカイ・バルテマイ・よい サマリアじん・ラザロ）
   ガリラヤの 山の 村（12人を えらぶ・まいごの ひつじ）→ サマリアの さかいみち（ことわる 村・10人の びょうきの 人）
   → ヨルダンの むこうがわ（子どもを しゅくふく・お金もちの 青年・ラザロの しらせ・オグの しれん）
   → エリコの 町（バルテマイ・ザアカイ）→ エルサレムへの のぼりざか（よい サマリアじん・ゴリアテの しれん・ボス）
   → ベタニヤの 村（ラザロ、出て きなさい）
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
const sign = (x, y, text) => ({ id: `sign4_${x}_${y}`, x, y, pal: 'sign', still: true, talk: () => say(text) });
const people = (id, x, y, pal, lines, extra = {}) => Object.assign({ id, x, y, pal, talk: () => say(typeof lines === 'function' ? lines(F()) : lines) }, extra);
const deny = text => () => say(text);
const count = (f, keys) => keys.filter(k => f[k]).length;

/* ---------- かお・人の いろ ---------- */
Object.assign(R.PALS, {
  leper:    { h: '#6a6a6a', g: '#a8a8a0', b: '#9a968a', d: '#6a665c', c: '#b8b4a8', B: '#5a564c' },
  ruler:    { h: '#2a1a0a', g: '#e8c060', b: '#6a2a8a', d: '#4a1a62', c: '#e8c060', B: '#e8c060' },
  zac:      { h: '#3a2410', g: '#4a8a3a', b: '#3a7a5a', d: '#22503a', c: '#e8c060', B: '#e8c060' },
  samaritan:{ h: '#2a1a0a', g: '#d84a3a', b: '#c8a060', d: '#8a6a3a', c: '#d84a3a', B: '#5a3a1a' },
  levite:   { h: '#3a2a1a', g: '#ffffff', b: '#e8e0c8', d: '#b8b098', c: '#4a6ac8', B: '#4a6ac8' },
  wounded:  { h: '#3a2a1a', g: '#c8b890', b: '#b8a888', d: '#8a7a5a', c: '#c84a3a', B: '#5a3a1a' },
  lazarus:  { h: '#3a2410', g: '#ffffff', b: '#f4f0e4', d: '#c8c4b4', c: '#ffffff', B: '#d8d4c4' },
  martha:   { h: '#3a2410', g: '#d8a040', b: '#a84a2a', d: '#6a2a16', c: '#e8c890', B: '#6a3a1a' },
  maryB:    { h: '#2a1a0a', g: '#4a6aa8', b: '#5a7ab8', d: '#3a4a7a', c: '#e8e0d0', B: '#3a4a7a' },
  giant:    { h: '#2a1a0a', g: '#8a8a90', b: '#6a6a72', d: '#3a3a42', c: '#a8a8b0', B: '#c8a040' },
});
R.LONG_HAIR.add('martha'); R.LONG_HAIR.add('maryB');
Object.assign(R.ANIMALS, {
  coin:  { rows: ['..kkkk..', '.kyyyyk.', 'kyYyyYyk', 'kyyYYyyk', 'kyYyyYyk', '.kyyyyk.', '..kkkk..'], pal: { y: '#f0c040', Y: '#a87a18' } },
  stone: { rows: ['...kkkkkkk...', '.kkgggggggkk.', 'kgggGgggggggk', 'kggggggGggggk', 'kgGggggggggGk', 'kgggggggggggk', '.kkgggggggkk.', '...kkkkkkk...'], pal: { g: '#8a847a', G: '#5a5650' } },
});

/* ---------- おぼえる ことば ---------- */
const V = {
  shepherd: { ref: 'ヨハネ 10:11', text: 'わたしは よい ひつじかいです。\nよい ひつじかいは、ひつじの ために\nいのちを すてます。' },
  thanks:   { ref: 'Ⅰテサロニケ 5:18', text: 'どんな ことにも かんしゃ しなさい。\nそれが、イエスさまに ある、\nあなたがたへの 神さまの ねがいです。' },
  kids:     { ref: 'マルコ 10:14', text: '子どもたちを わたしの ところに\nこさせなさい。じゃま しては いけません。\n神の 国は このような 者たちの ものです。' },
  lost:     { ref: 'ルカ 19:10', text: '人の 子は、うしなわれた ものを\nさがして すくう ために きたのです。' },
  neighbor: { ref: 'ルカ 10:27', text: '心を つくし、たましいを つくし、\nちからを つくし、思いを つくして 神さまを あいしなさい。\nまた、となりびとを じぶんの ように あいしなさい。' },
  humble:   { ref: 'ルカ 18:14', text: 'だれでも じぶんを 高く する 者は ひくく され、\nじぶんを ひくく する 者は 高く されます。' },
  birds:    { ref: 'マタイ 6:26', text: 'そらの とりを 見なさい。たねも まかず、\nかりいれも しないのに、天の お父さまが\nやしなって くださるのです。' },
  rock:     { ref: 'マタイ 7:24', text: 'わたしの ことばを きいて おこなう 人は、\nいわの 上に 家を たてた\nかしこい 人に にて います。' },
  life:     { ref: 'ヨハネ 11:25', text: 'わたしは よみがえりです。いのちです。\nわたしを しんじる 者は、\nしんでも 生きるのです。' },
};

/* ---------- てき（モヤモヤ） ---------- */
const enemies = {
  c4_proud:    { name: 'いばりモヤモヤ', look: 'mask', kind: 'anger', L: 19, col: ['#2a1a3a', '#7a4aa8', '#e0c0ff'], moves: [{ name: 'えらそうな ことば', mul: 1.1 }], drop: { item: 'bread', p: .2 } },
  c4_ignore:   { name: 'みてみぬふりモヤモヤ', look: 'mist', kind: 'lonely', L: 19, col: ['#1a2a2a', '#4a6a6a', '#c0e0d8'], moves: [{ name: 'しらんぷり', mul: .7, st: 'para', p: .3 }], drop: { item: 'fig', p: .15 } },
  c4_boast:    { name: 'じまんモヤモヤ', kind: 'greed', L: 20, col: ['#3a2a08', '#c08a2a', '#ffe8a0'], moves: [{ name: 'じまんばなし', mul: 1.15 }], drop: { item: 'raisin', p: .1 } },
  c4_revenge:  { name: 'しかえしモヤモヤ', look: 'thorn', kind: 'anger', L: 20, col: ['#3a0a0a', '#a82a2a', '#ffb0a0'], moves: [{ name: 'やりかえし', mul: 1.25 }], drop: { item: 'antidote', p: .2 } },
  c4_grudge:   { name: 'ねにもつモヤモヤ', look: 'shell', kind: 'lonely', L: 21, hpMul: 1.1, defMul: 1.5, goldMul: 1.5, col: ['#2a2a3a', '#6a6a9a', '#d8d8ff'], moves: [{ name: 'ずっと おぼえてる', mul: .6, st: 'poison', p: .4 }], drop: { item: 'almond', p: .1 } },
  c4_forget:   { name: 'ありがとうわすれモヤモヤ', look: 'cloud', kind: 'lazy', L: 21, col: ['#2a2a2a', '#6a6a5a', '#e8e8c8'], moves: [{ name: 'とうぜんでしょ', mul: .9, mp: 5 }], drop: { item: 'dates', p: .15 } },
  c4_lookdown: { name: 'みくだしモヤモヤ', look: 'mask', acc: 'q', kind: 'lie', L: 22, col: ['#1a1a2a', '#4a4a8a', '#b0b8ff'], moves: [{ name: 'みおろす め', mul: 1.2 }, { name: 'ばかにする', mul: .8, st: 'para', p: .3 }], drop: { item: 'pomegranate', p: .1 } },
  c4_cling:    { name: 'しがみつきモヤモヤ', look: 'jar', acc: 'drool', kind: 'greed', L: 22, goldMul: 2, col: ['#3a2a0a', '#a8802a', '#ffe08a'], moves: [{ name: 'はなさないぞ', mul: 1.2 }], drop: { item: 'pomegranate', p: .15 } },
  c4_thirst:   { name: 'からからモヤモヤ', look: 'thorn', kind: 'fear', L: 23, col: ['#3a2410', '#a8703a', '#ffd8a0'], moves: [{ name: 'あつい かぜ', mul: 1.1, st: 'poison', p: .4 }, { name: 'すなあらし', mul: 1.3 }], drop: { item: 'almond', p: .15 } },
  c4_grief:    { name: 'かなしみモヤモヤ', look: 'cloud', acc: 'storm', kind: 'fear', L: 23, col: ['#0a1428', '#2a3a6a', '#a8c0f0'], moves: [{ name: 'なみだの あめ', mul: 1.1, mp: 6 }, { name: 'くらい きもち', mul: .8, st: 'para', p: .3 }], drop: { item: 'pomegranate', p: .15 } },
  // めずらしい きんぴか（5%で でる）
  c4_rare:     { name: 'きんぴかモヤモヤ', look: 'gem', rare: true, flee: .2, kind: 'greed', L: 21, hpMul: 2, atkMul: 2, defMul: 1.6, expMul: 70, goldMul: 3.5, col: ['#5a3a08', '#d0a02a', '#fff0a0'], moves: [{ name: 'まぶしい ひかり', mul: .8, st: 'para', p: .3 }, { name: 'きんの たいあたり', mul: 1.3 }], drop: { item: 'raisin', p: .5 } },
  // 中ボス・しれん・ボス
  c4_ignoreBig:  { name: 'ほうっておけの 大モヤモヤ', img: 'dagon', form: 'golem', kind: 'lonely', L: 20, big: true, hpMul: 4.2, atkMul: 1.05, expMul: 2.6, goldMul: 3, col: ['#0a2a2a', '#2a6a6a', '#a0f0e0'],
                   moves: [{ name: '「1ぴきぐらい いいさ」', mul: 1.4 }, { name: 'つめたい なみ', mul: 1.1, st: 'para', p: .3 }, { name: 'あきらめの うた', mul: .7, mp: 6 }] },
  c4_revengeBig: { name: 'しかえしの 大モヤモヤ', img: 'baal', form: 'demon', kind: 'anger', L: 21, big: true, hpMul: 4.4, atkMul: 1.08, expMul: 2.6, goldMul: 3.2, col: ['#3a0a04', '#c0401a', '#ffc070'],
                   moves: [{ name: '天からの 火（にせもの）', mul: 1.5 }, { name: 'いかりの ほのお', mul: 1.2, st: 'poison', p: .45 }, { name: 'ゆるさないぞ', mul: 1.1, st: 'para', p: .3 }] },
  c4_grabBig:    { name: 'うばいとりの 大モヤモヤ', img: 'leopard', form: 'demon', kind: 'greed', L: 23, big: true, hpMul: 4.4, atkMul: 1.06, expMul: 2.7, goldMul: 3.2, col: ['#2a1a04', '#a8781a', '#ffe090'],
                  moves: [{ name: 'とびかかり', mul: 1.4 }, { name: '4つの あたまで かみつく', mul: 1.2, st: 'poison', p: .4 }, { name: 'ぜんぶ よこせ', mul: 1.1, st: 'para', p: .3 }] },
  c4_og:         { name: 'バシャンの 王 オグ', img: 'og', form: 'golem', trial: true, kind: 'anger', L: 22, big: true, hpMul: 4.6, atkMul: 1.06, expMul: 2.8, goldMul: 3, col: ['#2a2a2a', '#6a6a6a', '#d8d8d8'],
                   moves: [{ name: 'てつの こぶし', mul: 1.4 }, { name: 'じひびき', mul: 1.1, st: 'para', p: .35 }, { name: 'てつの ベッドで おしつぶし', mul: 1.6 }],
                   trialWin: ['オグ「……ぬう。ちいさき 者よ、\nおまえの ちからは おまえの ものでは ないな。」', 'オグ「その うしろの おかた……神の 子か。\nみとめよう。とおるが よい。」', 'オグは みちを あけて くれた！'] },
  c4_goliath:    { name: 'ガテの ゴリアテ', img: 'goliath', form: 'golem', trial: true, kind: 'anger', L: 24, big: true, hpMul: 4.8, atkMul: 1.08, expMul: 3, goldMul: 3, double: .15, col: ['#2a2418', '#7a6a4a', '#e8d8a8'],
                   moves: [{ name: 'おおきな やり', mul: 1.5 }, { name: 'あざけりの ことば', mul: .8, mp: 6 }, { name: 'たての たいあたり', mul: 1.2, st: 'para', p: .3 }],
                   trialWin: ['ゴリアテ「…………。」', 'ゴリアテ「むかし、ちいさな ひつじかいの 少年に\nわしは まけた。いしころ ひとつでな。」', 'ゴリアテ「あの 少年も、おまえと おなじ 目を して いた。\n……神さまを しんじきった 目だ。みとめよう。」', 'ゴリアテは しずかに みちを あけた。'] },
  c4_boss:       { name: 'ごうまんの きょじん', img: 'nephilim', form: 'golem', fs: 1.05, kind: 'anger', L: 25, big: true, hpMul: 5.2, atkMul: 1.02, expMul: 3.2, goldMul: 4, double: .24, col: ['#1a0a1a', '#5a2a5a', '#f0b0f0'],
                   moves: [{ name: 'みおろしの いちげき', mul: 1.4 }, { name: '「おれさまが いちばん！」', mul: 1.6 }, { name: 'ふみつけ', mul: 1.2, st: 'para', p: .35 }, { name: 'ばかにする わらいごえ', mul: .7, mp: 7 }, { name: 'じまんの どく', mul: .9, st: 'poison', p: .45 }] },
};

/* ---------- どうぐ・だいじな もの ---------- */
const items = {
  pomegranate: { name: 'ざくろ', hp: 220, price: 70, info: 'HPが 220 かいふく。あまずっぱい！' },
  almond:      { name: 'アーモンド', mp: 40, price: 70, info: 'しんこうが 40 かいふく。カリカリ' },
  cedarstaff:  { name: 'レバノンすぎの つえ', slot: 'wpn', atk: 34, price: 1700 },
  sling:       { name: 'ダビデの いしなげ', slot: 'wpn', atk: 42, price: 2500 },
  linenrobe:   { name: 'あさの ころも', slot: 'arm', def: 30, price: 1600 },
  palmcloak:   { name: 'しゅろの マント', slot: 'arm', def: 37, price: 2400 },
  c4lamb:  { name: 'まいごの 子ひつじ', key: true, price: 0, info: 'ぶじに 見つかった 子ひつじ。ふるえて いる' },
  c4coin:  { name: 'ぎんか', key: true, price: 0, info: 'おばさんが なくした ぎんか 1まい' },
  c4water: { name: '水の つぼ', key: true, price: 0, info: 'ヤコブの いどの つめたい 水' },
  c4purse: { name: 'ザアカイの ふくろ', key: true, price: 0, info: 'ザアカイさんが かえす お金。3人に とどける' },
};

/* ---------- せいしょクイズ（c の 1ばんめが せいかい） ---------- */
const quiz = [
  { q: 'イエスさまが えらんだ\nでしは なん人？', c: ['12人', '7人', '10人', '3人'], hint: 'イスラエルの 部族の かずと おなじ。', ex: 'イエスさまは 12人を えらんで、\nいっしょに いさせ、つかわす ことに された。（マルコ 3:14）' },
  { q: '100ぴきの ひつじの うち\n1ぴき いなく なったら？', c: ['さがしに いく', 'あきらめる', '99ひきで いい', 'あたらしく かう'], hint: 'よい ひつじかいは どうするかな？', ex: '99ひきを のこして、いなく なった 1ぴきを\n見つけるまで さがし あるく。（ルカ 15:4）' },
  { q: '「わたしは よい ○○○○です」', c: ['ひつじかい', 'りょうし', 'おうさま', 'だいく'], hint: 'ひつじの せわを する 人。', ex: 'わたしは よい ひつじかいです。\n（ヨハネ 10:11）' },
  { q: 'なくした ぎんかを 見つけた 女の 人は\nどう した？', c: ['友だちと よろこんだ', 'だまって いた', 'また なくした', 'うった'], hint: 'うれしい ことは みんなで……。', ex: 'いっしょに よろこんで ください。\nなくした ぎんかを 見つけましたから。（ルカ 15:9）' },
  { q: 'イエスさまに いやされた 10人の うち、\nおれいを 言いに もどったのは？', c: ['1人', '10人', '5人', 'だれも いない'], hint: 'サマリアの 人 だったよ。', ex: 'ほかの 9人は どこに いるのですか。\n（ルカ 17:17）' },
  { q: 'イエスさまを むかえなかった 村に\nヤコブと ヨハネは なにを よぼうと した？', c: ['天からの 火', 'あめ', 'へいたい', 'ともだち'], hint: 'だから「かみなりの 子」と よばれたのかも。', ex: '主よ、天から 火を よびくだして\nかれらを やきつくしましょうか。（ルカ 9:54）' },
  { q: '「子どもたちを わたしの ところに\n○○○○○」', c: ['こさせなさい', 'かえしなさい', 'しからなさい', 'まちなさい'], hint: 'イエスさまは 子どもが だいすき。', ex: '子どもたちを わたしの ところに こさせなさい。\n（マルコ 10:14）' },
  { q: 'お金もちの 青年は イエスさまの ことばを きいて\nどう なった？', c: ['かなしんで さった', 'よろこんで ついて きた', 'おこった', 'わらった'], hint: 'ざいさんを たくさん もって いたんだ。', ex: '青年は かなしみながら たちさった。\nたくさんの ざいさんを もって いたからである。（マルコ 10:22）' },
  { q: 'ザアカイが のぼった 木は？', c: ['いちじくぐわの 木', 'オリーブの 木', 'しゅろの 木', 'ぶどうの 木'], hint: 'くわの なかまの 大きな 木。', ex: 'ザアカイは いちじくぐわの 木に のぼった。\n（ルカ 19:4）' },
  { q: 'ザアカイの しごとは？', c: ['ちょうぜいにんの かしら', 'さいし', 'ひつじかい', 'へいたいの たいちょう'], hint: 'マタイさんの もとの しごとと にている。', ex: 'ザアカイと いう 人が いた。\nちょうぜいにんの かしらで、お金もち だった。（ルカ 19:2）' },
  { q: 'ザアカイは だました 人に\nなんばい かえすと 言った？', c: ['4ばい', '2ばい', '10ばい', 'かえさない'], hint: 'よっつぶん！', ex: 'だれかから だまし とった ものは、\n4ばいに して かえします。（ルカ 19:8）' },
  { q: '目の 見えない バルテマイは\nイエスさまを なんと よんだ？', c: ['ダビデの 子', 'ラビ', 'ナザレの 人', 'ヨセフの 子'], hint: 'むかしの えらい 王さまの なまえ。', ex: 'ダビデの 子 イエスさま、\nわたしを あわれんで ください。（マルコ 10:47）' },
  { q: 'たおれた 人を たすけたのは？', c: ['サマリアの 人', 'さいし', 'レビの 人', 'だれも いない'], hint: 'ユダヤの 人と なかが わるかった 人たち。', ex: 'ある サマリアの 人が、その 人を 見て\nかわいそうに 思い、ちかよった。（ルカ 10:33）' },
  { q: 'サマリアの 人が やどやに\nはらったのは？', c: ['2デナリ', '100デナリ', '1デナリ', 'はらわなかった'], hint: 'ふつかぶんの おきゅうりょう。', ex: 'つぎの 日、2デナリを だして\nやどやの 主人に わたした。（ルカ 10:35）' },
  { q: 'ラザロの おねえさんたちの なまえは？', c: ['マルタと マリア', 'サラと リベカ', 'ルツと ナオミ', 'エバと ミリアム'], hint: 'ベタニヤの 村の しまい。', ex: 'ベタニヤは マリアと その きょうだい マルタの\n村で あった。（ヨハネ 11:1）' },
  { q: 'ラザロは おはかに 入って\nなん日 たって いた？', c: ['4日', '1日', '7日', '40日'], hint: 'マルタは「もう においます」と 言ったよ。', ex: 'イエスさまが ついた とき、ラザロは もう\n4日も おはかの 中に いた。（ヨハネ 11:17）' },
];

/* ---------- いろいろ ---------- */
const tileLooks = { w: 'いどだ。つめたい 水が はいって いる。', '~': 'ヨルダン川だ。ゆったり ながれて いる。', y: 'むぎが みのって いる。', T: 'しげった 木だ。', P: 'しゅろの 木だ。たかい ところに なつめやしの みが なって いる。', r: 'ごつごつした いわだ。', L: 'たびびとの テントだ。', x: 'ひつじの さくだ。', b: 'いしを ならべた わたり場だ。', ':': 'のはなが さいて いる。', d: 'あつい すなと いしの みちだ。', R: 'かたい いわかべだ。', C: 'くらい あなだ。' };

/* ========== マップ ========== */
const maps = {};

/* ---------- ガリラヤの 山の 村 ---------- */
const BIRDS = [[35, 2], [40, 4]];
const WORRY = ['c4_bird0', 'c4_bird1', 'c4_lily'];
const STONES = ['c4_stone0', 'c4_stone1', 'c4_stone2'];
const SHEEP = [[23, 4], [25, 5], [26, 4], [22, 6], [27, 6]];
maps.c4mount = {
  name: 'ガリラヤの 山の 村', bgm: f => (f.c4_twelve ? 'journey' : 'night'), bbg: 'field', houseBase: ',',
  dark: f => (f.c4_twelve ? (G.c4rain ? .55 : 0) : .42),
  src: [
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^...^^^^^^^^^^^^^^^^^^^^:::^^^^^',
    '^r..r.^^^^^^.....^^^^^^^^^^^^^^^^^:.:.:.:^^^',
    '^....r^^^^^^.T...^^^^xxxxxxxx^^^^:..T...:.^^',
    '^.r....^^^^^^...^^^^^x......x^^^^.:..,..:.^^',
    '^^....r^^^^^^.,.^^^^^x......x^^^^^..:,.:.^^^',
    '^^^..^^^^^^^^.,.^^^^^x......x^^^^^^^.,.^^^^^',
    '^^^^.^^^^^^^^.,.^^^^^xxxx.xxx^^^^^^^.,.^^^^^',
    '^^^^.,,,,,,,,,,,,,,,,,,,,,,,,^^^^^^^.,.^^^^^',
    'T.............,..............T.......,....rT',
    'T.HHHH..KJK...,..HHHH...HHHH.T.......,...rrT',
    'T.HIDH..QEQ...,..HVDH...HHDH.T.......,....rT',
    'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,.....T',
    'T...w.........,.......:....:.T...ddd.~~...rT',
    'T.:.......TT..,..yyyyy.....T.T..dddd.~~..rrT',
    'T.............,..yyyyy.......T...dd..~~...rT',
    'TT.T..........,.......T...TTTTT......~~..TTT',
    '^^^^^^^^^^^^^^,^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
  ],
  tileLooks: Object.assign({}, tileLooks, { T: 'かしの 木だ。' }),
  looks: [{ x: 4, y: 13, run: () => say(['いどを のぞいた。', 'ページくん「山の 水は つめたくて おいしいね。」']) },
    { x: 37, y: 1, run: lilyLook }, { x: 36, y: 1, run: lilyLook }, { x: 38, y: 1, run: lilyLook },
    ...[[42, 9], [41, 10], [42, 11]].map(([x, y], i) => ({ x, y, run: () => stoneLook(i) }))],
  enc: { rate: 1 / 13, list: [], zones: [{ x: 0, y: 1, w: 10, h: 8, list: ['c4_ignore', 'c4_proud', 'c4_boast'] }, { x: 0, y: 13, w: 30, h: 4, list: ['c4_proud', 'c4_boast', 'c4_ignore'] }, { x: 30, y: 9, w: 13, h: 8, list: ['c4_boast', 'c4_proud', 'c4_forget'] }] },
  warps: [
    { x: 14, y: 17, to: 'samroad', tx: 14, ty: 1, dir: 'down', when: f => f.c4_sheep, deny: () => say(F().c4_twelve ? 'ページくん「村の ひつじかいさんが こまって いるみたい。\nたびだつ まえに はなしを きこう！」' : 'ページくん「まずは 山の 上の イエスさまの ところへ いこう。」') },
    { x: 9, y: 11, to: 'church' },
    R.door(4, 11, 'cm_inn', 'inn'), R.door(19, 11, 'cm_shop', 'shop'), R.door(26, 11, 'cm_home'),
  ],
  chests: [{ x: 2, y: 2, id: 'c4_m1', item: 'pomegranate', n: 2 }, { x: 16, y: 2, id: 'c4_m2', item: 'almond', n: 2 }, { x: 2, y: 16, id: 'c4_m3', gold: 150 }, { x: 28, y: 13, id: 'c4_m4', item: 'cedarstaff' }, { x: 27, y: 4, id: 'c4_m5', item: 'antidote', n: 2 }, { x: 33, y: 3, id: 'c4_m6', item: 'dates', n: 3 }, { x: 40, y: 16, id: 'c4_m7', gold: 200 }],
  npcs: [
    people('innSign4', 6, 11, 'signInn', ['かんばん「INN ― 山の やどや」'], { still: true }),
    people('shopSign4', 21, 11, 'signShop', ['かんばん「どうぐや ― パン・くすり・ぶき・ふく」'], { still: true }),
    { id: 'jesusPray', x: 14, y: 2, pal: 'jesus', dir: 'up', when: f => !f.c4_twelve, talk: twelveEvent },
    { id: 'jesusVil', x: 15, y: 9, pal: 'jesus', dir: 'down', when: f => f.c4_twelve && !f.c4_sheep, talk: () => say(F().c4_lamb ? 'イエスさま「その 子ひつじを、ひつじかいの ところへ\nつれて いって あげよう。」' : 'イエスさま「ひつじかいが こまって いるね。\nいって あげよう、{name}。」') },
    { id: 'jesusExit', x: 15, y: 16, pal: 'jesus', dir: 'down', when: f => f.c4_sheep, talk: () => say('イエスさま「さあ、エルサレムへ のぼろう。\nサマリアを とおって いくよ。」\n（ルカ 9:51）') },
    { id: 'shepherd4', x: 24, y: 8, pal: 'shepherd', dir: 'up', talk: shepherdTalk },
    ...SHEEP.map(([x, y], i) => ({ id: 'sh' + i, x, y, pal: 'sheep', wander: 1, talk: () => say(F().c4_sheep && i === 0 ? '子ひつじは おかあさんひつじに\nぴったり くっついて いる。' : 'メエェ〜。') })),
    { id: 'lostLamb', x: 26, y: 5, pal: 'sheep', when: f => f.c4_sheep, talk: () => say('もどって きた 子ひつじだ。\nげんきに はねまわって いる！') },
    { id: 'lamb', x: 1, y: 3, pal: 'sheep', when: f => !f.c4_lamb, talk: lambTalk },
    { id: 'mid1', x: 4, y: 7, pal: 'moya-c4_ignoreBig', when: f => !f.c4_mid1, talk: mid1 },
    people('coinWoman', 6, 13, 'woman2', f => f.c4_coinDone ? ['おばさん「ぎんかが 見つかって、ほんとうに うれしいわ！」'] : f.c4_coinQ ? ['おばさん「ぎんかは 家の 中の どこかに あるはず……。\nあかりを つけて、よく さがして みて。」'] : ['おばさん「こまったわ……。たいせつな ぎんかを\n1まい なくして しまったの。」', 'おばさん「10まいの うちの 1まい だけど、\nわたしには とても たいせつなの。」', 'おばさん「村の ひがしの はしの わたしの 家の 中に\nある はずなんだけど……。」'], { talk: coinTalk }),
    people('oldMt', 11, 9, 'old', f => f.c4_twelve ? ['おじいさん「イエスさまは ひとばんじゅう 山で\nいのって おられたそうじゃ。」', 'おじいさん「たいせつな ことを きめる まえに、\nまず 神さまに きく。わしも そう したいのう。」'] : ['おじいさん「山の 上に だれか いるのう。\n……よるの あいだ ずっと いのって いるようじゃ。」']),
    people('kidMt', 20, 13, 'kid', ['こども「ぼく、ひつじを 100まで かぞえられるよ！\n……98、99……あれ？」'], { wander: 1 }),
    people('farmerMt', 16, 15, 'carpenter', ['のうふ「むぎの かりいれまで もう すこし。\nたねは 小さくても、こんなに たくさん みのるんだ。」']),
    people('travMt', 22, 9, 'trav', f => f.c4_twelve ? ['たびびと「ガリラヤから エルサレムへは、\nサマリアを とおるのが ちかみちさ。」', 'たびびと「でも、サマリアの 人たちは ユダヤの 人を\nあまり よく 思って いないんだ……。」'] : ['たびびと「よるの 山は さむいねえ。」']),
    // ひがしの おか（そらの とりと のの ゆり ― マタイ 6章）
    people('worryMan', 39, 3, 'merchant', f => f.c4_worry ? ['しょうにん「とりも ゆりも、なにも しんぱい して いなかった。\nわたしも 神さまに まかせて みるよ。」'] : ['しょうにん「……はぁ。」'], { when: f => f.c4_twelve, talk: worryTalk }),
    ...BIRDS.map(([x, y], i) => ({ id: 'bird' + i, x, y, pal: 'dove', wander: 2, when: f => f.c4_twelve, talk: () => birdTalk(i) })),
    people('viewMan', 34, 4, 'old', ['おじいさん「ここから ガリラヤ湖が よく 見えるじゃろう。」', 'おじいさん「むかし、イエスさまは こういう 山の 上で、\nおおぜいの 人に おはなしを された そうじゃ。」\n（マタイ 5:1）'], { when: f => f.c4_twelve }),
    // ひがしの 川べり（いわの 上の 家 ― マタイ 7章）
    people('wiseB', 40, 13, 'carpenter', [], { dir: 'left', when: f => f.c4_twelve, talk: wiseTalk }),
    people('foolB', 34, 13, 'trav', [], { dir: 'right', when: f => f.c4_twelve, talk: foolTalk }),
    people('quarryKid', 33, 10, 'kid', ['こども「ひがしの はしの いわは、かたくて\nとっても おもいんだよ。」'], { wander: 1, when: f => f.c4_twelve }),
  ],
};
async function twelveEvent() {
  G.bgmLock = true; stopBgm(.8);
  await say([
    'イエスさまは 山の 上で、ひとばんじゅう\n神さまに いのって おられた。\n（ルカ 6:12）',
    'ページくん「{name}……しずかに まって いよう。」',
  ]);
  await fadeOut(1); await wait(.6);
  set('c4_twelve');
  await fadeIn(1);
  playBgm('hope');
  await say([
    'あさに なった。山の 上に たくさんの でしたちが\nあつまって きた。',
    'イエスさまは その 中から 12人を えらび、\n「使徒」と よばれた。\n（ルカ 6:13）',
    'イエスさま「ペテロ、アンデレ、ヤコブ、ヨハネ、\nピリポ、バルトロマイ、マタイ……」',
    'イエスさま「トマス、アルパヨの 子 ヤコブ、タダイ、\nねっしんとうの シモン、そして イスカリオテの ユダ。」\n（ルカ 6:14-16）',
  ]);
  await R.bigArt(['thomas', 'jamesA', 'thaddaeus', 'simon', 'judas'], '12人の でし');
  ['thomas', 'jamesA', 'thaddaeus', 'simon', 'judas'].forEach(id => R.joinTeam(id));
  sfx.fanfare();
  await say([
    'トマス、ヤコブ(小)、タダイ、シモン、ユダが なかまに なった！\nこれで 12人 ぜんいん そろった！',
    'トマス「わたしは トマス。じぶんの 目で たしかめないと\nなっとく できない たち なんだ。よろしく。」',
    'ヤコブ(小)「わたしは アルパヨの 子 ヤコブ。\nヤコブが ふたり いるから『ヤコブ(小)』で いいよ。」',
    'タダイ「タダイです。……うたを うたうのが すきです。」',
    'ねっしんとうの シモン「シモンだ。ペテロと おなじ なまえだから、\n『ねっしんとうの シモン』と よんで くれ。\nわるい やつは ゆるさねえ！」',
    'ユダ「イスカリオテの ユダです。みんなの お金の\nふくろを あずかる ことに なりました。」\n（ヨハネ 12:6）',
    'ページくん「なかまが 12人に なったね！\nいっしょに たたかえるのは 3人まで。\nきょうかいで いれかえられるよ。」',
  ]);
  await say([
    'イエスさまは みんなを 見まわして 言われた。',
    'イエスさま「わたしは エルサレムへ いく。」',
    'イエスさまは、エルサレムへ いく けっしんを かためて、\nかおを まっすぐ そちらに むけられた。\n（ルカ 9:51）',
    'ペテロ「エルサレム……！ ついに 都へ いくんですね！」',
    'イエスさま「その まえに、ふもとの 村へ おりよう。\nこまって いる 人が いるようだ。」',
    'ページくん「山の みちを 下へ おりよう！」',
  ]);
  G.bgmLock = false; playBgm('journey');
}
async function shepherdTalk() {
  const f = F();
  if (!f.c4_twelve) return say('ひつじかい「……ねむれない。\nあの 子は どこへ いったんだ……。」');
  if (f.c4_sheep) return say(['ひつじかい「100ぴき ぜんぶ そろった！\nほんとうに ありがとう！」', 'ひつじかい「1ぴきでも かけたら、わしの むれは\nむれじゃ ないんだ。」']);
  if (hasItem('c4lamb')) return sheepReturn();
  if (!f.c4_sheepQ) {
    set('c4_sheepQ');
    return say([
      'ひつじかい「たのむ、てつだって くれ！\nひつじが 1ぴき、いなく なって しまったんだ。」',
      'ひつじかい「100ぴき いた はずが、なんど かぞえても 99ひき。\nまだ うまれたばかりの 子ひつじなんだ。」',
      'ひつじかい「きのうの ゆうがた、北西の いわの たにの ほうへ\nかけて いくのを 見た 人が いる……。」',
      'ひつじかい「でも、たにの 入り口に 大きな モヤモヤが いて、\nとおれないんだ。」',
      'ページくん「村の 北の みちを 西へ いくと、\nいわの たにの 入り口だよ！」',
    ]);
  }
  return say('ひつじかい「子ひつじは 北西の いわの たにだ。\nどうか たのむ……！」');
}
async function mid1() {
  const f = F();
  if (!f.c4_sheepQ) return say(['大きな モヤモヤが たにの 入り口を ふさいで いる……。', '？？？「…………ほうって おけ…………。」']);
  await say([
    '大きな モヤモヤが、ぬらりと たちあがった。',
    '？？？「たかが 1ぴき じゃないか……。\n99ひきも いれば じゅうぶん だろう……。\nほうって おけ……ほうって おけ……。」',
    'ページくん「『ほうっておけ』の 気もちだ！\n神さまは、ひとりも うしないたく ないんだよ！」',
  ]);
  const r = await R.shooter('c4_ignoreBig', {
    minion: 'c4_ignore', lambs: 3,
    intro: [
      'ページくん「たにの 中に、まいごの 子ひつじが\nほかにも まよいこんで いるよ！」',
      'ページくん「←↑↓→で うごこう（スマホは 画面を なぞっても いいよ）。\nひかりの ことばは じどうで でるよ！」',
      'ページくん「子ひつじに さわって 3びき たすけよう！\nあぶない ときは『けってい』で いのろう（のこりの かいすうは 右上に でるよ）。」',
    ],
  });
  if (r !== 'win') return say('ページくん「じゅんびが できたら、また いこう！」');
  set('c4_mid1');
  await say(['ページくん「たにの おくへ いこう！\nどこかで 子ひつじが ないて いるはず！」']);
}
async function lambTalk() {
  await say(['いわの かげで、子ひつじが ぶるぶる ふるえて いる。', '子ひつじ「メ……メエェ……。」', '{name}は 子ひつじを そっと だきあげた。']);
  give('c4lamb'); set('c4_lamb'); sfx.item();
  await say(['まいごの 子ひつじを 見つけた！', 'ページくん「よかった！ けがは して ないね。\nひつじかいさんの ところへ かえろう！」']);
}
async function sheepReturn() {
  takeItem('c4lamb'); set('c4_sheep');
  G.bgmLock = true; stopBgm(.6);
  await say([
    'ひつじかい「……あっ！！ その 子だ！」',
    'ひつじかいは 子ひつじを かたに のせて、\nなみだを ながして よろこんだ。',
    'ひつじかい「みんな、きいて くれ！ いっしょに よろこんで くれ！\nいなく なった ひつじが 見つかったんだ！」\n（ルカ 15:6）',
  ]);
  playBgm('hope');
  await say([
    'イエスさまが そばに きて、みんなに 言われた。',
    'イエスさま「100ぴきの ひつじを もって いる 人が、\nその 1ぴきを なくしたら、99ひきを のこして\n見つけるまで さがしに いかないだろうか。」\n（ルカ 15:4）',
    'イエスさま「そのように、ひとりの つみびとが 神さまの ところへ\nかえって くると、天では 大きな よろこびが あるのです。」\n（ルカ 15:7）',
    'イエスさま「わたしは よい ひつじかいです。\nよい ひつじかいは、ひつじの ために いのちを すてます。」\n（ヨハネ 10:11）',
  ]);
  await learnVerse(V.shepherd);
  giveGold(120); give('pomegranate', 2); sfx.coin();
  G.bgmLock = false; playBgm('journey');
  await say([
    'ひつじかい「これは おれいだ。とって おいて くれ。」\n（120デナリと ざくろを 2こ もらった！）',
    'ページくん「イエスさまに とって、ぼくたち ひとり ひとりが\nあの 子ひつじ なんだね。」',
    'イエスさま「さあ、エルサレムへ でかけよう。\n村の 南の みちから だよ。」',
  ]);
}
async function coinTalk() {
  const f = F();
  if (f.c4_coinDone) return say('おばさん「ぎんかが 見つかって、ほんとうに うれしいわ！」');
  if (hasItem('c4coin')) {
    takeItem('c4coin'); set('c4_coinDone'); giveGold(80); give('almond', 2); sfx.fanfare();
    return say(['おばさん「まあ！ わたしの ぎんか！」', 'おばさん「となりの 人たちも よんで こなくちゃ！\nいっしょに よろこんで ください！\nなくした ぎんかが 見つかったの！」\n（ルカ 15:9）', 'おばさん「これ、おれいよ。」\n（80デナリと アーモンドを 2こ もらった！）', 'ページくん「イエスさまも おなじ おはなしを したね。\n神さまは、ぼくたちを 見つけると そんなふうに\nよろこんで くださるんだって。」']);
  }
  set('c4_coinQ');
  return say(['おばさん「こまったわ……。たいせつな ぎんかを\n1まい なくして しまったの。」', 'おばさん「10まいの うちの 1まい だけど、\nわたしには とても たいせつなの。」', 'おばさん「村の ひがしの はしの わたしの 家の 中に\nある はずなんだけど……。さがして くれる？」']);
}
/* ---------- ひがしの おか：そらの とりと のの ゆり（マタイ 6:25-34） ---------- */
async function worryTalk() {
  const f = F();
  if (f.c4_worry) return say('しょうにん「とりも ゆりも、なにも しんぱい して いなかった。\nわたしも 神さまに まかせて みるよ。」');
  if (f.c4_worryQ && count(f, WORRY) >= 3) return worryDone();
  if (f.c4_worryQ) return say(`しょうにん「とりと ゆり……。ほんとうに それで\nしんぱいが へるのかい？」（${count(f, WORRY)}/3）\nページくん「とりを 2わ と、おかの てっぺんの ゆりを 見よう！」`);
  set('c4_worryQ');
  await say([
    'しょうにん「はぁ……しんぱいで しんぱいで、\nよるも ねむれないんだ。」',
    'しょうにん「あしたの パンは あるだろうか。\nきる ものは たりるだろうか。お金は……。」',
    'ページくん「イエスさまは、山の 上で こう おはなし されたよ。\n『そらの とりを 見なさい。のの ゆりを 見なさい』って。」\n（マタイ 6:26,28）',
    'しょうにん「とりと ゆりを？ ……わたしの かわりに\nよく 見て きて くれないか。」',
    'ページくん「この おかを とんで いる とりを 2わ と、\nてっぺんに さいて いる ゆりを 見に いこう！」',
  ]);
}
async function birdTalk(i) {
  const f = F();
  if (!f.c4_worryQ || f.c4_worry) return say('とり「クルックー。」');
  if (f['c4_bird' + i]) return say('とりは のんびり たねを ついばんで いる。');
  set('c4_bird' + i); sfx.item();
  await say([
    i === 0 ? 'とりは 地面の たねを ついばんで、\nたのしそうに とびたった。' : 'とりは 木の えだで はねを やすめて、\nきれいな こえで ないて いる。',
    'ページくん「とりは たねを まかないし、\nくらに たくわえも しない。\nでも、神さまが ちゃんと たべさせて いるんだね。」',
    `とりを 見た！（${count(F(), WORRY)}/3）`,
  ].concat(count(F(), WORRY) >= 3 ? ['ページくん「ぜんぶ 見たね！ しょうにんさんに おしえて あげよう！」'] : []));
}
async function lilyLook() {
  const f = F();
  if (!f.c4_worryQ || f.c4_lily) return say('しろい ゆりが、かぜに ゆれて いる。');
  set('c4_lily'); sfx.item();
  await say([
    'おかの てっぺんに、しろい ゆりが いちめんに さいて いる。',
    'ゆりは はたらきも せず、ぬのも おらない。\nでも、とても きれいな ふくを きて いるようだ。',
    'ページくん「イエスさまは 言ったよ。『えいがを きわめた\nソロモン王でさえ、この 花の ひとつほども\nきかざっては いなかった』って。」\n（マタイ 6:29）',
    `ゆりを 見た！（${count(F(), WORRY)}/3）`,
  ].concat(count(F(), WORRY) >= 3 ? ['ページくん「ぜんぶ 見たね！ しょうにんさんに おしえて あげよう！」'] : []));
}
async function worryDone() {
  set('c4_worry');
  await say([
    '{name}は、見て きた とりと ゆりの ことを はなした。',
    'しょうにん「とりも ゆりも、神さまが ちゃんと\nせわを して くださって いるのか……。」',
    'ページくん「イエスさまは こうも 言ったよ。\n『まず 神さまの 国を もとめなさい。そう すれば、\nひつような ものは みんな あたえられます』って。」\n（マタイ 6:33）',
    'しょうにん「わたしは、とりや ゆりより ずっと\nたいせつに されて いるんだね。」',
    'しょうにん「あしたの ことを しんぱい するのは やめて、\nきょう できる ことを しよう！」\n（マタイ 6:34）',
  ]);
  await learnVerse(V.birds);
  giveGold(100); give('pomegranate', 2); sfx.coin();
  await say('しょうにん「ありがとう！ これは おれいだよ。」\n（100デナリと ざくろを 2こ もらった！）');
}

/* ---------- ひがしの 川べり：いわの 上に たてた 家（マタイ 7:24-27） ---------- */
async function wiseTalk() {
  const f = F();
  if (f.c4_rock) return say('だいく「あらしにも びくとも しなかったよ。\nいわの 上に たてて ほんとうに よかった。」');
  if (f.c4_rockQ && count(f, STONES) >= 3) return rockStorm();
  if (f.c4_rockQ) return say(`だいく「いしは 北の いわばに あるよ。\nあと ${3 - count(f, STONES)}こ たのむ！」\nページくん「ひがしの はしの いわを しらべよう！」`);
  set('c4_rockQ');
  await say([
    'だいく「やあ。わたしは ここに 家を たてて いるんだ。」',
    'だいく「となりの 人は すなの 上に たてて いるけど、\nわたしは ふかく ほって、いわの 上に どだいを つくるよ。」',
    'だいく「でも、どだいの いしが あと 3こ たりないんだ。\n北の いわばから はこんで きて くれないか？」',
    'ページくん「北の いわばは、ひがしの はしだよ！」',
  ]);
}
async function foolTalk() {
  const f = F();
  if (f.c4_rock) return say(['となりの 人「……ぜんぶ ながされちゃった。」', 'となりの 人「こんどは わたしも、いわの 上に たてるよ。\nあの だいくさんに ならうんだ。」']);
  return say(['となりの 人「いわの 上に たてるなんて、たいへんな だけさ。\nすなの 上なら すぐに できあがるよ！」', 'となりの 人「あめなんて、ふらない ふらない！ はっはっは！」']);
}
async function stoneLook(i) {
  const f = F();
  if (!f.c4_rockQ || f.c4_rock) return say('ごつごつした いわだ。かたくて とても がんじょうだ。');
  if (f['c4_stone' + i]) return say('ここの いしは もう はこんだ。');
  set('c4_stone' + i); sfx.item(); G.shake = .3;
  const n = count(F(), STONES);
  await say([`よいしょ！ どだいに ちょうど いい いしを ほりだした！（${n}/3）`].concat(n >= 3 ? ['ページくん「3こ そろった！ だいくさんの ところへ もどろう！」'] : []));
}
async function rockStorm() {
  set('c4_rock');
  await say(['だいく「ありがとう！ これで どだいが かんせいだ！」', '{name}と だいくは、いわの 上に しっかりと 家を くみあげた。']);
  G.bgmLock = true; stopBgm(.8);
  await wait(.4);
  G.c4rain = 1; sfx.roar(); G.shake = 1.2; await flash(.5, .8);
  await say(['とつぜん、そらが まっくらに なった！', 'あめが ふって、こうずいが おしよせ、\nかぜが ふいて、家に うちつけた！\n（マタイ 7:25）']);
  G.shake = 1.5; sfx.hurt(); await flash(.4, .6);
  await say(['ドドドド……！ すなの 上の 家が、\nおおきな 音を たてて たおれた！', 'となりの 人「わああ！ わたしの 家がぁ！」\n（マタイ 7:27）']);
  await wait(.4);
  G.c4rain = 0; G.bgmLock = false; playBgm('journey');
  await say([
    'あらしが すぎさった。\nいわの 上の 家は、びくとも して いない。',
    'ページくん「イエスさまの おはなしと おなじだ！」',
    'ページくん「イエスさまは 言ったよ。『わたしの ことばを きいて\nそれを おこなう 人は、いわの 上に 家を たてた\nかしこい 人に にて います』って。」\n（マタイ 7:24）',
    'ページくん「イエスさまの ことばは、ぼくたちの\nこころの『いわ』なんだね。」',
  ]);
  await learnVerse(V.rock);
  giveGold(150); give('almond', 2); sfx.coin();
  await say(['だいく「ありがとう！ これは おれいだ。」\n（150デナリと アーモンドを 2こ もらった！）', 'となりの 人「……わたしも、いわの 上に たてなおすよ。\nてつだって くれて ありがとう。」']);
}
maps.cm_inn = R.makeRoom('inn', { id: 'cm_inn', name: '山の やどや', bgm: 'journey', ret: { map: 'c4mount', x: 4, y: 12 },
  keeper: { pal: 'inn', talk: () => inn(16, { text: 'やどや「INNへ ようこそ。ひとばん 16デナリ。\n山の あさは きもちが いいよ！」' }) } });
maps.cm_shop = R.makeRoom('shop', { id: 'cm_shop', name: '山の どうぐや', bgm: 'journey', ret: { map: 'c4mount', x: 19, y: 12 },
  keeper: { pal: 'merchant', talk: () => shop(['bread', 'driedfish', 'pomegranate', 'dates', 'almond', 'antidote', 'bookmark', 'cedarstaff', 'linenrobe'], { greet: 'どうぐや「エルサレムまで いくのかい？\nながい たびだ。しっかり そなえて いきな！」' }) } });
maps.cm_home = R.makeRoom('home', { id: 'cm_home', name: 'おばさんの 家', bgm: 'journey', ret: { map: 'c4mount', x: 26, y: 12 },
  chests: [{ x: 7, y: 4, id: 'c4_coin', item: 'c4coin' }, { x: 7, y: 2, id: 'c4_mh', item: 'bread', n: 3 }],
  npcs: [people('coinKid', 2, 3, 'kid', ['こども「おかあさん、ぎんかを なくして ずっと\nほうきで ゆかを はいて いるんだ。」', 'こども「へやの すみっこの ほうかなあ。」'])] });

/* ---------- サマリアの さかいみち ---------- */
const LEPERS = [[21, 2], [22, 3], [24, 3], [23, 2], [26, 3], [21, 4], [23, 4], [25, 4], [27, 4], [24, 2]];
maps.samroad = {
  name: 'サマリアの さかいみち', bgm: 'journey', bbg: 'field', houseBase: ',',
  src: [
    '^^^^^^^^^^^^^^,^^^^^^^^^^^^^^^',
    '^.T...........,.......T...^^^^',
    '^......r......,..........^^^^^',
    '^.HHHH.HHHH...,....r...L.....^',
    '^.HHDH.HDHH...,..............^',
    '^,,,,,,,,,,,,,,..............^',
    '^...w.........,......T.......^',
    '^.HHHH........,.KJK.....T....^',
    '^.HHDH........,.QEQ..........^',
    '^.............,,,,,,,,,.....T^',
    '^..T..................,.....^^',
    '^^..........T.........,..r...^',
    '^^^..............r....,......^',
    '^^^^..................,,,,,,,,',
    '^^^^^.............T.......T..^',
    '^^^^^^..............r.r......^',
    '^^^^^^^.................^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
  ],
  tileLooks: Object.assign({}, tileLooks, { w: 'ふるい いどだ。「ヤコブの いど」と よばれて いるらしい。' }),
  looks: [{ x: 4, y: 6, run: wellSam }],
  enc: { rate: 1 / 13, list: [], zones: [{ x: 15, y: 1, w: 15, h: 8, list: ['c4_revenge', 'c4_proud', 'c4_lookdown'] }, { x: 0, y: 9, w: 30, h: 8, list: ['c4_forget', 'c4_revenge', 'c4_grudge'] }] },
  warps: [
    { x: 14, y: 0, to: 'c4mount', tx: 14, ty: 16, dir: 'up' },
    { x: 29, y: 13, to: 'perea', tx: 1, ty: 7, dir: 'right', when: f => f.c4_lepers, deny: () => say(F().c4_mid2 ? 'ページくん「イエスさまが みちで まって いるよ！」' : 'ページくん「イエスさまと いっしょに いこう。\nイエスさまは 村の 入り口に いるよ。」') },
    { x: 17, y: 8, to: 'church' },
    { x: 4, y: 4, to: 'samroad', tx: 4, ty: 5, when: () => false, deny: deny('とが かたく しめられて いる。\n「ユダヤの 人は おことわり！」と こえが した。') },
    { x: 8, y: 4, to: 'samroad', tx: 8, ty: 5, when: () => false, deny: deny('とが しまって いる。\nまどから だれかが こっそり こちらを 見て いる……。') },
    R.door(4, 8, 'sam_home'),
  ],
  chests: [{ x: 1, y: 1, id: 'c4_s1', item: 'almond', n: 2 }, { x: 27, y: 10, id: 'c4_s2', gold: 160 }, { x: 8, y: 16, id: 'c4_s3', item: 'linenrobe' }, { x: 25, y: 15, id: 'c4_s4', item: 'pomegranate', n: 2 }],
  npcs: [
    sign(15, 2, 'かんばん「↑ ガリラヤ　→ ヨルダン川の わたり場　← サマリアの 村」'),
    { id: 'jesusSam', x: 15, y: 4, pal: 'jesus', dir: 'left', when: f => !f.c4_mid2, talk: jesusSam },
    { id: 'elder', x: 7, y: 5, pal: 'old', dir: 'right', talk: elderTalk },
    people('samWoman', 5, 6, 'woman2', f => f.c4_lepers ? ['女の 人「この 村の 人が いやされて、おれいを 言いに\nもどったって ほんとう？ ……あの 人が？」'] : ['女の 人「この いどは、むかし ヤコブが ほったのよ。」', '女の 人「わたしたち サマリアの 人と ユダヤの 人は、\nむかしから なかが わるいの……。」']),
    people('samKid', 9, 6, 'kid', ['こども「ユダヤの 人って、ぼくたちと はなしちゃ\nいけないって いうんでしょ？」', 'こども「……でも、きみは はなしかけて くれたね。」'], { wander: 1 }),
    { id: 'samRest', x: 18, y: 10, pal: 'trav', still: true, talk: () => inn(14, { text: 'たびびと「この テントで ひとばん 14デナリ。\nやすんで いくかい？」' }) },
    { id: 'samMerchant', x: 16, y: 10, pal: 'merchant', still: true, talk: () => shop(['bread', 'driedfish', 'pomegranate', 'dates', 'almond', 'antidote', 'bookmark', 'cedarstaff', 'linenrobe'], { greet: 'たびの しょうにん「サマリアの みちは モヤモヤが おおい。\nそなえあれば うれいなし、さ！」' }) },
    { id: 'thirsty', x: 12, y: 13, pal: 'old', talk: thirstyTalk },
    { id: 'jesusLep', x: 19, y: 9, pal: 'jesus', dir: 'up', when: f => f.c4_mid2 && !f.c4_lepers, talk: lepersEvent },
    ...LEPERS.map(([x, y], i) => ({ id: 'lep' + i, x, y, pal: 'leper', still: i % 3 === 0, when: f => f.c4_mid2 && !f.c4_lepers,
      talk: () => say(['びょうきの 人「……ちかよっては いけません！\nわたしたちは おもい ひふの びょうきなのです。」', 'びょうきの 人「でも……イエスさまに あいたい……！」']) })),
    { id: 'jesusSam2', x: 19, y: 9, pal: 'jesus', dir: 'down', when: f => f.c4_lepers, talk: () => say('イエスさま「ヨルダン川を わたって いこう。\nみちを 東へ、それから 南へ。」') },
    people('thanker', 20, 10, 'samaritan', ['サマリアの 人「わたしは きよく されました！\nかみさま、ありがとうございます！」', 'サマリアの 人「ほかの 9人も、いまごろ\nよろこんで いるでしょう。でも わたしは、\nどうしても おれいが 言いたかったんです。」'], { when: f => f.c4_lepers }),
  ],
  onEnter: async () => {
    const f = F();
    if (f.c4_samIn) return;
    set('c4_samIn'); R.setRest('samroad', 17, 9);
    await say(['ガリラヤの 山を こえると、そこは サマリアの 地。', 'ページくん「サマリアの 村だ。きょうは ここに\nとまれると いいけど……。」', 'ページくん「イエスさまが みちの ところで まって いるよ。」']);
  },
};
async function jesusSam() {
  const f = F();
  if (!f.c4_askVil) {
    set('c4_askVil');
    return say([
      'イエスさま「{name}、ヤコブと ヨハネと いっしょに\nサマリアの 村へ いって、とまる ところを\nたのんで きて くれるかい。」\n（ルカ 9:52）',
      'ヨハネ「まかせて ください！」',
      'ページくん「村の 入り口に いる おじいさんに\nたのんで みよう！」',
    ]);
  }
  if (!f.c4_refused) return say('イエスさま「村の 人に たのんで みて おくれ。」');
  return fireEvent();
}
async function elderTalk() {
  const f = F();
  if (f.c4_lepers) return say(['村の おさ「……あんたたちの 先生が、この 村の 者を\nいやして くださったと きいた。」', '村の おさ「あんな ひどい ことを 言ったのに……。\nわしは はずかしいよ。」']);
  if (f.c4_mid2) return say('村の おさ「…………。」\n（おさは 目を そらした）');
  if (!f.c4_askVil) return say('村の おさ「たびの 人かね。どこへ いく？」');
  if (f.c4_refused) return say('村の おさ「なんど きても おなじだ！\nエルサレムへ いく ユダヤの 人を\nとめる 家は ない！」');
  set('c4_refused');
  return say([
    'ヤコブ「こんにちは！ わたしたちの 先生、\nイエスさまが こんや とまる ところを さがして います。」',
    '村の おさ「その 人は どこへ いくのかね？」',
    'ヨハネ「エルサレムです！」',
    '村の おさ「エルサレム……！ ふん。それなら おことわりだ。」',
    '村の おさ「ユダヤの 人は、わしらの ことを ばかに して\nエルサレムの 神殿にしか おがみに いかない。\nそんな 人を とめる 家は、この 村には ない！」\n（ルカ 9:53）',
    'ページくん「……ことわられちゃった。\nイエスさまの ところへ もどろう。」',
  ]);
}
async function fireEvent() {
  G.bgmLock = true; stopBgm(.6);
  await say([
    'ヤコブ「主よ！ あの 村の 人たち、ひどいです！」',
    'ヨハネ「主よ、天から 火を よびくだして、\nあの 村を やきつくしましょうか！」\n（ルカ 9:54）',
    'ねっしんとうの シモン「そうだ、そうだ！ やっちまえ！」',
    'ページくん「{name}は どう 思う？」',
  ], true);
  const c = await choose(['「やっちゃえ！」', '「それは ちがうと 思う」']); hide();
  if (c === 0) await say(['{name}の 心にも、もやもやと いかりが わいて きた……。', 'イエスさまは {name}を じっと 見つめた。かなしそうな 目だった。']);
  else await say('{name}「……それは、ちがうと 思う。」');
  await say([
    'イエスさまは ふりむいて、ヤコブと ヨハネを しかられた。\n（ルカ 9:55）',
    'イエスさま「わたしが きたのは、人を ほろぼす ためでは なく、\nすくう ためなのだよ。」',
  ]);
  sfx.dark(); R.shake(1);
  await say([
    'すると、みんなの いかりが ひとつに あつまって、\nもえあがる 大きな モヤモヤに なった！',
    '？？？「ゆるすな……しかえし しろ……！\n天から 火を ふらせろ……！」',
    'ページくん「『しかえし』の 気もちだ！\nむかし エリヤが カルメル山で たたかった\nにせものの 神バアルに そっくりだ！」',
  ]);
  G.bgmLock = false;
  const r = await battle('c4_revengeBig');
  if (r !== 'win') return;
  set('c4_mid2');
  await say([
    'しかえしの 大モヤモヤは はれて きえた！',
    'ヨハネ「……わたし、はずかしいです。\nあの 村の 人たちも、神さまが つくった 人なのに。」',
    'ヤコブ「わたしも だ。ごめんなさい。」',
    'こうして みんなは、ほかの 村へ むかった。\n（ルカ 9:56）',
    'ページくん「イエスさまが みちの さきで まって いるよ。」',
  ]);
}
async function lepersEvent() {
  G.bgmLock = true; stopBgm(.6);
  await say([
    'みちを すすむと、とおくの ほうに 10人の 人が たって いた。',
    'おもい ひふの びょうきの 人たちだ。\nびょうきが うつらない ように、村の 外で\nくらさなければ ならなかったのだ。',
    '10人「イエスさま！ 先生！\nわたしたちを あわれんで ください！」\n（ルカ 17:13）',
    'イエスさま「いきなさい。さいしの ところへ いって、\nからだを 見せなさい。」\n（ルカ 17:14）',
    '10人は いわれた とおりに あるきだした。すると……。',
  ]);
  sfx.heal(); await flash(.8, .7);
  playBgm('hope');
  await say([
    'あるいて いる うちに、10人の からだは\nすっかり きよく なった！',
    '10人「なおった！ なおったぞ！」',
    '9人は そのまま はしって いって しまった。',
    'でも、ひとりだけが 大きな こえで 神さまを\nほめたたえながら もどって きた。',
    'その 人は イエスさまの 足もとに ひれふして、\nかんしゃ した。サマリアの 人 だった。\n（ルカ 17:15-16）',
    'イエスさま「10人 きよく されたのでは なかったか。\nほかの 9人は どこに いるのか。」\n（ルカ 17:17）',
    'イエスさま「たちあがって いきなさい。\nあなたの しんこうが あなたを すくったのです。」\n（ルカ 17:19）',
  ]);
  await learnVerse(V.thanks);
  set('c4_lepers');
  G.bgmLock = false; playBgm('journey');
  await say(['ページくん「『ありがとう』って、わすれやすい ことばだね。\nぼくも 神さまに ちゃんと 言おう！」', 'ねっしんとうの シモン「サマリアの 人が……いちばん さいしょに\nありがとうを 言いに きた。……ふん。」', 'ページくん「みちを 東へ すすむと ヨルダン川の\nわたり場だよ！」']);
}
async function wellSam() {
  const f = F();
  if (!f.c4_thirstQ || f.c4_thirstDone) return say('ふるい いどだ。「ヤコブの いど」と よばれて いるらしい。');
  if (hasItem('c4water')) return say('つぼは もう 水で いっぱいだ。');
  give('c4water'); sfx.heal();
  return say(['いどの 水を くんだ。とても ふかい いどだ！', '水の つぼを てに いれた！']);
}
async function thirstyTalk() {
  const f = F();
  if (f.c4_thirstDone) return say('おじいさん「あの 水の あじは わすれん。\nいのちの 水の ようじゃった。」');
  if (hasItem('c4water')) {
    takeItem('c4water'); set('c4_thirstDone'); give('palmcloak'); sfx.fanfare();
    return say(['おじいさん「みず……！ ありがたい……！」', 'おじいさんは ごくごくと 水を のんだ。', 'おじいさん「ふう……いきかえった！ わしは ユダヤの もんじゃが、\nサマリアの いどの 水を もらうとはのう。」', 'おじいさん「これは わしが たびで つかって いた マントじゃ。\nもって いきなさい。」', '「しゅろの マント」を もらった！']);
  }
  set('c4_thirstQ');
  return say(['おじいさんが みちばたに すわりこんで いる。', 'おじいさん「の、のどが からから じゃ……。\nサマリアの 村には たのみにくくてのう……。」', 'ページくん「村の まん中に いどが あったよ！\n水を くんで きて あげよう！」']);
}
maps.sam_home = R.makeRoom('home', { id: 'sam_home', name: 'サマリアの おばあさんの 家', bgm: 'journey', ret: { map: 'samroad', x: 4, y: 9 },
  chests: [{ x: 7, y: 2, id: 'c4_sh', item: 'dates', n: 3 }],
  npcs: [people('samGran', 2, 2, 'woman2', f => f.c4_lepers
    ? ['おばあさん「うちの むすこが びょうきを なおして もらって\nかえって きたのよ！ イエスさまと いう かたに！」', 'おばあさん「ユダヤの 人も、サマリアの 人も ない。\nあの かたは、だれでも だいじに して くださるのね。」']
    : ['おばあさん「おや、ユダヤの 子かい。\n……いいんだよ、おはいり。」', 'おばあさん「村の 人たちは かたくなでね。ごめんよ。」', 'おばあさん「わたしの むすこはね、おもい ひふの びょうきで\n村の 外で くらして いるんだよ……。」'])] });

/* ---------- ヨルダンの むこうがわ（ペレア） ---------- */
const KIDS = ['c4_kid1', 'c4_kid2', 'c4_kid3'];
maps.perea = {
  name: 'ヨルダンの むこうがわ', bgm: 'river', bbg: 'river', houseBase: ',',
  src: [
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^..~~~.T......T.......T.....T^',
    '^..~~~.....HHHH..HHHH...HHHH.^',
    '^..~~~.....HIDH..HVDH...HHDH.^',
    '^..~~~.,,,,,,,,,,,,,,,,,,,,,,^',
    '^..~~~.,......:......KJK..:..^',
    '^..~~~.,...T.......:.QEQ.....^',
    ',,,bbb,,..................T..^',
    '^..~~~......TT...............^',
    '^..~~~..T...TT...r....T......^',
    '^..~~~..................r....^',
    '^..~~~..r.....T........^^r^^^^',
    '^..~~~..................,,,,,,',
    '^..~~~.....:..........^^^^^^^^',
    '^..~~~..T.......T.....T......^',
    '^..~~~......r...........T....^',
    '^..~~~.T.........:.....r.....^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
  ],
  tileLooks: Object.assign({}, tileLooks, { T: 'オリーブの 木だ。' }),
  enc: { rate: 1 / 13, list: [], zones: [{ x: 0, y: 8, w: 30, h: 9, list: ['c4_cling', 'c4_lookdown', 'c4_grudge'] }, { x: 0, y: 1, w: 3, h: 6, list: ['c4_forget', 'c4_cling'] }] },
  warps: [
    { x: 0, y: 7, to: 'samroad', tx: 28, ty: 13, dir: 'left' },
    { x: 29, y: 12, to: 'jericho', tx: 1, ty: 8, dir: 'right', when: f => f.c4_og, deny: deny('ページくん「オグが とおせんぼ して いる……！」') },
    { x: 22, y: 6, to: 'church' },
    R.door(13, 3, 'pe_inn', 'inn'), R.door(19, 3, 'pe_shop', 'shop'), R.door(26, 3, 'pe_home'),
  ],
  chests: [{ x: 1, y: 1, id: 'c4_p1', item: 'almond', n: 2 }, { x: 27, y: 1, id: 'c4_p2', gold: 180 }, { x: 9, y: 16, id: 'c4_p3', item: 'pomegranate', n: 3 }, { x: 28, y: 16, id: 'c4_p4', item: 'sling' }],
  npcs: [
    people('innSignP', 15, 3, 'signInn', ['かんばん「INN ― ヨルダンの やどや」'], { still: true }),
    people('shopSignP', 21, 3, 'signShop', ['かんばん「どうぐや ― たびの どうぐ・ぶき・ふく」'], { still: true }),
    sign(8, 6, 'かんばん「← ヨルダン川の わたり場　→ エリコへの ふるい みち」'),
    { id: 'jesusPe', x: 15, y: 7, pal: 'jesus', dir: 'down', when: f => !f.c4_lazNews, talk: jesusPerea },
    // イエスさまの まわりに あつまった 人びと（マルコ 10:1）。ラザロの しらせで イエスさまが うごくまで いる
    ...[
      [13, 6, 'crowd', 'right', 'おとこの 人「イエスさまの おはなしを ききに\nガリラヤから ついて きたんだ。」'],
      [14, 6, 'woman', 'down', 'おんなの 人「イエスさまの おはなしは、\nむずかしい ことも わかりやすいのよ。」'],
      [16, 6, 'old', 'down', 'おじいさん「ありがたや……。\nもっと ちかくで おききしたいのう。」'],
      [17, 6, 'fisher', 'left', 'りょうし「すごい 人だかりだ。\nうしろの ほうは 声が きこえないよ！」'],
      [12, 7, 'trav', 'right', 'たびびと「となりの 村からも、\nどんどん 人が あつまって きて いるよ。」'],
      [13, 7, 'woman2', 'right', 'おんなの 人「びょうきの 人が、イエスさまに\nいやして いただいたんですって！」\n（マタイ 19:2）'],
      [18, 7, 'carpenter', 'left', 'おとこの 人「ファリサイ派の 人たちも、\nなにか ききたそうに して いるね。」\n（マルコ 10:2）'],
      [11, 8, 'shepherd', 'right', 'ひつじかい「この あたりの 人は、みんな\nイエスさまを まって いたんだ。」'],
      [18, 8, 'crowd', 'up', 'おとこの 人「おしあわないで！\nイエスさまの お顔が 見えないよ。」'],
    ].map(([x, y, pal, dir, line], i) => people('peCrowd' + i, x, y, pal, [line], { dir, still: true, when: f => !f.c4_lazNews })),
    { id: 'jesusPe2', x: 21, y: 12, pal: 'jesus', dir: 'right', when: f => f.c4_lazNews && !f.c4_og, talk: () => say('イエスさま「ユダヤへ いこう。ラザロが まって いる。」') },
    { id: 'jesusPe3', x: 21, y: 12, pal: 'jesus', dir: 'right', when: f => f.c4_og, talk: () => say('イエスさま「エリコへ いこう。」') },
    { id: 'mother1', x: 12, y: 5, pal: 'woman', talk: motherTalk },
    people('mother2', 18, 6, 'woman2', f => f.c4_bless ? ['おかあさん「イエスさまが うちの 子を だいて、\nいのって くださったの！」'] : ['おかあさん「うちの 子も、イエスさまに\nしゅくふく して いただきたいわ。」']),
    { id: 'kid1', x: 16, y: 1, pal: 'kid', when: f => f.c4_kidsQ && !f.c4_kid1, talk: () => findKid(1, 'いえの うらで しゃがんで いた！\nこども「みつかっちゃった〜！」') },
    { id: 'kid2', x: 1, y: 15, pal: 'kid', when: f => f.c4_kidsQ && !f.c4_kid2, talk: () => findKid(2, '川の むこうの くさむらに かくれて いた！\nこども「すごい！ よく わかったね！」') },
    { id: 'kid3', x: 27, y: 16, pal: 'kid', when: f => f.c4_kidsQ && !f.c4_kid3, talk: () => findKid(3, 'いわの かげに まるく なって いた！\nこども「……ねむっちゃってた。」') },
    ...[[14, 8], [16, 8], [17, 7]].map(([x, y], i) => people('blessKid' + i, x, y, 'kid', ['こども「イエスさまの おひざ、あったかかった！」'], { when: f => f.c4_bless, wander: 1 })),
    { id: 'ruler', x: 17, y: 8, pal: 'ruler', dir: 'up', when: f => f.c4_bless && !f.c4_ruler, talk: rulerEvent },
    { id: 'og', x: 25, y: 12, pal: 'moya-c4_og', when: f => !f.c4_og, talk: ogTalk },
    people('ogAside', 22, 11, 'giant', ['オグ「……とおるが よい、ちいさき 者よ。」', 'オグ「わしは むかし、モーセの ころの 王で あった。\nてつの ベッドで ねて いたものよ。」\n（申命記 3:11）', 'オグ「じぶんの 大きさに たよって いた わしは、\nたおれた。……おまえは なにに たよる？」'], { when: f => f.c4_og, still: true }),
    people('peOld', 9, 9, 'old', ['おじいさん「むかし ヨハネさんが この あたりで\nバプテスマを さずけて おったよ。」\n（ヨハネ 10:40）', 'おじいさん「ヨハネさんは しるしは なにも しなかったが、\nあの かたの ことは ぜんぶ ほんとうじゃった。」\n（ヨハネ 10:41）']),
    people('peFisher', 6, 10, 'fisher', ['りょうし「ヨルダン川は ガリラヤ湖から 死海まで\nながれて いるんだ。」']),
  ],
  onEnter: async () => {
    const f = F();
    if (f.c4_pereaIn) return;
    set('c4_pereaIn'); R.setRest('perea', 22, 7);
    await say(['ヨルダン川を わたって、川の むこうがわに ついた。', 'ここにも たくさんの 人が イエスさまを\nまって いた。\n（マルコ 10:1）', 'ページくん「イエスさまの まわりに 人が あつまって いるよ。」']);
  },
};
async function motherTalk() {
  const f = F();
  if (f.c4_bless) return say('おかあさん「ありがとう、{name}。\nあの子たち、ずっと にこにこ しているわ。」');
  const n = count(f, KIDS);
  if (f.c4_kidsQ && n >= 3) return say('おかあさん「みんな そろったわ！\nイエスさまの ところへ いきましょう！」\nページくん「イエスさまに はなしかけよう！」');
  if (f.c4_kidsQ) return say(`おかあさん「あと ${3 - n}人……。\nかくれんぼが じょうずな 子たちなのよ。」`);
  set('c4_kidsQ');
  return say([
    'おかあさん「こんにちは。うちの 子たちを イエスさまに\nしゅくふく して いただきたくて、つれて きたの。」',
    'おかあさん「……なのに、かくれんぼを はじめちゃって、\nどこかへ いって しまったのよ！」',
    'おかあさん「3人 いるの。見つけて きて くれない？」',
    'ページくん「さがそう！ 家の うら、川の むこう、\nいわの かげ……あやしいね。」',
  ]);
}
async function findKid(n, text) {
  set('c4_kid' + n); sfx.item();
  const got = count(F(), KIDS);
  await say([text, `子どもを 見つけた！（${got}/3）`].concat(got === 3 ? ['ページくん「3人 そろった！ おかあさんの ところへ もどろう！」'] : []));
}
async function jesusPerea() {
  const f = F();
  if (!f.c4_kidsQ || count(f, KIDS) < 3) return say(['イエスさまは 人びとに 神さまの ことを おしえて いる。', 'イエスさま「{name}、あの おかあさんが こまって いるようだよ。」']);
  if (!f.c4_bless) return blessEvent();
  if (!f.c4_ruler) return say('イエスさま「…………。」\n（イエスさまは、ひとりの 青年を じっと 見て いる）');
  return lazarusNews();
}
async function blessEvent() {
  await say([
    'おかあさんたちが 子どもを つれて、イエスさまに ちかづいた。',
    'ユダ「こらこら！ 先生は おつかれなんだ。\n子どもの あいてを して いる ひまは ないよ！」',
    'ペテロ「そうだ。かえった かえった！」\n（マルコ 10:13）',
    'こどもたち「……え〜ん……。」',
  ]);
  G.bgmLock = true; stopBgm(.6);
  await say([
    'それを 見た イエスさまは、ひどく おこられた。',
    'イエスさま「子どもたちを わたしの ところに こさせなさい。\nじゃま しては いけません。」',
    'イエスさま「神の 国は、このような 者たちの ものなのです。」\n（マルコ 10:14）',
  ]);
  G.c4bless = 0;
  await cut(drawBlessingArt);
  playBgm('hope');
  await R.animate(4, t => { G.c4bless = t; });
  await say([
    'イエスさまは 子どもたちを だきあげ、\nひとり ひとりに 手を おいて しゅくふく された。\n（マルコ 10:16）',
    'イエスさま「子どもの ように 神さまを うけいれる 人で なければ、\nけっして 神の 国に 入る ことは できません。」\n（マルコ 10:15）',
  ]);
  await learnVerse(V.kids);
  await endCut();
  G.c4bless = 0;
  set('c4_bless');
  G.bgmLock = false; playBgm('river');
  giveGold(100); give('almond', 2); sfx.coin();
  await say(['おかあさん「ありがとう、{name}！ これ、おれいよ。」\n（100デナリと アーモンドを 2こ もらった！）', 'ページくん「イエスさまは 子どもが だいすき なんだね！\nもちろん {name}の ことも！」', 'ページくん「あれ？ りっぱな ふくを きた 人が\nイエスさまの ほうへ はしって くるよ。」']);
}
async function rulerEvent() {
  await say([
    'りっぱな ふくの 青年が はしって きて、\nイエスさまの まえに ひざまずいた。',
    '青年「よい 先生。えいえんの いのちを うける ためには、\nなにを したら よいでしょうか。」\n（マルコ 10:17）',
    'イエスさま「おきてを しって いるでしょう。ころしては いけない、\nぬすんでは いけない、父と 母を うやまえ……。」',
    '青年「先生、そういう ことは みんな、子どもの ころから\nまもって きました。」\n（マルコ 10:20）',
    'イエスさまは 青年を じっと 見つめ、いつくしんで 言われた。',
    'イエスさま「あなたに かけて いる ものが 1つ あります。\nかえって、もちものを うって、まずしい 人たちに\nあげなさい。そして、わたしに ついて きなさい。」\n（マルコ 10:21）',
  ]);
  sfx.sad();
  await say([
    '青年は かおを くもらせ、かなしみながら たちさった。\nたくさんの ざいさんを もって いたからである。\n（マルコ 10:22）',
    'ペテロ「……それでは、だれが すくわれる ことが\nできるのでしょう？」',
    'イエスさま「人に できる ことでは ありません。\nでも 神さまには できます。神さまには なんでも できるのです。」\n（マルコ 10:27）',
    'ページくん「お金や もちものに しがみついて いると、\nいちばん たいせつな ものが 見えなく なるんだね……。」',
  ]);
  set('c4_ruler');
  await say('ページくん「イエスさまに はなしかけよう。」');
}
async function lazarusNews() {
  G.bgmLock = true; stopBgm(.6);
  await say([
    'そこへ、ひとりの つかいが いきを きらして かけこんで きた。',
    'つかい「イエスさま！ ベタニヤの マルタさんと マリアさんから\nことづけです！」',
    'つかい「『主よ、あなたが あいして おられる ラザロが\nびょうきです』と……！」\n（ヨハネ 11:3）',
    'イエスさま「この びょうきは しで おわる ものでは ない。\n神さまの えいこうが あらわれる ための ものだ。」\n（ヨハネ 11:4）',
  ]);
  playBgm('sorrow');
  await say(['イエスさまは、マルタと マリアと ラザロを あいして おられた。\nそれなのに、いまいる ところに 2日 とどまられた。\n（ヨハネ 11:5-6）']);
  await fadeOut(1); await wait(.6); await fadeIn(1);
  await say([
    '2日 たって、イエスさまは 言われた。',
    'イエスさま「もう いちど ユダヤへ いこう。\nわたしたちの 友 ラザロは ねむって いる。\nわたしは おこしに いく。」\n（ヨハネ 11:7, 11）',
    'イエスさま「……ラザロは しんだのです。」\n（ヨハネ 11:14）',
    'ペテロ「ユダヤへ!? この まえ、エルサレムの 人たちは\n先生を いしで うとうと したのに……！」',
    'みんなが だまりこんだ その とき、トマスが 言った。',
    'トマス「……いこう。わたしたちも いって、\n先生と いっしょに しのうじゃないか。」\n（ヨハネ 11:16）',
    'ページくん「トマスさん……！」',
    'イエスさま「さあ、いこう。エリコを とおって、\nベタニヤへ。みちは 東の ふるい みちだ。」',
  ]);
  set('c4_lazNews');
  G.bgmLock = false; playBgm('river');
}
async function ogTalk() {
  const f = F();
  if (!f.c4_lazNews) return say(['ふるい みちに、見あげるほど 大きな 人が\nすわりこんで いる……。', 'ページくん「せいしょの ずっと まえの ページから\nでて きた 人みたい……。いまは そっと して おこう。」']);
  await say([
    '？？？「まて。ここは わしの みちだ。」',
    'ページくん「あれは……バシャンの 王 オグ！\nモーセの ころの きょじんの 王さまだ！」\n（申命記 3:1-11）',
    'オグ「ちいさき 者よ。わしは だれにも まけた ことは\nない……いや、いちど だけ ある。」',
    'オグ「この みちを とおりたくば、ちからを しめせ！\nこれは たたかいでは ない。しれんだ！」',
    'ページくん「『しれん』だって！ たおすんじゃ なくて、\nみとめて もらおう！」',
  ]);
  const r = await battle('c4_og', { intro: 'バシャンの 王 オグが たちはだかった！\n（しれん：かてば みとめて もらえる）' });
  if (r !== 'win') return;
  set('c4_og');
  await say(['ページくん「みとめて もらえたね！\nこの ふるい みちを 東へ すすむと エリコだよ！」', 'トマス「……ほんとうに いくんだな。よし。」']);
}
maps.pe_inn = R.makeRoom('inn', { id: 'pe_inn', name: 'ヨルダンの やどや', bgm: 'river', ret: { map: 'perea', x: 13, y: 4 },
  keeper: { pal: 'inn', talk: () => inn(16, { text: 'やどや「INNへ ようこそ。ひとばん 16デナリ。\n川の おとを ききながら ゆっくり おやすみ。」' }) } });
maps.pe_shop = R.makeRoom('shop', { id: 'pe_shop', name: 'ヨルダンの どうぐや', bgm: 'river', ret: { map: 'perea', x: 19, y: 4 },
  keeper: { pal: 'merchant', talk: () => shop(['bread', 'driedfish', 'pomegranate', 'dates', 'almond', 'antidote', 'bookmark', 'cedarstaff', 'linenrobe', 'sling'], { greet: 'どうぐや「ダビデの いしなげ！ ちいさくても\nきょじんを たおした どうぐと おなじ かたちだよ！」' }) } });
maps.pe_home = R.makeRoom('home', { id: 'pe_home', name: 'かわべの 家', bgm: 'river', ret: { map: 'perea', x: 26, y: 4 },
  chests: [{ x: 7, y: 2, id: 'c4_ph', item: 'pomegranate', n: 2 }],
  npcs: [people('peHome', 2, 2, 'carpenter', ['おじさん「お金もちの 青年を 見たかい？\nあの 人は、この あたりで いちばんの お金もちさ。」', 'おじさん「らくだが はりの あなを とおる ほうが、\nお金もちが 神の 国に 入るより やさしい……か。\nふしぎな ことを 言う かただなあ。」\n（マルコ 10:25）'])] });

/* ---------- エリコの 町 ---------- */
const PAY = ['c4_pay1', 'c4_pay2', 'c4_pay3'];
maps.jericho = {
  name: 'エリコの 町', bgm: 'oasis', bbg: 'desert', houseBase: ',',
  src: [
    'PPPPPPPPPPPPPPPPPPPPPPPPPPPPPP',
    'P..P......HHHH..HHHH...KJK...P',
    'P.........HHDH..HVDH...QEQ...P',
    'P,,,,,,,,,,,,,,,,,,,,,,,,,,,,P',
    'P...P.........,.......P......P',
    'P.HHHH.....T..,..HHHH....P...P',
    'P.HIDH........,..HHDH........P',
    'P,,,,,,,,,,,,,,,,,,,,,,,,,,,,,',
    ',.............,.......P......P',
    'P..P..........,....w.........P',
    'P.........HHHH,......HHHH....P',
    'P..yyyy...HDHH,......HHDH....P',
    'P..yyyy.......,..............P',
    'P.............,..P...P...P...P',
    'PPPPPPPPPPPPPPPPPPPPPPPPPPPPPP',
  ],
  tileLooks: Object.assign({}, tileLooks, { T: 'いちじくぐわの 大きな 木だ。えだが ひくく はりだして いる。', P: 'しゅろの 木だ。エリコは「しゅろの 町」と よばれて いる。' }),
  looks: [{ x: 11, y: 5, run: () => say(F().c4_zac ? ['いちじくぐわの 木だ。', 'ページくん「ザアカイさんが のぼった 木だね！」'] : ['いちじくぐわの 木だ。えだが ひくく はりだして いて、\nのぼりやすそうだ。']) }],
  warps: [
    { x: 0, y: 8, to: 'perea', tx: 28, ty: 12, dir: 'left' },
    { x: 29, y: 7, to: 'jroad', tx: 1, ty: 17, dir: 'right', when: f => f.c4_zac, deny: () => say(F().c4_bart ? 'ページくん「イエスさまは まだ この 町に いるよ。\n町の まん中へ いって みよう！」' : 'ページくん「イエスさまと いっしょに いこう。」') },
    { x: 24, y: 2, to: 'church' },
    R.door(12, 2, 'je_zac'), R.door(18, 2, 'je_shop', 'shop'), R.door(4, 6, 'je_inn', 'inn'), R.door(19, 6, 'je_homeF'), R.door(11, 11, 'je_widow'), R.door(23, 11, 'je_homeH'),
  ],
  chests: [{ x: 1, y: 1, id: 'c4_j1', item: 'pomegranate', n: 2 }, { x: 28, y: 13, id: 'c4_j2', gold: 200 }, { x: 1, y: 13, id: 'c4_j3', item: 'almond', n: 2 }, { x: 28, y: 4, id: 'c4_j4', item: 'oil' }],
  npcs: [
    people('innSignJ', 6, 6, 'signInn', ['かんばん「INN ― しゅろの やどや」'], { still: true }),
    people('shopSignJ', 20, 2, 'signShop', ['かんばん「どうぐや ― なつめやし・ざくろ・ぶき・ふく」'], { still: true }),
    { id: 'jesusJe', x: 6, y: 7, pal: 'jesus', dir: 'left', when: f => !f.c4_bart, talk: () => say('イエスさまの まわりは 人で いっぱいだ。') },
    // イエスさまを とりかこむ 大ぜいの 人（ルカ 18:36）。バルテマイの 目が 見える ように なるまで いる
    ...[
      [5, 7, 'crowd2', 'right', '「イエスさまだ！ ナザレの イエスさまだ！」'],
      [7, 7, 'woman', 'left', '女の 人「わたし、ガリラヤから ずっと\nついて きたの！」'],
      [8, 7, 'old', 'left', 'おじいさん「どれどれ、どの かたが イエスさまじゃ？\nとしよりには よく 見えんのう。」'],
      [9, 7, 'trav', 'left', 'たびびと「すぎこしの まつりで エルサレムへ いく\n人が、みんな ここを とおるんだ。」'],
      [6, 6, 'crowd', 'down', '「おい、おすなよ！」'],
      [7, 6, 'woman2', 'down', '女の 人「イエスさまが びょうきの 人を\nいやされたって、ほんとう？」'],
      [8, 6, 'merchant', 'down', 'しょうにん「みせを しめて 見に きたよ。\nこんな 人だかりは はじめてだ！」'],
      [6, 8, 'kid', 'up', 'こども「かたぐるま して〜！ 見えないよ〜！」'],
      [7, 8, 'fisher', 'up', 'りょうし「ガリラヤから いっしょに きたんだ。\nイエスさまの おはなしは なんど きいても いいね。」'],
      [8, 8, 'carpenter', 'up', 'おとこの 人「この 先生は エルサレムで\n王さまに なるんだろうか？」'],
      [9, 8, 'shepherd', 'left', 'ひつじかい「町じゅうの 人が あつまって きたみたいだ。」'],
      [7, 9, 'crowd2', 'up', '「まえへ いけない……！」'],
    ].map(([x, y, pal, dir, line], i) => people('jeCrowd' + i, x, y, pal, [line], { dir, still: true, when: f => !f.c4_bart })),
    { id: 'bart', x: 2, y: 9, pal: 'trav', dir: 'right', still: true, when: f => !f.c4_bart, talk: bartEvent },
    people('bartCrowd1', 4, 8, 'crowd', ['「イエスさまが とおるぞ！ みちを あけろ！」'], { when: f => !f.c4_bart }),
    people('bartCrowd2', 5, 9, 'crowd2', ['「わあ、すごい 人！ まえが 見えない！」'], { when: f => !f.c4_bart }),
    people('bartNew', 13, 8, 'trav', ['バルテマイ「見える！ 見えるんだ！\nそらの あおさ……しゅろの みどり……！」', 'バルテマイ「わたしは イエスさまに ついて いく！」\n（マルコ 10:52）'], { when: f => f.c4_bart }),
    { id: 'jesusZac', x: 12, y: 6, pal: 'jesus', dir: 'up', when: f => f.c4_bart && !f.c4_zac, talk: zacEvent },
    { id: 'zacchaeus', x: 9, y: 4, pal: 'zac', dir: 'right', when: f => f.c4_bart && !f.c4_zacTree, talk: zacTalk },
    { id: 'zacTree', x: 11, y: 5, pal: 'zac', dir: 'down', still: true, when: f => f.c4_zacTree && !f.c4_zac, talk: () => say('ザアカイ「……見える！ ここなら イエスさまが よく 見える！」') },
    ...[[10, 4], [12, 4], [13, 4], [15, 4], [13, 5]].map(([x, y], i) => people('zcrowd' + i, x, y, i % 2 ? 'crowd2' : 'crowd', i === 0
      ? ['「ザアカイ？ あいつは ちょうぜいにんの かしらだ。\nみんなから お金を よけいに とって いるんだぞ。」']
      : ['「おしあい へしあい……イエスさまが 見えないよ！」'], { when: f => f.c4_bart && !f.c4_zac })),
    { id: 'zacAfter', x: 13, y: 4, pal: 'zac', dir: 'down', when: f => f.c4_zac, talk: zacAfter },
    people('farmerJ', 7, 12, 'carpenter', f => f.c4_pay2 ? ['のうふ「ザアカイが 4ばいに して かえして くれた！\nあいつ、ほんとうに かわったんだなあ。」'] : ['のうふ「ザアカイには、ぜいきんを よけいに\nとられて ばかりさ。」'], { talk: () => payTalk(2, 'のうふ', 'むぎの ぜいきん') }),
    people('merchJ', 20, 9, 'merchant', [], { talk: () => payTalk(3, 'しょうにん', 'しなものの ぜいきん') }),
    people('jkid', 16, 12, 'kid', ['こども「エリコは せかいで いちばん ふるい 町の\nひとつ なんだって！」', 'こども「むかし ヨシュアさんが まわりを 7かい まわったら、\nかべが くずれたんだよ！」\n（ヨシュア記 6:20）'], { wander: 1 }),
    people('jwoman', 25, 9, 'woman', ['女の 人「エリコの なつめやしは あまくて おいしいわよ。」']),
  ],
  onEnter: async () => {
    const f = F();
    if (f.c4_jerIn) return;
    set('c4_jerIn'); R.setRest('jericho', 24, 3);
    await say(['しゅろの 木が しげる 町、エリコに ついた。', 'ページくん「イエスさまが 町に 入ると、\nたくさんの 人が あつまって きた！」', 'ページくん「あれ？ みちばたで だれかが さけんで いるよ。」']);
  },
};
async function bartEvent() {
  await say([
    'みちばたに、目の 見えない 人が すわって いた。\nバルテマイと いう 人だ。\n（マルコ 10:46）',
    'バルテマイ「なんの さわぎですか？」',
    '{name}「ナザレの イエスさまが とおるんだよ。」',
    'バルテマイ「イエスさま……！ ダビデの 子 イエスさま！\nわたしを あわれんで ください！」\n（マルコ 10:47）',
    'まわりの 人「しずかに しろ！ うるさいぞ！」',
  ], true);
  const c = await choose(['「もっと 大きな こえで！」', '「しずかに したほうが いいよ」']); hide();
  if (c === 1) await say(['バルテマイ「……いいえ。いま よばなかったら、\nわたしは いっしょう このままです。」']);
  else await say('{name}「バルテマイさん、もっと 大きな こえで よぼう！」');
  await say([
    'バルテマイ「ダビデの 子よ！！ わたしを あわれんで ください！！」\n（マルコ 10:48）',
    'イエスさまは たちどまって 言われた。',
    'イエスさま「あの 人を よんで きなさい。」',
    'まわりの 人「あんしん しなさい。さあ、たちなさい。\nおまえを よんで おられるよ。」\n（マルコ 10:49）',
    'バルテマイは うわぎを なげすてて、おどりあがって\nイエスさまの ところへ きた。',
    'イエスさま「わたしに なにを して ほしいのですか。」',
    'バルテマイ「先生、目が 見える ように なる ことです。」\n（マルコ 10:51）',
    'イエスさま「いきなさい。あなたの しんこうが\nあなたを すくったのです。」\n（マルコ 10:52）',
  ]);
  sfx.heal(); await flash(.9, .7);
  set('c4_bart');
  await say(['すると すぐに、バルテマイは 見える ように なった！', 'バルテマイは イエスさまに ついて、みちを すすんで いった。', 'ページくん「イエスさまは 町の まん中の ほうへ いったよ！」']);
}
async function zacTalk() {
  const f = F();
  if (f.c4_zacQ) return say('ザアカイ「……のぼる？ わたしが？ ちょうぜいにんの かしらが、\nこどもみたいに 木のぼり……？」\nページくん「いちじくぐわの 木は、町の まん中だよ！」');
  await say([
    'せの ひくい 人が、ぴょんぴょん とびはねて いる。',
    '？？？「見えない！ ぜんぜん 見えない！」',
    'ザアカイ「わたしは ザアカイ。……イエスさまが\nどんな かたか、ひとめ 見たいのです。」\n（ルカ 19:3）',
    'ザアカイ「でも わたしは せが ひくいし、\nみんな わたしを きらって いるから、\nまえに いれて くれない……。」',
  ], true);
  const c = await choose(['「あの 木に のぼったら？」', '「あきらめたら？」']); hide();
  if (c === 1) {
    set('c4_zacQ');
    return say(['ザアカイ「……そう ですよね。わたしなんか……。」', 'ページくん「{name}、ザアカイさん かなしそう……。\nなにか いい ほうほうは ないかなあ。\nあそこの いちじくぐわの 木とか……？」']);
  }
  set('c4_zacQ'); set('c4_zacTree'); sfx.item();
  return say(['ザアカイ「木……！ そうか、その 手が あった！」', 'ザアカイは はしって いって、いちじくぐわの 木に\nよじのぼった。\n（ルカ 19:4）', 'ページくん「イエスさまが こっちへ くるよ！\nイエスさまの ところへ いこう！」']);
}
async function zacEvent() {
  const f = F();
  if (!f.c4_zacTree) {
    if (f.c4_zacQ) { set('c4_zacTree'); await say(['{name}は ザアカイを いちじくぐわの 木の ところへ つれて いった。', 'ザアカイ「……よし！」\nザアカイは 木に よじのぼった！']); }
    else return say(['イエスさまは 人の むれの 中を ゆっくり あるいて いる。', 'ページくん「あそこで とびはねて いる 人が いるよ。\nはなしかけて みよう。」']);
  }
  G.bgmLock = true; stopBgm(.6);
  await say(['イエスさまは いちじくぐわの 木の 下で たちどまり、\n上を 見あげた。']);
  G.c4zac = 0;
  await cut(drawZacArt);
  playBgm('hope');
  await R.animate(2.6, t => { G.c4zac = t * .5; });
  await say([
    'イエスさま「ザアカイ、いそいで おりて きなさい。\nきょうは あなたの 家に とまる ことに して いるから。」\n（ルカ 19:5）',
  ]);
  await R.animate(2.6, t => { G.c4zac = .5 + t * .5; });
  await say([
    'ザアカイは いそいで おりて きて、よろこんで\nイエスさまを むかえた。\n（ルカ 19:6）',
    'まわりの 人「あの かたは つみびとの 家に いって\nとまるのか！」\n（ルカ 19:7）',
    'ザアカイは たちあがって 言った。',
    'ザアカイ「主よ、わたしの もちものの はんぶんを\nまずしい 人たちに あげます。」',
    'ザアカイ「だれかから だまし とった ものは、\n4ばいに して かえします！」\n（ルカ 19:8）',
    'イエスさま「きょう、すくいが この 家に きました。」',
    'イエスさま「人の 子は、うしなわれた ものを さがして\nすくう ために きたのです。」\n（ルカ 19:9-10）',
  ]);
  await learnVerse(V.lost);
  await endCut();
  G.c4zac = 0;
  set('c4_zac');
  G.bgmLock = false; playBgm('oasis');
  await say(['ページくん「イエスさまは、ザアカイさんの ことを\nずっと まえから しって いたんだね。」', 'ページくん「みんなに きらわれて いた ザアカイさんを、\nイエスさまは さがしに きたんだ。」', 'ページくん「ザアカイさんの 家は 町の 北だよ。\nいって みよう！」']);
}
async function zacAfter() {
  const f = F();
  if (f.c4_payDone) return say(['ザアカイ「ぜんぶ かえし おわりました。\nこんなに こころが かるいのは うまれて はじめてです！」', 'ザアカイ「イエスさまは、エルサレムへ いく みちの\nほうへ いかれましたよ。町の 東です。」']);
  const n = count(f, PAY);
  if (hasItem('c4purse') && n >= 3) {
    takeItem('c4purse'); set('c4_payDone'); give('pomegranate', 3); giveGold(300); sfx.fanfare();
    return say(['ザアカイ「3人とも うけとって くれましたか！\nありがとう、{name}！」', 'ザアカイ「これは わたしからの おれいです。\nこんどは ただしく かせいだ お金ですよ！」\n（300デナリと ざくろを 3こ もらった！）']);
  }
  if (hasItem('c4purse')) return say(`ザアカイ「あと ${3 - n}人に とどけて ください。\nいちじくぐわの 木の 西の 家の おばあさん、\nむぎばたけの のうふさん、いどの そばの しょうにんさんです。」`);
  give('c4purse'); sfx.item();
  return say([
    'ザアカイ「{name}！ たのみが あります。」',
    'ザアカイ「わたしが よけいに とって しまった 人たちに、\nこの お金を 4ばいに して かえしたいのです。」',
    'ザアカイ「でも……わたしが じぶんで いっても、\nうけとって くれるか しんぱいで……。」',
    'ザアカイの ふくろを あずかった！',
    'ザアカイ「町の 南の 家の おばあさん、むぎばたけの のうふさん、\nいどの そばの しょうにんさんの 3人です。」',
  ]);
}
async function payTalk(n, who, what) {
  const f = F();
  if (f['c4_pay' + n]) return say(`${who}「ザアカイが ほんとうに 4ばいに して かえして くれた。\nあいつ、ほんとうに かわったんだなあ。」`);
  if (!hasItem('c4purse')) {
    if (n === 3) return say(['しょうにん「ザアカイの やつ、こんどは イエスさまを\n家に まねいたらしいぞ。」', 'しょうにん「わたしも いつも ぜいきんを よけいに\nとられて いたんだがね……。」']);
    return say(f.c4_zac ? `${who}「ザアカイが かわった？ ほんとうかねえ。」` : `${who}「ザアカイには ${what}を よけいに とられて ばかりさ。」`);
  }
  set('c4_pay' + n); sfx.coin();
  const got = count(F(), PAY);
  return say([`{name}は ザアカイの お金を わたした。`, `${who}「……4ばい!? ザアカイが？ ほんとうに？」`, `${who}「……あいつも、かわったんだなあ。\nありがとうと つたえて おくれ。」`, `お金を とどけた！（${got}/3）`].concat(got === 3 ? ['ページくん「3人 ぜんぶ とどけたね！ ザアカイさんに しらせよう！」'] : []));
}
maps.je_zac = R.makeRoom('home', { id: 'je_zac', name: 'ザアカイの 家', bgm: 'oasis', ret: { map: 'jericho', x: 12, y: 3 },
  chests: [{ x: 7, y: 2, id: 'c4_zh', item: 'palmcloak' }, { x: 7, y: 4, id: 'c4_zh2', gold: 120 }],
  npcs: [people('zacServant', 2, 2, 'servant', f => f.c4_zac ? ['めしつかい「だんなさまが、イエスさまを おむかえ してから\nまるで べつの 人の ように やさしく なりました！」'] : ['めしつかい「だんなさまは お金もち ですが……\nいつも ひとりぼっち なのです。」'])] });
maps.je_shop = R.makeRoom('shop', { id: 'je_shop', name: 'エリコの どうぐや', bgm: 'oasis', ret: { map: 'jericho', x: 18, y: 3 },
  keeper: { pal: 'merchant', talk: () => shop(['bread', 'driedfish', 'pomegranate', 'dates', 'almond', 'honey', 'antidote', 'bookmark', 'sling', 'palmcloak'], { greet: 'どうぐや「エリコの なつめやしは さいこう！\nしゅろの マントも あるよ！」' }) } });
maps.je_inn = R.makeRoom('inn', { id: 'je_inn', name: 'しゅろの やどや', bgm: 'oasis', ret: { map: 'jericho', x: 4, y: 7 },
  keeper: { pal: 'inn', talk: () => inn(18, { text: 'やどや「INNへ ようこそ。ひとばん 18デナリ。\nエリコは ふゆでも あたたかいんだよ。」' }) } });
maps.je_homeF = R.makeRoom('home', { id: 'je_homeF', name: 'しゅろの 家', bgm: 'oasis', ret: { map: 'jericho', x: 19, y: 7 },
  chests: [{ x: 7, y: 2, id: 'c4_jf', item: 'dates', n: 3 }],
  npcs: [people('jHomeF', 2, 3, 'old', ['おじいさん「エリコから エルサレムへの みちは、\nけわしい のぼりざかじゃ。」', 'おじいさん「ごうとうも でるから 気を つけなさい。」'])] });
maps.je_widow = R.makeRoom('home', { id: 'je_widow', name: 'おばあさんの 家', bgm: 'oasis', ret: { map: 'jericho', x: 11, y: 12 },
  npcs: [{ id: 'widowJ', x: 2, y: 2, pal: 'woman2', talk: () => payTalk(1, 'おばあさん', 'いえの ぜいきん') }] });
maps.je_homeH = R.makeRoom('home', { id: 'je_homeH', name: 'ラハブの いえ？', bgm: 'oasis', ret: { map: 'jericho', x: 23, y: 12 },
  chests: [{ x: 7, y: 4, id: 'c4_jh', item: 'almond', n: 2 }],
  npcs: [people('jHomeH', 2, 2, 'woman', ['女の 人「むかし この 町に ラハブと いう 人が いて、\nまどから あかい ひもを たらしたんですって。」\n（ヨシュア記 2:18）', '女の 人「その 人は、ダビデ王や イエスさまの\nごせんぞさまに なったのよ。」\n（マタイ 1:5）'])] });

/* ---------- エルサレムへの のぼりざか ---------- */
// エリコから エルサレムへの けわしい のぼりざか（シューティング）。かつまで のぼりざかには 入れない
async function climbShooter() {
  await say([
    'エリコを でると、あれた いわやまの のぼりざかに なった。',
    'ページくん「エリコから エルサレムまでは、\nずうっと 上りの けわしい いわやまの みちだよ。」',
    'ページくん「……まって！ 上から なにか くる！\nごうとうの ような 大モヤモヤの けはいだ！」',
  ]);
  const r = await R.shooter('c4_grabBig', {
    minion: 'c4_thirst', lambs: 3, bg: 'slope', bgm: 'battle',
    pick: { name: '水の かわぶくろ', short: '水', verb: 'ひろった', tip: 'ひろう', sprite: 'water', fall: true },
    intro: [
      'ページくん「あつくて のどが からからだ……。\nさかの とちゅうに おちて いる 水の かわぶくろを\n3つ ひろって、上まで のぼろう！」',
      'ページくん「上に『！』が でたら、いわが ころがって くるよ。\nひかりでは こわせないから、よこに よけてね！」',
      'ページくん「←↑↓→で うごこう（スマホは 画面を なぞっても いいよ）。\nあぶない ときは『けってい』で いのろう！」',
    ],
  });
  if (r !== 'win') {
    await say('ページくん「じゅんびが できたら、また のぼろう！」');
    return gotoMap('jericho', 28, 7, 'left');
  }
  set('c4_roadIn');
  await say([
    'ページくん「のぼりきった！ ここからは すこし\nなだらかな みちだ。」',
    'ページくん「この みちは……イエスさまが おはなし した\n『よい サマリアじん』の みち だよ！」',
    'ページくん「あっ！ みちばたに だれか たおれて いる！」',
  ]);
}
maps.jroad = {
  name: 'エルサレムへの のぼりざか', bgm: 'wild', bbg: 'wild',
  src: [
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^,^^',
    '^^^^^^^^^^^^^^^dddd^^^^^^^^,^^',
    '^^^^^^^^^^^^^^ddddd^^^^^^^^,^^',
    '^^^^^^^^^^^^^^dd,,,,,,,,,,,,^^',
    '^^^^^^^^^^^^^^dd,dd^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^r,r^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^r,r^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^r,r^^^^^^^^^^^^',
    '^^^^^^^^^^^^^ddd,dddddr^^^^^^^',
    '^^^^^^^dddHHHHdd,ddddddd^^^^^^',
    '^^^^^^ddddHIDHdd,ddrdd^^^^^^^^',
    '^^^^^ddddddddddd,dddd^^^^^^^^^',
    '^^^^dddd,,,,,,,,,dd^^^^^^^^^^^',
    '^^^ddddd,dddrddddddd^^^^^^^^^^',
    '^^dddrdd,ddddddd^^^^^^^^^^^^^^',
    '^ddddddd,ddrdd^^^^^^^^^^^^^^^^',
    'dddddddd,ddd^^^^^^^^^^^^^^^^^^',
    ',,,,,,,,,ddd^^^^^^^^^^^^^^^^^^',
    'dddrdddddd^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
  ],
  tileLooks,
  enc: { rate: 1 / 12, list: ['c4_thirst', 'c4_lookdown', 'c4_ignore'], zones: [{ x: 13, y: 0, w: 17, h: 9, list: ['c4_thirst', 'c4_lookdown', 'c4_proud'] }] },
  warps: [
    { x: 0, y: 17, to: 'jericho', tx: 28, ty: 7, dir: 'left' },
    { x: 27, y: 0, to: 'bethany', tx: 24, ty: 9, dir: 'up', when: f => f.c4_boss, deny: deny('ページくん「大きな きょじんが いて すすめない……！」') },
    R.door(12, 10, 'jr_inn', 'inn'),
  ],
  chests: [{ x: 7, y: 9, id: 'c4_r1', item: 'pomegranate', n: 2 }, { x: 15, y: 1, id: 'c4_r2', item: 'almond', n: 3 }, { x: 19, y: 8, id: 'c4_r3', gold: 220 }, { x: 13, y: 13, id: 'c4_r4', item: 'oil' }, { x: 1, y: 18, id: 'c4_r5', item: 'antidote', n: 3 }],
  npcs: [
    people('innSignR', 10, 11, 'signInn', ['かんばん「INN ― みちの やどや」'], { still: true }),
    { id: 'wounded', x: 5, y: 16, pal: 'wounded', dir: 'down', still: true, when: f => !f.c4_samDone, talk: woundedTalk },
    { id: 'samaritanR', x: 6, y: 15, pal: 'samaritan', dir: 'left', when: f => f.c4_woundHelp && !f.c4_samDone, talk: samaritanTalk },
    { id: 'donkeyR', x: 7, y: 16, pal: 'donkey', when: f => f.c4_woundHelp && !f.c4_samDone, talk: () => say('ろば「ヒヒーン。」\n（サマリアの 人の ろばだ）') },
    { id: 'jesusR', x: 9, y: 17, pal: 'jesus', dir: 'left', when: f => !f.c4_samDone, talk: () => say(F().c4_woundHelp ? 'イエスさま「{name}。その 人と いっしょに、\nやどやまで はこんで あげよう。」' : 'イエスさま「{name}……みちばたを 見て ごらん。」') },
    { id: 'goliath', x: 16, y: 6, pal: 'moya-c4_goliath', when: f => !f.c4_goliath, talk: goliathTalk },
    people('goliathAside', 18, 8, 'giant', ['ゴリアテ「とおれ。そして わすれるな。\nたたかいは 主の ものだ。」\n（Ⅰサムエル 17:47）'], { when: f => f.c4_goliath, still: true }),
    { id: 'jesusTop', x: 17, y: 4, pal: 'jesus', dir: 'right', when: f => f.c4_goliath && !f.c4_boss, talk: () => say('イエスさま「この さきが ベタニヤだ。\n……あの 大きな ものが、みちを ふさいで いるね。」') },
    { id: 'boss', x: 23, y: 3, pal: 'moya-c4_boss', when: f => !f.c4_boss, talk: bossTalk },
    people('travR', 18, 11, 'trav', ['たびびと「この みちは『ちの のぼりざか』とも よばれる。\nむかしから ごうとうが よく でるんだ。」', 'たびびと「エリコから エルサレムまで、\nずうっと のぼり なんだよ。」']),
  ],
  onEnter: async () => {
    const f = F();
    if (f.c4_roadIn) return;
    return climbShooter();
  },
};
async function woundedTalk() {
  const f = F();
  if (f.c4_woundHelp) return say('たおれた 人「……う、うう……。」\nページくん「サマリアの 人に はなしかけよう！」');
  await say([
    'たびびとが、みちばたに たおれて いる。\nふくを はぎとられ、ひどい けがを して いる！',
    'たおれた 人「……ごうとうに……おそわれて……。」',
    'そこへ、さいしが とおりかかった。',
    'さいし「……！ ……わたしは いそいで いるのでね。」\nさいしは みちの はんたいがわを とおって いって しまった。\n（ルカ 10:31）',
    'つぎに、レビの 人が とおりかかった。',
    'レビの 人「……かかわると、めんどうな ことに なりそうだ。」\nレビの 人も、はんたいがわを とおって いって しまった。\n（ルカ 10:32）',
  ], true);
  const c = await choose(['「だいじょうぶですか！」', '……とおりすぎる']); hide();
  if (c === 1) {
    await say(['{name}の 足が、すこし だけ まえに でた……。', 'ページくん「{name}……ほんとうに いいの？」']);
    const c2 = await choose(['やっぱり たすける！', 'とおりすぎる']); hide();
    if (c2 === 1) return say(['ページくん「……{name}。イエスさまは、こまって いる 人を\nぜったいに 見すてないよ。」', 'ページくん「もう いちど はなしかけて みよう。」']);
  }
  set('c4_woundHelp'); sfx.heal();
  await say([
    '{name}は たおれた 人に かけよった。',
    'すると……ろばを つれた 人が やって きた。\nサマリアの 人 だ！',
    'サマリアの 人「たいへんだ！ かわいそうに……！」\n（ルカ 10:33）',
    'サマリアの 人は きずに オリーブあぶらと ぶどう酒を\nそそいで、ほうたいを まいた。\n（ルカ 10:34）',
    'サマリアの 人「きみも てつだって くれるかい？\nこの 人を わたしの ろばに のせて、やどやまで\nつれて いこう！」',
  ]);
}
async function samaritanTalk() {
  G.bgmLock = true; stopBgm(.6);
  await say(['{name}と サマリアの 人は、たおれた 人を ろばに のせて、\nみちの やどやまで はこんだ。']);
  await fadeOut(.6); sfx.door(); await wait(.4); await fadeIn(.6);
  await say([
    'サマリアの 人は ひとばんじゅう、その 人を かんびょう した。',
    'つぎの 日、サマリアの 人は 2デナリを だして\nやどやの 主人に わたした。',
    'サマリアの 人「この 人の せわを して ください。\nもっと かかったら、かえりに わたしが はらいます。」\n（ルカ 10:35）',
  ]);
  playBgm('hope');
  await say([
    'イエスさまが そばに きて、{name}に たずねた。',
    'イエスさま「さいし、レビの 人、サマリアの 人……。\nたおれた 人の『となりびと』に なったのは、\nだれだと 思う？」\n（ルカ 10:36）',
  ], true);
  const c = await choose(['サマリアの 人', 'さいし', 'レビの 人']); hide();
  if (c !== 0) await say('ページくん「……ほんとうに そうかな？\nたすけて くれたのは だれだった？」\n{name}「……サマリアの 人だ。」');
  await say([
    'イエスさま「そうだね。あわれみを かけた 人だ。」',
    'イエスさま「あなたも いって、おなじ ように しなさい。」\n（ルカ 10:37）',
    'イエスさま「心を つくし、たましいを つくし、ちからを つくし、\n思いを つくして 神さまを あいしなさい。\nまた、となりびとを じぶんの ように あいしなさい。」\n（ルカ 10:27）',
  ]);
  await learnVerse(V.neighbor);
  set('c4_samDone');
  giveGold(150); give('oil', 2); sfx.coin();
  G.bgmLock = false; playBgm('wild');
  await say([
    'サマリアの 人「てつだって くれて ありがとう。\nこれは きみに。」\n（150デナリと いやしの あぶらを 2こ もらった！）',
    'ねっしんとうの シモン「……サマリアの 人が、ユダヤの 人を たすけた。\nおれは ずっと、てきは にくむ もんだと 思ってた。」',
    'ねっしんとうの シモン「……まちがって いたかも しれねえな。」',
    'ページくん「となりびとって、すんで いる ばしょの ことじゃ\nなくて、こまって いる 人の そばに いく ことなんだね。」',
    'ページくん「みちの やどやで やすめるよ。\nのぼりざかを 北へ すすもう！」',
  ]);
}
async function goliathTalk() {
  await say([
    'せまい いわの あいだに、見あげるほどの きょじんが\nたちはだかって いる！',
    '？？？「わしは ガテの ゴリアテ！\nわしと たたかう 者は いるか！」\n（Ⅰサムエル 17:10）',
    'ページくん「ゴリアテ……！ せいしょの ずっと まえの ページで、\nひつじかいの 少年 ダビデと たたかった きょじんだ！」',
    'ゴリアテ「ちいさな 子どもが なんの ようだ。\nこの さきへ いきたくば、わしを こえて いけ！\nこれは しれんだ！」',
  ], true);
  const c = await choose(['「主の 名に よって いく！」', '「……こわいよ」']); hide();
  if (c === 1) await say(['ページくん「こわくて いいんだよ、{name}。\nダビデだって、きっと こわかったと 思う。」', 'ページくん「でも ダビデは、じぶんの ちからじゃ なくて\n神さまに たよったんだ。」', '{name}「……主の 名に よって、いく！」']);
  else await say('{name}「あなたは つるぎと やりで むかって くるけど、\nぼくは 主の 名に よって たちむかう！」\n（Ⅰサムエル 17:45）');
  const r = await battle('c4_goliath', { intro: 'ガテの ゴリアテが たちはだかった！\n（しれん：かてば みとめて もらえる）' });
  if (r !== 'win') return;
  set('c4_goliath');
  await say(['ページくん「やった！ ゴリアテに みとめて もらえた！」', 'ページくん「この さき、のぼりざかの いちばん 上で\nイエスさまが まって いるよ。」']);
}
async function bossTalk() {
  const f = F();
  if (!f.c4_goliath) return say('とおくに、ものすごく 大きな かげが 見える……。');
  G.bgmLock = true; stopBgm(.4);
  sfx.roar(); R.shake(1.4);
  await say([
    'みちの さきに、山の ように 大きな きょじんが\nたちふさがった！',
    '？？？「ガハハハ！ おれさまは ごうまんの きょじん！\nおれさまが いちばん 大きい！ いちばん えらい！」',
    'ごうまんの きょじん「神さま？ たすけ？ そんな ものは いらん！\nおれさまは じぶんの ちからで なんでも できるのだ！」',
    'ごうまんの きょじん「ちびすけども、ふみつぶして やる！」',
    'ページくん「『ごうまん』……じぶんが いちばん だと 思う 気もち！\nにせの 大きさに だまされちゃ だめだ！」',
    'ページくん「{name}、みんなで ちからを あわせよう！」',
  ]);
  G.bgmLock = false;
  const r = await battle('c4_boss', { intro: 'ごうまんの きょじんが おそいかかって きた！', bg: 'wild' });
  if (r !== 'win') return;
  set('c4_boss');
  G.bgmLock = true; stopBgm(.4);
  await say([
    'ごうまんの きょじんは みるみる ちいさく しぼんで、\nはれて きえた！',
    'イエスさまが {name}の ところへ きて 言われた。',
    'イエスさま「じぶんを 大きく 見せようと する 人は、\nほんとうは こわがって いるのかも しれないね。」',
    'イエスさま「だれでも じぶんを 高く する 者は ひくく され、\nじぶんを ひくく する 者は 高く されます。」\n（ルカ 18:14）',
  ]);
  await learnVerse(V.humble);
  G.bgmLock = false; playBgm('wild');
  await say(['ページくん「イエスさまは 神さまの 子なのに、\nいつも いちばん ひくい ところに いてくれるね。」', 'イエスさま「さあ、ベタニヤへ いこう。\nマルタと マリアが まって いる。」', 'ページくん「みちを 北へ のぼると ベタニヤの 村だよ！」']);
}
maps.jr_inn = R.makeRoom('inn', { id: 'jr_inn', name: 'みちの やどや', bgm: 'wild', ret: { map: 'jroad', x: 12, y: 11 },
  npcs: [people('woundedInn', 2, 3, 'wounded', ['たすけられた 人「サマリアの 人と きみが いなかったら、\nわたしは いまごろ……。」', 'たすけられた 人「わたしは ユダヤの 人間だ。サマリアの 人とは\nくちも きかなかった。……でも、もう ちがう。」'], { when: f => f.c4_samDone })],
  keeper: { pal: 'inn', talk: () => inn(18, { text: F().c4_samDone ? 'やどや「サマリアの だんなから 2デナリ もらって いるよ。\nあんたも ひとばん 18デナリで どうだい？」' : 'やどや「INNへ ようこそ。ひとばん 18デナリ。\nこの みちを あるく 人は みんな くたくただよ。」' }) } });

/* ---------- ベタニヤの 村 ---------- */
maps.bethany = {
  name: 'ベタニヤの 村', bgm: f => (f.c4_lazarus ? 'hope' : 'sorrow'), bbg: 'temple', houseBase: ',',
  src: [
    '^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^..T.......RRRRR......T..^',
    '^..........RRCRR.........^',
    '^,,,,,,,,,,,,,,,,,,,,,,,.^',
    '^...HHHH.............KJK.^',
    '^...HHDH....:........QEQ.^',
    ',,,,,,,,,,,,,,,,,,,,,,,,,^',
    '^.T........HHHH..HHHH....^',
    '^..........HIDH..HVDH..T.^',
    '^..:.....................^',
    '^^^^^^^^^^^^^^^^^^^^^^^^,^',
  ],
  tileLooks: Object.assign({}, tileLooks, { T: 'オリーブの 木だ。', R: 'いわやまだ。よこあなの おはかが ほられて いる。', C: 'おはかの 入り口だ。' }),
  warps: [
    { x: 24, y: 10, to: 'jroad', tx: 27, ty: 1, dir: 'down' },
    { x: 22, y: 5, to: 'church' },
    Object.assign(R.door(6, 5, 'be_home'), { when: f => f.c4_marthaMet, deny: deny('マルタさんの 家だ。中から なきごえが きこえる……。\nページくん「まずは マルタさんを さがそう。」') }),
    R.door(13, 8, 'be_inn', 'inn'), R.door(19, 8, 'be_shop', 'shop'),
  ],
  chests: [{ x: 1, y: 1, id: 'c4_b1', item: 'pomegranate', n: 3 }, { x: 24, y: 2, id: 'c4_b2', gold: 250 }, { x: 1, y: 9, id: 'c4_b3', item: 'almond', n: 3 }],
  npcs: [
    people('innSignB', 15, 8, 'signInn', ['かんばん「INN ― ベタニヤの やどや」'], { still: true }),
    people('shopSignB', 21, 8, 'signShop', ['かんばん「どうぐや」'], { still: true }),
    { id: 'jesusBe', x: 24, y: 7, pal: 'jesus', dir: 'left', when: f => !f.c4_marthaMet, talk: () => say('イエスさまは 村の 入り口で たちどまって いる。\nページくん「だれかが はしって くるよ！」') },
    { id: 'martha', x: 21, y: 6, pal: 'martha', dir: 'right', when: f => !f.c4_marthaMet, talk: marthaEvent },
    { id: 'jesusWait', x: 24, y: 7, pal: 'jesus', dir: 'left', when: f => f.c4_marthaMet && !f.c4_maryMet, talk: () => say('イエスさま「マリアを よんで きて おくれ。」\n（ヨハネ 11:28）') },
    { id: 'jesusTomb', x: 13, y: 4, pal: 'jesus', dir: 'up', when: f => f.c4_maryMet && !f.c4_lazarus, talk: tombEvent },
    { id: 'marthaT', x: 11, y: 4, pal: 'martha', dir: 'up', when: f => f.c4_maryMet && !f.c4_lazarus, talk: () => say('マルタ「主よ……。」') },
    { id: 'maryT', x: 15, y: 4, pal: 'maryB', dir: 'up', when: f => f.c4_maryMet && !f.c4_lazarus, talk: () => say('マリアは しずかに ないて いる……。') },
    { id: 'stone', x: 13, y: 2, pal: 'stone', still: true, when: f => !f.c4_lazarus, talk: () => say('おはかの 入り口を、大きな まるい いしが ふさいで いる。') },
    ...[[9, 3], [16, 3], [18, 3]].map(([x, y], i) => people('mourn' + i, x, y, i % 2 ? 'woman2' : 'crowd', ['なきに きた 人「ラザロさんは とても いい 人 だった……。\nもう 4日にも なる……。」'], { when: f => f.c4_maryMet && !f.c4_lazarus })),
    { id: 'jesusBe2', x: 13, y: 4, pal: 'jesus', dir: 'down', when: f => f.c4_lazarus, talk: () => say(['イエスさま「{name}、わたしは よみがえりで あり、いのちです。」', 'イエスさま「どんな ことが あっても、わたしを しんじて いなさい。\nわたしは いつも あなたと いっしょだよ。」']) },
    people('lazarus', 13, 3, 'lazarus', ['ラザロ「{name}、きて くれて ありがとう。」', 'ラザロ「くらい ところに いたのに……あの かたの こえが\nきこえたんだ。『ラザロ、出て きなさい』って。」'], { when: f => f.c4_lazarus }),
    people('marthaA', 11, 4, 'martha', ['マルタ「さあさあ、ごちそうを つくらなくちゃ！\nきょうは おいわいよ！」'], { when: f => f.c4_lazarus }),
    people('maryA', 15, 4, 'maryB', ['マリア「イエスさまの 足もとで、もっと\nおはなしを ききたいわ。」\n（ルカ 10:39）'], { when: f => f.c4_lazarus }),
    people('beKid', 4, 9, 'kid', f => f.c4_lazarus ? ['こども「ラザロおじさんが 生きかえった！\nほんとうだよ！ ぼく 見たもん！」'] : ['こども「ラザロおじさん、しんじゃったの……。」'], { wander: 1 }),
  ],
  onEnter: async () => {
    const f = F();
    if (f.c4_bethIn) return;
    set('c4_bethIn'); R.setRest('bethany', 22, 6);
    await say(['エルサレムの すぐ ちかく、ベタニヤの 村に ついた。\n（ヨハネ 11:18）', '村は しずまりかえって いる。かなしい なきごえが きこえる……。', 'ページくん「ラザロさんは……もう……。」']);
  },
};
async function marthaEvent() {
  await say([
    'マルタが はしって きて、イエスさまを むかえた。\n（ヨハネ 11:20）',
    'マルタ「主よ、もし ここに いて くださったら、\nわたしの きょうだいは しななかったでしょうに。」\n（ヨハネ 11:21）',
    'マルタ「でも いまでも、あなたが 神さまに おねがい される ことは\nなんでも、神さまは かなえて くださると しって います。」',
    'イエスさま「あなたの きょうだいは よみがえります。」',
    'イエスさま「わたしは よみがえりです。いのちです。\nわたしを しんじる 者は、しんでも 生きるのです。」',
    'イエスさま「あなたは この ことを しんじますか。」\n（ヨハネ 11:25-26）',
    'マルタ「はい、主よ。あなたが 世に こられる 神の 子、\nキリストで あると、わたしは しんじて おります。」\n（ヨハネ 11:27）',
  ]);
  await learnVerse(V.life);
  set('c4_marthaMet');
  await say(['マルタ「{name}、家に いる いもうとの マリアに\nしらせて くれる？ 先生が よんで おられるって。」', 'ページくん「マルタさんの 家は 村の 西がわだよ。」']);
}
maps.be_home = R.makeRoom('home', { id: 'be_home', name: 'マルタと マリアの 家', bgm: 'sorrow', ret: { map: 'bethany', x: 6, y: 6 },
  chests: [{ x: 7, y: 2, id: 'c4_bh', item: 'honey', n: 2 }],
  npcs: [
    { id: 'maryHome', x: 4, y: 2, pal: 'maryB', when: f => !f.c4_maryMet, talk: maryEvent },
    people('mournH', 2, 3, 'woman2', ['なきに きた 人「マリアさん、ずっと なきどおし なの……。」'], { when: f => !f.c4_lazarus }),
    people('homeAfter', 2, 3, 'woman2', ['となりの 人「ラザロさんが かえって きたのよ！\nみんなで おいわいよ！」'], { when: f => f.c4_lazarus }),
  ] });
async function maryEvent() {
  set('c4_maryMet');
  await say([
    '{name}「マリアさん。イエスさまが きて いますよ。\nあなたを よんで います。」',
    'マリアは それを きくと、すぐに たちあがって でて いった。\n（ヨハネ 11:29）',
  ]);
  await fadeOut(.6); await wait(.3);
  await gotoMap('bethany', 13, 5, 'up', { fade: false });
  await fadeIn(.6);
  await say([
    'マリアは イエスさまの 足もとに ひれふした。',
    'マリア「主よ、もし ここに いて くださったら、\nわたしの きょうだいは しななかったでしょうに……。」\n（ヨハネ 11:32）',
    'マリアも、いっしょに きた 人たちも、みんな ないて いた。',
    'イエスさまは 心を うごかされ、ふかく かなしまれた。',
    'イエスさま「ラザロを どこに おいたのか。」',
    'みんな「主よ、きて 見て ください。」\n（ヨハネ 11:34）',
  ]);
  sfx.sad();
  await say(['イエスさまは なみだを ながされた。\n（ヨハネ 11:35）', 'なきに きた 人「ごらん、どんなに ラザロを\nあいして おられたことか。」\n（ヨハネ 11:36）', 'ページくん「イエスさまも……ないて いる……。」', 'ページくん「おはかは 村の 北の いわやまだよ。\nイエスさまに はなしかけよう。」']);
}
async function tombEvent() {
  G.bgmLock = true; stopBgm(.8);
  await say([
    'おはかは よこあなで、大きな いしで ふさがれて いた。\n（ヨハネ 11:38）',
    'イエスさま「いしを とりのけなさい。」',
    'マルタ「主よ、もう においます。4日も たって いますから。」\n（ヨハネ 11:39）',
    'イエスさま「もし しんじるなら 神さまの えいこうを 見ると、\nわたしは 言ったでは ありませんか。」\n（ヨハネ 11:40）',
  ], true);
  const c = await choose(['いしを うごかす', '……こわい']); hide();
  if (c === 1) await say(['ページくん「……ぼくも こわい。でも、\nイエスさまが いるから だいじょうぶ。」', '{name}は ペテロたちと いっしょに いしに 手を かけた。']);
  else await say('{name}は ペテロたちと いっしょに いしに 手を かけた。');
  G.c4stone = 0; G.c4laz = 0;
  await cut(drawLazArt);
  playBgm('sorrow');
  sfx.door(); R.shake(.6);
  await R.animate(3, t => { G.c4stone = t; });
  await say([
    'ゴロゴロ……。いしが とりのけられた。',
    'イエスさまは 目を あげて 言われた。',
    'イエスさま「父よ、わたしの いのりを きいて くださって\nかんしゃ します。」\n（ヨハネ 11:41）',
  ]);
  stopBgm(.3);
  await say('そして、大きな こえで さけばれた。');
  sfx.light(); await flash(1, .8);
  await say('イエスさま「ラザロ、出て きなさい！」\n（ヨハネ 11:43）');
  playBgm('hope');
  await R.animate(4.5, t => { G.c4laz = t; });
  sfx.fanfare();
  await say([
    'すると、しんで いた 人が 出て きた！\n手と 足を ぬので まかれ、かおは きれで\nつつまれた まま だった。\n（ヨハネ 11:44）',
    'イエスさま「ほどいて やって、かえらせなさい。」',
    'マルタ「ラザロ……！ ラザロ！！」',
    'マリア「ああ……！ 主よ……！」',
  ]);
  await endCut();
  G.c4stone = 0; G.c4laz = 0;
  set('c4_lazarus');
  await say([
    'マリアの ところに きて、イエスさまの した ことを 見た\nおおくの 人が、イエスさまを しんじた。\n（ヨハネ 11:45）',
    'トマス「……わたしは、しにに いく つもりで ここへ きた。」',
    'トマス「でも 先生は、しを いのちに かえて しまわれた。\n……この 目で たしかに 見たよ。」',
    'イエスさまは {name}の ほうを 見て、ほほえまれた。',
    'イエスさま「{name}、マルタは わたしを しんじると 言った。\nまだ なにも おきて いない うちに。」',
    'イエスさま「しんこうは、あなたを まもる たてに なる。\nどんな こわい ことが とんで きても。」',
    'ページくん「エペソ人への てがみには、『しんこうの たてを とりなさい。\nそれで、わるい ものの 火の 矢を ぜんぶ けす ことが\nできます』って かいて あるよ。」\n（エペソ 6:16）',
  ]);
  await fadeOut(.8);
  G.bgmLock = false;
  await fadeIn(.8);
  await say(['ページくん「{name}、だい4しょうは これで おしまい！」', 'ページくん「エルサレムは もう すぐ そこ……。\nつぎは、イエスさまが エルサレムに 入る\nおはなしだよ。ページを めくろう！」']);
  await R.chapterClear(4);
}
maps.be_inn = R.makeRoom('inn', { id: 'be_inn', name: 'ベタニヤの やどや', bgm: 'village', ret: { map: 'bethany', x: 13, y: 9 },
  keeper: { pal: 'inn', talk: () => inn(20, { text: 'やどや「INNへ ようこそ。ひとばん 20デナリ。\nエルサレムの おまつりの まえで こんで いるけど、\nまだ へやは あるよ。」' }) } });
maps.be_shop = R.makeRoom('shop', { id: 'be_shop', name: 'ベタニヤの どうぐや', bgm: 'village', ret: { map: 'bethany', x: 19, y: 9 },
  keeper: { pal: 'merchant', talk: () => shop(['bread', 'driedfish', 'pomegranate', 'dates', 'almond', 'honey', 'antidote', 'bookmark', 'sling', 'palmcloak'], { greet: 'どうぐや「いらっしゃい。エルサレムまで あと すこしだよ。」' }) } });

/* ========== 大きな 場面の え ========== */
const { figure, cloud, ART } = R.c2art;
const A4 = {
  kid1:   { robe: '#e0604a', robeL: '#f08a6a', robeD: '#a03a2a', hair: '#3a2410', hairD: '#1e1208', skin: '#f0c090', skinD: '#c08a60' },
  kid2:   { robe: '#4a8ad0', robeL: '#7ab0e8', robeD: '#2a5a90', hair: '#2a1a0a', hairD: '#140a04', skin: '#e8b080', skinD: '#b88050' },
  kid3:   { robe: '#e8c050', robeL: '#f8e080', robeD: '#a88a2a', hair: '#5a3418', hairD: '#2a180a', skin: '#f4c8a0', skinD: '#c89870' },
  mom:    { robe: '#8a5ab0', robeL: '#b08ad0', robeD: '#5a3a80', hair: '#2a1a0a', hairD: '#140a04', skin: '#e8b080', skinD: '#b88050' },
  zac:    { robe: '#3a7a5a', robeL: '#6aa888', robeD: '#22503a', hair: '#3a2410', hairD: '#1e1208', beard: true, skin: '#d8a070', skinD: '#a87048' },
  crowd:  { robe: '#a08060', robeL: '#c0a080', robeD: '#6a5038', hair: '#2a1a0a', hairD: '#140a04', beard: true, skin: '#d8a070', skinD: '#a87048' },
  martha: { robe: '#a84a2a', robeL: '#d06a4a', robeD: '#6a2a16', hair: '#3a2410', hairD: '#1e1208', skin: '#e8b080', skinD: '#b88050' },
  maryB:  { robe: '#5a7ab8', robeL: '#8aa0d8', robeD: '#3a4a7a', hair: '#2a1a0a', hairD: '#140a04', skin: '#f0c090', skinD: '#c08a60' },
  laz:    { robe: '#f4f0e4', robeL: '#ffffff', robeD: '#c8c4b4', hair: '#e8e4d8', hairD: '#c8c4b4', skin: '#f0ece0', skinD: '#c8c4b4' },
};
/* 子どもたちを しゅくふく する（ユーザーの 絵 img/scenes/blessing.jpg を そのまま つかって うごかす）
   G.c4bless：0＝かけよって くる 子どもたち → 0.5＝イエスさまが 手を おく → 1＝みんなが あたたかい 光に つつまれる */
const BLESS_IMG = new Image(); BLESS_IMG.src = 'img/scenes/blessing.jpg';
const BM = { w: 807, h: 1080, sun: [650, 70], jHead: [338, 220], hand: [398, 352], kid: [418, 410],
  kids: [[70, 250], [545, 330], [640, 345], [748, 395], [770, 500], [96, 560], [610, 640]],
  flowers: [[519, 430], [732, 600], [189, 668], [770, 790]] };
const BSP = Array.from({ length: 60 }, (_, i) => ({ a: (i * 0.618) % 1, b: (i * 0.377 + .13) % 1, c: (i * 0.731 + .5) % 1 }));
function drawBlessingArt(c) {
  if (!BLESS_IMG.complete || !BLESS_IMG.naturalWidth) return drawBlessing(c);
  const t = G.t, ez = p => p * p * (3 - 2 * p), lerp = (a, b, p) => a + (b - a) * p;
  const b = Math.min(1, G.c4bless || 0), p1 = ez(Math.min(1, b / .55)), p2 = ez(Math.max(0, (b - .55) / .45));
  // カメラ：かけて くる 子どもたち → 子どもの あたまに 手を おく イエスさま → みんなが あつまる ぜんたい
  const s0 = [380, 760, 600], s1 = [385, 300, 380], s2 = [403, 300, 807];
  const lp = i => lerp(lerp(s0[i], s1[i], p1), s2[i], p2);
  let cx = lp(0), cy = lp(1), vw = lp(2) * (1 - .012 * Math.sin(t * .45));
  const s = W / vw, FY = 70;
  cx = Math.max(W / 2 / s, Math.min(BM.w - W / 2 / s, cx));
  cy = Math.max(FY / s, Math.min(BM.h - (H - FY) / s, cy));
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  c.save(); c.translate(W / 2 - cx * s, FY - cy * s); c.scale(s, s);
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  c.drawImage(BLESS_IMG, 0, 0, BM.w, BM.h);
  const rad = (x, y, r, rgb, a) => { if (a <= 0 || r <= 0) return; const g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
  const pulse = .85 + .15 * Math.sin(t * 2);
  c.globalCompositeOperation = 'lighter';
  // 木の あいだから さしこむ 夕日の ひかり（ゆっくり ゆれる）
  for (let i = 0; i < 5; i++) {
    const a = 2.05 + i * .13 + Math.sin(t * .3 + i) * .03, len = 1300, w = .035 + .015 * Math.sin(t * .7 + i * 2);
    const g = c.createLinearGradient(BM.sun[0], BM.sun[1], BM.sun[0] + Math.cos(a) * len, BM.sun[1] + Math.sin(a) * len);
    g.addColorStop(0, `rgba(255,225,150,${.16 + .06 * Math.sin(t * .8 + i)})`); g.addColorStop(1, 'rgba(255,225,150,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(BM.sun[0], BM.sun[1]);
    c.lineTo(BM.sun[0] + Math.cos(a - w) * len, BM.sun[1] + Math.sin(a - w) * len); c.lineTo(BM.sun[0] + Math.cos(a + w) * len, BM.sun[1] + Math.sin(a + w) * len); c.fill();
  }
  rad(BM.sun[0], BM.sun[1], 160, '255,230,170', .25 * pulse);
  // イエスさまと、子どもの あたまに おいた 手の ひかり
  rad(BM.jHead[0], BM.jHead[1], 70 + 30 * p1, '255,240,200', (.12 + .18 * p1) * pulse);
  rad(BM.hand[0], BM.hand[1], 40 + 50 * p1, '255,245,215', (.1 + .45 * p1) * pulse * (1 - .3 * p2));
  rad(BM.kid[0], BM.kid[1], 50 + 40 * p1, '255,238,200', .3 * p1 * pulse);
  // しゅくふくの 光の わ（手から ひろがって、子どもたち みんなに とどく）
  if (b > .45) { const q = ((t - 0) * .45) % 1, r = 20 + q * 520; c.strokeStyle = `rgba(255,240,200,${.35 * (1 - q) * Math.min(1, (b - .45) * 4)})`; c.lineWidth = 5; c.beginPath(); c.arc(BM.hand[0], BM.hand[1], r, 0, 7); c.stroke(); }
  // 子どもたちも あたたかく かがやく
  BM.kids.forEach(([x, y], i) => rad(x, y, 46, '255,232,190', .22 * p2 * (.7 + .3 * Math.sin(t * 2.2 + i))));
  // 花が ゆれて、ひかりの つぶが ふわっと のぼる
  BM.flowers.forEach(([x, y], i) => {
    rad(x, y, 30, '255,245,220', .12 + .06 * Math.sin(t * 3 + i));
    for (let j = 0; j < 4; j++) { const q = (t * .35 + i * .23 + j * .25) % 1, a = .5 * Math.sin(q * Math.PI); c.fillStyle = `rgba(255,248,210,${a})`; c.beginPath(); c.arc(x + Math.sin(q * 6 + j) * 14, y - q * 90, 2.2, 0, 7); c.fill(); }
  });
  // 空中を ただよう ひかりの つぶ
  for (let i = 0; i < 40; i++) {
    const p = BSP[i], y = BM.h - ((p.a * BM.h + t * (14 + 12 * p.b)) % BM.h), x = (p.c * BM.w + Math.sin(t * .6 + i) * 18) % BM.w;
    const a = (.25 + .35 * p2) * Math.max(0, Math.sin(t * 1.5 + p.b * 11));
    if (a > 0) { c.fillStyle = `rgba(255,236,180,${a})`; c.beginPath(); c.arc(x, y, 1.6 + 1.4 * p.c, 0, 7); c.fill(); }
  }
  c.globalCompositeOperation = 'source-over';
  // 花びらが ひらひら おちる
  for (let i = 0; i < 14; i++) {
    const p = BSP[i + 40], y = ((p.a * BM.h + t * (26 + 18 * p.b)) % (BM.h + 40)) - 20, x = (p.c * BM.w + Math.sin(t * 1.3 + i) * 26 + BM.w) % BM.w;
    c.save(); c.translate(x, y); c.rotate(t * (1 + p.b) + i); c.scale(1, .5 + .5 * Math.abs(Math.sin(t * 2 + i)));
    c.fillStyle = ['#f4f0ff', '#c8a8f0', '#fff4c0', '#f8d0e0'][i % 4]; c.globalAlpha = .8; c.beginPath(); c.ellipse(0, 0, 4, 2.4, 0, 0, 7); c.fill(); c.restore();
  }
  c.globalAlpha = 1;
  c.restore();
}
// 子どもを しゅくふく する（マルコ 10）
function drawBlessing(c) {
  const t = G.t, b = G.c4bless || 0;
  let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7aa8e0'); g.addColorStop(.5, '#f8e0b0'); g.addColorStop(1, '#8ab860');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  cloud(c, 40, 20, 60, '#fff8ec', .55); cloud(c, 200, 14, 70, '#fff8ec', .5);
  c.fillStyle = '#6a9ac8'; c.fillRect(0, 70, W, 10); c.fillStyle = 'rgba(255,255,255,.45)'; for (let i = 0; i < 9; i++) c.fillRect((i * 31 + t * 6) % W, 73 + (i % 2) * 3, 9, .8);
  c.fillStyle = '#7ab04a'; c.beginPath(); c.moveTo(0, 82); c.quadraticCurveTo(120, 70, W, 82); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
  // オリーブの 木
  [[22, 98], [220, 100]].forEach(([x, y]) => { c.fillStyle = '#5a3a1a'; c.fillRect(x - 2, y - 26, 4, 26); c.fillStyle = '#4a7a3a'; c.beginPath(); c.ellipse(x, y - 30, 18, 12, 0, 0, 7); c.fill(); c.fillStyle = '#6a9a4a'; c.beginPath(); c.ellipse(x - 4, y - 33, 10, 6, 0, 0, 7); c.fill(); });
  // 花
  for (let i = 0; i < 26; i++) { const x = (i * 47) % W, y = 120 + (i * 29) % 52; c.fillStyle = ['#ffffff', '#f0d040', '#e870a0', '#a080e0'][i % 4]; c.beginPath(); c.arc(x, y + Math.sin(t * 2 + i) * .5, 1.4, 0, 7); c.fill(); }
  R.glow(120, 86, 60, 'rgba(255,240,190,A)', .25 + .5 * b);
  figure(c, 50, 150, .95, Object.assign({}, A4.mom, { pose: 'pray', turn: .6 }));
  figure(c, 196, 150, .95, Object.assign({}, A4.mom, { pose: 'pray', turn: -.6, robe: '#c06a4a', robeL: '#e08a6a', robeD: '#8a3a2a' }));
  figure(c, 120, 146, 1.15, Object.assign({}, ART.jesus, { pose: 'open', halo: b }));
  // 子どもたち（イエスさまの まわりに あつまる）
  const kids = [[86, 150, A4.kid1, .8], [154, 150, A4.kid2, -.8], [104, 160, A4.kid3, .4], [140, 160, A4.kid1, -.4]];
  kids.forEach(([x, y, o, tn], i) => {
    const k = Math.min(1, b * 1.6 - i * .12); if (k <= 0) return;
    const sx = x + (x < 120 ? -1 : 1) * (1 - k) * 40;
    figure(c, sx, y + Math.sin(t * 5 + i) * .6 * (1 - k), .55, Object.assign({}, o, { pose: k >= 1 ? 'pray' : 'open', turn: tn }));
  });
  if (b > .5) for (let i = 0; i < 18; i++) { const p = (t * .3 + i / 18) % 1; c.fillStyle = `rgba(255,244,200,${(1 - p) * (b - .5) * 2})`; c.fillRect(120 + Math.sin(i * 2.3) * 50 * p, 120 - p * 90, 1.3, 1.3); }
}
// ザアカイ（ルカ 19）
/* ザアカイ、おりて きなさい（ユーザーの 絵 img/scenes/zacchaeus.jpg を そのまま つかって うごかす）
   G.c4zac：0＝木を 見あげる イエスさま → 0.5＝木の 上の ザアカイ（「いそいで おりて きなさい」）→ 1＝みんなが うつる ぜんたい（ザアカイが おりて くる） */
const ZAC_IMG = new Image(); ZAC_IMG.src = 'img/scenes/zacchaeus.jpg';
const ZM = { w: 807, h: 1080, zFace: [478, 112], zBody: [560, 240], jFace: [275, 515], jHand: [447, 440], sun: [215, 330],
  crowd: [[45, 580], [140, 560], [482, 600], [530, 585], [560, 640], [760, 590]], leaves: [[120, 120], [300, 60], [420, 250], [620, 30], [700, 400], [250, 260]] };
const ZSP = Array.from({ length: 60 }, (_, i) => ({ a: (i * 0.618) % 1, b: (i * 0.377 + .13) % 1, c: (i * 0.731 + .5) % 1 }));
function drawZacArt(c) {
  if (!ZAC_IMG.complete || !ZAC_IMG.naturalWidth) return drawZacchaeus(c);
  const t = G.t, ez = p => p * p * (3 - 2 * p), lerp = (a, b, p) => a + (b - a) * p;
  const z = Math.min(1, G.c4zac || 0), p1 = ez(Math.min(1, z / .5)), p2 = ez(Math.max(0, (z - .5) / .5));
  // カメラ：見あげる イエスさま → うでの さきの ザアカイ → みんなが うつる ぜんたい
  const s0 = [330, 470, 420], s1 = [530, 130, 440], s2 = [403, 260, 807];
  const lp = i => lerp(lerp(s0[i], s1[i], p1), s2[i], p2);
  let cx = lp(0), cy = lp(1), vw = lp(2) * (1 - .012 * Math.sin(t * .45));
  const s = W / vw, FY = 70;
  cx = Math.max(W / 2 / s, Math.min(ZM.w - W / 2 / s, cx));
  cy = Math.max(FY / s, Math.min(ZM.h - (H - FY) / s, cy));
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  c.save(); c.translate(W / 2 - cx * s, FY - cy * s); c.scale(s, s);
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  c.drawImage(ZAC_IMG, 0, 0, ZM.w, ZM.h);
  const rad = (x, y, r, rgb, a) => { if (a <= 0 || r <= 0) return; const g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
  const pulse = .85 + .15 * Math.sin(t * 2);
  c.globalCompositeOperation = 'lighter';
  // 木の はの あいだから こぼれる ひかり（ゆらゆら）
  ZM.leaves.forEach(([x, y], i) => rad(x + Math.sin(t * .7 + i) * 8, y + Math.cos(t * .5 + i) * 6, 50 + 10 * Math.sin(t + i), '255,235,170', .1 + .06 * Math.sin(t * 1.3 + i * 2)));
  for (let i = 0; i < 4; i++) {
    const a = .9 + i * .16 + Math.sin(t * .3 + i) * .03, len = 900, w = .03 + .012 * Math.sin(t * .7 + i * 2);
    const g = c.createLinearGradient(ZM.sun[0], ZM.sun[1] - 300, ZM.sun[0] + Math.cos(a) * len, ZM.sun[1] - 300 + Math.sin(a) * len);
    g.addColorStop(0, `rgba(255,230,160,${.12 + .05 * Math.sin(t * .8 + i)})`); g.addColorStop(1, 'rgba(255,230,160,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(ZM.sun[0], ZM.sun[1] - 300);
    c.lineTo(ZM.sun[0] + Math.cos(a - w) * len, ZM.sun[1] - 300 + Math.sin(a - w) * len); c.lineTo(ZM.sun[0] + Math.cos(a + w) * len, ZM.sun[1] - 300 + Math.sin(a + w) * len); c.fill();
  }
  // イエスさまの かおと、ザアカイを よぶ 手
  rad(ZM.jFace[0], ZM.jFace[1], 70, '255,240,205', (.12 + .1 * p1) * pulse);
  rad(ZM.jHand[0], ZM.jHand[1], 30 + 40 * p1, '255,245,215', (.1 + .4 * p1) * pulse * (1 - .4 * p2));
  // 手から ザアカイへ のびる ひかりの みち（よばれた！）
  if (p1 > .2) {
    const a = Math.min(1, (p1 - .2) * 1.6) * (1 - .6 * p2);
    for (let i = 0; i < 10; i++) { const q = ((t * .6 + i / 10) % 1), x = lerp(ZM.jHand[0], ZM.zFace[0], q), y = lerp(ZM.jHand[1], ZM.zFace[1] + 30, q) - Math.sin(q * Math.PI) * 30;
      c.fillStyle = `rgba(255,245,210,${.55 * a * Math.sin(q * Math.PI)})`; c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); }
  }
  // ザアカイの おどろきと よろこび
  rad(ZM.zFace[0], ZM.zFace[1], 50 + 30 * p1, '255,238,200', .32 * p1 * pulse);
  rad(ZM.zBody[0], ZM.zBody[1], 110 + 60 * p2, '255,232,180', .18 * p2 * pulse);
  if (p1 > .5) for (let i = 0; i < 3; i++) { const q = (t * .8 + i / 3) % 1; c.strokeStyle = `rgba(255,250,220,${.6 * (1 - q) * Math.min(1, (p1 - .5) * 3)})`; c.lineWidth = 2; c.beginPath(); c.moveTo(ZM.zFace[0] - 40 - q * 14, ZM.zFace[1] - 40 + i * 10); c.lineTo(ZM.zFace[0] - 52 - q * 14, ZM.zFace[1] - 50 + i * 10); c.stroke(); }
  // よろこびの きらきら（おりて くる とき）
  if (p2 > 0) for (let i = 0; i < 20; i++) { const p = ZSP[i], q = (t * (.4 + .3 * p.b) + p.a) % 1, x = ZM.zBody[0] + (p.c - .5) * 200, y = ZM.zBody[1] + 120 - q * 260;
    const a = .7 * p2 * Math.sin(q * Math.PI); if (a > 0) { c.fillStyle = `rgba(255,245,200,${a})`; c.fillRect(x - 1.5, y - 1.5, 3, 3); } }
  // あつまった 人たちも 上を 見あげて ざわざわ
  ZM.crowd.forEach(([x, y], i) => rad(x, y, 40, '255,230,190', (.05 + .12 * p2) * (.7 + .3 * Math.sin(t * 2 + i))));
  // ただよう ひかりの つぶ
  for (let i = 0; i < 26; i++) { const p = ZSP[i + 20], y = ZM.h - ((p.a * ZM.h + t * (10 + 10 * p.b)) % ZM.h), x = (p.c * ZM.w + Math.sin(t * .6 + i) * 16) % ZM.w;
    const a = .3 * Math.max(0, Math.sin(t * 1.5 + p.b * 11)); if (a > 0) { c.fillStyle = `rgba(255,236,180,${a})`; c.beginPath(); c.arc(x, y, 1.5 + p.c, 0, 7); c.fill(); } }
  c.globalCompositeOperation = 'source-over';
  // ひらひら おちる いちじくぐわの は（ザアカイが うごくと たくさん おちる）
  const nLeaf = 6 + Math.round(10 * p2);
  for (let i = 0; i < nLeaf; i++) {
    const p = ZSP[i + 46 - (i > 13 ? 14 : 0)], y = ((p.a * 700 + t * (30 + 20 * p.b) + i * 37) % 760) - 20, x = 380 + p.c * 420 + Math.sin(t * 1.2 + i) * 30;
    c.save(); c.translate(x, y); c.rotate(t * (1 + p.b) + i); c.scale(1, .45 + .55 * Math.abs(Math.sin(t * 2 + i)));
    c.fillStyle = i % 3 ? '#6a8a2a' : '#a8b84a'; c.globalAlpha = .85; c.beginPath(); c.ellipse(0, 0, 7, 4, 0, 0, 7); c.fill(); c.restore();
  }
  c.globalAlpha = 1;
  c.restore();
}
function drawZacchaeus(c) {
  const t = G.t, z = G.c4zac || 0;
  let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5a9ae0'); g.addColorStop(.7, '#f8d8a0'); g.addColorStop(1, '#e8c088');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  // 町の かべと しゅろ
  c.fillStyle = '#d8b880'; c.fillRect(0, 96, W, 30); c.fillStyle = '#c0a068'; for (let i = 0; i < 12; i++) c.fillRect(i * 22, 92, 14, 6);
  [[16, 100], [228, 98]].forEach(([x, y]) => { c.strokeStyle = '#7a5a2a'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 4, y - 30, x + 2, y - 56); c.stroke();
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + Math.sin(t + k) * .05; c.strokeStyle = '#3a8a3a'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x + 2, y - 56); c.quadraticCurveTo(x + 2 + Math.cos(a) * 12, y - 62 + Math.sin(a) * 4, x + 2 + Math.cos(a) * 22, y - 50 + Math.abs(Math.sin(a)) * 6); c.stroke(); } });
  c.fillStyle = '#e0c08a'; c.fillRect(0, 126, W, H - 126);
  // いちじくぐわの 木
  c.fillStyle = '#6a4424'; c.beginPath(); c.moveTo(150, 140); c.quadraticCurveTo(146, 100, 156, 60); c.lineTo(168, 60); c.quadraticCurveTo(168, 100, 172, 140); c.closePath(); c.fill();
  c.strokeStyle = '#6a4424'; c.lineWidth = 6; c.beginPath(); c.moveTo(160, 78); c.quadraticCurveTo(140, 70, 112, 66); c.stroke();
  c.lineWidth = 4; c.beginPath(); c.moveTo(164, 66); c.quadraticCurveTo(190, 52, 214, 50); c.stroke();
  [[130, 40, 40, 22], [180, 32, 44, 24], [156, 20, 36, 20], [110, 56, 26, 14], [206, 44, 26, 14]].forEach(([x, y, rx, ry], i) => { c.fillStyle = i % 2 ? '#3a7a34' : '#4a8a3a'; c.beginPath(); c.ellipse(x + Math.sin(t + i) * .6, y, rx, ry, 0, 0, 7); c.fill(); });
  for (let i = 0; i < 14; i++) { c.fillStyle = '#c87a3a'; c.beginPath(); c.arc(110 + (i * 37) % 110, 26 + (i * 23) % 40, 1.6, 0, 7); c.fill(); }
  // ザアカイ（えだの 上）
  figure(c, 126, 66 + Math.sin(t * 3) * .4, .62, Object.assign({}, A4.zac, { pose: z > .5 ? 'open' : 'pray', turn: -.4 }));
  // 人びと
  for (let i = 0; i < 9; i++) { const x = 8 + i * 26 + (i > 3 ? 20 : 0); if (x > 70 && x < 110) continue; figure(c, x, 172, .8, Object.assign({}, A4.crowd, { robe: ['#a08060', '#6a7a9a', '#9a5a4a', '#7a8a5a'][i % 4], pose: 'side', turn: i < 4 ? .6 : -.6 })); }
  R.glow(88, 110, 40, 'rgba(255,240,200,A)', .3 + .4 * z);
  figure(c, 88, 170, 1.08, Object.assign({}, ART.jesus, { pose: z > 0 ? 'command' : 'open', turn: .6, halo: z }));
  if (z > .5) { c.strokeStyle = `rgba(255,240,180,${(z - .5) * 1.2})`; c.lineWidth = 1; c.setLineDash([2, 3]); c.beginPath(); c.moveTo(96, 112); c.quadraticCurveTo(112, 80, 124, 74); c.stroke(); c.setLineDash([]); }
}
/* ラザロ、出て きなさい（ユーザーの 絵 img/scenes/lazarus.jpg を そのまま つかって うごかす）
   G.c4stone：0＝なく 女の人たちと イエスさま → 1＝おはかへ 手を のばす イエスさま（いしが とりのけられる）
   G.c4laz：0＝おはかの 中は まっくら → 0.6＝ひかりの 中から ラザロが 出て くる → 1＝みんなが うつる ぜんたい */
const LAZ_IMG = new Image(); LAZ_IMG.src = 'img/scenes/lazarus.jpg';
const LM = { w: 806, h: 1079, jFace: [293, 267], jHand: [467, 244], jHand2: [348, 511], lFace: [619, 304], lBody: [615, 500],
  tomb: [640, 520], stone: [756, 790], sun: [110, 150], sky: [[60, 90], [200, 150], [330, 60]],
  women: [[44, 326], [104, 348], [122, 533], [156, 711], [160, 330]], wraps: [[511, 572], [689, 520], [585, 790], [640, 800]] };
const LSP = Array.from({ length: 70 }, (_, i) => ({ a: (i * 0.618) % 1, b: (i * 0.377 + .13) % 1, c: (i * 0.731 + .5) % 1 }));
function drawLazArt(c) {
  if (!LAZ_IMG.complete || !LAZ_IMG.naturalWidth) return drawLazarus(c);
  const t = G.t, ez = p => p * p * (3 - 2 * p), lerp = (a, b, p) => a + (b - a) * p;
  const st = Math.min(1, G.c4stone || 0), lz = Math.min(1, G.c4laz || 0);
  const p1 = ez(st), p2 = ez(Math.min(1, lz / .6)), p3 = ez(Math.max(0, (lz - .6) / .4));
  // カメラ：なく 人たちと イエスさま → おはかへ のびる 手 → 出て くる ラザロ → ぜんたい
  const k0 = [210, 235, 470], k1 = [470, 190, 520], k2 = [615, 250, 420], k3 = [403, 380, 806];
  const lp = i => lerp(lerp(lerp(k0[i], k1[i], p1), k2[i], p2), k3[i], p3);
  let cx = lp(0), cy = lp(1), vw = lp(2) * (1 - .012 * Math.sin(t * .45));
  const s = W / vw, FY = 70;
  cx = Math.max(W / 2 / s, Math.min(LM.w - W / 2 / s, cx));
  cy = Math.max(FY / s, Math.min(LM.h - (H - FY) / s, cy));
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  c.save(); c.translate(W / 2 - cx * s, FY - cy * s); c.scale(s, s);
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  c.drawImage(LAZ_IMG, 0, 0, LM.w, LM.h);
  const rad = (x, y, r, rgb, a) => { if (a <= 0 || r <= 0) return; const g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
  const pulse = .85 + .15 * Math.sin(t * 2);
  // おはかの 中は まだ まっくら（ラザロは 見えない）→ よばれると やみが はれて いく
  const dark = .98 * (1 - p2);
  if (dark > 0) {
    c.save(); c.translate(LM.tomb[0] + 5, LM.tomb[1] - 10); c.scale(1.2, 2.2);
    const g = c.createRadialGradient(0, 0, 10, 0, 0, 175);
    g.addColorStop(0, `rgba(8,5,3,${dark})`); g.addColorStop(.78, `rgba(8,5,3,${dark * .96})`); g.addColorStop(1, 'rgba(8,5,3,0)');
    c.fillStyle = g; c.fillRect(-175, -175, 350, 350); c.restore();
  }
  c.globalCompositeOperation = 'lighter';
  // ゆうやけの そら（ゆらゆら）
  rad(LM.sun[0], LM.sun[1], 160, '255,215,150', .14 + .05 * Math.sin(t * .6));
  LM.sky.forEach(([x, y], i) => rad(x + Math.sin(t * .3 + i) * 10, y, 70, '255,225,180', .06 + .04 * Math.sin(t * .9 + i * 2)));
  // イエスさまの かおと、おはかへ のばした 手
  rad(LM.jFace[0], LM.jFace[1], 80, '255,240,205', (.1 + .1 * p1 + .08 * p2) * pulse);
  rad(LM.jHand[0], LM.jHand[1], 30 + 50 * p1, '255,245,215', (.08 + .45 * p1) * pulse * (1 - .5 * p3));
  rad(LM.jHand2[0], LM.jHand2[1], 36, '255,240,210', .1 * pulse);
  // 手から おはかへ ながれる ひかり（いのちの ことば）
  if (lz > 0) {
    const a = Math.min(1, lz * 3) * (1 - .6 * p3);
    for (let i = 0; i < 14; i++) { const q = (t * .55 + i / 14) % 1, x = lerp(LM.jHand[0], LM.lFace[0], q), y = lerp(LM.jHand[1], LM.lFace[1] + 40, q) - Math.sin(q * Math.PI) * 40;
      c.fillStyle = `rgba(255,248,215,${.6 * a * Math.sin(q * Math.PI)})`; c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); }
  }
  // おはかの おくから ひかりが さして、ラザロが あらわれる
  rad(LM.tomb[0] + 40, LM.tomb[1] - 120, 120 + 140 * p2, '255,245,215', .35 * p2 * pulse * (1 - .4 * p3));
  rad(LM.lBody[0], LM.lBody[1], 150 + 40 * p3, '255,238,200', .22 * p2 * pulse);
  rad(LM.lFace[0], LM.lFace[1], 45 + 25 * p2, '255,240,210', .3 * p2 * pulse);
  // いのちの きらきら（ラザロの まわりを のぼる）
  if (p2 > 0) for (let i = 0; i < 26; i++) { const p = LSP[i], q = (t * (.3 + .3 * p.b) + p.a) % 1, x = LM.lBody[0] + (p.c - .5) * 240, y = LM.lBody[1] + 300 - q * 520;
    const a = .7 * p2 * Math.sin(q * Math.PI); if (a > 0) { c.fillStyle = `rgba(255,248,210,${a})`; c.fillRect(x - 1.5, y - 1.5, 3, 3); } }
  // よろこぶ 女の人たち
  LM.women.forEach(([x, y], i) => rad(x, y, 46, '255,232,195', (.04 + .16 * p3) * (.7 + .3 * Math.sin(t * 2 + i))));
  // ただよう ひかりの つぶ
  for (let i = 0; i < 24; i++) { const p = LSP[i + 30], y = LM.h - ((p.a * LM.h + t * (8 + 10 * p.b)) % LM.h), x = (p.c * LM.w + Math.sin(t * .6 + i) * 16) % LM.w;
    const a = .26 * Math.max(0, Math.sin(t * 1.5 + p.b * 11)); if (a > 0) { c.fillStyle = `rgba(255,236,185,${a})`; c.beginPath(); c.arc(x, y, 1.4 + p.c, 0, 7); c.fill(); } }
  c.globalCompositeOperation = 'source-over';
  // いしが うごく ときの すなぼこり
  const dust = Math.sin(st * Math.PI);
  if (dust > 0) for (let i = 0; i < 22; i++) { const p = LSP[i + 54 - (i > 15 ? 16 : 0)], q = (st * 1.6 + p.a) % 1, x = LM.stone[0] - 140 + p.c * 200 + q * 40, y = LM.stone[1] + 120 - q * 90 - p.b * 40;
    c.fillStyle = `rgba(200,180,150,${.35 * dust * (1 - q)})`; c.beginPath(); c.arc(x, y, 3 + q * 8, 0, 7); c.fill(); }
  // ほどけかけた ぬのの はし（かぜに ゆれる）
  if (p2 > 0) LM.wraps.forEach(([x, y], i) => {
    c.strokeStyle = `rgba(240,232,212,${.55 * p2})`; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y);
    const w1 = Math.sin(t * 2.4 + i * 1.7) * 8, w2 = Math.sin(t * 2.4 + i * 1.7 + 1.2) * 12;
    c.quadraticCurveTo(x + 6 + w1, y + 14, x + 2 + w2, y + 30); c.stroke();
  });
  c.restore();
}
// ラザロ、出て きなさい（ヨハネ 11）ドット絵の ばん（え が よみこめない とき）
function drawLazarus(c) {
  const t = G.t, st = G.c4stone || 0, lz = G.c4laz || 0;
  let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#4a5a8a'); g.addColorStop(.6, '#c8a890'); g.addColorStop(1, '#8a7a6a');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  cloud(c, 60, 16, 70, '#e8e0f0', .35); cloud(c, 190, 24, 60, '#e8e0f0', .3);
  // いわやま
  c.fillStyle = '#8a7a68'; c.beginPath(); c.moveTo(0, 120); c.lineTo(20, 50); c.quadraticCurveTo(120, 20, 220, 46); c.lineTo(W, 120); c.closePath(); c.fill();
  c.fillStyle = '#6a5a4a'; for (let i = 0; i < 10; i++) c.fillRect(24 + i * 20, 60 + (i * 13) % 40, 8, 2);
  // おはかの あな
  c.fillStyle = '#100a08'; c.beginPath(); c.ellipse(150, 98, 18, 24, 0, Math.PI, 0); c.lineTo(168, 120); c.lineTo(132, 120); c.closePath(); c.fill();
  if (lz > 0) R.glow(150, 104, 40, 'rgba(255,250,220,A)', .8 * lz);
  // ラザロ（ぬので まかれて 出て くる）
  if (lz > 0) {
    c.globalAlpha = Math.min(1, lz * 1.4);
    const y = 122 + (1 - lz) * 4, s = .72 + lz * .14;
    figure(c, 150, y, s, Object.assign({}, A4.laz, { pose: 'pray', closed: lz < .7 }));
    c.strokeStyle = 'rgba(180,170,150,.8)'; c.lineWidth = .7;
    for (let k = 0; k < 7; k++) { const yy = y - 6 - k * 7 * s; c.beginPath(); c.moveTo(150 - 9 * s, yy); c.lineTo(150 + 9 * s, yy - 3); c.stroke(); }
    c.globalAlpha = 1;
  }
  // まるい いし（ころがる）
  const sx = 150 + st * 40, rot = st * 2.4;
  c.save(); c.translate(sx, 100); c.rotate(rot);
  c.fillStyle = '#7a7268'; c.strokeStyle = '#2a2620'; c.lineWidth = 1.2; c.beginPath(); c.arc(0, 0, 21, 0, 7); c.fill(); c.stroke();
  c.fillStyle = '#5a5650'; c.beginPath(); c.arc(-6, -4, 4, 0, 7); c.fill(); c.beginPath(); c.arc(7, 6, 3, 0, 7); c.fill();
  c.restore();
  c.fillStyle = '#a89878'; c.fillRect(0, 120, W, H - 120);
  // 人びと
  figure(c, 34, 168, .92, Object.assign({}, A4.martha, { pose: lz > .3 ? 'open' : 'pray', turn: .6 }));
  figure(c, 60, 170, .9, Object.assign({}, A4.maryB, { pose: lz > .3 ? 'open' : 'pray', turn: .6 }));
  figure(c, 214, 170, .88, Object.assign({}, A4.crowd, { pose: 'pray', turn: -.6 }));
  R.glow(98, 104, 40, 'rgba(255,240,200,A)', .3 + .3 * lz);
  figure(c, 98, 170, 1.1, Object.assign({}, ART.jesus, { pose: st >= 1 ? 'command' : 'open', turn: .7, halo: lz }));
  if (lz > 0) for (let i = 0; i < 22; i++) { const p = (t * .35 + i / 22) % 1; c.fillStyle = `rgba(255,250,220,${(1 - p) * lz})`; c.fillRect(150 + Math.sin(i * 1.9) * 30 * p, 110 - p * 70, 1.2, 1.2); }
}
R.c4art = { drawBlessing, drawBlessingArt, drawZacchaeus, drawZacArt, drawLazarus, drawLazArt }; // たしかめ よう

/* ---------- BGM（オリジナル曲） ---------- */
const tracks = {
  journey: { bpm: 112, chords: 'D:8 | G:8 | D:8 | A:8 | Bm:8 | G:8 | A:4 A7:4 | D:8', harm: true, drums: 'lilt', arp: 'up', arpType: 'sine', arpVol: .028, padType: 'triangle', padVol: .013, voices: [
    { type: 'square', vol: .022, gate: .85, seq: 'F#4:2 A4:2 D5:3 C#5:1 | B4:2 D5:2 G5:3 F#5:1 | F#5:2 E5:1 D5:1 A4:2 D5:2 | E5:3 C#5:1 A4:4 | D5:2 F#5:2 B5:3 A5:1 | G5:2 F#5:1 E5:1 D5:2 B4:2 | C#5:2 E5:2 G5:2 E5:2 | D5:6 A4:2' },
    { type: 'triangle', vol: .07, gate: .9, seq: 'D3:4 A2:4 | G2:4 D3:4 | D3:4 A2:4 | A2:4 E3:4 | B2:4 F#3:4 | G2:4 D3:4 | A2:4 A2:4 | D3:8' },
  ] },
  oasis: { bpm: 104, chords: 'Dm:8 | Gm:8 | A:8 | Dm:8 | F:8 | C:8 | Bb:4 A:4 | Dm:8', harm: true, drums: 'market', arp: 'pulse', arpType: 'triangle', arpVol: .024, voices: [
    { type: 'square', vol: .022, gate: .8, seq: 'D5:2 E5:1 F5:1 A5:3 G5:1 | Bb5:2 A5:1 G5:1 D5:4 | C#5:2 E5:2 A5:3 G5:1 | F5:2 E5:1 D5:1 A4:4 | F5:2 G5:1 A5:1 C6:3 A5:1 | G5:2 F5:1 E5:1 C5:4 | D5:2 Bb4:2 C#5:2 E5:2 | D5:6 A4:2' },
    { type: 'triangle', vol: .07, gate: .8, seq: 'D3:4 A2:4 | G2:4 D3:4 | A2:4 E3:4 | D3:4 A2:4 | F2:4 C3:4 | C3:4 G2:4 | Bb2:4 A2:4 | D3:8' },
  ] },
};

/* ========== だい4しょう ========== */
R.addChapter({
  no: 4,
  rare: 'c4_rare',
  title: 'エルサレムへの たび ― よい ひつじかいと ラザロ',
  gear: 'shield',
  start: { map: 'c4mount', x: 14, y: 4, dir: 'up' },
  maps, enemies, items, quiz, tracks,
  async intro() {
    R.setRest('c4mount', 9, 12);
    await say([
      '― ガリラヤの 山の 上　よる ―',
      'ページくん「{name}、しずかに……。\nイエスさまが いのって いるよ。」',
      'ページくん「イエスさまは、だいじな ことを きめる まえに、\nいつも 神さまと はなすんだ。」',
      'ページくん「山の 上の イエスさまの ところへ いこう。」',
    ]);
  },
  hint(f) {
    if (!f.c4_twelve) return '山の 上で いのって いる イエスさまに はなしかけよう。';
    if (!f.c4_sheepQ) return '山を おりて、村の 北の みちに いる ひつじかいさんに はなしかけよう。';
    if (!f.c4_mid1) return '村の 北の みちを 西へ。いわの たにの 入り口の 大きな モヤモヤを たおそう。';
    if (!f.c4_lamb) return 'いわの たにの おくで、まいごの 子ひつじを さがそう。';
    if (!f.c4_sheep) return '子ひつじを ひつじかいさんに かえそう。';
    if (!f.c4_askVil) return '村の 南から サマリアへ。みちの イエスさまに はなしかけよう。';
    if (!f.c4_refused) return 'サマリアの 村の 入り口の おじいさんに、とまる ところを たのもう。';
    if (!f.c4_mid2) return 'みちの イエスさまの ところへ もどろう。';
    if (!f.c4_lepers) return 'みちを 東へ。イエスさまに はなしかけよう。';
    if (!f.c4_kidsQ) return 'ヨルダン川を わたって、村の おかあさんに はなしかけよう。';
    if (count(f, KIDS) < 3) return `かくれんぼ して いる 子どもを さがそう（${count(f, KIDS)}/3）。家の うら、川の むこう、南の いわの かげ。`;
    if (!f.c4_bless) return 'イエスさまに はなしかけよう。';
    if (!f.c4_ruler) return 'りっぱな ふくの 青年に はなしかけよう。';
    if (!f.c4_lazNews) return 'イエスさまに はなしかけよう。';
    if (!f.c4_og) return '村の 南東の ふるい みちの オグに はなしかけよう（しれん）。レベルを あげて いこう。';
    if (!f.c4_bart) return 'エリコの 西の 入り口の ちかく、みちばたの 人に はなしかけよう。';
    if (!f.c4_zacTree) return '町の まん中で とびはねて いる 人に はなしかけよう。';
    if (!f.c4_zac) return 'いちじくぐわの 木の そばの イエスさまに はなしかけよう。';
    if (!f.c4_samDone) return f.c4_woundHelp ? 'サマリアの 人に はなしかけよう。' : '町の 東から のぼりざかへ。みちばたに たおれて いる 人を たすけよう。';
    if (!f.c4_goliath) return 'のぼりざかを 北へ。せまい いわの あいだの ゴリアテに はなしかけよう（しれん）。';
    if (!f.c4_boss) return 'のぼりざかの いちばん 上。ごうまんの きょじんを たおそう。じゅんびを わすれずに！';
    if (!f.c4_marthaMet) return 'ベタニヤの 入り口で、マルタさんに はなしかけよう。';
    if (!f.c4_maryMet) return '村の 西の マルタさんの 家で、マリアさんに しらせよう。';
    if (!f.c4_lazarus) return '村の 北の おはかの まえの イエスさまに はなしかけよう。';
    return 'イエスさまと いっしょに、ベタニヤで……。';
  },
});
})();
