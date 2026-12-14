/* =========================================================
   だい2しょう　イエスさまの じゅんび（バプテスマと あらのの 40日）
   ナザレ（大工の イエスさま）→ ヨルダンへの みち → ヨルダン川（バプテスマの ヨハネ・イエスさまの バプテスマ）
   → ユダの あらの（3つの まどわし・ボス「まどわしの かげ」）→ ヨルダン川（神の 小羊・アンデレと ヨハネが なかまに）
   聖書の ことばは 子ども向けに やさしく 言いかえ、場所を そえて います。
   ========================================================= */
(() => {
'use strict';
const R = window.RPG;
const { say, choose, learnVerse, battle, gotoMap, fadeOut, fadeIn, wait, flash, sfx, cut, endCut, shop, inn,
        give, giveGold, hasItem, takeItem, playBgm, stopBgm, G, P, W, H } = R;
const F = R.F;
const set = (k, v = true) => { F()[k] = v; R.writeSave(); };
const hide = () => R.hideMsg();
const sign = (x, y, text) => ({ id: `sign${x}_${y}`, x, y, pal: 'sign', still: true, talk: () => say(text) });
const people = (id, x, y, pal, lines, extra = {}) => Object.assign({ id, x, y, pal, talk: () => say(typeof lines === 'function' ? lines(F()) : lines) }, extra);

/* ---------- かお（バプテスマの ヨハネ） ---------- */
R.FACE_DEF.baptist = { hair: '#3a2410', hairL: '#6a4a28', style: 'long', beard: 'full', robe: '#a07a4a', robeD: '#7a5a30', sash: '#3a2010', eye: '#3a2410', bg: ['#f4e4c0', '#a87a40'] };
R.FACE_NAMES['バプテスマのヨハネ'] = 'baptist';

/* ---------- おぼえる ことば ---------- */
const V = {
  yoke: { ref: 'マタイ 11:28', text: 'つかれた 人、おもい にもつを せおって いる 人は、\nだれでも わたしの ところに きなさい。\nやすませて あげよう。' },
  ready: { ref: 'マタイ 3:3', text: '主の みちを そなえよ。\nその みちを まっすぐに せよ。' },
  beloved: { ref: 'マタイ 3:17', text: 'これは わたしの 愛する 子、\nわたしの よろこぶ 者である。' },
  bread: { ref: 'マタイ 4:4', text: '人は パンだけで 生きるのでは なく、\n神さまの 口から 出る\nひとつ ひとつの ことばで 生きる。' },
  tempt: { ref: 'ヘブル 4:15', text: 'イエスさまは、わたしたちと おなじ ように\nまどわしに あわれたが、\nつみは おかさなかった。' },
  lamb: { ref: 'ヨハネ 1:29', text: '見よ、世の つみを とりのぞく\n神の 小羊。' },
};

/* ---------- てき（モヤモヤ） ---------- */
const enemies = {
  c2_worry:    { name: 'しんぱいモヤモヤ', look: 'cloud', kind: 'fear', L: 8, col: ['#1a2a3a', '#4a7a9a', '#a8e0ff'], moves: [{ name: 'ぐるぐる しんぱい', mul: .6, mp: 3 }] },
  c2_selfish:  { name: 'じぶんかってモヤモヤ', look: 'thorn', kind: 'greed', L: 8, col: ['#3a2a10', '#a0702a', '#ffd080'], goldMul: 1.6, drop: { item: 'bread', p: .15 } },
  c2_grudge:   { name: 'うらみモヤモヤ', look: 'thorn', acc: 'drip', kind: 'anger', L: 9, col: ['#3a0a1a', '#8a2a4a', '#ff8ab0'], moves: [{ name: 'ねちねち どくばり', mul: .9, st: 'poison', p: .5 }], drop: { item: 'antidote', p: .15 } },
  c2_boast:    { name: 'じまんモヤモヤ', look: 'mask', kind: 'lie', L: 9, col: ['#2a2a10', '#8a8a2a', '#ffff8a'], moves: [{ name: 'じまんばなし', mul: .6, st: 'para', p: .35 }], drop: { item: 'locust', p: .15 } },
  c2_thirst:   { name: 'かわきモヤモヤ', look: 'jar', kind: 'lazy', L: 10, col: ['#4a2a0a', '#c0702a', '#ffc070'], moves: [{ name: 'からからの いき', mul: .7, mp: 4 }], drop: { item: 'raisin', p: .08 } },
  c2_hungry:   { name: 'はらぺこモヤモヤ', look: 'jar', acc: 'drool', kind: 'greed', L: 10, col: ['#3a1a0a', '#9a5a2a', '#f0b070'], moves: [{ name: 'ぐうぐう おなかの おと', mul: .5, st: 'para', p: .3 }], drop: { item: 'bread', p: .2 } },
  c2_whisper:  { name: 'ささやきモヤモヤ', look: 'mist', acc: 'dots', kind: 'mean', L: 11, col: ['#1a0a2a', '#5a2a8a', '#c08aff'], moves: [{ name: 'あまい どくの ささやき', mul: 1, st: 'poison', p: .55 }] },
  c2_lost:     { name: 'まよいモヤモヤ', look: 'mist', acc: 'q', kind: 'lonely', L: 11, col: ['#1a1a2a', '#5a5a7a', '#d0d0f0'], moves: [{ name: 'みちを まよわす きり', mul: .7, st: 'para', p: .4 }], drop: { item: 'fish', p: .1 } },
  c2_proud:    { name: 'うぬぼれモヤモヤ', look: 'mask', acc: 'crown', kind: 'lie', L: 12, col: ['#2a1a0a', '#b08a3a', '#ffe0a0'], moves: [{ name: 'えらそうな ポーズ', mul: 1.25 }], goldMul: 1.4 },
  // めずらしい きんぴか（5%で でる。すこし つよいが けいけんちが たくさん）
  c2_rare:     { name: 'きんぴかモヤモヤ', look: 'gem', rare: true, flee: .2, kind: 'greed', L: 10, hpMul: 2, atkMul: 2, defMul: 1.6, expMul: 50, goldMul: 3.5, col: ['#5a3a08', '#d0a02a', '#fff0a0'], moves: [{ name: 'まぶしい ひかり', mul: .8, st: 'para', p: .3 }, { name: 'きんの たいあたり', mul: 1.3 }], drop: { item: 'raisin', p: .5 } },
  // 中ボス・ボス
  c2_stubborn: { name: 'かたくなの 大モヤモヤ', img: 'bear', form: 'golem', kind: 'anger', L: 9, big: true, hpMul: 4.4, atkMul: 1.12, expMul: 2.6, goldMul: 3, col: ['#1a2a3a', '#4a5a7a', '#8ac0ff'],
                 moves: [{ name: 'がんこな いわ パンチ', mul: 1.5 }, { name: 'みみを ふさぐ さけび', mul: .6, st: 'para', p: .4 }, { name: 'かたい たいあたり', mul: 1.3 }] },
  c2_thirstBig: { name: 'かわきの 大モヤモヤ', img: 'fieryserpent', form: 'wraith', kind: 'fear', L: 11, big: true, hpMul: 4.8, atkMul: 1.12, expMul: 2.6, goldMul: 3, col: ['#3a1a0a', '#9a4a1a', '#ffb060'],
                 moves: [{ name: 'からからの つかみ', mul: 1.4 }, { name: 'すなあらし', mul: .9, mp: 4 }, { name: 'あつい どくの いき', mul: .9, st: 'poison', p: .5 }] },
  c2_boss:     { name: 'まどわしの かげ', img: 'serpent', form: 'serpent', fs: .82, kind: 'mean', L: 13, big: true, hpMul: 6.2, atkMul: 1.08, expMul: 3, goldMul: 4, double: .2, resist: .5, word: 1.7,
                 col: ['#140a24', '#3a2a5a', '#c8a0ff'],
                 resistTip: 'まどわしの かげ「ふふふ……そんな ちからでは\nわたしは たおせないよ……」\nページくん「イエスさまは『みことば』で かったんだ！\n{name}も『みことば』で たたかおう！」',
                 moves: [{ name: 'あまい ささやき', mul: .8, mp: 5 }, { name: 'まきつく しっぽ', mul: 1.3, st: 'para', p: .35 }, { name: 'どくの きば', mul: 1.2, st: 'poison', p: .5 }, { name: 'まどわしの ひかり', mul: 1.5 }] },
};

/* ---------- どうぐ・だいじな もの ---------- */
const items = {
  locust:     { name: 'やいた いなご', hp: 50, price: 14, info: 'HPが 50 かいふく。ヨハネも たべて いた！' },
  olivestaff: { name: 'オリーブの つえ', slot: 'wpn', atk: 12, price: 280 },
  cedarstaff: { name: 'レバノンすぎの つえ', slot: 'wpn', atk: 17, price: 560 },
  camelcoat:  { name: 'らくだの けがわ', slot: 'arm', def: 10, price: 300 },
  wildcloak:  { name: 'あらのの マント', slot: 'arm', def: 14, price: 580 },
  yoke:   { name: 'くびき', key: true, price: 0, info: 'イエスさまが つくった くびき（牛の かたに のせる 木）' },
  axe:    { name: 'きこりの おの', key: true, price: 0, info: 'きこりの おじいさんが なくした おの' },
  wood:   { name: 'オリーブの 木', key: true, price: 0, info: 'いすを つくる ための じょうぶな 木' },
  bench:  { name: 'ながいす', key: true, price: 0, info: 'イエスさまが つくった 会堂の ながいす' },
  chair:  { name: 'こわれた いす', key: true, price: 0, info: 'あしが 1本 おれた いす' },
  chair2: { name: 'なおった いす', key: true, price: 0, info: 'イエスさまが なおした いす' },
  basket: { name: 'パンの かご', key: true, price: 0, info: 'パンやさんの パンが はいった かご' },
  sandal: { name: 'かたほうの サンダル', key: true, price: 0, info: 'たびの おじいさんの サンダル' },
  tunic:  { name: 'あたたかい ふく', key: true, price: 0, info: 'あまって いた ふく。こまって いる 人に わけよう' },
  wildHoney: { name: 'のやまの はちみつ', key: true, price: 0, info: 'いわの すきまの はちの すから とった はちみつ' },
  locusts: { name: 'いなごの ふくろ', key: true, price: 0, info: 'つかまえた いなごが はいって いる' },
};

/* ---------- せいしょクイズ（c の 1ばんめが せいかい） ---------- */
const quiz = [
  { q: 'ヨハネが 人びとに\nさけんだ ことばは？', c: ['くいあらためなさい', 'たたかいなさい', 'もっと はたらきなさい', 'ねむりなさい'], hint: 'こころを 神さまの ほうへ むけなおす こと。', ex: '「くいあらためなさい。\n天の 国が ちかづいた」\n（マタイ 3:2）' },
  { q: 'ふくを 2まい もって いる 人は\nどう すると いい？', c: ['もって いない 人に わける', '2まいとも きる', 'うって お金に する', 'しまって おく'], hint: 'ヨハネは「わけなさい」と 言ったよ。', ex: '下ぎを 2まい もって いる 人は、\nもって いない 人に わけなさい。\n（ルカ 3:11）' },
  { q: 'ヨハネは じぶんの ことを\nなんと 言った？', c: ['あらので さけぶ 者の こえ', '王さま', '天使', 'すくいぬし'], hint: 'イザヤの 預言の ことばだよ。', ex: 'わたしは「主の みちを まっすぐに せよ」と\nあらので さけぶ 者の こえです。\n（ヨハネ 1:23）' },
  { q: 'ヨハネは イエスさまの\n○○の ひもを とく ねうちも ないと 言った', c: ['くつ', 'ふくろ', 'おび', 'テント'], hint: 'あしに はく もの。', ex: 'わたしは かがんで その かたの くつの ひもを\nとく ねうちも ない。\n（マルコ 1:7）' },
  { q: 'イエスさまが バプテスマを\nうけに きた とき、ヨハネは？', c: ['わたしこそ あなたから うけるべきです', 'まって いました、どうぞ', 'あとで きて ください', 'だれですか？'], hint: 'ヨハネは びっくりして えんりょ したよ。', ex: 'わたしこそ あなたから バプテスマを\nうけるべきなのに……\n（マタイ 3:14）' },
  { q: 'イエスさまが はたらきを\nはじめたのは なんさいごろ？', c: ['30さい', '12さい', '20さい', '50さい'], hint: '12さいの 神殿の おはなしから だいぶ あと。', ex: 'イエスさまが はたらきを はじめたのは\nおよそ 30さいの ときだった。\n（ルカ 3:23）' },
  { q: 'バプテスマの ヨハネの\nおとうさんと おかあさんは？', c: ['ザカリアと エリサベツ', 'ヨセフと マリア', 'アブラハムと サラ', 'ボアズと ルツ'], hint: 'エリサベツさんは マリアさんの しんせき。', ex: 'ヨハネは 祭司ザカリアと エリサベツの\nあいだに うまれた。\n（ルカ 1:13）' },
  { q: '天からの こえ\n「これは わたしの ○○○ 子」', c: ['愛する', 'つよい', 'かしこい', 'ちいさな'], hint: '神さまの きもちが いっぱいの ことば。', ex: 'これは わたしの 愛する 子、\nわたしの よろこぶ 者である。\n（マタイ 3:17）' },
  { q: 'イエスさまが あらので\nすごした 日数は？', c: ['40日', '7日', '3日', '100日'], hint: 'ノアの 大雨も おなじ 日数だったよ。', ex: 'イエスさまは 40日 40夜 だんじきを して、\nおなかが すかれた。\n（マタイ 4:2）' },
  { q: '2ばんめの まどわしで\nイエスさまが つれて いかれた ところは？', c: ['神殿の いただき', 'ふねの 上', '王さまの おしろ', 'ふかい いど'], hint: 'エルサレムの いちばん 高い ところ。', ex: 'まどわす 者は イエスさまを 神殿の\nいただきに たたせた。\n（マタイ 4:5）' },
  { q: '「あなたの 神である 主を\n○○○ しては ならない」', c: ['ためす', 'うたう', 'おがむ', 'しんじる'], hint: '「とびおりて みろ」への こたえ。', ex: 'あなたの 神である 主を\nためしては ならない。\n（マタイ 4:7）' },
  { q: '3ばんめの まどわしに\nイエスさまは なんと こたえた？', c: ['神さま だけを おがむ', 'くにが ほしい', 'すこし かんがえる', 'だまって いた'], hint: '「主だけに つかえよ」と かいて ある。', ex: 'あなたの 神である 主を おがみ、\n主だけに つかえよ。\n（マタイ 4:10）' },
  { q: 'イエスさまが そだった 町は？', c: ['ナザレ', 'ローマ', 'エジプト', 'ニネベ'], hint: 'この しょうの はじめの 村。', ex: 'イエスさまは ナザレで そだち、\n「ナザレ人」と よばれた。\n（マタイ 2:23）' },
  { q: 'アンデレが さいしょに イエスさまの\nところへ つれて いったのは？', c: ['にいさんの シモン', 'おかあさん', 'ヨハネの せんせい', 'ローマの へいたい'], hint: 'のちに「ペテロ」と よばれる 人。', ex: 'アンデレは まず にいさんの シモンに あって\n「メシアに あった」と 言った。\n（ヨハネ 1:41）' },
  { q: '「どこに とまって いますか」と きかれて\nイエスさまは？', c: ['きて 見なさい', 'ひみつです', 'あっちへ いきなさい', 'あした おしえる'], hint: 'さそって くれる ことば。', ex: 'イエスさまは「きて 見なさい」と 言われた。\n（ヨハネ 1:39）' },
  { q: 'ヨハネの ことば\n「見よ、神の ○○○」', c: ['小羊', '王さま', 'せんせい', 'ライオン'], hint: 'ちいさな ひつじの こと。', ex: '見よ、世の つみを とりのぞく 神の 小羊。\n（ヨハネ 1:29）' },
];

/* ---------- いろいろ ---------- */
const tileLooks = { w: 'いどだ。つめたい 水が はいって いる。', '~': '水が きらきら ひかって いる。', y: 'むぎが みのって いる。', v: 'ぶどうの つるだ。', O: 'みずがめが ならんで いる。', r: 'ごつごつした 大きな いわだ。', L: 'たびびとの テントだ。', b: 'あさせを わたる いしの みちだ。' };

/* ========== マップ ========== */
const maps = {};

/* ---------- ナザレの 村（18年ご） ---------- */
maps.n2 = {
  name: 'ナザレの 村', bgm: 'village', fill: '^', houseBase: ',',
  src: R.MAPS.nazareth.src.slice(),
  tileLooks,
  looks: [{ x: 16, y: 4, run: () => say(['いどを のぞいた。', 'ページくん「イエスさまも 子どもの ころ、\nこの いどで 水くみを したのかな。」']) }],
  warps: [
    { x: 14, y: 25, to: 'valley', tx: 13, ty: 1, dir: 'down', when: f => f.c2_depart, deny: () => say('ページくん「まずは イエスさまの しごとを てつだおう！\n（イエスさまの 家は 村の 北西だよ）」') },
    { x: 15, y: 25, to: 'valley', tx: 14, ty: 1, dir: 'down', when: f => f.c2_depart, deny: () => say('ページくん「まずは イエスさまの しごとを てつだおう！\n（イエスさまの 家は 村の 北西だよ）」') },
    { x: 6, y: 12, to: 'church' },
    R.door(6, 4, 'n2_work'), R.door(26, 4, 'n2_hall', 'hall'), R.door(4, 9, 'n2_granny'), R.door(13, 10, 'n2_shop', 'shop'),
    R.door(19, 10, 'n2_bakery', 'shop'), R.door(27, 9, 'n2_inn', 'inn'), R.door(12, 15, 'n2_homeA'), R.door(22, 15, 'n2_homeB'),
  ],
  chests: [{ x: 3, y: 21, id: 'c2_n1', gold: 40 }, { x: 28, y: 18, id: 'c2_n2', item: 'fig', n: 2 }],
  npcs: [
    people('innSign2', 24, 10, 'signInn', ['かんばん「INN ― やどや。つかれたら ここで やすもう」'], { still: true }),
    people('shopSign2', 10, 11, 'signShop', ['かんばん「どうぐや ― パン・くすり・ぶき・ふく」'], { still: true }),
    { id: 'farmer', x: 6, y: 19, pal: 'trav', talk: farmer },
    { id: 'woodman', x: 28, y: 23, pal: 'old', talk: woodman },
    { id: 'axeMoya', x: 23, y: 20, pal: 'moya-c2_selfish', when: f => f.c2_axeQ && !f.c2_axe, talk: axeMoya },
    { id: 'widow', x: 20, y: 16, pal: 'woman', talk: widow },
    people('oldN2', 9, 13, 'old', f => f.c2_depart
      ? ['おじいさん「イエスが 村を でて いったのう。\nあの子は きっと 大きな ことを する。」']
      : ['おじいさん「イエスは 子どもの ころから かしこくてのう。」', 'おじいさん「ちえも ふえ、せも 高く なって、\n神さまにも 人にも 愛されて おった。」\n（ルカ 2:52）']),
    people('kidN2', 17, 6, 'kid', ['こども「この こま、イエスさんが つくって くれたんだ！」', 'こども「イエスさんの つくる ものは、\nどれも ていねいで じょうぶなんだよ。」'], { wander: 1 }),
    people('wellWoman', 14, 7, 'woman2', ['おばさん「ねえ きいた？ ヨルダン川に ヨハネと いう\n預言者が あらわれたんですって。」', 'おばさん「らくだの けの ふくを きて、\nいなごと はちみつを たべて いるそうよ。」\n（マタイ 3:4）']),
    people('kid2N2', 24, 12, 'kid', ['こども「ぼくも 大きく なったら、イエスさんみたいな\n大工さんに なるんだ！」'], { wander: 1 }),
    people('travN2', 16, 23, 'trav', f => f.c2_depart
      ? ['たびびと「ヨルダンへの みちは 南だ。\nとちゅうの せまい みちに 大きな モヤモヤが いるらしい。」']
      : ['たびびと「わたしは ヨルダン川から かえって きた ところだ。」', 'たびびと「ヨハネと いう 人が『くいあらためなさい』と\nさけんで いる。大ぜいの 人が あつまって いるよ。」']),
  ],
};
async function farmer() {
  const f = F();
  if (hasItem('yoke')) {
    takeItem('yoke'); set('c2_yokeDone'); giveGold(30); sfx.coin();
    await say([
      'のうふ「おお、イエスの くびきだ！ まって いたよ。」',
      'のうふ「イエスの くびきは 牛の かたに ぴったり あって、\nいたく ならないんだ。だから 牛も よろこんで はたらく。」',
      'のうふ「おれいの 30デナリだ。イエスに わたして おくれ。……\nいや、きみが もって いて いいと イエスなら 言うだろうな。」',
      '30デナリ もらった！',
      'ページくん「イエスさまは のちに、こんな ことを 言われたんだ。」',
      'ページくん「『わたしの くびきは かるい。だから わたしの ところに きなさい』って。」',
    ]);
    await learnVerse(V.yoke);
    return;
  }
  if (f.c2_yokeDone) return say('のうふ「イエスの くびきの おかげで、きょうも はたけしごとが はかどるよ。」');
  return say(['のうふ「イエスに たのんだ くびきは まだかなあ。」', 'のうふ「くびきって いうのは、牛の かたに のせて\nすきを ひかせる ための 木の どうぐさ。」']);
}
async function woodman() {
  const f = F();
  if (f.c2_wood) return say('きこり「オリーブの 木は かたくて じょうぶだ。\nイエスなら きっと いい いすを つくるよ。」');
  if (hasItem('axe')) {
    takeItem('axe'); give('wood'); set('c2_wood'); sfx.item();
    return say(['きこり「おお、わしの おの！ とりかえして くれたのか！」', 'きこり「これで しごとが できる。\nイエスに たのまれて いた オリーブの 木を もって おいき。」', 'オリーブの 木を もらった！']);
  }
  if (f.c2_axeQ) return say('きこり「おのは 東の ぶどうばたけの ほうで おとしたんじゃ。\nモヤモヤが いて、こわくて ちかよれん……。」');
  if (!f.c2_meet) return say('きこり「わしは きこりじゃ。\nこの へんの 木の ことなら なんでも しって おるぞ。」');
  set('c2_axeQ');
  return say(['きこり「なに、イエスの つかいで 木を とりに きた？」', 'きこり「それが のう……。だいじな おのを なくして しまったんじゃ。」', 'きこり「東の ぶどうばたけで モヤモヤに おいかけられて、\nにげる ときに おとして しまった。」', 'ページくん「とりかえして こよう！」']);
}
async function axeMoya() {
  await say('ぶどうばたけで、モヤモヤが おのを かかえこんで いる！');
  const r = await battle('c2_selfish', { intro: 'じぶんかってモヤモヤ「これは おれの もの だぞ！」' });
  if (r !== 'win') return;
  set('c2_axe'); give('axe'); sfx.item();
  await say(['きこりの おのを とりもどした！', 'ページくん「きこりの おじいさんに かえそう！」']);
}
async function widow() {
  const f = F();
  if (f.c2_chairDone) return say('おばさん「なおった いすに すわって、まいにち イエスの ことを おもいだすのよ。」');
  if (hasItem('chair2')) {
    takeItem('chair2'); set('c2_chairDone'); give('honey'); giveGold(20); sfx.coin();
    return say(['おばさん「まあ！ あたらしい いすみたい！」', 'おばさん「イエスは いつも まずしい わたしたちに やさしいの。\nおれいに はちみつと 20デナリを どうぞ。」', 'はちみつと 20デナリ もらった！']);
  }
  if (f.c2_depart && hasItem('chair')) {
    takeItem('chair'); set('c2_chairDone');
    return say('おばさん「イエスは もう でかけたのね。いすは じぶんで なおして みるわ。\nありがとうね。」');
  }
  if (hasItem('chair')) return say('おばさん「イエスに なおして もらえるかしら……。」');
  if (f.c2_depart) return say('おばさん「イエスが いなくなって、さびしく なるわね。」');
  set('c2_chairQ'); give('chair');
  return say(['おばさん「いすの あしが おれて しまったの。」', 'おばさん「あたらしい いすを かう お金は ないし……。\nイエスに なおせるか きいて もらえない？」', 'こわれた いすを あずかった！']);
}

/* --- イエスさまの 家（しごとば） --- */
maps.n2_work = R.makeRoom('home', {
  id: 'n2_work', name: 'イエスさまの 家', ret: { map: 'n2', x: 6, y: 5 },
  src: ['#########', '#BXXfZOB#', '#fffffff#', '#fXffXff#', '#fffffff#', '####o####'],
  tileLooks: { X: 'しごとづくえ。かんなくずが ちらばって いる。木の いい においが する。', B: 'のこぎりや かなづちが ならんで いる。' },
  chests: [{ x: 7, y: 4, id: 'c2_w1', item: 'bread', n: 2 }],
  npcs: [
    { id: 'jesusW', x: 2, y: 2, pal: 'jesus', dir: 'up', when: f => !f.c2_depart, talk: jesusWork },
    { id: 'maryW', x: 6, y: 2, pal: 'mary', talk: maryWork },
  ],
});
async function jesusWork() {
  const f = F();
  if (!f.c2_meet) {
    set('c2_meet'); give('yoke'); sfx.item();
    await say([
      'イエスさまは しごとづくえで 木を けずって いる。',
      'イエスさま「……{name}！ ひさしぶりだね。」',
      'ページくん「イエスさまが ぼくたちの ことを おぼえて いて くれた！」',
      'イエスさま「わたしは この 家で、大工の しごとを して いるんだ。」\n（マルコ 6:3）',
      'イエスさま「ちょうど よかった。しごとを てつだって くれないかな。」',
      'イエスさま「ひとつめ。この くびきを、むぎばたけの\nのうふさんに とどけて ほしい。」',
      'くびきを あずかった！',
      'イエスさま「ふたつめ。会堂の ながいすを つくる ために、\nきこりの おじいさんから オリーブの 木を もらって きて。」',
      'イエスさま「きこりの おじいさんは、村の 南東の 木の そばに いるよ。」',
    ]);
    return;
  }
  if (hasItem('chair')) {
    takeItem('chair'); give('chair2');
    await fadeOut(.4); sfx.door(); await wait(.3); sfx.door(); await fadeIn(.4);
    return say(['イエスさまは こわれた いすを 見て、にっこり わらった。', 'トントン、トントン……', 'イエスさま「はい、なおったよ。おばさんに とどけて あげて。」', 'なおった いすを うけとった！']);
  }
  if (hasItem('wood')) {
    takeItem('wood'); set('c2_benchMade');
    await say('イエスさま「オリーブの 木だね。ありがとう！\nさっそく つくろう。」');
    await fadeOut(.6); sfx.door(); await wait(.3); sfx.door(); await wait(.3); sfx.door(); await fadeIn(.6);
    give('bench'); sfx.item();
    return say(['イエスさま「できた。この ながいすを、村の 北東の\n会堂の ラビ（先生）に とどけて くれるかい？」', 'ながいすを あずかった！']);
  }
  if (f.c2_yokeDone && f.c2_benchDone) return departure();
  const left = [];
  if (!f.c2_yokeDone) left.push('くびきを むぎばたけの のうふさんへ');
  if (!f.c2_benchMade) left.push('オリーブの 木を きこりの おじいさんから');
  else if (!f.c2_benchDone) left.push('ながいすを 会堂の ラビへ');
  return say(`イエスさま「たのんだ しごとは、\n${left.join('\n')}……だよ。」`);
}
async function maryWork() {
  const f = F();
  if (f.c2_depart) return say(['マリア「イエスは 神さまの しごとを しに いったのね。」', 'マリア「あの子が うまれた ときの ことを、\nわたしは ずっと 心に しまって いるのよ。」\n（ルカ 2:51）']);
  return say(['マリア「まあ、{name}！ 大きく なったわね。」', 'マリア「イエスは まいにち、村の 人の ために\nいっしょうけんめい はたらいて いるのよ。」']);
}
async function departure() {
  await say([
    'イエスさま「{name}、てつだって くれて ありがとう。」',
    'イエスさま「これは おれいだよ。わたしが つくった つえだ。」',
  ]);
  sfx.fanfare();
  const cur = R.ITEMS[G.save.wpn];
  if ((cur.atk || 0) < R.ITEMS.olivestaff.atk) { G.save.wpn = 'olivestaff'; R.updateStatus(); await say('「オリーブの つえ」を もらって、そうびした！\n（こうげきが あがった）'); }
  else { giveGold(120); await say('「オリーブの つえ」を もらった！\n……いまの ぶきの ほうが つよいので、\nどうぐやで 120デナリに かえて もらった。'); }
  await say(['イエスさまは まどの 外を しずかに 見つめた。', 'イエスさま「……ときが きた。わたしは ヨルダン川へ いく。」', 'マリア「イエス……。」', 'マリア「いって らっしゃい。神さまが いっしょよ。」', 'イエスさま「{name}、ヨルダン川で また あおう。」']);
  await fadeOut(.6);
  set('c2_depart');
  await fadeIn(.6);
  sfx.light();
  await say(['イエスさまは たびだって いった。\nこの とき イエスさまは およそ 30さい だった。\n（ルカ 3:23）', 'ページくん「ぼくたちも ヨルダン川へ いこう！\n村の 南から でられるよ。」']);
}
maps.n2_hall = R.makeRoom('hall', {
  id: 'n2_hall', name: 'ナザレの 会堂', bgm: 'temple', ret: { map: 'n2', x: 26, y: 5 },
  tileLooks: { B: 'せいしょの まきものが たいせつに しまわれて いる。' },
  keeper: { pal: 'teacher', talk: rabbi2 },
  npcs: [people('hallMan', 2, 5, 'crowd', ['「イエスは あんそく日には かならず 会堂に きて、\nせいしょを よむんだ。」\n（ルカ 4:16）'])],
});
async function rabbi2() {
  const f = F();
  if (hasItem('bench')) {
    takeItem('bench'); set('c2_benchDone'); sfx.item();
    await say([
      'ラビ「おお、なんと りっぱな ながいすじゃ！」',
      'ラビ「イエスの しごとは いつも ていねいじゃ。\n人が 見て いない ところまで きちんと して おる。」',
      'ラビ「そうじゃ。きのう よんだ イザヤの まきものに、\nこう かいて あった。」',
      'ラビ「『あらので さけぶ 者の こえが する。\n主の みちを そなえよ』……。」',
      'ラビ「いま ヨルダン川で ヨハネと いう 人が、\nまさに そのように さけんで いると いう。」',
    ]);
    await learnVerse(V.ready);
    return say('ページくん「ヨハネさんは、イエスさまが くる ための\n『みち』を そなえて いるんだね。」');
  }
  if (!f.c2_benchDone) return say(['ラビ「会堂の ながいすが こわれて しまってのう。」', 'ラビ「イエスに たのんで あるのじゃが……。」']);
  if (f.c2_scroll) return say('ラビ「まきものの ことばは、ひとつ ひとつが たからものじゃ。」');
  await say('ラビ「どうじゃ、まきものの クイズに ちょうせん して みるか？\n3もん ぜんぶ こたえられたら ごほうびを あげよう。」', true);
  if (await choose(['ちょうせん する', 'やめて おく']) !== 0) { hide(); return; }
  hide();
  const qs = [
    { q: 'さいしょに 神さまが\nつくった ものは？', c: ['ひかり', 'うみ', '人', '星'], ex: '神さまは「ひかり あれ」と 言われた。（創世記 1:3）' },
    { q: 'ノアが つくったのは？', c: ['はこぶね', 'おしろ', 'ピラミッド', 'くるま'], ex: 'ノアは 神さまの ことばの とおりに\nはこぶねを つくった。（創世記 6:22）' },
    { q: 'ゴリアテを たおした\nひつじかいの 少年は？', c: ['ダビデ', 'モーセ', 'ヨナ', 'サムエル'], ex: 'ダビデは 石 ひとつで ゴリアテを たおした。\n（サムエル記上 17:49）' },
  ];
  for (const q of qs) {
    const ch = R.shuffle(q.c.map((t, i) => ({ t, ok: i === 0 })));
    const i = await choose(ch.map(c => c.t), { title: q.q, cls: 'wide grid2' });
    if (!ch[i].ok) { sfx.bad(); return say([`ラビ「ざんねん。こたえは『${q.c[0]}』じゃ。」`, q.ex, 'ラビ「また ちょうせん しに おいで。」']); }
    sfx.good(); await say(['ラビ「せいかい！」', q.ex]);
  }
  set('c2_scroll'); give('raisin', 2); sfx.fanfare();
  return say(['ラビ「みごと！ ぜんもん せいかいじゃ！」', 'ほしぶどうを 2こ もらった！']);
}
maps.n2_granny = R.makeRoom('home', {
  id: 'n2_granny', name: 'おばあさんの 家', ret: { map: 'n2', x: 4, y: 10 },
  npcs: [{ id: 'granny2', x: 2, y: 2, pal: 'woman2', talk: () => breadStop('c2_bd1', 'おばあさん', 'おばあさん「まあ、パンを とどけて くれたの？ ありがとう。\nこれで きょうの ごはんが たべられるわ。」', ['おばあさん「むかし、まだ 小さかった イエスが\n水がめを はこんで くれた ことが あったわ。」', 'おばあさん「あの子は いまでも やさしいのよ。」']) }],
});
maps.n2_homeA = R.makeRoom('home', {
  id: 'n2_homeA', name: 'みなみの 家', ret: { map: 'n2', x: 12, y: 16 },
  chests: [{ x: 7, y: 2, id: 'c2_hA', item: 'antidote', n: 2 }],
  npcs: [{ id: 'mamaA', x: 2, y: 2, pal: 'mom', talk: () => breadStop('c2_bd2', 'おかあさん', 'おかあさん「パンやさんの パンね！ たすかるわ。\nこどもたちが おなかを すかせて いたの。」', ['おかあさん「うちの 子は イエスさんが だいすきなの。」']) }],
});
maps.n2_homeB = R.makeRoom('home', {
  id: 'n2_homeB', name: 'ひがしの 家', ret: { map: 'n2', x: 22, y: 16 },
  npcs: [{ id: 'oldB', x: 6, y: 3, pal: 'old', talk: () => breadStop('c2_bd3', 'おじいさん', 'おじいさん「ほう、やきたての パンじゃ。\nありがたい、ありがたい。」', ['おじいさん「あしが わるくて のう。\nイエスが よく ようすを 見に きて くれるんじゃ。」']) }],
});
async function breadStop(flag, who, thanks, normal) {
  const f = F();
  if (hasItem('basket') && !f[flag]) { set(flag); sfx.item(); await say([thanks, 'パンを 1つ とどけた！']); if (f.c2_bd1 && f.c2_bd2 && f.c2_bd3) await say('ページくん「ぜんぶ とどけたよ！ パンやさんに しらせよう！」'); return; }
  return say(normal);
}
maps.n2_bakery = R.makeRoom('shop', {
  id: 'n2_bakery', name: 'ナザレの パンや', ret: { map: 'n2', x: 19, y: 11 },
  tileLooks: { B: 'やきたての パンが ならんで いる。いい におい！' },
  keeper: { pal: 'baker', talk: baker2 },
});
async function baker2() {
  const f = F();
  if (!f.c2_breadQ) {
    set('c2_breadQ'); give('basket');
    return say(['パンや「いらっしゃい！ ちょうど よかった、たのみが あるんだ。」', 'パンや「この パンを、3けんの 家に とどけて ほしいんだ。」', 'パンや「北西の おばあさんの 家、南の 家、それから 東の 家だよ。」', 'パンの かごを あずかった！']);
  }
  if (f.c2_breadQ && !f.c2_breadDone && f.c2_bd1 && f.c2_bd2 && f.c2_bd3) {
    takeItem('basket'); set('c2_breadDone'); giveGold(40); give('bread', 3); sfx.coin();
    return say(['パンや「ぜんぶ とどけて くれたんだね！ ありがとう！」', 'パンや「おれいに 40デナリと、やきたての パンを 3こ どうぞ！」', '40デナリと パンを 3こ もらった！']);
  }
  return shop(['bread', 'fish', 'fig', 'honey'], { greet: f.c2_breadDone ? 'パンや「いつも ありがとう！ なにに する？」' : 'パンや「とどけて くれたら おしえてね。\nパンも かって いくかい？」' });
}
maps.n2_shop = R.makeRoom('shop', {
  id: 'n2_shop', name: 'ナザレの どうぐや', ret: { map: 'n2', x: 13, y: 11 },
  keeper: { pal: 'merchant', talk: () => shop(['bread', 'fish', 'fig', 'raisin', 'antidote', 'bookmark', 'olivestaff', 'cloak2'], { greet: 'どうぐや「たびの じゅんびかい？\nヨルダンまでは けっこう あるよ。」' }) },
});
maps.n2_inn = R.makeRoom('inn', {
  id: 'n2_inn', name: 'ナザレの やどや', ret: { map: 'n2', x: 27, y: 10 },
  keeper: { pal: 'inn', talk: () => inn(0, { text: 'やどやの おばさん「INNへ ようこそ。\n村の 子は ただで いいわよ。やすんで いく？」' }) },
});

/* ---------- ヨルダンへの みち ---------- */
maps.valley = {
  name: 'ヨルダンへの みち', bgm: 'field', bbg: 'field', houseBase: ',',
  src: [
    '^^^^^^^^^^^^^,,^^^^^^^^^^^^^',
    '^TT....T.....,,......T...TT^',
    '^T...........,,..........T.^',
    '^...TT....r..,,...r..TT....^',
    '^...TT.......,,......TT....^',
    '^.......,,,,,,,..........r.^',
    '^..r....,....,,............^',
    '^.......,....,,....TT......^',
    '^TT.....,....,,....TT....TT^',
    '^T......,....,,,,,,,,,,....^',
    '^............,,.......,....^',
    '^............,,..HHHH.,....^',
    '^.....,,,,,,,,,,,HVDH.,....^',
    '^..T.........,,..,,,,,,..T.^',
    '^............,,............^',
    '^.r....TT....,,.....r......^',
    '^......TT....,,............^',
    '^TT..........,,.........TT.^',
    '^^...........,,..........^^^',
    '^^^^.........,,.........^^^^',
    '^^^^^^^^^....,,....^^^^^^^^^',
    '^^^^^^^^^^^^^,^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^,^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^,^^^^^^^^^^^^^^',
  ],
  tileLooks,
  enc: { rate: 1 / 13, list: ['c2_worry', 'c2_selfish', 'c2_worry'], zones: [{ x: 0, y: 13, w: 28, h: 11, list: ['c2_worry', 'c2_selfish', 'c2_grudge'] }] },
  warps: [
    { x: 13, y: 0, to: 'n2', tx: 14, ty: 24, dir: 'up' },
    { x: 14, y: 0, to: 'n2', tx: 15, ty: 24, dir: 'up' },
    { x: 13, y: 23, to: 'jordan', tx: 8, ty: 1, dir: 'down' },
    R.door(19, 12, 'valley_shop', 'shop'),
  ],
  chests: [{ x: 2, y: 2, id: 'c2_v1', item: 'bread', n: 2 }, { x: 26, y: 5, id: 'c2_v2', gold: 60 }, { x: 26, y: 16, id: 'c2_v3', item: 'antidote', n: 2 }, { x: 2, y: 18, id: 'c2_v4', item: 'fig', n: 2 }, { x: 1, y: 15, id: 'c2_sandal', item: 'sandal' }],
  npcs: [
    sign(15, 1, 'かんばん「↑ ナザレ　↓ ヨルダン川」'),
    people('shopSignV', 21, 12, 'signShop', ['かんばん「どうぐや ― たびの どうぐ・ぶき・ふく」'], { still: true }),
    { id: 'pilgrimOld', x: 10, y: 13, pal: 'old', talk: pilgrimOld },
    people('taxV', 17, 8, 'taxman', ['ちょうぜいにん「わたしは ぜいきんを あつめる しごとを して いる。」', 'ちょうぜいにん「みんなに きらわれて いるけど……\nヨハネと いう 人の はなしを ききに いこうと 思うんだ。」']),
    people('crowdV1', 9, 6, 'crowd', ['じゅんれいしゃ「ヨルダン川で バプテスマを うけに いくんだ。」', 'じゅんれいしゃ「バプテスマって いうのはね、\nわるかった ことを 神さまに あやまって、\n水で きよめて もらう ことなんだよ。」'], { wander: 1 }),
    people('crowdV2', 20, 14, 'crowd2', ['たびびと「みなみの せまい みちに、大きな モヤモヤが\nすわりこんで いて とおれないんだ……。」'], { wander: 1 }),
    people('kidV', 4, 13, 'kid', ['こども「いしの 上の とかげを 見て！」', 'こども「あっ、にげちゃった。」'], { wander: 1 }),
    people('hintWoman', 23, 10, 'woman', ['おばさん「むかし、うちの おじいさんが 言ってたわ。」', 'おばさん「北東の 大きな いわの うしろに、\nたびびとが わすれた たからが ある って。」']),
    { id: 'vBoss', x: 13, y: 21, pal: 'moya-c2_stubborn', when: f => !f.c2_pass, talk: vBoss },
  ],
};
maps.valley_shop = R.makeRoom('shop', { id: 'valley_shop', name: 'みちの どうぐや', bgm: 'field', ret: { map: 'valley', x: 19, y: 13 },
  keeper: { pal: 'merchant', talk: () => shop(['bread', 'fish', 'fig', 'raisin', 'antidote', 'bookmark', 'olivestaff', 'cloak2', 'camelcoat'], { greet: 'どうぐや「ヨルダンへ いくのかい？ じゅんびは しっかりね。」' }) } });
async function pilgrimOld() {
  const f = F();
  if (f.c2_sandalDone) return say('おじいさん「サンダルの おかげで、ヨルダンまで あるけそうじゃ。」');
  if (hasItem('sandal')) {
    takeItem('sandal'); set('c2_sandalDone'); give('fig', 2); giveGold(30); sfx.coin();
    return say(['おじいさん「おお、わしの サンダル！」', 'おじいさん「ありがとう、ありがとう。\nこれは ほんの きもちじゃ。」', 'いちじくを 2こと 30デナリ もらった！']);
  }
  return say(['おじいさん「やれやれ、サンダルを かたほう なくして しもうた。」', 'おじいさん「西の ほうの いわの そばで、\nやすんだ ときかのう……。」']);
}
async function vBoss() {
  await say(['大きな モヤモヤが せまい みちを ふさいで いる！', '？？？「くいあらためる？ いやだね……。\nおれは ぜったいに かわらないぞ……！」', 'ページくん「『かたくな』…… 心を かたく して、\nだれの いうことも きかない 気もちだ！」']);
  const r = await battle('c2_stubborn');
  if (r !== 'win') return;
  set('c2_pass');
  await say(['かたくなの 大モヤモヤは はれて きえた！', 'ページくん「みちが ひらけた！ この さきが ヨルダン川だよ！」']);
}

/* ---------- ヨルダン川の ほとり ---------- */
maps.jordan = {
  name: 'ヨルダン川の ほとり', bgm: 'river', bbg: 'river', houseBase: ',',
  src: [
    '^^^^^^^^,,^^^^^^^^^^~~~^^^^^^^^^',
    '^TT.....,,.....T....~~~..TT..T.^',
    '^T......,,..........~~~.......^^',
    '^..L....,,..........~~~....r..^^',
    '^.......,,,,,,,,,,,,bbb,,,,,,..^',
    '^.......,,.....L....~~~.......^^',
    '^.KJK...,,..L.....ss~~~ss..r..^^',
    '^.QEQ...,,.......sss~~~sss....^^',
    '^.......,,,,,,,,,sss~~~sss.....^',
    '^..L....,....L...sss~~~sss..T..^',
    '^..........,,....sss~~~sss.....^',
    '^..HHHH....,,..L.sss~~~sss.....^',
    '^..HVDH....,,....sss~~~sss..rr.^',
    '^...........,,,,,sss~~~sss,,,,,,',
    '^..L...L.....,...sss~~~sss.....^',
    '^............,...sss~~~sss..r..^',
    '^TT..........,...sss~~~sss...T.^',
    '^T...........,....ss~~~ss......^',
    '^...T........,......~~~....TT..^',
    '^............,......~~~........^',
    '^TT.......HHHH,.....~~~....T...^',
    '^T........HDHH,.....~~~........^',
    '^^.....,,,,,,,,.....~~~.....^^^^',
    '^^^TT..............T~~~T...^^^^^',
    '^^^^^^^^^^^^^^^^^^^^~~~^^^^^^^^^',
  ],
  tileLooks: Object.assign({}, tileLooks, { '~': 'ヨルダン川だ。ゆったりと ながれて いる。', r: 'いわの すきまから、はちの はおとが きこえる……。' }),
  enc: { rate: 1 / 14, list: [], zones: [{ x: 23, y: 0, w: 9, h: 25, list: ['c2_boast', 'c2_grudge', 'c2_worry'] }] },
  looks: [{ x: 28, y: 12, run: hive }, { x: 29, y: 12, run: hive }],
  warps: [
    { x: 8, y: 0, to: 'valley', tx: 13, ty: 22, dir: 'up' },
    { x: 9, y: 0, to: 'valley', tx: 13, ty: 22, dir: 'up' },
    { x: 31, y: 13, to: 'wild', tx: 1, ty: 3, dir: 'right', when: f => f.c2_baptized, deny: () => say('ページくん「この さきは けわしい あらのだ……。\nいまは ヨハネさんの ところへ いこう。」') },
    { x: 3, y: 7, to: 'church' },
    R.door(5, 12, 'jordan_shop', 'shop'), R.door(11, 21, 'jordan_home'),
  ],
  chests: [{ x: 29, y: 2, id: 'c2_tunic', item: 'tunic' }, { x: 1, y: 19, id: 'c2_j1', item: 'fish', n: 2 }, { x: 30, y: 19, id: 'c2_j2', gold: 70 }],
  npcs: [
    sign(10, 1, 'かんばん「↑ ナザレ　→ あらの（とても あぶない）」'),
    { id: 'campRest', x: 4, y: 3, pal: 'crowd2', still: true, talk: () => inn(0, { text: 'ヨハネの でし「ここは ヨハネさまの でしたちの テントです。\nつかれて いるなら、やすんで いきませんか？」' }) },
    people('shopSignJ', 6, 13, 'signShop', ['かんばん「どうぐや ― やいた いなご あります！」'], { still: true }),
    { id: 'baptist', x: 19, y: 11, pal: 'baptist', dir: 'left', talk: baptistTalk },
    { id: 'andrewJ', x: 16, y: 12, pal: 'd_andrew', when: f => !f.c2_clear, talk: andrewTalk },
    { id: 'johnJ', x: 15, y: 10, pal: 'd_john', when: f => !f.c2_clear, talk: johnTalk },
    { id: 'jesusJ', x: 18, y: 12, pal: 'jesus', dir: 'left', when: f => f.c2_wildDone && !f.c2_clear, talk: () => say('イエスさま「{name}、いっしょに きて くれて ありがとう。」') },
    { id: 'crowdQ', x: 14, y: 9, pal: 'crowd', talk: crowdQ },
    { id: 'coldMan', x: 6, y: 15, pal: 'old', talk: coldMan },
    people('taxJ', 10, 13, 'taxman', ['ちょうぜいにん「わたしも ヨハネさまに きいたんだ。\n『どうすれば いいですか』って。」', 'ちょうぜいにん「『きめられた いじょうに とりたてては いけない』\nと 言われた。」\n（ルカ 3:12-13）', 'ちょうぜいにん「きょうから しょうじきに いきるよ！」']),
    people('soldierJ', 9, 10, 'soldier', ['へいたい「わたしたち へいたいにも ヨハネさまは 言った。」', 'へいたい「『だれからも むりやり お金を とっては いけない。\nじぶんの きゅうりょうで まんぞく しなさい』と。」\n（ルカ 3:14）']),
    people('crowdJ2', 7, 9, 'crowd2', ['「ヨハネさまこそ、まって いた すくいぬし\nなのでは ないかしら？」', '「でも ヨハネさまは『ちがう』って 言うのよ。\n『わたしより すぐれた かたが くる』って。」\n（ルカ 3:15-16）'], { wander: 1 }),
    people('kidJ', 12, 17, 'kid', ['こども「川の 水、つめたくて きもちいいよ！」'], { wander: 1 }),
    { id: 'loc1', x: 26, y: 6, pal: 'locust', wander: 1, when: f => f.c2_foodQ && !f.c2_loc1, talk: () => catchLocust(1) },
    { id: 'loc2', x: 29, y: 10, pal: 'locust', wander: 1, when: f => f.c2_foodQ && !f.c2_loc2, talk: () => catchLocust(2) },
    { id: 'loc3', x: 27, y: 17, pal: 'locust', wander: 1, when: f => f.c2_foodQ && !f.c2_loc3, talk: () => catchLocust(3) },
  ],
  onEnter: jordanEnter,
};
maps.jordan_shop = R.makeRoom('shop', { id: 'jordan_shop', name: '川べの どうぐや', bgm: 'river', ret: { map: 'jordan', x: 5, y: 13 },
  keeper: { pal: 'merchant', talk: () => shop(['bread', 'fish', 'locust', 'fig', 'raisin', 'antidote', 'bookmark', 'olivestaff', 'camelcoat'], { greet: 'どうぐや「やいた いなごは いかが？\nヨハネさまと おなじ ごはんだよ！」' }) } });
maps.jordan_home = R.makeRoom('home', { id: 'jordan_home', name: 'りょうしの 家', bgm: 'river', ret: { map: 'jordan', x: 11, y: 22 },
  chests: [{ x: 7, y: 2, id: 'c2_jh', item: 'raisin' }],
  npcs: [people('fisherWife', 2, 2, 'woman', ['おかみさん「うちの 人は ガリラヤ湖で りょうしを して いるの。」', 'おかみさん「ガリラヤの りょうしたちも、ヨハネさまの\nはなしを ききに きて いるのよ。」'])] });

async function jordanEnter() {
  const f = F();
  if (!f.c2_jordanIn) {
    set('c2_jordanIn');
    await say([
      'ヨルダン川の ほとりは、大ぜいの 人で いっぱいだ。',
      '？？？「くいあらためなさい！ 天の 国は ちかづいた！」\n（マタイ 3:2）',
      'ページくん「あの 川の そばで さけんで いる 人が、\nバプテスマの ヨハネさんだね！ はなしを きいて みよう！」',
    ]);
    return;
  }
  if (f.c2_wildDone && !f.c2_clear) return lambEvent();
}
async function baptistTalk() {
  const f = F();
  if (f.c2_clear) return say(['バプテスマのヨハネ「あの かたは さかえ、\nわたしは おとろえなければ ならない。」\n（ヨハネ 3:30）']);
  if (f.c2_baptized) return say(['バプテスマのヨハネ「わたしは 見た。神さまの 霊が はとの ように\nあの かたの 上に おりるのを。」\n（ヨハネ 1:32）', 'バプテスマのヨハネ「あの かたは あらのへ いかれた。\n神さまの 霊に みちびかれて……。」']);
  if (!f.c2_john) {
    set('c2_john');
    await say([
      'バプテスマのヨハネ「くいあらためなさい！ 天の 国は ちかづいた！」',
      'バプテスマのヨハネ「わたしは 水で バプテスマを さずけて いる。」',
      'バプテスマのヨハネ「だが、わたしの あとから、わたしより\nちからの ある かたが こられる。」',
      'バプテスマのヨハネ「わたしは その かたの くつの ひもを とく\nねうちも ない。」\n（マルコ 1:7）',
      'ページくん「その『ちからの ある かた』って……\nイエスさまの ことだね！」',
      'ページくん「でも まだ イエスさまは きて いない みたい。\nヨハネさんの でしたちにも はなしを きこう。」',
    ]);
    return;
  }
  if (f.c2_foodDone) return say('バプテスマのヨハネ「……あの かたが こられる。」');
  return say('バプテスマのヨハネ「くいあらためなさい。\n心を 神さまの ほうへ むけなおす ことだ。」');
}
async function andrewTalk() {
  const f = F();
  if (f.c2_clear) return;
  if (f.c2_wildDone) return say('アンデレ「あの かたが、ヨハネ先生の 言って いた かた……。」');
  if (f.c2_baptized) return say(['アンデレ「わたしも 見た！ 天が ひらけて、\nはとが おりて きたのを！」', 'アンデレ「イエスさまは あらのへ いかれた。\n東の 出口の さきだよ。気を つけて。」']);
  if (f.c2_foodDone) return say('アンデレ「ヨハネ先生、とても よろこんで いたよ。ありがとう。」');
  if (!f.c2_john) return say('アンデレ「わたしは アンデレ。ヨハネ先生の でしだよ。\nまずは 先生の はなしを きいて ごらん。」');
  if (!f.c2_foodQ) {
    set('c2_foodQ');
    return say([
      'アンデレ「わたしは アンデレ。ヨハネ先生の でしだ。」',
      'アンデレ「先生は あさから ずっと 人びとに はなして いて、\nなにも たべて いないんだ。」',
      'アンデレ「先生の ごはんは、いなごと のやまの はちみつ。\n（マルコ 1:6）」',
      'アンデレ「川の 東がわの くさむらに いなごが 3びき いる。\nそれから、東の いわの すきまに はちの すが あるんだ。」',
      'アンデレ「とって きて くれないかな？ 東へは 北の あさせを わたって いけるよ。」',
      'ページくん「まかせて！」',
    ]);
  }
  const loc = f.c2_loc1 && f.c2_loc2 && f.c2_loc3;
  if (!(loc && hasItem('wildHoney'))) {
    const need = [];
    if (!loc) need.push(`いなご（${[f.c2_loc1, f.c2_loc2, f.c2_loc3].filter(Boolean).length}/3）`);
    if (!hasItem('wildHoney')) need.push('のやまの はちみつ');
    return say(`アンデレ「あと ${need.join('と ')}だね。\n川の 東がわを さがして みて。」`);
  }
  takeItem('locusts'); takeItem('wildHoney'); set('c2_foodDone');
  await say(['アンデレ「いなごと はちみつ！ ありがとう！」', 'アンデレは ヨハネに ごはんを とどけた。', 'バプテスマのヨハネ「……ありがとう。神さまに かんしゃ します。」']);
  give('locust', 3); sfx.item();
  await say('アンデレ「これは おれいの やいた いなごだよ。\nけっこう おいしいんだ！」\n（やいた いなごを 3こ もらった！）');
  return baptismEvent();
}
async function johnTalk() {
  const f = F();
  if (f.c2_baptized) return say(['ヨハネ「わたしは ヨハネ。ゼベダイの 子だよ。」', 'ヨハネ「あ、バプテスマの ヨハネ先生とは べつの 人だよ。\nおなじ 名前だから、ややこしいよね。」']);
  return say(['ヨハネ「わたしは ヨハネ。ガリラヤの りょうしの 子なんだ。」', 'ヨハネ「バプテスマの ヨハネ先生の はなしを ききに、\nアンデレと いっしょに きたんだ。」', 'ページくん「ヨハネさんが ふたり いるんだね！」']);
}
async function catchLocust(n) {
  set('c2_loc' + n); sfx.item();
  const f = F();
  const got = [f.c2_loc1, f.c2_loc2, f.c2_loc3].filter(Boolean).length;
  if (got === 1) give('locusts');
  await say([`ぴょーん！ ……つかまえた！\nいなごを つかまえた！（${got}/3）`].concat(got === 3 ? ['ページくん「3びき あつまった！」'] : []));
}
async function hive() {
  const f = F();
  if (f.c2_honey) return say('いわの すきまに、からっぽの はちの すが ある。');
  if (!f.c2_foodQ) return say('いわの すきまから、ぶんぶん はおとが きこえる……。');
  await say(['いわの すきまに 大きな はちの すが ある！', 'すると、はちの すの まえに モヤモヤが あらわれた！']);
  const r = await battle('c2_grudge', { intro: 'うらみモヤモヤ「この はちみつは だれにも わたさないぞ……！」' });
  if (r !== 'win') return;
  set('c2_honey'); give('wildHoney'); sfx.item();
  await say(['はちたちは しずかに なった。', 'のやまの はちみつを すこし わけて もらった！']);
}
async function crowdQ() {
  const f = F();
  if (f.c2_share) return say('「ふくを わけて あげたんだね。ヨハネさまの 言った とおりだ。」');
  return say(['「わたしたちは ヨハネさまに きいたんだ。\n『では、どうすれば いいのですか』って。」', '「ヨハネさまは こたえた。\n『ふくを 2まい もって いる 人は、\nもって いない 人に わけなさい』」\n（ルカ 3:10-11）', '「あそこで さむそうに して いる おじいさんが いるね……。」']);
}
async function coldMan() {
  const f = F();
  if (f.c2_share) return say('おじいさん「あたたかい ふくを ありがとう。\nあんたの やさしさが いちばん あたたかいよ。」');
  if (hasItem('tunic')) {
    await say('おじいさん「さむい……さむい……。」', true);
    if (await choose(['あたたかい ふくを わける', 'やめて おく']) !== 0) { hide(); return; }
    hide(); takeItem('tunic'); set('c2_share'); give('oil'); sfx.heal();
    return say(['{name}は あたたかい ふくを おじいさんに わけた。', 'おじいさん「おお……あったかい……！ ありがとう！」', 'おじいさん「これは わしの たいせつな いやしの あぶらじゃ。\nうけとって おくれ。」', 'いやしの あぶらを もらった！', 'ページくん「イエスさまも『いちばん ちいさな 人に した ことは\nわたしに した こと』って 言われたんだよ。」\n（マタイ 25:40）']);
  }
  return say(['おじいさん「ふくを なくして しまってのう……。\nよるの 川べは さむいんじゃ……。」', 'ページくん「どこかに あまって いる ふくは ないかな？\n川の 東がわを さがして みよう。」']);
}

/* --- バプテスマの 場面 --- */
/* ---------- 大きな 場面の え（バプテスマ・3つの まどわし） ----------
   人は ドットでは なく、なめらかな 線で 大きく かく。 */
const ART = {
  jesus:   { hd: true, goldBelt: true, robe: '#f4f2ee', robeL: '#ffffff', robeD: '#d4d0ca', mantle: '#8aa8c8', mantleD: '#5c7ea4', hair: '#93653f', hairD: '#5e3b24', beard: true, skin: '#e8b690', skinD: '#b47c56' },
  baptist: { robe: '#9a6a3a', robeL: '#c08a52', robeD: '#5a3a1a', shaggy: true, belt: '#3a2010', hair: '#2e1c0c', hairD: '#1a0e04', beard: true, wild: true, skin: '#c8905e', skinD: '#8e5e36' },
};
function figure(c, x, y, s, o) {
  const t = G.t, wind = (o.wind || 0) * Math.sin(t * 2.6), tn = o.turn || 0, pose = o.pose || 'side';
  const path = (pts, fill, stroke, lw = .6) => { c.beginPath(); pts.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } };
  const ink = 'rgba(30,16,8,.85)';
  c.save(); c.translate(x, y); c.scale(s, s);
  if (o.halo > 0) { R.glow(0, -56, 16, 'rgba(255,246,200,A)', .8 * o.halo); c.strokeStyle = `rgba(255,236,150,${.9 * o.halo})`; c.lineWidth = 1; c.beginPath(); c.ellipse(0, -57, 9.5, 9.5, 0, 0, 7); c.stroke(); }
  // うしろの かみ
  c.fillStyle = o.hairD; c.beginPath(); c.moveTo(-6.5, -61); c.quadraticCurveTo(-10 - wind, -50, -8.5 - wind * 1.4, o.wild ? -42 : -43); c.lineTo(8.5 - wind * .6, o.wild ? -42 : -43); c.quadraticCurveTo(10 - wind * .3, -50, 6.5, -61); c.fill();
  // うで（うしろがわ）
  const sleeve = (sx, ex, ey, w) => { c.strokeStyle = ink; c.lineWidth = w + 1.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(sx, -44); c.quadraticCurveTo((sx + ex) / 2 + (ex > 0 ? 2 : -2), (ey - 44) / 2 - 4, ex, ey); c.stroke(); c.strokeStyle = o.robe; c.lineWidth = w; c.stroke(); };
  const hand = (hx, hy) => { c.fillStyle = o.skin; c.strokeStyle = ink; c.lineWidth = .5; c.beginPath(); c.ellipse(hx, hy, 1.9, 2.2, 0, 0, 7); c.fill(); c.stroke(); };
  // からだ（ローブ）
  const hem = o.sit ? -12 : 0, hw = o.sit ? 13 : 14;
  const rg = c.createLinearGradient(-14, 0, 14, 0); rg.addColorStop(0, o.robeL); rg.addColorStop(.5, o.robe); rg.addColorStop(1, o.robeD);
  path([[-8, -46], [-11, -30], [-hw - wind, hem], [hw - wind, hem], [11, -30], [8, -46]], rg, ink, .7);
  if (o.sit) { // すわって いる ときの ひざと あし
    path([[-14, -12], [14, -12], [12, -3], [-12, -3]], o.robeD, ink, .6);
    path([[-11, -3], [-4, -3], [-4.5, 0], [-11, 0]], o.robe, ink, .5); path([[4, -3], [11, -3], [11, 0], [4.5, 0]], o.robe, ink, .5);
    c.fillStyle = '#7a5030'; c.fillRect(-10, -.5, 6, 1.6); c.fillRect(4, -.5, 6, 1.6);
  }
  c.strokeStyle = o.robeD; c.globalAlpha = .55; c.lineWidth = .7;
  [-7, -2, 3, 8].forEach(fx => { c.beginPath(); c.moveTo(fx * .5, -34); c.quadraticCurveTo(fx * .9, -16, fx * 1.3 - wind, hem - 1); c.stroke(); });
  c.globalAlpha = 1;
  if (o.shaggy) { // らくだの けの ふく（ギザギザ）
    c.fillStyle = o.robeD; for (let i = 0; i < 12; i++) { const px = -13 + i * 2.3; path([[px, hem - 2], [px + 1.2, hem + 1.6], [px + 2.3, hem - 2]], o.robeD); }
    c.strokeStyle = 'rgba(60,30,10,.5)'; c.lineWidth = .5;
    for (let i = 0; i < 26; i++) { const px = -10 + (i * 37 % 20), py = -42 + (i * 13 % 38); c.beginPath(); c.moveTo(px, py); c.lineTo(px + .8, py + 2); c.stroke(); }
    path([[-9, -31], [9, -31], [9.5, -28], [-9.5, -28]], o.belt, ink, .5);
  }
  if (o.mantle) { // 赤い マント（かたから こしへ）
    const mg = c.createLinearGradient(-8, -46, 12, -10); mg.addColorStop(0, o.mantle); mg.addColorStop(1, o.mantleD);
    path([[-8.5, -46], [-3, -46], [10, -26], [13 - wind, -6], [9, -4], [4, -20], [-6, -36]], mg, ink, .6);
    c.strokeStyle = o.hd ? 'rgba(200,220,240,.5)' : 'rgba(255,200,190,.35)'; c.lineWidth = .6; c.beginPath(); c.moveTo(-5, -44); c.lineTo(7, -24); c.stroke();
  }
  if (o.goldBelt) { // ちゃいろの おび
    const bg2 = c.createLinearGradient(0, -32, 0, -27.5); bg2.addColorStop(0, '#a87a50'); bg2.addColorStop(.5, '#7e5434'); bg2.addColorStop(1, '#5a3a22');
    path([[-9.2, -31.6], [9.2, -31.6], [9.6, -27.8], [-9.6, -27.8]], bg2, ink, .45);
  }
  // うで
  if (pose === 'pray') { sleeve(-8, -1.5, -33, 4.2); sleeve(8, 1.5, -33, 4.2); path([[0, -39], [1.8, -34], [0, -31], [-1.8, -34]], o.skin, ink, .5); }
  else if (pose === 'pour') { sleeve(-8, -11, -27, 4); hand(-11, -26); sleeve(8, 17, -67, 4); hand(17, -68);
    c.fillStyle = '#f4ecdc'; c.strokeStyle = ink; c.lineWidth = .5; c.beginPath(); c.ellipse(19.5, -69, 3.4, 2, -.5, 0, 7); c.fill(); c.stroke();
    c.strokeStyle = '#d8c8a8'; c.beginPath(); c.moveTo(17, -70); c.lineTo(21, -67); c.moveTo(18, -71); c.lineTo(22, -68.5); c.stroke(); }
  else if (pose === 'staff') { sleeve(-8, -12, -30, 4); hand(-12, -30); sleeve(8, 11, -27, 4); hand(11, -26);
    c.strokeStyle = '#5a3a18'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-12, -48); c.lineTo(-12, hem); c.stroke(); }
  else if (pose === 'command') { sleeve(-8, -11, -27, 4); hand(-11, -26); sleeve(8, 22, -54, 4); hand(23, -55); }
  else if (pose === 'open') { sleeve(-8, -16, -36, 4); hand(-17, -37); sleeve(8, 16, -36, 4); hand(17, -37); }
  else { sleeve(-8, -11, -27, 4); hand(-11, -26); sleeve(8, 11, -27, 4); hand(11, -26); }
  if (o.hd) { hdHead(c, o, tn, wind, ink); c.restore(); return; }
  // くび・あたま
  c.fillStyle = o.skinD; c.fillRect(-2.2, -51, 4.4, 5.5);
  const hg = c.createRadialGradient(-1.5 + tn, -57, 1, 0, -55, 8); hg.addColorStop(0, o.skin); hg.addColorStop(1, o.skinD);
  c.fillStyle = hg; c.strokeStyle = ink; c.lineWidth = .6; c.beginPath(); c.ellipse(0, -55.5, 5.6, 6.8, 0, 0, 7); c.fill(); c.stroke();
  // ひげ
  if (o.beard) { c.fillStyle = o.hair; c.beginPath(); c.moveTo(-5.4, -55); c.quadraticCurveTo(-5, -48.5 + (o.wild ? 1.5 : 0), 0, -47 + (o.wild ? 2 : 0)); c.quadraticCurveTo(5, -48.5 + (o.wild ? 1.5 : 0), 5.4, -55); c.quadraticCurveTo(3.4, -51, 0 + tn, -51.6); c.quadraticCurveTo(-3.4, -51, -5.4, -55); c.fill();
    c.fillStyle = o.hair; c.beginPath(); c.ellipse(tn - 1.6, -52.6, 1.8, .7, .2, 0, 7); c.ellipse(tn + 1.6, -52.6, 1.8, .7, -.2, 0, 7); c.fill(); }
  // まえがみ
  c.fillStyle = o.hair; c.beginPath(); c.moveTo(-6, -54); c.quadraticCurveTo(-7, -63.5, 0, -63.2); c.quadraticCurveTo(7, -63.5, 6, -54);
  if (o.wild) { c.lineTo(4.5, -58); c.lineTo(2.5, -59.6); c.lineTo(0, -58.6); c.lineTo(-2.5, -60); c.lineTo(-4.5, -58); }
  else { c.quadraticCurveTo(4.6, -59.5, .6 + tn, -61); c.quadraticCurveTo(-4.6, -59.5, -6, -54); }
  c.fill();
  c.strokeStyle = 'rgba(255,230,190,.25)'; c.lineWidth = .5; c.beginPath(); c.moveTo(-3.5, -61.5); c.quadraticCurveTo(-1, -62.4, 1.5, -61.8); c.stroke();
  // かお
  c.fillStyle = '#2a1608'; [-1, 1].forEach(sd => { c.beginPath(); c.ellipse(tn + sd * 2.1, -56.2, .75, o.closed ? .2 : .85, 0, 0, 7); c.fill(); });
  c.strokeStyle = o.hairD; c.lineWidth = .55; [-1, 1].forEach(sd => { c.beginPath(); c.moveTo(tn + sd * 1, -58.2); c.quadraticCurveTo(tn + sd * 2.1, -59, tn + sd * 3.2, -58.1); c.stroke(); });
  if (!o.closed) { c.strokeStyle = o.skinD; c.lineWidth = .45; c.beginPath(); c.moveTo(tn - 1.2, -51.4); c.quadraticCurveTo(tn, -50.7, tn + 1.2, -51.4); c.stroke(); }
  c.strokeStyle = o.skinD; c.lineWidth = .5; c.beginPath(); c.moveTo(tn + .3, -56); c.lineTo(tn + .7, -54); c.lineTo(tn - .2, -53.7); c.stroke();
  c.restore();
}
// イエスさまの あたま（すっきりした かおだち・ととのった ひげ・ながい かみ）
function hdHead(c, o, tn, wind, ink) {
  const T = tn * .9;
  // くび
  c.fillStyle = o.skinD; c.fillRect(-2, -51, 4, 5.5);
  // かお
  const face = () => { c.beginPath(); c.moveTo(T * .3, -62.4);
    c.bezierCurveTo(4.4 + T * .3, -62.4, 5.7, -59.5, 5.5, -56); c.bezierCurveTo(5.5, -53, 4.5, -50.4, 2.6 + T * .4, -48.9);
    c.bezierCurveTo(1.5 + T * .4, -48.1, -1.5 + T * .4, -48.1, -2.6 + T * .4, -48.9); c.bezierCurveTo(-4.5, -50.4, -5.5, -53, -5.5, -56);
    c.bezierCurveTo(-5.7, -59.5, -4.4 + T * .3, -62.4, T * .3, -62.4); c.closePath(); };
  const hg = c.createRadialGradient(-1.6 + T, -57.5, .6, 0, -55, 7.5); hg.addColorStop(0, '#f6d4b4'); hg.addColorStop(.55, o.skin); hg.addColorStop(1, o.skinD);
  face(); c.fillStyle = hg; c.fill(); c.strokeStyle = ink; c.lineWidth = .45; c.stroke();
  // ひげ（あごに そって みじかく）
  c.fillStyle = o.hair; c.beginPath(); c.moveTo(-5.4, -55.4);
  c.bezierCurveTo(-5.2, -52, -3.6, -48.6, T * .4, -47.2); c.bezierCurveTo(3.6 + T * .4, -48.6, 5.2, -52, 5.4, -55.4);
  c.bezierCurveTo(4.6, -53, 3.2 + T, -51.9, 1.6 + T, -51.6); c.quadraticCurveTo(T, -52.3, -1.6 + T, -51.6);
  c.bezierCurveTo(-3.2 + T, -51.9, -4.6, -53, -5.4, -55.4); c.fill();
  c.strokeStyle = 'rgba(200,150,100,.35)'; c.lineWidth = .25;
  for (let i = 0; i < 7; i++) { const x = -3.6 + i * 1.2 + T * .3; c.beginPath(); c.moveTo(x, -51.4 + Math.abs(x) * .2); c.lineTo(x * 1.05, -49.2 + Math.abs(x) * .25); c.stroke(); }
  // くちひげ と くち
  c.fillStyle = o.hair; c.beginPath(); c.moveTo(T, -52.9); c.quadraticCurveTo(-1.8 + T, -53.2, -2.6 + T, -51.4); c.quadraticCurveTo(-1.4 + T, -52.2, T, -52.1);
  c.quadraticCurveTo(1.4 + T, -52.2, 2.6 + T, -51.4); c.quadraticCurveTo(1.8 + T, -53.2, T, -52.9); c.fill();
  if (!o.closed) { c.fillStyle = '#a85a48'; c.beginPath(); c.ellipse(T, -51, 1.1, .38, 0, 0, 7); c.fill(); }
  // はな
  c.strokeStyle = 'rgba(150,90,60,.8)'; c.lineWidth = .35; c.beginPath(); c.moveTo(T + .5, -57.2); c.lineTo(T + .8, -54.2); c.quadraticCurveTo(T + .2, -53.6, T - .5, -54); c.stroke();
  c.strokeStyle = 'rgba(255,240,220,.6)'; c.lineWidth = .3; c.beginPath(); c.moveTo(T - .2, -57.4); c.lineTo(T - .1, -55); c.stroke();
  // め・まゆ
  [-1, 1].forEach(sd => {
    const x = T + sd * 2.15, y = -56.6;
    if (o.closed) { c.strokeStyle = '#2a1608'; c.lineWidth = .4; c.beginPath(); c.moveTo(x - 1, y + .1); c.quadraticCurveTo(x, y + .6, x + 1, y + .1); c.stroke(); }
    else {
      c.fillStyle = '#fbf6ee'; c.beginPath(); c.ellipse(x, y, 1.15, .62, 0, 0, 7); c.fill();
      c.fillStyle = '#6a4220'; c.beginPath(); c.arc(x + T * .12, y + .02, .52, 0, 7); c.fill();
      c.fillStyle = '#120804'; c.beginPath(); c.arc(x + T * .12, y + .02, .24, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.fillRect(x + T * .12 - .3, y - .32, .2, .2);
      c.strokeStyle = '#26140a'; c.lineWidth = .4; c.beginPath(); c.moveTo(x - 1.2, y + .05); c.quadraticCurveTo(x, y - .95, x + 1.25, y - .1); c.stroke();
    }
    c.strokeStyle = o.hairD; c.lineWidth = .5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - sd * 1.1, y - 1.5); c.quadraticCurveTo(x, y - 2.3, x + sd * 1.3, y - 1.9); c.stroke();
  });
  // まえがみ（まんなか わけ、かたまで ながれる）
  [-1, 1].forEach(sd => {
    const hg2 = c.createLinearGradient(sd * 1, -60, sd * 8, -46); hg2.addColorStop(0, o.hair); hg2.addColorStop(1, o.hairD);
    c.fillStyle = hg2; c.beginPath(); c.moveTo(T * .3, -64.6);
    c.bezierCurveTo(sd * 4 + T * .3, -64.8, sd * 7, -62.6, sd * 7, -57.6); c.lineTo(sd * 7, -50.5);
    c.bezierCurveTo(sd * 6.8 - wind * .4, -47, sd * 7.6 - wind, -45, sd * 8.6 - wind * 1.3, -42.6);
    c.lineTo(sd * 6, -43.4); c.bezierCurveTo(sd * 5.4, -46.6, sd * 5.8, -51, sd * 5.4, -55.4);
    c.bezierCurveTo(sd * 5.2, -58.6, sd * 3 + T * .3, -60, T * .3 + sd * .25, -60.2); c.lineTo(T * .3 + sd * .25, -64.4); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,225,185,.35)'; c.lineWidth = .35; c.beginPath(); c.moveTo(sd * 1.2 + T * .3, -62.4); c.quadraticCurveTo(sd * 5, -61.6, sd * 6, -56); c.stroke();
    c.strokeStyle = 'rgba(20,10,4,.35)'; c.beginPath(); c.moveTo(sd * 6.1, -55); c.quadraticCurveTo(sd * 6.4, -49, sd * 7.6 - wind, -44); c.stroke();
  });
}
// はと（神さまの 霊）
function dove(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  R.glow(0, 0, 18, 'rgba(255,255,235,A)', .9);
  const fl = Math.sin(t * 7) * .35;
  [-1, 1].forEach(sd => { c.save(); c.scale(sd, 1); c.rotate(-.3 + fl);
    c.fillStyle = '#ffffff'; c.strokeStyle = 'rgba(120,130,150,.8)'; c.lineWidth = .4;
    c.beginPath(); c.moveTo(1, -1); c.quadraticCurveTo(8, -10, 15, -8); c.lineTo(13, -6); c.lineTo(16, -5); c.lineTo(13, -3); c.lineTo(15, -1.5); c.quadraticCurveTo(8, 1, 1, 1.5); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(180,190,210,.7)'; [6, 9, 12].forEach(k => { c.beginPath(); c.moveTo(k - 3, -3 + k * .1); c.lineTo(k + 1, -6 + k * .2); c.stroke(); });
    c.restore(); });
  c.fillStyle = '#fff'; c.strokeStyle = 'rgba(120,130,150,.8)'; c.lineWidth = .4;
  c.beginPath(); c.ellipse(0, 1, 3, 5, 0, 0, 7); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-2.5, 5); c.lineTo(0, 10); c.lineTo(2.5, 5); c.fill(); c.stroke();
  c.beginPath(); c.arc(0, -4.2, 2.3, 0, 7); c.fill(); c.stroke();
  c.fillStyle = '#e8a040'; c.beginPath(); c.moveTo(-.6, -2.6); c.lineTo(0, -1); c.lineTo(.6, -2.6); c.fill();
  c.fillStyle = '#1a1a2a'; c.fillRect(-1.4, -4.8, .7, .7); c.fillRect(.7, -4.8, .7, .7);
  c.restore();
}
// まどわしの かげ（ボスと おなじ え）
let artBoss = null;
function tempterArt(c, x, y, s, a = 1) {
  if (!artBoss) artBoss = R.makeEnemy('c2_boss');
  artBoss.fade = 1; artBoss.hit = 0;
  c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s, s); R.drawForm(artBoss, G.t); c.restore();
}
// くもを ふんわり かく
function cloud(c, x, y, w, col, a) { c.fillStyle = col; c.globalAlpha = a; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(x + (i - 2) * w * .22, y - Math.abs(i - 2) * -1.5 - (i % 2) * 3, w * .2, w * .1, 0, 0, 7); c.fill(); } c.globalAlpha = 1; }

function drawBaptism(c) {
  const t = G.t, op = G.c2open || 0, dv = G.c2dove || 0;
  const g = c.createLinearGradient(0, 0, 0, 110);
  g.addColorStop(0, op > 0 ? '#3a5aa8' : '#4a78c0'); g.addColorStop(.6, '#a8cce8'); g.addColorStop(1, '#f4e6c8');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); c.translate(0, -26); // うしろの けしきは すこし 上に（文字の まどに かくれない ように）
  // とおくの やま・しゅろの 木
  c.fillStyle = '#b8a890'; c.beginPath(); c.moveTo(0, 82); c.quadraticCurveTo(40, 66, 80, 78); c.quadraticCurveTo(130, 62, 180, 76); c.quadraticCurveTo(215, 68, W, 74); c.lineTo(W, 96); c.lineTo(0, 96); c.fill();
  c.fillStyle = '#9a8a72'; c.beginPath(); c.moveTo(0, 90); c.quadraticCurveTo(60, 78, 120, 88); c.quadraticCurveTo(190, 80, W, 88); c.lineTo(W, 100); c.lineTo(0, 100); c.fill();
  // 天が ひらける
  cloud(c, 40, 22, 90, '#ffffff', .55); cloud(c, 200, 30, 80, '#ffffff', .5); cloud(c, 120, 14, 110, '#eef4ff', .5 * (1 - op));
  if (op > 0) {
    c.save(); c.globalAlpha = op;
    const rg = c.createRadialGradient(W / 2 + 10, 6, 4, W / 2 + 10, 10, 70); rg.addColorStop(0, '#ffffff'); rg.addColorStop(.35, 'rgba(255,244,190,.95)'); rg.addColorStop(1, 'rgba(255,230,160,0)');
    c.fillStyle = rg; c.beginPath(); c.ellipse(W / 2 + 10, 8, 70 * op, 26 * op, 0, 0, 7); c.fill();
    c.globalAlpha = .28 * op;
    for (let i = 0; i < 13; i++) { const a = Math.PI / 2 + (i - 6) * .1 + Math.sin(t * .7 + i) * .015, w = .022 + (i % 3) * .008; c.fillStyle = i % 2 ? '#fff6d0' : '#ffffff';
      c.beginPath(); c.moveTo(W / 2 + 10, 0); c.lineTo(W / 2 + 10 + Math.cos(a - w) * 240, Math.sin(a - w) * 240); c.lineTo(W / 2 + 10 + Math.cos(a + w) * 240, Math.sin(a + w) * 240); c.fill(); }
    c.restore();
    for (let i = 0; i < 14; i++) { const p = (t * .25 + i / 14) % 1; c.fillStyle = `rgba(255,250,210,${(1 - p) * op})`; c.fillRect(W / 2 + 10 + Math.sin(i * 2.3) * 60 * p, 8 + p * 110, 1.2, 1.2); }
  }
  [[18, 92], [214, 88], [228, 96]].forEach(([px, py], i) => { c.strokeStyle = '#6a4a2a'; c.lineWidth = 2; c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px + 2, py - 16, px - 1, py - 30); c.stroke();
    c.fillStyle = '#3a6a30'; for (let k = 0; k < 6; k++) { const a = k * 1.05 + Math.sin(t + i) * .08; c.beginPath(); c.ellipse(px - 1 + Math.cos(a) * 8, py - 30 + Math.sin(a) * 3 + 2, 9, 2.2, a, 0, 7); c.fill(); } });
  // かわぎしと あし
  c.fillStyle = '#c8b080'; c.beginPath(); c.moveTo(0, 100); c.quadraticCurveTo(60, 96, 120, 101); c.quadraticCurveTo(180, 97, W, 100); c.lineTo(W, 108); c.lineTo(0, 108); c.fill();
  c.strokeStyle = '#5a7a3a'; c.lineWidth = .8; for (let i = 0; i < 40; i++) { const px = (i * 47) % W, h = 8 + (i * 7) % 9, sw = Math.sin(t * 1.5 + i) * 1.5; c.beginPath(); c.moveTo(px, 106); c.quadraticCurveTo(px + sw * .5, 106 - h / 2, px + sw, 106 - h); c.stroke(); }
  // 川
  const wg = c.createLinearGradient(0, 104, 0, H); wg.addColorStop(0, '#6aa8d8'); wg.addColorStop(1, '#1e5a9a');
  c.fillStyle = wg; c.fillRect(0, 104, W, H);
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = .6; for (let i = 0; i < 18; i++) { const px = (i * 41 + t * 10) % (W + 30) - 15, py = 108 + (i * 13) % 60; c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px + 6, py - 1.5, px + 12, py); c.stroke(); }
  c.restore();
  // ヨハネと イエスさま（こしまで 水に つかる）
  const wl = 108;
  figure(c, 82, 166, 1.9, Object.assign({}, ART.baptist, { pose: op > .2 ? 'staff' : 'pour', turn: 1.4 }));
  R.glow(136, 58, 34 + 44 * op, 'rgba(255,248,210,A)', .35 + .45 * op);
  figure(c, 136, 168, 1.95, Object.assign({}, ART.jesus, { pose: op > .2 ? 'open' : 'pray', closed: op < .2, halo: Math.max(0, dv * 1.2 - .2) }));
  if (op < .2) for (let i = 0; i < 6; i++) { const p = (t * 1.6 + i / 6) % 1; c.fillStyle = `rgba(200,235,255,${.9 * (1 - p)})`; c.beginPath(); c.ellipse(116 + Math.sin(i) * 2 + p * 12, 34 + p * 16, .9, 1.6, 0, 0, 7); c.fill(); }
  const og = c.createLinearGradient(0, wl, 0, H); og.addColorStop(0, 'rgba(70,140,200,.86)'); og.addColorStop(.35, 'rgba(40,100,170,.97)'); og.addColorStop(1, 'rgba(20,70,140,1)');
  c.fillStyle = og; c.fillRect(0, wl, W, H - wl);
  c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = .8;
  [82, 136].forEach((px, k) => { for (let i = 0; i < 3; i++) { const p = (t * .5 + i / 3 + k * .2) % 1; c.globalAlpha = 1 - p; c.beginPath(); c.ellipse(px, wl + 1, 14 + p * 22, 2.5 + p * 3, 0, 0, 7); c.stroke(); } });
  c.globalAlpha = 1;
  c.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 8; i++) c.fillRect((i * 31 + t * 6) % W, wl + 8 + (i * 9) % 30, 10, .8);
  if (dv > 0) { // はとが おりて くる
    const y = -16 + dv * 38, x = 136 + Math.sin(dv * 6) * 10 * (1 - dv);
    c.save(); c.globalAlpha = .35 * dv; c.fillStyle = '#fffbe0'; c.beginPath(); c.moveTo(x - 6, 0); c.lineTo(x + 6, 0); c.lineTo(x + 18, y + 10); c.lineTo(x - 18, y + 10); c.fill(); c.restore();
    dove(c, x, y, 1.45, t);
  }
}
function drawStones(c) {
  const t = G.t, g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1e0e2e'); g.addColorStop(.45, '#7a3a5a'); g.addColorStop(.7, '#e07a4a'); g.addColorStop(1, '#f0b070');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  R.glow(40, 92, 40, 'rgba(255,190,110,A)', .7); c.fillStyle = '#ffd890'; c.beginPath(); c.arc(40, 92, 11, 0, 7); c.fill();
  for (let i = 0; i < 20; i++) { c.fillStyle = `rgba(255,240,220,${.3 + .4 * Math.abs(Math.sin(t + i))})`; c.fillRect((i * 53) % W, (i * 17) % 50, 1, 1); }
  c.fillStyle = '#4a2a3a'; c.beginPath(); c.moveTo(0, 100); c.lineTo(30, 84); c.lineTo(52, 92); c.lineTo(90, 70); c.lineTo(120, 86); c.lineTo(170, 62); c.lineTo(200, 80); c.lineTo(W, 74); c.lineTo(W, H); c.lineTo(0, H); c.fill();
  c.fillStyle = '#6a3a3a'; c.beginPath(); c.moveTo(0, 112); c.lineTo(60, 100); c.lineTo(110, 108); c.lineTo(170, 96); c.lineTo(W, 106); c.lineTo(W, H); c.lineTo(0, H); c.fill();
  const sg = c.createLinearGradient(0, 118, 0, H); sg.addColorStop(0, '#b07850'); sg.addColorStop(1, '#7a4a30'); c.fillStyle = sg; c.fillRect(0, 118, W, H - 118);
  for (let i = 0; i < 4; i++) { c.strokeStyle = `rgba(255,220,180,${.12 + .06 * Math.sin(t * 2 + i)})`; c.lineWidth = .6; c.beginPath(); for (let x = 0; x <= W; x += 6) { const y = 112 + i * 4 + Math.sin(x * .08 + t * 2 + i) * 1.2; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
  // パンの ような 石（ゆらゆら パンに 見える）
  const lure = .5 + .5 * Math.sin(t * 1.4);
  [[30, 150, 1.2], [62, 162, 1], [178, 148, 1.1], [208, 164, 1.3], [150, 166, .9], [98, 158, .8]].forEach(([x, y, k]) => {
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(x + 2, y + 5 * k, 12 * k, 3 * k, 0, 0, 7); c.fill();
    const rg = c.createRadialGradient(x - 4 * k, y - 4 * k, 1, x, y, 12 * k); rg.addColorStop(0, `rgb(${Math.round(200 + 40 * lure)},${Math.round(170 + 20 * lure)},${Math.round(130 - 40 * lure)})`); rg.addColorStop(1, '#5a4a3a');
    c.fillStyle = rg; c.strokeStyle = '#2a1a10'; c.lineWidth = .7; c.beginPath(); c.ellipse(x, y, 11 * k, 7 * k, 0, 0, 7); c.fill(); c.stroke();
    c.strokeStyle = `rgba(120,70,30,${.5 * lure})`; c.lineWidth = .7; [-1, 0, 1].forEach(j => { c.beginPath(); c.moveTo(x + j * 4 * k - 2 * k, y - 4 * k); c.lineTo(x + j * 4 * k + 2 * k, y - 6 * k); c.stroke(); });
  });
  // いわに すわる イエスさま
  c.fillStyle = '#5a4038'; c.strokeStyle = '#1a0e0a'; c.lineWidth = .8; c.beginPath(); c.moveTo(40, 150); c.quadraticCurveTo(44, 126, 72, 124); c.quadraticCurveTo(104, 124, 108, 150); c.closePath(); c.fill(); c.stroke();
  R.glow(74, 92, 30, 'rgba(255,220,170,A)', .35);
  figure(c, 74, 140, 1.45, Object.assign({}, ART.jesus, { pose: 'pray', sit: true, closed: true, turn: .6 }));
  // うしろに せまる かげ
  c.save(); c.globalAlpha = .55; c.fillStyle = '#100418'; c.beginPath(); c.ellipse(170, 130, 60, 16, 0, 0, 7); c.fill(); c.restore();
  tempterArt(c, 170, 104 + Math.sin(t * 1.6) * 2, .62);
  // かげの 手が 石を さしだす
  c.strokeStyle = 'rgba(40,10,60,.85)'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(150, 86); c.quadraticCurveTo(128, 74 + Math.sin(t * 2) * 3, 112, 86); c.stroke();
  R.glow(108, 90, 12, 'rgba(255,200,100,A)', .5 + .3 * lure);
  c.fillStyle = `rgb(${Math.round(150 + 80 * lure)},${Math.round(130 + 40 * lure)},${Math.round(90 - 20 * lure)})`; c.strokeStyle = '#2a1a10'; c.lineWidth = .6; c.beginPath(); c.ellipse(108, 90, 6, 4, -.2, 0, 7); c.fill(); c.stroke();
}
function drawPinnacle(c) {
  const t = G.t, g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0e1638'); g.addColorStop(.5, '#3a4a88'); g.addColorStop(1, '#c8a8b8');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  cloud(c, 50, 40, 100, '#c8c0e0', .3); cloud(c, 190, 30, 90, '#c8c0e0', .25);
  // はるか 下の エルサレムの 町
  c.save(); c.translate(0, 0);
  c.fillStyle = '#5a5070'; c.beginPath(); c.moveTo(0, 150); c.quadraticCurveTo(80, 138, 150, 146); c.quadraticCurveTo(200, 140, W, 148); c.lineTo(W, H); c.lineTo(0, H); c.fill();
  for (let i = 0; i < 46; i++) { const x = (i * 29) % W, y = 148 + (i * 7) % 26, w = 4 + (i % 3) * 2; c.fillStyle = i % 2 ? '#8a7a8a' : '#a8949a'; c.fillRect(x, y, w, 3); c.fillStyle = '#6a5a6a'; c.fillRect(x, y + 3, w, 1); if (i % 5 === 0) { c.fillStyle = '#ffd070'; c.fillRect(x + 1, y + 1, 1, 1); } }
  c.strokeStyle = '#7a6a7a'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, 156); c.quadraticCurveTo(120, 140, W, 152); c.stroke();
  c.restore();
  cloud(c, 60, 132, 120, '#e8e0f0', .45); cloud(c, 200, 138, 100, '#e8e0f0', .4);
  // 神殿の いただき（しかくい 角）
  const pg = c.createLinearGradient(70, 0, 170, 0); pg.addColorStop(0, '#f8f0dc'); pg.addColorStop(.6, '#e0d0b0'); pg.addColorStop(1, '#a89878');
  c.fillStyle = pg; c.strokeStyle = '#3a2a1a'; c.lineWidth = .8;
  c.beginPath(); c.moveTo(70, 100); c.lineTo(150, 88); c.lineTo(176, 96); c.lineTo(176, H); c.lineTo(90, H); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#c8b890'; c.beginPath(); c.moveTo(150, 88); c.lineTo(176, 96); c.lineTo(176, H); c.lineTo(150, H); c.fill();
  c.strokeStyle = 'rgba(90,70,50,.5)'; c.lineWidth = .5; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(78 + i * 3, 104 + i * 9); c.lineTo(150, 96 + i * 9); c.lineTo(176, 104 + i * 9); c.stroke(); }
  c.fillStyle = '#ffd24a'; c.strokeStyle = '#6a4a10'; c.lineWidth = .6; c.beginPath(); c.moveTo(66, 100); c.lineTo(150, 86); c.lineTo(180, 95); c.lineTo(180, 99); c.lineTo(150, 90.5); c.lineTo(66, 104); c.closePath(); c.fill(); c.stroke();
  // かぜに ふかれる イエスさま
  R.glow(132, 58, 26, 'rgba(255,240,200,A)', .45);
  figure(c, 132, 92, 1.35, Object.assign({}, ART.jesus, { pose: 'side', wind: 2.4, turn: -1 }));
  for (let i = 0; i < 6; i++) { const p = (t * .8 + i / 6) % 1; c.strokeStyle = `rgba(230,230,255,${.5 * (1 - p)})`; c.lineWidth = .6; c.beginPath(); c.moveTo(W - p * 260, 30 + i * 14); c.lineTo(W - p * 260 + 20, 30 + i * 14); c.stroke(); }
  // そらに うかぶ かげ（下を ゆびさす）
  tempterArt(c, 52, 70 + Math.sin(t * 1.6) * 3, .5);
  c.strokeStyle = 'rgba(40,10,60,.8)'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(66, 52); c.quadraticCurveTo(84, 62, 92 + Math.sin(t * 2) * 3, 82); c.stroke();
}
function drawKingdoms(c) {
  const t = G.t, g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#12061e'); g.addColorStop(.4, '#4a2050'); g.addColorStop(.75, '#c86a3a'); g.addColorStop(1, '#f0b060');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 30; i++) { c.fillStyle = `rgba(255,240,220,${.3 + .5 * Math.abs(Math.sin(t * .8 + i))})`; c.fillRect((i * 67) % W, (i * 23) % 60, 1, 1); }
  // はるかに ひろがる 国ぐに
  c.fillStyle = '#3a5a8a'; c.fillRect(0, 112, W, 8); c.fillStyle = 'rgba(255,220,150,.5)'; for (let i = 0; i < 10; i++) c.fillRect((i * 29 + t * 4) % W, 114 + (i % 2) * 2, 8, .7);
  [[18, 112, 1], [176, 112, .8], [214, 114, 1.1]].forEach(([x, y, k]) => { c.fillStyle = '#5a3a2a'; c.beginPath(); c.moveTo(x - 6 * k, y); c.lineTo(x + 6 * k, y); c.lineTo(x + 4 * k, y + 3 * k); c.lineTo(x - 4 * k, y + 3 * k); c.fill(); c.fillStyle = '#f4ecdc'; c.beginPath(); c.moveTo(x, y - 10 * k); c.lineTo(x, y - 1); c.lineTo(x + 6 * k, y - 2); c.fill(); });
  c.fillStyle = '#5a3a4a'; c.beginPath(); c.moveTo(0, 122); for (let x = 0; x <= W; x += 20) c.lineTo(x, 118 + Math.sin(x * .07) * 4); c.lineTo(W, H); c.lineTo(0, H); c.fill();
  const city = (cx, cy, k, seed) => {
    R.glow(cx, cy - 6 * k, 24 * k, 'rgba(255,210,100,A)', .45 + .15 * Math.sin(t * 2 + seed));
    for (let i = 0; i < 7; i++) { const x = cx + (i - 3) * 6 * k, h = (8 + (i * seed * 7) % 10) * k; c.fillStyle = i % 2 ? '#e8c890' : '#d0a868'; c.fillRect(x - 2.6 * k, cy - h, 5.2 * k, h); c.fillStyle = '#ffe890'; c.fillRect(x - .6 * k, cy - h + 2 * k, 1.2 * k, 1.4 * k); }
    c.fillStyle = '#ffd24a'; c.strokeStyle = '#6a4a10'; c.lineWidth = .5; c.beginPath(); c.arc(cx, cy - 12 * k, 5 * k, Math.PI, 0); c.fill(); c.stroke(); c.fillRect(cx - .5, cy - 21 * k, 1, 4 * k);
    c.fillStyle = '#c89a5a'; c.fillRect(cx - 22 * k, cy - 3 * k, 44 * k, 3 * k);
  };
  city(30, 136, .9, 3); city(96, 146, 1.1, 5); city(160, 138, .85, 7); city(214, 148, 1.05, 2);
  for (let i = 0; i < 10; i++) { const p = (t * .35 + i / 10) % 1, x = 20 + (i * 23) % 200; c.globalAlpha = 1 - p; c.fillStyle = '#ffd24a'; c.strokeStyle = '#8a5a10'; c.lineWidth = .4; c.beginPath(); c.ellipse(x + Math.sin(t + i) * 4, 150 - p * 90, 2.2, 2.2 * Math.abs(Math.cos(t * 3 + i)) + .3, 0, 0, 7); c.fill(); c.stroke(); }
  c.globalAlpha = 1;
  // たかい 山の いただき
  const mg = c.createLinearGradient(60, 0, 150, 0); mg.addColorStop(0, '#3a2a3a'); mg.addColorStop(1, '#1a1020');
  c.fillStyle = mg; c.strokeStyle = '#0a0410'; c.lineWidth = .8; c.beginPath(); c.moveTo(40, H); c.lineTo(84, 104); c.lineTo(100, 96); c.lineTo(116, 98); c.lineTo(132, 110); c.lineTo(160, H); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(255,180,120,.35)'; c.lineWidth = .7; c.beginPath(); c.moveTo(84, 104); c.lineTo(100, 96); c.lineTo(116, 98); c.stroke();
  // 「さがれ、サタン！」と 手を のばす イエスさま
  const lit = G.c2rebuke || 0;
  R.glow(100, 60, 34 + 30 * lit, 'rgba(255,240,190,A)', .45 + .4 * lit);
  figure(c, 100, 98, 1.3, Object.assign({}, ART.jesus, { pose: lit > 0 ? 'command' : 'side', wind: 1.6, turn: 1, halo: lit }));
  // 国を 見せびらかす 大きな かげ
  tempterArt(c, 182, 92 + Math.sin(t * 1.6) * 3, .66, 1 - .6 * lit);
  c.strokeStyle = `rgba(40,10,60,${.85 * (1 - lit)})`; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(160, 64); c.quadraticCurveTo(110, 30 + Math.sin(t * 1.5) * 4, 40, 70); c.stroke();
}
/* ヨルダン川の バプテスマ（ユーザーの 絵 img/scenes/baptism.jpg を そのまま つかって うごかす）
   カメラ：ヨハネが 水を そそぐ ところ → 天が ひらける（上へ）→ 光を たどって イエスさまの 上へ（下へ・よる）
   うごき：光の すじが ゆれる・はとが かがやく・水の しずく・まわりの 水の わ・光の つぶ */
const BAPT_IMG = new Image(); BAPT_IMG.src = 'img/scenes/baptism.jpg';
const BI = { w: 806, h: 1080, dove: [458, 112], hand: [440, 332], head: [454, 440], ring: [462, 830] };
const BSP = Array.from({ length: 34 }, (_, i) => ({ a: (i * 0.618) % 1, b: (i * 0.377 + .13) % 1, c: (i * 0.731 + .5) % 1 }));
function drawBaptismArt(c) {
  if (!BAPT_IMG.complete || !BAPT_IMG.naturalWidth) return drawBaptism(c);
  const t = G.t, op = G.c2open || 0, dv = G.c2dove || 0;
  const ez = p => p * p * (3 - 2 * p), lerp = (a, b, p) => a + (b - a) * p;
  // カメラ（えの どこを まんなかに、どの はばで 見せるか）
  const zt = Math.min(1, (t - (G.c2t0 || t)) / 14); // さいしょは ゆっくり よって いく
  const s0 = [395, 385, lerp(700, 600, zt)], s1 = [456, 200, 720], s2 = [452, 420, 470];
  const o = ez(op), d = ez(dv);
  let cx = lerp(lerp(s0[0], s1[0], o), s2[0], d), cy = lerp(lerp(s0[1], s1[1], o), s2[1], d), vw = lerp(lerp(s0[2], s1[2], o), s2[2], d);
  vw += Math.sin(t * .5) * 6; // いきを する ように すこし うごく
  const s = W / vw, FY = 70;
  cx = Math.max(W / 2 / s, Math.min(BI.w - W / 2 / s, cx));
  cy = Math.max(FY / s, Math.min(BI.h - (H - FY) / s, cy));
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  c.save();
  c.translate(W / 2 - cx * s, FY - cy * s); c.scale(s, s);
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  c.drawImage(BAPT_IMG, 0, 0, BI.w, BI.h);
  const [dx, dy] = BI.dove;
  // 天が ひらく まえは 上の ほうを くらく する
  if (op < 1) {
    const dk = c.createLinearGradient(0, 0, 0, 420);
    dk.addColorStop(0, `rgba(4,4,14,${.72 * (1 - o)})`); dk.addColorStop(.75, `rgba(4,4,14,${.45 * (1 - o)})`); dk.addColorStop(1, 'rgba(4,4,14,0)');
    c.fillStyle = dk; c.fillRect(0, 0, BI.w, 420);
  }
  c.globalCompositeOperation = 'lighter';
  // 光の すじ（はとから 下へ）
  const rays = .12 + .38 * o + .2 * d;
  for (let i = 0; i < 9; i++) {
    const ang = Math.PI / 2 + (i - 4) * .085 + Math.sin(t * .7 + i * 1.7) * .025, len = 640, wd = .03 + .015 * Math.sin(t * 1.3 + i);
    const a = rays * (.55 + .45 * Math.sin(t * 1.1 + i * 2.1));
    const gr = c.createLinearGradient(dx, dy, dx + Math.cos(ang) * len, dy + Math.sin(ang) * len);
    gr.addColorStop(0, `rgba(255,226,150,${a * .55})`); gr.addColorStop(1, 'rgba(255,210,120,0)');
    c.fillStyle = gr; c.beginPath(); c.moveTo(dx, dy);
    c.lineTo(dx + Math.cos(ang - wd) * len, dy + Math.sin(ang - wd) * len); c.lineTo(dx + Math.cos(ang + wd) * len, dy + Math.sin(ang + wd) * len); c.fill();
  }
  // はとの かがやき
  const pulse = .85 + .15 * Math.sin(t * 2.4);
  const dr = (110 + 90 * d) * pulse, dg = c.createRadialGradient(dx, dy, 4, dx, dy, dr);
  dg.addColorStop(0, `rgba(255,250,225,${(.2 + .55 * o + .25 * d) * pulse})`); dg.addColorStop(.4, `rgba(255,225,150,${.12 + .3 * o})`); dg.addColorStop(1, 'rgba(255,210,120,0)');
  c.fillStyle = dg; c.fillRect(dx - dr, dy - dr, dr * 2, dr * 2);
  // 光の つぶ（光の すじの 中を ゆっくり おりる）
  BSP.forEach(p => {
    const k = (p.a + t * (.035 + .03 * p.b)) % 1, y = dy + 30 + k * 520, spread = 20 + (y - dy) * .32;
    const x = dx + (p.c - .5) * 2 * spread + Math.sin(t + p.b * 6) * 6;
    const a = (.25 + .75 * o) * Math.sin(k * Math.PI) * (.5 + .5 * Math.sin(t * 3 + p.c * 9));
    if (a <= 0) return;
    c.fillStyle = `rgba(255,240,190,${a})`; const r = 1.6 + 2 * p.b;
    c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  });
  // 手から おちる 水の しずく
  const [hx, hy] = BI.hand, [jx, jy] = BI.head;
  for (let i = 0; i < 12; i++) {
    const k = (i / 12 + t * .9) % 1, x = hx + (i % 4 - 1.5) * 5 + (jx - hx) * k, y = hy + (jy - 55 - hy) * k * k + 4;
    c.fillStyle = `rgba(255,236,190,${.65 * Math.sin(k * Math.PI)})`;
    c.beginPath(); c.ellipse(x, y, 1.6, 4.2, 0, 0, 7); c.fill();
  }
  // イエスさまの 上に とどまる 光
  if (d > 0) {
    const hr = 120 * d, hg = c.createRadialGradient(jx, jy - 20, 6, jx, jy - 20, hr);
    hg.addColorStop(0, `rgba(255,246,205,${.45 * d * pulse})`); hg.addColorStop(1, 'rgba(255,220,140,0)');
    c.fillStyle = hg; c.fillRect(jx - hr, jy - 20 - hr, hr * 2, hr * 2);
  }
  // 水の わ
  const [rx, ry] = BI.ring;
  c.lineWidth = 2.2;
  for (let i = 0; i < 4; i++) {
    const k = (i / 4 + t * .16) % 1, r = 70 + k * 230;
    c.strokeStyle = `rgba(255,214,140,${.32 * (1 - k)})`;
    c.beginPath(); c.ellipse(rx, ry, r, r * .16, 0, 0, 7); c.stroke();
  }
  // 水の きらめき
  for (let i = 0; i < 18; i++) {
    const p = BSP[i], x = 220 + p.a * 420, y = 860 + p.b * 180, a = Math.max(0, Math.sin(t * 2.2 + p.c * 12)) * .5;
    c.fillStyle = `rgba(255,224,150,${a})`; c.fillRect(x - 6, y - .8, 12, 1.6);
  }
  c.restore();
}
/* あらのの まどわし①②（ユーザーの 絵 img/scenes/stones.jpg・pinnacle.jpg を そのまま つかって うごかす）
   G.c2t0：はじまり　G.c2dk：かげが せまる　G.c2win：イエスさまが ことばで しりぞける */
const STONE_IMG = new Image(); STONE_IMG.src = 'img/scenes/stones.jpg';
const PINN_IMG = new Image(); PINN_IMG.src = 'img/scenes/pinnacle.jpg';
const ART_W = 806, ART_H = 1080;
const ez3 = p => p * p * (3 - 2 * p), lerp3 = (a, b, p) => a + (b - a) * p;
function phaseOf(key, sec = 2) { return G[key] ? ez3(Math.min(1, (G.t - G[key]) / sec)) : 0; }
// えの (cx,cy) を 画面の 上の ほうに おき、はば vw で 見せる
function artView(c, img, cx, cy, vw) {
  const s = W / vw, FY = 70;
  cx = Math.max(W / 2 / s, Math.min(ART_W - W / 2 / s, cx));
  cy = Math.max(FY / s, Math.min(ART_H - (H - FY) / s, cy));
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  c.save(); c.translate(W / 2 - cx * s, FY - cy * s); c.scale(s, s);
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  c.drawImage(img, 0, 0, ART_W, ART_H);
}
function radial(c, x, y, r, rgb, a) {
  if (a <= 0 || r <= 0) return;
  const g = c.createRadialGradient(x, y, 1, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
}
function starGlint(c, x, y, r, a) {
  if (a <= 0) return;
  radial(c, x, y, r * 2.4, '255,226,150', a * .45);
  c.strokeStyle = `rgba(255,240,200,${a})`; c.lineWidth = 1.4;
  c.beginPath(); c.moveTo(x - r, y); c.lineTo(x + r, y); c.moveTo(x, y - r); c.lineTo(x, y + r); c.stroke();
}
const ST = { jHead: [268, 160], jBody: [200, 480], dFace: [512, 248], dEyes: [[497, 243], [523, 240]], hand: [482, 588],
  stones: [[398, 878, 38], [492, 855, 44], [426, 915, 28], [578, 900, 58], [478, 945, 38], [335, 958, 34], [660, 960, 36]],
  stars: [[64, 65, 6], [158, 63, 5], [398, 68, 7], [680, 60, 18], [752, 146, 7], [62, 244, 6], [383, 230, 5], [503, 100, 4], [610, 40, 4], [300, 30, 4]] };
function drawStonesArt(c) {
  if (!STONE_IMG.complete || !STONE_IMG.naturalWidth) return drawStones(c);
  const t = G.t, t0 = G.c2t0 || t, dk = phaseOf('c2dk', 2.5), win = phaseOf('c2win', 1.6);
  // カメラ：イエスさまの かお → かげの 手と 石 → ぜんたい
  const z = ez3(Math.min(1, (t - t0) / 10));
  const s0 = [262, lerp3(210, 300, z), lerp3(380, 470, z)];
  const dz = Math.min(1, Math.max(0, (t - (G.c2dk || t)) / 12));
  const s1 = [lerp3(440, 470, ez3(dz)), lerp3(330, 640, ez3(dz)), lerp3(806, 680, ez3(dz))], s2 = [330, 360, 806];
  let cx = lerp3(lerp3(s0[0], s1[0], dk), s2[0], win), cy = lerp3(lerp3(s0[1], s1[1], dk), s2[1], win), vw = lerp3(lerp3(s0[2], s1[2], dk), s2[2], win);
  vw += Math.sin(t * .5) * 5;
  artView(c, STONE_IMG, cx, cy, vw);
  // かげが せまる まえは 右がわを やみに しずめる
  const hide = 1 - dk;
  if (hide > 0) {
    const hg = c.createLinearGradient(380, 0, 560, 0);
    hg.addColorStop(0, 'rgba(3,2,8,0)'); hg.addColorStop(1, `rgba(3,2,8,${.88 * hide})`);
    c.fillStyle = hg; c.fillRect(380, 120, ART_W - 380, 760);
  }
  // しりぞけられた かげは くらく しずむ
  if (win > 0) { c.fillStyle = `rgba(3,2,10,${.5 * win})`; c.beginPath(); c.ellipse(620, 480, 260, 460, 0, 0, 7); c.fill(); }
  c.globalCompositeOperation = 'lighter';
  // ほしが またたく
  ST.stars.forEach(([x, y, r], i) => starGlint(c, x, y, r * (.8 + .3 * Math.sin(t * 2 + i)), .25 + .3 * Math.max(0, Math.sin(t * 1.3 + i * 2.3))));
  // イエスさまの まわりの しずかな 光（ことばで しりぞけると つよく かがやく）
  const pulse = .85 + .15 * Math.sin(t * 2);
  radial(c, ST.jHead[0], ST.jHead[1], 90 + 60 * win, '255,230,170', (.18 + .4 * win) * pulse);
  radial(c, ST.jBody[0], ST.jBody[1], 260 + 260 * win, '255,215,140', .06 + .22 * win);
  // さしだす 手の あやしい 光 と パンに 見えて くる 石
  const lure = (.5 + .5 * Math.sin(t * 1.5)) * dk * (1 - win);
  radial(c, ST.hand[0], ST.hand[1], 46 + 14 * lure, '255,170,80', .35 * lure);
  ST.stones.forEach(([x, y, r], i) => {
    const a = (.5 + .5 * Math.sin(t * 1.5 - i * .7)) * dk * (1 - win);
    radial(c, x, y, r * 1.6, '255,180,90', .42 * a);
  });
  // かげの 目が あやしく ひかる
  const eye = dk * (1 - win) * (.5 + .5 * Math.sin(t * 3));
  ST.dEyes.forEach(([x, y]) => radial(c, x, y, 7, '255,90,40', .55 * eye));
  // ただよう すな ぼこり
  BSP.forEach((p, i) => {
    const k = (p.a + t * (.02 + .02 * p.b)) % 1, x = (p.c * ART_W + k * 160) % ART_W, y = 380 + p.b * 600 - Math.sin(k * Math.PI) * 40;
    const a = .35 * Math.sin(k * Math.PI) * (.6 + .4 * Math.sin(t * 2 + i));
    if (a > 0) { c.fillStyle = `rgba(255,220,160,${a})`; c.beginPath(); c.arc(x, y, 1.6 + p.b * 1.6, 0, 7); c.fill(); }
  });
  // かちの 光の わ
  if (G.c2win) {
    const k = Math.min(1, (t - G.c2win) / 2.2);
    if (k < 1) { c.strokeStyle = `rgba(255,236,180,${.6 * (1 - k)})`; c.lineWidth = 6; c.beginPath(); c.arc(ST.jHead[0], ST.jHead[1] + 200, 60 + k * 700, 0, 7); c.stroke(); }
  }
  c.globalCompositeOperation = 'source-over';
  // くらい もやが かげから ながれる
  for (let i = 0; i < 7; i++) {
    const k = (i / 7 + t * .05) % 1, x = 760 - k * 300, y = 200 + (i * 97) % 520 + Math.sin(t * .8 + i) * 20;
    const a = .22 * Math.sin(k * Math.PI) * dk * (1 - .8 * win);
    if (a > 0) { const g = c.createRadialGradient(x, y, 4, x, y, 90); g.addColorStop(0, `rgba(10,4,18,${a})`); g.addColorStop(1, 'rgba(10,4,18,0)'); c.fillStyle = g; c.fillRect(x - 90, y - 90, 180, 180); }
  }
  c.restore();
}
const PN = { jHead: [262, 150], jBody: [246, 235], devil: [170, 190], ledge: [248, 330],
  angels: [[88, 92], [346, 124]], door: [675, 812], temple: [690, 740],
  lamps: [[553, 828], [637, 872], [320, 935], [493, 990], [440, 1015], [278, 890], [470, 800], [700, 880], [585, 905], [362, 975], [760, 905], [520, 760], [300, 820], [410, 880]],
  wall: [[340, 525], [400, 520], [455, 545], [520, 535], [580, 545], [640, 535], [700, 525]] };
const PSP = Array.from({ length: 60 }, (_, i) => ({ a: (i * 0.618) % 1, b: (i * 0.377 + .13) % 1, c: (i * 0.731 + .5) % 1 }));
function drawPinnacleArt(c) {
  if (!PINN_IMG.complete || !PINN_IMG.naturalWidth) return drawPinnacle(c);
  const t = G.t, t0 = G.c2t0 || t, dk = phaseOf('c2dk', 2.5), win = phaseOf('c2win', 1.6);
  // カメラ：下の 神殿から 上へ（どれほど 高いか）→ いただきの ふたり → 天使も 見える ひろさ
  const up = ez3(Math.min(1, (t - t0) / 9));
  const s0 = [lerp3(600, 250, up), lerp3(800, 260, up), lerp3(560, 520, up)];
  const s1 = [220, 210 + Math.sin(t * .4) * 8, 420], s2 = [230, 200, 640];
  let cx = lerp3(lerp3(s0[0], s1[0], dk), s2[0], win), cy = lerp3(lerp3(s0[1], s1[1], dk), s2[1], win), vw = lerp3(lerp3(s0[2], s1[2], dk), s2[2], win);
  vw += Math.sin(t * .5) * 5;
  artView(c, PINN_IMG, cx, cy, vw);
  c.globalCompositeOperation = 'lighter';
  // よぞらの ほしが またたく
  PSP.forEach((p, i) => {
    const x = 300 + p.a * 500, y = 10 + p.b * 420, a = .5 * Math.max(0, Math.sin(t * (1 + p.c) + i * 2.1));
    if (a > 0) { c.fillStyle = `rgba(255,240,210,${a})`; c.fillRect(x - 1, y - 1, 2.2, 2.2); }
  });
  starGlint(c, 468, 32, 9 + 3 * Math.sin(t * 1.7), .45);
  // 町と 神殿の あかりが ゆらめく
  PN.lamps.forEach(([x, y], i) => radial(c, x, y, 14 + 4 * Math.sin(t * 5 + i), '255,180,80', .32 + .18 * Math.sin(t * 6.3 + i * 1.9)));
  PN.wall.forEach(([x, y], i) => radial(c, x, y, 20, '255,190,100', .14 + .1 * Math.sin(t * 2 + i * 1.3)));
  radial(c, PN.door[0], PN.door[1], 50 + 6 * Math.sin(t * 2.2), '255,200,110', .38);
  // 天使が かがやいて いる（ことばの あと もっと かがやく）
  PN.angels.forEach(([x, y], i) => {
    const a = (.2 + .45 * win) * (.8 + .2 * Math.sin(t * 2 + i * 2));
    radial(c, x, y + Math.sin(t * 1.2 + i) * 4, 80 + 40 * win, '255,230,170', a);
  });
  // イエスさまの まわりの 光
  const pulse = .85 + .15 * Math.sin(t * 2);
  radial(c, PN.jHead[0], PN.jHead[1], 50 + 40 * win, '255,236,190', (.2 + .45 * win) * pulse);
  radial(c, PN.jBody[0], PN.jBody[1], 110 + 120 * win, '255,215,140', .06 + .2 * win);
  // 天使から ふる 光の つぶ
  BSP.forEach((p, i) => {
    const [ax, ay] = PN.angels[i % 2], k = (p.a + t * (.04 + .03 * p.b)) % 1;
    const x = ax + (p.c - .5) * 140 + Math.sin(t + i) * 8, y = ay - 30 + k * 280;
    const a = (.15 + .5 * win) * Math.sin(k * Math.PI);
    if (a > 0) { c.fillStyle = `rgba(255,240,195,${a})`; c.beginPath(); c.arc(x, y, 1.4 + p.b * 1.6, 0, 7); c.fill(); }
  });
  // いただきから こぼれ おちる 小石（とても 高い）
  for (let i = 0; i < 5; i++) {
    const k = (i / 5 + t * .22) % 1, x = PN.ledge[0] + 18 + i * 6 + k * 14, y = PN.ledge[1] + k * k * 700;
    c.fillStyle = `rgba(255,220,160,${.55 * (1 - k)})`; c.fillRect(x - 1.2, y - 1.2, 2.4, 2.4);
  }
  if (G.c2win) {
    const k = Math.min(1, (t - G.c2win) / 2.2);
    if (k < 1) { c.strokeStyle = `rgba(255,236,180,${.6 * (1 - k)})`; c.lineWidth = 5; c.beginPath(); c.arc(PN.jHead[0], PN.jHead[1] + 60, 30 + k * 560, 0, 7); c.stroke(); }
  }
  c.globalCompositeOperation = 'source-over';
  // かげの まわりの くらい かぜ（ことばで しりぞけられると うすれる）
  for (let i = 0; i < 6; i++) {
    const k = (i / 6 + t * .07) % 1, x = 60 + k * 360, y = 120 + (i * 61) % 200 + Math.sin(t + i) * 14;
    const a = .2 * Math.sin(k * Math.PI) * (.4 + .6 * dk) * (1 - .85 * win);
    if (a > 0) { const g = c.createRadialGradient(x, y, 3, x, y, 70); g.addColorStop(0, `rgba(8,4,16,${a})`); g.addColorStop(1, 'rgba(8,4,16,0)'); c.fillStyle = g; c.fillRect(x - 70, y - 70, 140, 140); }
  }
  if (win > 0) { c.fillStyle = `rgba(3,2,10,${.35 * win})`; c.beginPath(); c.ellipse(PN.devil[0] - 10, PN.devil[1] + 20, 55, 120, 0, 0, 7); c.fill(); }
  c.restore();
}
/* あらのの まどわし③ 高い 山（ユーザーの 絵 img/scenes/kingdoms.jpg）
   G.c2t0：はじまり（国々を 見わたす）　G.c2dk：かげが さそう　G.c2rebuke：「さがれ、サタン！」　G.c2win：かげが にげる */
const KING_IMG = new Image(); KING_IMG.src = 'img/scenes/kingdoms.jpg';
const KG = { jHead: [252, 190], jBody: [245, 450], dFace: [172, 218], dEyes: [[166, 214], [180, 212]], hand: [386, 310], sun: [702, 382],
  glints: [[752, 548, 7], [396, 508, 5], [748, 455, 6], [585, 640, 4], [700, 600, 4], [640, 520, 3], [470, 560, 3], [800, 600, 3], [560, 700, 3], [680, 700, 3], [520, 470, 3]],
  boats: [[548, 466], [582, 470]] };
function drawKingdomsArt(c) {
  if (!KING_IMG.complete || !KING_IMG.naturalWidth) return drawKingdoms(c);
  const t = G.t, t0 = G.c2t0 || t, dk = phaseOf('c2dk', 2.2), rb = ez3(Math.min(1, G.c2rebuke || 0)), win = phaseOf('c2win', 1.4);
  // カメラ：国々と 太陽 → かげと さしだす 手 → イエスさま
  const pan = ez3(Math.min(1, (t - t0) / 11));
  const s0 = [lerp3(700, 620, pan), lerp3(420, 540, pan), lerp3(480, 640, pan)];
  const s1 = [250, 250, 500], s2 = [300, 290, 680];
  let cx = lerp3(lerp3(s0[0], s1[0], dk), s2[0], rb), cy = lerp3(lerp3(s0[1], s1[1], dk), s2[1], rb), vw = lerp3(lerp3(s0[2], s1[2], dk), s2[2], rb);
  vw += Math.sin(t * .5) * 5;
  artView(c, KING_IMG, cx, cy, vw);
  // しりぞけられた かげは やみに しずむ
  const gone = Math.max(rb * .35, win * .8);
  if (gone > 0) { const g = c.createRadialGradient(60, 430, 20, 60, 430, 210); g.addColorStop(0, `rgba(4,2,10,${gone})`); g.addColorStop(1, 'rgba(4,2,10,0)'); c.fillStyle = g; c.fillRect(-120, 120, 540, 620); }
  c.globalCompositeOperation = 'lighter';
  // 太陽が ゆらめき、光の すじが ゆっくり まわる
  const [sx, sy] = KG.sun, pulse = .85 + .15 * Math.sin(t * 1.6);
  radial(c, sx, sy, 140 * pulse, '255,200,110', .4);
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6 + t * .04, l = 260 + 60 * Math.sin(t * .9 + i * 1.7), wd = .045;
    const g = c.createLinearGradient(sx, sy, sx + Math.cos(a) * l, sy + Math.sin(a) * l);
    g.addColorStop(0, `rgba(255,220,150,${.14 * pulse})`); g.addColorStop(1, 'rgba(255,210,130,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + Math.cos(a - wd) * l, sy + Math.sin(a - wd) * l); c.lineTo(sx + Math.cos(a + wd) * l, sy + Math.sin(a + wd) * l); c.fill();
  }
  // 海の きらめき
  for (let i = 0; i < 26; i++) {
    const p = PSP[i], x = sx - 70 + p.a * 140 + Math.sin(t + i) * 4, y = 420 + p.b * 70, a = .55 * Math.max(0, Math.sin(t * 2.4 + p.c * 14));
    if (a > 0) { c.fillStyle = `rgba(255,232,170,${a})`; c.fillRect(x - 5, y - .7, 10, 1.4); }
  }
  // 国々の さかえ（かげが さそう あいだ きらきら ひかる）
  const lure = .35 + .65 * dk * (1 - rb);
  KG.glints.forEach(([x, y, r], i) => starGlint(c, x, y, r * (1 + .4 * lure), (.15 + .5 * lure) * Math.max(0, Math.sin(t * 1.8 + i * 2.1))));
  KG.boats.forEach(([x, y], i) => radial(c, x, y - 4, 10, '255,230,170', .2 + .15 * Math.sin(t * 2 + i)));
  // さしだす 手の あやしい 光と、かげの 目
  radial(c, KG.hand[0], KG.hand[1], 40, '255,170,80', .35 * dk * (1 - rb) * (.6 + .4 * Math.sin(t * 2.5)));
  const eye = dk * (1 - rb) * (.5 + .5 * Math.sin(t * 3));
  KG.dEyes.forEach(([x, y]) => radial(c, x, y, 6, '255,80,40', .5 * eye));
  // イエスさまの 光（「さがれ、サタン！」で つよく かがやく）
  radial(c, KG.jHead[0], KG.jHead[1], 60 + 70 * rb, '255,240,200', (.12 + .45 * rb) * pulse);
  radial(c, KG.jBody[0], KG.jBody[1], 160 + 220 * rb, '255,220,150', .05 + .22 * rb);
  if (G.c2win) {
    const k = Math.min(1, (t - G.c2win) / 2.2);
    if (k < 1) { c.strokeStyle = `rgba(255,236,180,${.6 * (1 - k)})`; c.lineWidth = 6; c.beginPath(); c.arc(KG.jBody[0], KG.jBody[1] - 120, 40 + k * 700, 0, 7); c.stroke(); }
  }
  // 金の ちりが ただよう
  BSP.forEach((p, i) => {
    const k = (p.a + t * (.02 + .02 * p.b)) % 1, x = (p.c * ART_W + k * 200) % ART_W, y = 300 + p.b * 600 - Math.sin(k * Math.PI) * 50;
    const a = .3 * Math.sin(k * Math.PI) * (.6 + .4 * Math.sin(t * 2 + i));
    if (a > 0) { c.fillStyle = `rgba(255,226,160,${a})`; c.beginPath(); c.arc(x, y, 1.6 + p.b * 1.6, 0, 7); c.fill(); }
  });
  c.globalCompositeOperation = 'source-over';
  // かげの まわりの くらい もや
  for (let i = 0; i < 6; i++) {
    const k = (i / 6 + t * .06) % 1, x = 20 + k * 260, y = 220 + (i * 83) % 420 + Math.sin(t + i) * 16;
    const a = .2 * Math.sin(k * Math.PI) * (.4 + .6 * dk) * (1 - .9 * Math.max(rb, win));
    if (a > 0) { const g = c.createRadialGradient(x, y, 3, x, y, 80); g.addColorStop(0, `rgba(8,4,16,${a})`); g.addColorStop(1, 'rgba(8,4,16,0)'); c.fillStyle = g; c.fillRect(x - 80, y - 80, 160, 160); }
  }
  c.restore();
}
async function baptismEvent() {
  G.bgmLock = true; stopBgm(1);
  await fadeOut(.6);
  await fadeIn(.6);
  sfx.light();
  await say([
    'その とき……。人びとの あいだを ぬけて、ひとりの 人が 川べに やって きた。',
    'ページくん「イエスさまだ！」',
    'イエスさま「ヨハネ、わたしにも バプテスマを。」',
    'バプテスマのヨハネ「わたしこそ、あなたから バプテスマを\nうけなければ ならないのに……。」\n（マタイ 3:14）',
    'イエスさま「いまは そうさせて ほしい。\nこう して 神さまの 正しい ことを\nすべて おこなうのが ふさわしいのです。」\n（マタイ 3:15）',
  ]);
  G.c2open = 0; G.c2dove = 0; G.c2t0 = G.t;
  await cut(drawBaptismArt);
  G.c2t0 = G.t;
  playBgm('night');
  await say('イエスさまは バプテスマを うけて、すぐに 水から あがられた。');
  sfx.light();
  await R.animate(2.2, t => { G.c2open = t; });
  await say('すると、天が ひらけた！');
  await R.animate(3, t => { G.c2dove = t; });
  await say('神さまの 霊が はとの ように おりて きて、\nイエスさまの 上に とどまった。\n（マタイ 3:16）');
  sfx.light(); await flash(1.2, .7);
  await say(['そして、天から こえが した。', '「これは わたしの 愛する 子、\nわたしの よろこぶ 者である。」\n（マタイ 3:17）']);
  await learnVerse(V.beloved);
  await say(['ページくん「神さまが、イエスさまの ことを\n『愛する 子』って よんだ……！」', 'ページくん「イエスさまは、ほんとうに 神さまの 子なんだね。」']);
  await endCut();
  G.c2open = 0; G.c2dove = 0;
  set('c2_baptized');
  G.bgmLock = false; playBgm('river');
  await say([
    'それから イエスさまは、神さまの 霊に みちびかれて\nあらのへ いかれた。\n（マタイ 4:1）',
    'アンデレ「イエスさまは 東の あらのへ いかれた。\nあそこは モヤモヤも けものも でる、きけんな ところだ。」',
    'ページくん「{name}、イエスさまを おいかけよう！\n川の 東がわの 出口から あらのへ いけるよ。」',
    'ページくん「あらのの モヤモヤは とても つよいよ。\nヨハネさまの でしたちの テントで やすめるよ。\nどうぐや そうびも そろえて いこう。」',
  ]);
}

/* ---------- ユダの あらの ---------- */
maps.wild = {
  name: 'ユダの あらの', bgm: 'wild', bbg: 'wild', ground: 'd', fill: '^', houseBase: 's',
  dark: f => (f.c2_t3 ? .12 : .34),
  src: [
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^ddddLdddddrrddddddddddrrdddd^',
    '^ddsdddddddrrdddddrrddddrdddd^',
    'ddddddddddddddddrrddddddddddd^',
    '^ddddddddKJKdddddrrdddddrrrdd^',
    '^rrddddddQEQddddddddddddrrrdd^',
    '^^rrrdddddddddddrrrdddddddddd^',
    '^^^^rrrrrrrrrrrrrrrrrrrrrdrrr^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^d^^^^',
    '^dddddddddddddddddddddddddddd^',
    '^ddrrrdddddrrrddddddrrrdddddd^',
    '^ddrrrdddddrrrddddddrrrddrrdd^',
    '^dddddddrrdddddddrrddddddrrdd^',
    '^^dddddddrrddddddrrdddddddddd^',
    '^dddddrrrddddddddddddrrrdddd^^',
    '^rrdddddddddrrrrddddddddddddr^',
    '^rrrdrrrrrrrrrrrrrrrrrrrrrrrr^',
    '^^^^d^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^dddddddddddddddddddddddddddd^',
    '^ddrrddddddrrdddddddrrdddddd^^',
    '^dddddddrrddddd,ddddrrdddrrdd^',
    '^ddddrrdddd^^^^,^^^^ddddddddd^',
    '^ddddddddd^^^^^,^^^^^dddrrddd^',
    '^dddrrdddd^^^^d,d^^^^dddddddd^',
    '^ddddddddd^^^ddddd^^^dddrrddd^',
    '^^dddddd^^^^ddddddd^^^^ddddd^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
  ],
  tileLooks: Object.assign({}, tileLooks, { r: 'まるい 石が ごろごろ して いる。\nパンの ように 見えなくも ない……。', '^': 'けわしい いわやまだ。' }),
  enc: { rate: 1 / 12, list: ['c2_thirst', 'c2_hungry', 'c2_grudge'], zones: [
    { x: 0, y: 0, w: 13, h: 7, list: [] },
    { x: 0, y: 9, w: 30, h: 8, list: ['c2_whisper', 'c2_hungry', 'c2_lost', 'c2_thirst'] },
    { x: 0, y: 17, w: 30, h: 10, list: ['c2_lost', 'c2_proud', 'c2_whisper'] },
  ] },
  warps: [
    { x: 0, y: 3, to: 'jordan', tx: 30, ty: 13, dir: 'left' },
    { x: 10, y: 5, to: 'church' },

  ],
  chests: [{ x: 28, y: 1, id: 'c2_w2', item: 'fish', n: 2 }, { x: 1, y: 9, id: 'c2_w3', gold: 80 }, { x: 28, y: 13, id: 'c2_w4', item: 'cedarstaff' }, { x: 1, y: 24, id: 'c2_w5', item: 'honey' }, { x: 28, y: 18, id: 'c2_w6', item: 'raisin', n: 2 }, { x: 27, y: 25, id: 'c2_w7', gold: 100 }],
  npcs: [
    { id: 'tentRest', x: 4, y: 2, pal: 'shepherd2', still: true, talk: () => inn(10, { text: 'ひつじかい「ここは ひつじかいの テントだ。\nひとばん 10デナリで ねどこを かして あげるよ。」' }) },
    people('wildShopSign', 7, 2, 'signShop', ['かんばん「あらのの しょうにん ― つよい ぶき・ふく あり」'], { still: true }),
    { id: 'wildMerchant', x: 8, y: 2, pal: 'merchant', still: true, talk: () => shop(['bread', 'fish', 'locust', 'fig', 'raisin', 'antidote', 'bookmark', 'cedarstaff', 'wildcloak', 'camelcoat'], { greet: 'しょうにん「こんな あらのまで よく きたね。\nこの さきは きびしいよ。そなえて おきな。」' }) },
    people('hermit', 2, 4, 'old', ['おじいさん「あらのには、山いぬや へびなど\nのやまの けものが すんで おる。」\n（マルコ 1:13）', 'おじいさん「そして もっと こわいのは……\n心を まどわす『ささやき』じゃ。」', 'おじいさん「まどわされそうに なったら、\n神さまの ことばを おもいだすんじゃぞ。」']),
    { id: 'shepW', x: 13, y: 2, pal: 'shepherd', talk: shepW },
    { id: 'lostSheep', x: 20, y: 12, pal: 'sheep', when: f => f.c2_sheepQ && !f.c2_sheep, talk: findSheep },
    { id: 'jesus1', x: 26, y: 3, pal: 'jesus', dir: 'left', when: f => f.c2_baptized && !f.c2_t1, talk: tempt1 },
    { id: 'jesus2', x: 1, y: 12, pal: 'jesus', dir: 'right', when: f => f.c2_t1 && !f.c2_t2, talk: tempt2 },
    { id: 'jesus3', x: 15, y: 25, pal: 'jesus', dir: 'up', when: f => f.c2_t2 && !f.c2_wildDone, talk: tempt3 },
    { id: 'wMid', x: 25, y: 8, pal: 'moya-c2_thirstBig', when: f => !f.c2_mid2, talk: wMid },
    { id: 'angel1', x: 14, y: 25, pal: 'angel', when: f => f.c2_t3 && !f.c2_wildDone, talk: () => say('天使「わたしたちは 神さまに つかわされて、\nイエスさまに つかえに きました。」\n（マタイ 4:11）') },
    { id: 'angel2', x: 16, y: 25, pal: 'angel', when: f => f.c2_t3 && !f.c2_wildDone, talk: () => say('天使「イエスさまは、まどわしに うち かたれたのです。」') },
  ],
  onEnter: async () => {
    const f = F();
    if (f.c2_wildIn) return;
    set('c2_wildIn');
    await say(['ここは ユダの あらの。\nいわと すなばかりの、さびしい ところだ。', 'ページくん「イエスさまは ここで 40日 40夜、\nなにも たべずに 神さまに いのって いたんだ。」\n（マタイ 4:2）', 'ページくん「この 入り口には、ひつじかいの テントと 小さな きょうかいが あるよ。\nきょうかいで いのって、ぼうけんを きろく して おこう！」', 'ページくん「イエスさまは どこだろう？ 東の ほうを さがそう。」']);
  },
};

async function shepW() {
  const f = F();
  if (f.c2_sheepDone) return say('ひつじかい「あの子ひつじ、すっかり 元気に なったよ。ありがとう。」');
  if (f.c2_sheep) {
    set('c2_sheepDone'); give('fish', 2); giveGold(50); sfx.coin();
    return say(['ひつじかい「おお、子ひつじ！ よかった……！」', 'ひつじかい「ほんとうに ありがとう。\nおれいに やきざかなと 50デナリを。」', 'やきざかなを 2こと 50デナリ もらった！']);
  }
  if (f.c2_sheepQ) return say('ひつじかい「子ひつじは 北の いわかべを こえた、\nあらのの まん中あたりに いるかも しれない。」');
  set('c2_sheepQ');
  return say(['ひつじかい「こまった……。子ひつじが 1ぴき いなく なったんだ。」', 'ひつじかい「この あらのは きけんだ。もし 見かけたら\nつれて かえって くれないか？」']);
}
async function findSheep() {
  set('c2_sheep'); sfx.good();
  await say(['子ひつじ「メェ〜……。」', '子ひつじは いわの かげで ふるえて いた。', '{name}は 子ひつじを そっと だきあげた。', 'ページくん「ひつじかいさんの ところへ つれて かえろう！」']);
}
async function wMid() {
  const f = F();
  if (!f.c2_t1) return say(['大きな モヤモヤが みちを ふさいで いる……。', 'ページくん「まずは イエスさまを さがそう。\nあらのの 東の ほうかな？」']);
  await say(['あつい 風と ともに、大きな モヤモヤが たちあがった！', '？？？「のどが かわいた……おなかが すいた……\nもう いやだ……かえりたい……！」', 'ページくん「つらい ときに『もう いやだ』と\n神さまから はなれたく なる 気もち……！」']);
  const r = await battle('c2_thirstBig');
  if (r !== 'win') return;
  set('c2_mid2');
  await say(['かわきの 大モヤモヤは はれて きえた！', 'ページくん「イエスさまは 南へ つれて いかれた みたい。\nいそごう！」']);
}
// たしかめ よう（ブラウザで え だけを 見る とき）
R.c2art = { drawBaptism, drawBaptismArt, drawStones, drawStonesArt, drawPinnacle, drawPinnacleArt, drawKingdoms, drawKingdomsArt, figure, cloud, dove, ART }; // figure などは 3しょうでも つかう
// まどわしの え（あらの・神殿の やね・高い 山）
async function tempt1() {
  G.bgmLock = true; stopBgm(.8);
  await say(['イエスさまが あらのに ひとり たって いた。', 'イエスさまは 40日の あいだ なにも たべず、\nとても おなかが すいて いた。\n（マタイ 4:2）', 'ページくん「イエスさま……！」']);
  G.c2t0 = G.t; G.c2dk = 0; G.c2win = 0;
  await cut(drawStonesArt);
  G.c2t0 = G.t;
  await say('ほしの 下で、イエスさまは しずかに\n神さまに いのって いた。');
  sfx.dark(); R.shake(.5); playBgm('boss'); G.c2dk = G.t;
  await say([
    'すると、くらい かげが イエスさまに ちかづいた。',
    'まどわしの かげ「おまえが 神の 子なら、\nこの 石が パンに なる ように 命じて みろ。」\n（マタイ 4:3）',
  ]);
  G.c2win = G.t; sfx.light();
  await say([
    'イエスさま「『人は パンだけで 生きるのでは なく、\n神さまの 口から 出る ひとつ ひとつの\nことばで 生きる』と かいて ある。」\n（マタイ 4:4）',
  ]);
  await flash(.8, .6);
  await learnVerse(V.bread);
  await say(['まどわしの かげ「……ちっ。では、こちらへ こい！」', 'かげは イエスさまを つつみこみ、\nどこかへ つれさって しまった！']);
  await endCut();
  set('c2_t1');
  // {name}への まどわし 1
  await say(['ページくん「あっ、{name}の あしもとに……\nほかほかの パンが おちて いる？」', 'ささやく こえ「おなかが すいたろう……？\nその パンを たべて しまいなよ……。\nだれも 見て いないよ……。」'], true);
  const c = await choose(['たべちゃう', '神さまの ことばを おもいだす']); hide();
  if (c === 0) {
    sfx.hurt(); R.shake(.4); G.save.hp = Math.max(1, G.save.hp - 10); R.updateStatus();
    await say(['がりっ！', 'それは パンの かたちを した 石だった！\nHPが 10 へった……。', 'ページくん「いたた……。まどわしは、よさそうに 見えて\nほんとうは わたしたちを きずつけるんだ。」']);
  } else {
    sfx.heal(); G.save.mp = R.stats().mp; R.updateStatus();
    await say(['{name}は イエスさまの ことばを おもいだした。\n「人は パンだけで 生きるのでは ない」', 'よく 見ると、それは パンの かたちを した 石だった！', '心に ちからが みなぎって、しんこうが ぜんぶ かいふくした！']);
  }
  G.bgmLock = false; playBgm('wild');
  await say('ページくん「イエスさまを おいかけよう！\n南の いわかべの せまい みちを ぬけた さきだ！」');
}
async function tempt2() {
  G.bgmLock = true; stopBgm(.8);
  await say(['イエスさまが がけの はしに たって いた。', 'ページくん「イエスさま！」']);
  G.c2t0 = G.t; G.c2dk = 0; G.c2win = 0;
  await cut(drawPinnacleArt);
  G.c2t0 = G.t;
  playBgm('boss');
  await say([
    'まどわしの かげは イエスさまを、エルサレムの\n神殿の いちばん 高い ところに たたせた。\n（マタイ 4:5）',
  ]);
  sfx.dark(); G.c2dk = G.t;
  await say([
    'まどわしの かげ「神の 子なら、ここから とびおりて みろ。\n天使たちが うけとめて くれると かいて あるだろう？」\n（マタイ 4:6）',
    'ページくん「まどわしの かげまで 聖書の ことばを つかってる……！\nでも、まちがった つかいかただ！」',
  ]);
  G.c2win = G.t; sfx.light();
  await say([
    'イエスさま「『あなたの 神で ある 主を\nためしては ならない』とも かいて ある。」\n（マタイ 4:7）',
  ]);
  await flash(.8, .6);
  await say('まどわしの かげ「……ぐぬぬ。ならば、もっと 高い ところへ！」');
  await endCut();
  set('c2_t2');
  await say(['ささやく こえ「おまえも がけから とびおりて みなよ……。\n神さまが ほんとうに いるなら、たすけて くれるはずさ……。」'], true);
  const c = await choose(['とびおりて みる', '神さまを ためしたり しない']); hide();
  if (c === 0) {
    sfx.bad(); R.shake(.3);
    await say(['{name}が がけの はしに 足を かけた とき――', 'ページくん「まって！ だめだよ、{name}！」', 'ページくん「神さまを『ためす』のは、神さまを しんじて いない\nって ことなんだ。イエスさまも そう 言って いたよ。」', '{name}は ゆっくり がけから はなれた……。']);
  } else {
    sfx.heal(); give('raisin');
    await say(['{name}は がけから はなれた。', 'ページくん「えらい！ 神さまを しんじて いるから、\nためす ひつようなんて ないんだよね。」', 'がけの そばに ほしぶどうが おちて いた！']);
  }
  G.bgmLock = false; playBgm('wild');
  await say('ページくん「かげは イエスさまを もっと 高い ところへ\nつれて いった！ あらのの いちばん 南の 山だ！」');
}
async function tempt3() {
  const f = F();
  if (f.c2_t3) return afterBoss();
  G.bgmLock = true; stopBgm(.8);
  if (!f.c2_t3seen) {
    await say(['山の いただきに、イエスさまが たって いた。']);
    G.c2rebuke = 0; G.c2t0 = G.t; G.c2dk = 0; G.c2win = 0;
    await cut(drawKingdomsArt);
    G.c2t0 = G.t;
    playBgm('boss');
    await say([
      'まどわしの かげは、せかいの すべての 国と\nその さかえを イエスさまに 見せた。\n（マタイ 4:8）',
    ]);
    sfx.dark(); G.c2dk = G.t;
    await say([
      'まどわしの かげ「もし わたしの まえに ひれふして おがむなら、\nこれを ぜんぶ おまえに やろう。」\n（マタイ 4:9）',
    ]);
    sfx.light(); await R.animate(.7, t => { G.c2rebuke = t; });
    await say([
      'イエスさま「さがれ、サタン！」',
      'イエスさま「『あなたの 神で ある 主を おがみ、\nただ 主に だけ つかえよ』と かいて ある。」\n（マタイ 4:10）',
    ]);
    G.c2win = G.t;
    sfx.light(); await flash(1.2, .9); R.shake(.8);
    await say(['まどわしの かげは イエスさまの まえから にげだした！', 'まどわしの かげ「ぐ……ぐわぁぁ……！」']);
    await endCut();
    set('c2_t3seen');
    await say(['ささやく こえ「……おい、そこの こども。」', 'ささやく こえ「おまえの まえに きんかの 山が あるだろう……？\nわたしを おがめば、ぜんぶ おまえの ものだ……。」'], true);
    const c = await choose(['すこしだけ なら……', '神さまだけを おがむ！']); hide();
    if (c === 0) await say(['{name}が きんかに 手を のばした とき、', 'きんかは くろい すなに なって くずれた。', 'ページくん「{name}、だまされちゃ だめだ！\nほんとうに たいせつなのは 神さま だけだよ！」']);
    else { sfx.heal(); await say(['{name}は 大きな こえで こたえた。\n「神さまだけを おがむ！」', 'きんかの 山は くろい すなに なって くずれた。', 'ページくん「すごい！ イエスさまと おなじ こたえだ！」']); }
  }
  sfx.roar(); R.shake(1.2);
  await say(['まどわしの かげ「おのれ……！ ならば おまえから\nのみこんで くれるわ……！」', 'ページくん「くるよ、{name}！\nイエスさまの ように『みことば』で たたかおう！」']);
  G.bgmLock = false;
  const r = await battle('c2_boss', { intro: 'まどわしの かげが おそいかかって きた！' });
  if (r !== 'win') return;
  set('c2_t3');
  sfx.light(); await flash(1.4, .8);
  await say(['まどわしの かげは はれて きえた！', 'すると、ひかりの 中から 天使たちが あらわれた。', 'そして 天使たちが きて、イエスさまに つかえた。\n（マタイ 4:11）']);
  return afterBoss();
}
async function afterBoss() {
  await say([
    'イエスさま「{name}、よく がんばったね。」',
    'イエスさま「まどわしの こえは、だれの 心にも ささやいて くる。\nでも 神さまの ことばが あれば だいじょうぶだ。」',
    'ページくん「イエスさまも、ぼくたちと おなじ ように\nまどわしに あわれたんだね……。」',
    'イエスさま「そうだよ。だから わたしは、まどわされそうな\nあなたの きもちが よく わかるんだ。」',
  ]);
  await learnVerse(V.tempt);
  await say('イエスさま「さあ、ヨルダン川へ もどろう。」', true);
  if (await choose(['いっしょに もどる', 'もうすこし あらのを しらべる']) !== 0) { hide(); return say('イエスさま「じゅんびが できたら こえを かけてね。」'); }
  hide();
  set('c2_wildDone');
  await gotoMap('jordan', 16, 13, 'right');
}

/* --- さいごの 場面：神の 小羊・アンデレと ヨハネ --- */
async function lambEvent() {
  G.bgmLock = true; stopBgm(.6);
  await wait(.4);
  playBgm('hope');
  await say([
    'イエスさまと いっしょに ヨルダン川へ もどって きた。',
    'バプテスマのヨハネは イエスさまが こられるのを 見て、\n大きな こえで 言った。',
    'バプテスマのヨハネ「見よ、世の つみを とりのぞく 神の 小羊！」\n（ヨハネ 1:29）',
  ]);
  await learnVerse(V.lamb);
  await say([
    'ページくん「『小羊』……。むかしから 小羊は、人の つみの\nかわりに 神さまに ささげられて いたんだ。」',
    'ページくん「イエスさまは、みんなの つみの かわりに なる ために\nきて くださった……って ことなのかな。」',
    'その ことばを きいて、アンデレと ヨハネが\nイエスさまの あとに ついて いった。',
    'イエスさま「なにを もとめて いるのですか？」',
    'アンデレ「ラビ（先生）、どこに とまって おられるのですか？」',
    'イエスさま「きて、見なさい。」\n（ヨハネ 1:38-39）',
  ]);
  R.joinTeam('andrew'); R.joinTeam('john'); sfx.fanfare();
  await say([
    'アンデレと ヨハネが なかまに なった！',
    'アンデレ「{name}も いっしょに いこう！ わたしたちは もう なかまだ！」',
    'ヨハネ「よろしくね、{name}！」',
    'ページくん「なかまは いっしょに たたかって くれるよ。\nきょうかいで『なかまを いれかえる』 ことも できるんだ。」',
    'アンデレ「そうだ、あにの シモンにも しらせなくちゃ！\n『わたしたちは メシア（すくいぬし）に あった』って！」\n（ヨハネ 1:41）',
  ]);
  set('c2_clear');
  G.bgmLock = false;
  await say(['ページくん「{name}、だい2しょうは これで おしまい！」', 'ページくん「つぎは ガリラヤで、イエスさまが\nもっと たくさんの なかまを よぶ おはなしだよ。ページを めくろう！」']);
  await R.chapterClear(2);
}

/* ---------- BGM（オリジナル曲） ---------- */
const tracks = {
  river: { bpm: 96, chords: 'G:6 | D:6 | Em:6 | C:6 | G:6 | Am:6 | D7:6 | G:6', harm: true, drums: 'lilt', arp: 'up', arpType: 'sine', arpVol: .03, arpLo: 62, padType: 'triangle', padVol: .014, voices: [
    { type: 'square', vol: .022, gate: .85, seq: 'B4:2 D5:1 G5:2 A5:1 | F#5:3 D5:3 | E5:2 G5:1 B5:2 A5:1 | G5:3 E5:3 | D5:2 B4:1 D5:2 G5:1 | A5:2 C6:1 B5:2 A5:1 | F#5:2 A5:1 D5:2 F#5:1 | G5:6' },
    { type: 'triangle', vol: .07, gate: .9, seq: 'G2:3 D3:3 | D2:3 A2:3 | E2:3 B2:3 | C3:3 G2:3 | G2:3 D3:3 | A2:3 E3:3 | D2:3 F#2:3 | G2:6' },
  ] },
  wild: { bpm: 80, chords: 'Dm:8 | Eb:8 | Dm:8 | C:8 | Bb:8 | A:8 | Gm:4 A:4 | Dm:8', harm: 'soft', drums: 'cave', arp: 'updown', arpType: 'sine', arpVol: .026, arpLo: 62, padLp: 800, padLo: 45, padVol: .01, voices: [
    { type: 'triangle', vol: .075, gate: .85, seq: 'D5:3 Eb5:1 D5:2 A4:2 | G4:3 Bb4:1 A4:4 | F4:2 G4:1 A4:1 D5:2 C5:2 | E4:8 | F4:3 G4:1 A4:2 Bb4:2 | C#5:4 E5:2 A4:2 | Bb4:2 A4:2 G4:2 C#5:2 | D5:8' },
    { type: 'triangle', vol: .05, gate: .9, seq: 'D3:8 | Eb3:8 | D3:8 | C3:8 | Bb2:8 | A2:8 | G2:4 A2:4 | D3:8' },
  ] },
};

/* ========== だい2しょう ========== */
R.addChapter({
  no: 2,
  rare: 'c2_rare',
  title: 'イエスさまの じゅんび ― バプテスマと あらのの 40日',
  gear: 'breast',
  start: { map: 'n2_work', x: 4, y: 4, dir: 'up' },
  maps, enemies, items, quiz, tracks,
  async intro() {
    R.setRest('n2', 6, 13);
    await say([
      '― それから 18年が たった ―',
      'ページくん「ここは ナザレの、イエスさまの 家だよ。」',
      'ページくん「イエスさまは 大人に なって、\nヨセフさんと おなじ 大工さんに なったんだ。」',
      'ページくん「しごとづくえの ところに いるのが イエスさまだ！\nはなしかけて みよう！」',
    ]);
  },
  hint(f) {
    if (!f.c2_meet) return 'イエスさまの 家の しごとづくえで、イエスさまに はなしかけよう。';
    if (!f.c2_yokeDone || !f.c2_benchDone) {
      const a = [];
      if (!f.c2_yokeDone) a.push('くびきを 村の 南西の むぎばたけの のうふさんへ とどけよう。');
      if (!f.c2_wood && !f.c2_benchMade) a.push(f.c2_axeQ ? (f.c2_axe ? 'おのを きこりの おじいさん（村の 南東）に かえそう。' : '東の ぶどうばたけで、おのを もった モヤモヤを さがそう。') : 'きこりの おじいさん（村の 南東の 木の そば）に はなしかけよう。');
      else if (!f.c2_benchMade) a.push('オリーブの 木を イエスさまに わたそう。');
      else if (!f.c2_benchDone) a.push('ながいすを 村の 北東の 会堂の ラビに とどけよう。');
      return a.join('');
    }
    if (!f.c2_depart) return 'イエスさまの 家へ もどって、イエスさまに はなしかけよう。';
    if (!f.c2_pass) return '村の 南から でて、ヨルダン川へ。せまい みちに 大きな モヤモヤが いるよ。レベルを あげて いこう。';
    if (!f.c2_john) return 'ヨルダン川の そばの バプテスマの ヨハネさんに はなしかけよう。';
    if (!f.c2_foodQ) return 'ヨハネさんの でしの アンデレさんに はなしかけよう。';
    if (!f.c2_foodDone) return '川の 東がわで いなごを 3びきと、いわの すきまの はちみつを あつめて、アンデレさんに とどけよう。北の あさせを わたれるよ。';
    if (!f.c2_t1) return '川の 東の 出口から あらのへ。あらのの 東の ほうで イエスさまを さがそう。';
    if (!f.c2_mid2) return 'あらのの 東の せまい みちの 大きな モヤモヤを たおして、南へ すすもう。';
    if (!f.c2_t2) return 'イエスさまは あらのの まん中の 西の がけの ほうに いるよ。';
    if (!f.c2_t3) return 'あらのの いちばん 南の 山の いただきへ。まどわしの かげには『みことば』が よく きくよ！';
    if (!f.c2_wildDone) return '山の いただきの イエスさまに はなしかけよう。';
    return 'ヨルダン川で、ヨハネさんの ことばを きこう。';
  },
});
})();
