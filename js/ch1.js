/* =========================================================
   だい1しょう　イエスさまの たんじょうと 子どもの ころ
   ナザレ → ベツレヘムへの みち → ベツレヘム（うまやで たんじょう）→ ひつじかいの おか（天使）
   → どうくつ（まいごの 子ひつじ）→ 東の 博士 → エジプトへ にげる（さばく・ボス）→ 12さいの イエスさまと 神殿
   聖書の ことばは 子ども向けに やさしく 言いかえ、場所を そえて います。
   ========================================================= */
(() => {
'use strict';
const R = window.RPG;
const { say, choose, learnVerse, battle, gotoMap, fadeOut, fadeIn, wait, flash, sfx, cut, endCut, shop, inn, setRest,
        setParty, give, giveGold, hasItem, takeItem, npcWalk, npcFace, heroWalk, heroFace, healFull, playBgm, stopBgm, G, P, ctx, W, H } = R;
const F = R.F;
const set = (k, v = true) => { F()[k] = v; R.writeSave(); };
const hide = () => R.hideMsg();

/* ---------- おぼえる ことば ---------- */
const V = {
  nothing: { ref: 'ルカ 1:37', text: '神さまに できない ことは\nなにひとつ ありません。' },
  jesusName: { ref: 'マタイ 1:21', text: 'その子を イエスと なづけなさい。\nこの子は じぶんの たみを\nつみから すくう からです。' },
  child: { ref: 'イザヤ 9:6', text: 'ひとりの みどりごが\nわたしたちの ために うまれる。' },
  savior: { ref: 'ルカ 2:11', text: 'きょう ダビデの 町で、\nあなたがたの ために\nすくいぬしが うまれました。' },
  star: { ref: 'マタイ 2:10', text: '博士たちは その 星を 見て、\nこのうえなく よろこんだ。' },
  grow: { ref: 'ルカ 2:52', text: 'イエスさまは ちえも ふえ、\nせも 高く なり、\n神さまと 人に 愛された。' },
  good: { ref: '創世記 50:20', text: 'あなたがたは わるい ことを たくらんだが、\n神さまは それを よい ことの ために\nかえて くださった。' },
};

/* ---------- てき（モヤモヤ） ---------- */
const enemies = {
  c1_fear:    { name: 'こわがりモヤモヤ', kind: 'fear', L: 1, col: ['#162a5a', '#3f6fc0', '#8fd4ff'] },
  c1_lazy:    { name: 'なまけモヤモヤ', kind: 'lazy', L: 2, col: ['#3a3a1a', '#8a8a3a', '#e8e8a0'], drop: { item: 'bread', p: .15 } },
  c1_anger:   { name: 'イライラモヤモヤ', kind: 'anger', L: 3, col: ['#5a1414', '#d0402a', '#ffb04a'] },
  c1_greed:   { name: 'よくばりモヤモヤ', kind: 'greed', L: 3, col: ['#4a3a10', '#b08a24', '#ffe28f'], goldMul: 1.6 },
  c1_lonely:  { name: 'さびしんぼモヤモヤ', kind: 'lonely', L: 4, col: ['#1a2a4a', '#4a6a9a', '#b0d0ff'] },
  c1_sleepy:  { name: 'ねむたいモヤモヤ', kind: 'lazy', L: 4, col: ['#2a1a3a', '#6a4a8a', '#d0b0ff'], drop: { item: 'fig', p: .12 } },
  c1_grumble: { name: 'ぶつぶつモヤモヤ', kind: 'anger', L: 5, col: ['#1e2e1e', '#5a7a4a', '#c8e8a0'], moves: [{ name: 'ぶつぶつ どくの いき', mul: .8, st: 'poison', p: .5 }], drop: { item: 'antidote', p: .15 } },
  c1_scared:  { name: 'びくびくモヤモヤ', kind: 'fear', L: 5, col: ['#2a1a4a', '#7a5ac0', '#d8c0ff'], moves: [{ name: 'こおりつく さけび', mul: .6, st: 'para', p: .35 }] },
  c1_mean:    { name: 'いじわるモヤモヤ', kind: 'mean', L: 6, col: ['#24143e', '#6a3ea7', '#d08fff'], moves: [{ name: 'いじわるな どくばり', mul: 1, st: 'poison', p: .55 }] },
  c1_envy:    { name: 'うらやみモヤモヤ', kind: 'mean', L: 7, col: ['#0e3a1a', '#2a8a3a', '#9aff8a'], moves: [{ name: 'みどりの どく', mul: .9, st: 'poison', p: .6 }] },
  c1_lie:     { name: 'うそつきモヤモヤ', kind: 'lie', L: 7, col: ['#1e1e28', '#5a5a6e', '#c0c0d8'], drop: { item: 'fish', p: .12 }, moves: [{ name: 'しびれる うそ', mul: .7, st: 'para', p: .4 }] },
  // 中ボス・ボス（form で こわい すがたに なる）
  // めずらしい きんぴか（5%で でる。すこし つよいが けいけんちが たくさん）
  c1_rare:    { name: 'きんぴかモヤモヤ', look: 'gem', rare: true, flee: .2, kind: 'greed', L: 4, hpMul: 2, atkMul: 2, defMul: 1.6, expMul: 40, goldMul: 3.5, col: ['#5a3a08', '#d0a02a', '#fff0a0'], moves: [{ name: 'まぶしい ひかり', mul: .8, st: 'para', p: .3 }], drop: { item: 'fig', p: .5 } },
  c1_block:   { name: 'とおせんぼモヤモヤ', img: 'behemoth', form: 'golem', kind: 'anger', L: 4, big: true, hpMul: 4.2, atkMul: 1.15, expMul: 2.6, goldMul: 3, col: ['#3a2614', '#7a5a34', '#ffa040'],
                moves: [{ name: 'いわおとし パンチ', mul: 1.5 }, { name: 'とおせんぼ タックル', mul: 1.3 }] },
  c1_bigfear: { name: 'こわがりの 大モヤモヤ', img: 'wingedlion', form: 'wraith', kind: 'fear', L: 6, big: true, hpMul: 4.6, atkMul: 1.12, expMul: 2.6, goldMul: 3, col: ['#0a1430', '#1e3a7a', '#9ad8ff'],
                moves: [{ name: 'つめたい つかみ', mul: 1.35 }, { name: 'こわい さけび', mul: .7, mp: 3 }, { name: 'すくみあがる めつき', mul: .5, st: 'para', p: .45 }] },
  c1_boss:    { name: 'ねたみの 大モヤモヤ', img: 'reddragon', form: 'demon', fs: .92, kind: 'mean', L: 8, big: true, hpMul: 5.6, atkMul: 1.08, expMul: 2.8, goldMul: 4, double: .22, col: ['#0a2a10', '#2a6a2e', '#b0ff7a'],
                moves: [{ name: 'ねたみの ほのお', mul: 1.5 }, { name: 'くらい ささやき', mul: .8, mp: 4 }, { name: 'みどりの どくの きば', mul: 1.1, st: 'poison', p: .55 }, { name: 'かぎづめ', mul: 1.3 }] },
};

/* ---------- だいじな もの ---------- */
const items = {
  bag: { name: 'たびびとの ふくろ', key: true, price: 0, info: 'やどばの たびびとが おとした ふくろ' },
  top: { name: 'おもちゃの こま', key: true, price: 0, info: 'ベツレヘムの 子どもの たからもの' },
  jar: { name: 'みずがめ', key: true, price: 0, info: 'おばあさんの みずがめ' },
  letter: { name: 'まごの てがみ', key: true, price: 0, info: 'ナザレの むすめが ベツレヘムの おじいさんに かいた てがみ' },
  flour: { name: 'こむぎこの ふくろ', key: true, price: 0, info: 'ベツレヘムの くらに あった こむぎこ' },
  ring: { name: 'きんの ゆびわ', key: true, price: 0, info: 'いどに おちて いた ゆびわ' },
  net: { name: 'あみ', key: true, price: 0, info: 'ナイル川の りょうしの あみ' },
};

/* ---------- せいしょクイズ（c の 1ばんめが せいかい） ---------- */
const quiz = [
  { q: 'イエスさまが\nうまれた 町は？', c: ['ベツレヘム', 'ナザレ', 'エジプト', 'ローマ'], hint: '「ダビデの 町」と よばれて いたよ。', ex: 'ヨセフと マリアは ベツレヘムへ いき、\nそこで イエスさまが うまれた。\n（ルカ 2:4-7）' },
  { q: 'うまれた イエスさまが\nねかされたのは？', c: ['かいばおけ', 'おしろの ベッド', 'ふねの 中', '木の 上'], hint: 'どうぶつの えさを いれる ところだよ。', ex: 'マリアは 赤ちゃんを 布に くるんで、\nかいばおけに ねかせた。\n（ルカ 2:7）' },
  { q: 'マリアさんに しらせを\nつたえた 天使の 名前は？', c: ['ガブリエル', 'ミカエル', 'ペテロ', 'ダビデ'], hint: '「ガ」から はじまるよ。', ex: '天使ガブリエルが ナザレの\nマリアの ところへ つかわされた。\n（ルカ 1:26-27）' },
  { q: 'ヨセフさんの\nしごとは？', c: ['大工さん', 'りょうし', '王さま', 'へいたい'], hint: '木で いろいろな ものを つくるよ。', ex: 'この 人は 大工の むすこでは ないか。\n（マタイ 13:55）' },
  { q: '天使が さいしょに イエスさまの\nたんじょうを しらせたのは？', c: ['ひつじかいたち', '王さま', '大ぜいの へいたい', '町の しょうにん'], hint: 'よる、ひつじの ばんを して いた 人たちだよ。', ex: 'ひつじかいたちが よる、ひつじの むれの\nばんを して いると、天使が あらわれた。\n（ルカ 2:8-11）' },
  { q: '東の 博士たちが\nみちしるべに したのは？', c: ['星', '月', 'ちず', '川'], hint: 'よぞらに ひかる ものだよ。', ex: 'わたしたちは 東の ほうで その かたの\n星を 見たので、おがみに きました。\n（マタイ 2:2）' },
  { q: '博士たちの\nおくりものは？', c: ['きん・にゅうこう・もつやく', 'パン・さかな・ぶどう', 'くつ・ぼうし・かばん', 'おもちゃ・本・ふく'], hint: '王さまに ささげる ような たからものだよ。', ex: 'たからの はこを あけて、\nきん・にゅうこう・もつやくを ささげた。\n（マタイ 2:11）' },
  { q: 'イエスさまの 家族が\nにげた 国は？', c: ['エジプト', 'ローマ', 'ギリシャ', 'ペルシャ'], hint: 'ピラミッドが ある 国だよ。', ex: 'ヨセフは よるの うちに 子どもと 母を つれて\nエジプトへ さった。\n（マタイ 2:14）' },
  { q: '「イエス」と いう 名前には\nどんな いみが ある？', c: ['つみから すくう かた', 'つよい へいたい', 'お金もち', '大きな 木'], hint: '天使が ヨセフさんに 教えて くれたよ。', ex: 'この子は じぶんの たみを\nつみから すくう からです。\n（マタイ 1:21）' },
  { q: '12さいの イエスさまが\nいた ところは？', c: ['神殿（神さまの 家）', '市場', '海の 上', '山の 上'], hint: '「父の 家」と 言われたよ。', ex: 'イエスさまは 神殿で 先生たちの\n中に すわって いた。\n（ルカ 2:46）' },
  { q: '天使たちの さんび\n「地には ○○が あるように」', c: ['へいわ', 'たからもの', 'ごちそう', 'ゆき'], hint: 'けんかが ない ことだよ。', ex: 'いと高き ところに 栄光が 神に、\n地には へいわが あるように。\n（ルカ 2:14）' },
  { q: '「インマヌエル」の\nいみは？', c: ['神さまが ともに いる', 'よく ねむる', 'すばやく はしる', 'ひかりの 国'], hint: '神さまが いっしょに……', ex: 'その 名は インマヌエルと よばれる。\n「神さまが わたしたちと ともに いる」と いう いみ。\n（マタイ 1:23）' },
  { q: '天使は マリアさんに\n「神さまに できない ことは○○」', c: ['なにも ない', 'たくさん ある', 'ひとつ ある', 'わからない'], hint: '神さまは なんでも おできに なるよ。', ex: '神さまに できない ことは\nなにひとつ ありません。\n（ルカ 1:37）' },
];

/* ---------- いろいろ ---------- */
const tileLooks = { w: 'いどだ。つめたい 水が はいって いる。', '~': '水が きらきら ひかって いる。', h: 'ふかふかの わらだ。', M: 'かいばおけ。どうぶつの えさを いれる はこだ。', F: 'たきびが ぱちぱち もえて いる。あたたかい。', G: '大きな はしらだ。' };
const sign = (x, y, text) => ({ id: `sign${x}_${y}`, x, y, pal: 'sign', still: true, talk: () => say(text) });
const people = (id, x, y, pal, lines, extra = {}) => Object.assign({ id, x, y, pal, talk: () => say(typeof lines === 'function' ? lines(F()) : lines) }, extra);

/* ========== マップ ========== */
const maps = {};

/* ---------- ナザレの 村 ---------- */
maps.nazareth = {
  name: 'ナザレの 村', bgm: 'village', fill: '^', houseBase: ',',
  src: [
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^TTT::TTT^^^^^^^^^^^^^^^TTT::TT^',
    '^T:::HHHH:::,,,,,,,,,,::HHHHH:T^',
    '^T:::HHHH::,,cccccccc,,:HHHHH:T^',
    '^T:::HDHH,,,,cccwcccc,,,HHDHH:T^',
    '^T:::,,,,,,,,cccccccc,,,,,,,,:T^',
    '^T::OO,,:::,,cccccccc,,::::,,:T^',
    '^T:HHH,:::,,,,,,,,,,,,,::HHHH:T^',
    '^T:HHH,:::,HHHH,,HHHH,,::HHHH:T^',
    '^T:HDH,:::,HHHH,,HHHH,,::HIDH:T^',
    '^T:,,,,,,,,HVDH,,HYDH,,,,,,,,:T^',
    '^T:,:KJK:,,,,,,,,,,,,,,,::::,:T^',
    '^T:,:QEQ:,,::::::::::,,,::::,:T^',
    '^T:,,,,,,,,::TT::::::,,,,,,,,:T^',
    '^T::::,,:::HHH:::::::HHH::,,::T^',
    '^T::::,,:::HDH::,,:::HDH::,,::T^',
    '^T::::,,,,,,,,,,,,,,,,,,,,,,::T^',
    '^T:xxx,xxxx:::,,:::xxxxx,xxxx:T^',
    '^T:yyyyyyyy:::,,:::,,,,,,,,,,:T^',
    '^T:yyyyyyyy:::,,:::vvvv,vvvvv:T^',
    '^T:yyyyyyyy:::,,:::,,,,,,,,,,:T^',
    '^T:yyyyyyyy:::,,:::vvvv,vvvvv:T^',
    '^T:xxxxxxxx:::,,:::xxxxxxxxxx:T^',
    '^TT::::::::::,,,,::::::::::::TT^',
    '^^TTTT::::::::,,::::::::TTTT^^^^',
    '^^^^^^^^^^^^^^,,^^^^^^^^^^^^^^^^',
  ],
  tileLooks: Object.assign({}, tileLooks, { y: 'むぎが みのって いる。', v: 'ぶどうの つるだ。むらさきの みが なって いる。', O: 'みずがめが ならんで いる。' }),
  looks: [{ x: 16, y: 4, run: wellNaz }],
  warps: [
    { x: 14, y: 25, to: 'road', tx: 13, ty: 1, dir: 'down', when: f => f.c1_mary, deny: denyNazExit },
    { x: 15, y: 25, to: 'road', tx: 14, ty: 1, dir: 'down', when: f => f.c1_mary, deny: denyNazExit },
    { x: 6, y: 4, to: 'jhouse', tx: 5, ty: 5, dir: 'up' },
    { x: 6, y: 12, to: 'church' },
  ],
  chests: [{ x: 10, y: 21, id: 'c1_n1', item: 'bread', n: 2 }, { x: 19, y: 20, id: 'c1_n2', item: 'fig' }],
  npcs: [
    { id: 'granny', x: 7, y: 10, pal: 'woman2', talk: granny },
    people('elder', 9, 13, 'old', f => f.c1_clear
      ? ['おじいさん「イエスや、大きく なったのう。」']
      : ['おじいさん「むかし 神さまは 預言者ミカに こう 言われた。」', 'おじいさん「『ベツレヘムよ、おまえの 中から イスラエルを おさめる 者が でる』……」\n（ミカ 5:2）', 'おじいさん「やくそくの すくいぬしは、いつ こられるのかのう。」']),
    people('kid', 17, 6, 'kid', f => f.c1_census
      ? ['こども「みんな じぶんの ふるさとに いって、名前を かかなきゃ いけないんだって。」', 'こども「みなみの みちには モヤモヤが でるよ。草むらに 気を つけて！」']
      : ['こども「マリアおねえさんは ヨセフさんと けっこん するんだよ。」', 'こども「ヨセフさんの 家は 北の 西がわ だよ！」'], { wander: 1 }),
    people('kid2', 20, 16, 'crowd', ['「草むらに はいると『モヤモヤ』が でるんだ。」', '「モヤモヤは 心の 中の よくない 気もち。\nたおすと はれて きえるんだって！」', '「どくの わざを つかう モヤモヤも いるって。\nどくに なったら きょうかいへ いくんだよ。」'], { wander: 1 }),
    people('innSignTalk', 24, 10, 'signInn', ['かんばん「INN ― やどや。つかれたら ここで やすもう」'], { still: true }),
    people('shopSignTalk', 10, 11, 'signShop', ['かんばん「どうぐや ― パン・いちじく・ぶき・ふく」'], { still: true }),
    { id: 'crier', x: 16, y: 7, pal: 'soldier', when: f => f.c1_mary && !f.c1_depart, talk: () => say(['やくにん「ローマの こうてい アウグストゥスの めいれいだ！」', 'やくにん「みんな じぶんの ふるさとの 町へ いって、\n名前を とうろく しなさい！」\n（ルカ 2:1-3）']) },
    sign(13, 24, 'かんばん「↓ みなみ：ベツレヘムへの みち」'),
    sign(12, 2, 'かんばん「ナザレの 村へ ようこそ！\n← ヨセフの 大工こうぼう　→ かいどう（神さまの おはなしを きく ところ）」'),
    // サブイベント
    { id: 'letterGirl', x: 21, y: 5, pal: 'woman', talk: letterGirl },
    { id: 'henLady', x: 24, y: 16, pal: 'woman', talk: henLady },
    { id: 'hen1', x: 9, y: 6, pal: 'hen', wander: 1, when: f => f.c1_henQ && !f.c1_hen1, talk: () => catchHen(1) },
    { id: 'hen2', x: 28, y: 12, pal: 'hen', wander: 1, when: f => f.c1_henQ && !f.c1_hen2, talk: () => catchHen(2) },
    { id: 'hen3', x: 5, y: 19, pal: 'hen', wander: 1, when: f => f.c1_henQ && !f.c1_hen3, talk: () => catchHen(3) },
    { id: 'seeker', x: 10, y: 16, pal: 'kid', talk: seeker },
    { id: 'hide1', x: 2, y: 6, pal: 'crowd2', when: f => f.c1_hideQ && !f.c1_hide1, talk: () => foundKid(1) },
    { id: 'hide2', x: 29, y: 3, pal: 'kid', when: f => f.c1_hideQ && !f.c1_hide2, talk: () => foundKid(2) },
    { id: 'hide3', x: 29, y: 21, pal: 'crowd', when: f => f.c1_hideQ && !f.c1_hide3, talk: () => foundKid(3) },
    { id: 'farmer', x: 22, y: 18, pal: 'trav', talk: farmer },
    { id: 'vineMoya', x: 27, y: 20, pal: 'moya-c1_lazy', when: f => f.c1_vineQ && !f.c1_vine, talk: vineBattle },
    // クリアの あと
    people('jkid', 8, 5, 'jesusKid', ['イエスさま「{name}、いっしょに さがして くれて ありがとう。」', 'イエスさま「わたしは 神さまの ことを もっと 知りたいんだ。」'], { when: f => f.c1_clear }),
    people('maryN', 9, 5, 'mary', ['マリア「イエスは 大工の しごとも よく てつだって くれるのよ。」'], { when: f => f.c1_clear }),
    people('josephN', 10, 5, 'joseph', ['ヨセフ「つぎの おはなしは、ページくんが ページを めくる まで まっていて おくれ。」'], { when: f => f.c1_clear }),
  ],
  async onEnter() {
    if (F().c1_mary && !F().c1_census) await censusEvent();
  },
};
// ナザレの たてものの 中
maps.nazareth.warps.push(
  R.door(27, 9, 'naz_inn', 'inn'), R.door(13, 10, 'naz_shop', 'shop'), R.door(19, 10, 'naz_bakery', 'shop'),
  R.door(26, 4, 'naz_hall', 'hall'), R.door(4, 9, 'naz_granny'), R.door(12, 15, 'naz_homeA'), R.door(22, 15, 'naz_homeB'),
);
maps.naz_inn = R.makeRoom('inn', { id: 'naz_inn', name: 'ナザレの やどや', ret: { map: 'nazareth', x: 27, y: 10 }, keeper: { pal: 'woman', talk: innLady },
  npcs: [people('innGuest', 7, 3, 'trav', ['たびびと「ここの おかみさんは やさしくて、\nお金を とらないんだよ。」', 'たびびと「つかれたら えんりょ しないで やすむと いい。」'], { wander: 1 })] });
maps.naz_shop = R.makeRoom('shop', { id: 'naz_shop', name: 'ナザレの どうぐや', ret: { map: 'nazareth', x: 13, y: 11 },
  keeper: { pal: 'merchant', talk: () => shop(['bread', 'fig', 'antidote', 'bookmark', 'staff1', 'cloak1'], { greet: 'どうぐや「たびの じゅんびは ここで！\nどくけしそうも あるよ。」' }) },
  npcs: [people('shopKid', 7, 5, 'kid', ['こども「おとうさんの おみせだよ！」', 'こども「『どうぐ』は メニューから つかえるんだって。」'], { wander: 1 })] });
maps.naz_bakery = R.makeRoom('shop', { id: 'naz_bakery', name: 'ナザレの パンや', ret: { map: 'nazareth', x: 19, y: 11 },
  keeper: { pal: 'baker', talk: () => shop(['bread', 'fig'], { greet: 'パンやさん「やきたての パンだよ！」' }) } });
maps.naz_hall = R.makeRoom('hall', { id: 'naz_hall', name: 'ナザレの かいどう', bgm: 'temple', ret: { map: 'nazareth', x: 26, y: 5 },
  keeper: { pal: 'teacher', talk: rabbi }, tileLooks: { X: 'せいしょの まきものが おいて ある。', B: 'まきものが たくさん ならんで いる。' },
  npcs: [people('hallMan', 2, 5, 'crowd', ['「ここは かいどう。あんそく日に みんなで あつまって、\n神さまの ことばを よむんだ。」', '「いつか この 村の だれかが、ここで\nすごい おはなしを するかも しれないね。」\n（ルカ 4:16）'], { dir: 'up' })] });
maps.naz_granny = R.makeRoom('home', { id: 'naz_granny', name: 'おばあさんの 家', ret: { map: 'nazareth', x: 4, y: 10 },
  chests: [{ x: 7, y: 2, id: 'c1_ng', item: 'bread' }],
  npcs: [people('grandpaN', 2, 2, 'old', f => f.c1_waterDone ? ['おじいさん「ばあさんの 水を ありがとうな。」'] : ['おじいさん「ばあさんは こしが わるくてのう。\nいどまで いくのが たいへんなんじゃ。」'], { dir: 'down' })] });
maps.naz_homeA = R.makeRoom('home', { id: 'naz_homeA', name: 'こどもの 家', ret: { map: 'nazareth', x: 12, y: 16 },
  chests: [{ x: 1, y: 4, id: 'c1_na', gold: 15 }],
  npcs: [people('momA', 5, 2, 'woman2', f => f.c1_hideDone ? ['おかあさん「あそんで くれて ありがとう。\nあの子、とっても よろこんで いたわ。」'] : ['おかあさん「うちの 子は かくれんぼが 大すき。\nみんな 村の すみっこに かくれるのよ。」'], { wander: 1 })] });
maps.naz_homeB = R.makeRoom('home', { id: 'naz_homeB', name: 'にわとりの 家', ret: { map: 'nazareth', x: 22, y: 16 },
  chests: [{ x: 7, y: 4, id: 'c1_nb', item: 'fig' }],
  npcs: [people('manB', 5, 3, 'trav', ['おじさん「にわとりの たまごを うって くらして いるんだ。」', 'おじさん「にわとりは すぐ にげだすから たいへんさ。」'], { wander: 1 })] });

async function denyNazExit() { await say('ページくん「まずは マリアさんの 家に いって みよう！\n北の 西がわの 家だよ。」'); }
async function innLady() {
  await say(F().c1_depart ? 'やどの おばさん「おかえり！ ベツレヘムまで 気を つけてね。」' : 'やどの おばさん「INNへ ようこそ！ たびの 子だね。」');
  await inn(0, { text: 'やどの おばさん「やすんで いくかい？ お金は いらないよ。」' });
}
async function granny() {
  const f = F();
  if (f.c1_waterDone) return say('おばあさん「水を ありがとうね。たすかったよ。」');
  if (f.c1_water) {
    takeItem('jar'); set('c1_waterDone'); sfx.item(); give('fig', 2);
    return say(['おばあさん「まあ、水を くんで きて くれたのかい！」', 'おばあさん「ありがとう。おれいに いちじくを あげよう。」', 'いちじくを 2こ もらった！\n（たたかいで つかうと しんこうが かいふくする）', 'ページくん「こまって いる 人を たすけると、うれしいね！」']);
  }
  if (f.c1_waterQ) return say('おばあさん「村の まんなかの 井戸で、水を くんで きて おくれ。」');
  await say(['おばあさん「やれやれ、こしが いたくて……」', 'おばあさん「村の まんなかの 井戸まで、水を くみに いけないんだよ。」'], true);
  const c = await choose(['ぼくが いくよ！', 'ごめんね']); hide();
  if (c === 0) { give('jar'); set('c1_waterQ'); await say(['おばあさん「やさしい 子だねえ。この みずがめを もって いって おくれ。」', 'みずがめを うけとった！']); }
  else await say('おばあさん「いいんだよ。」');
}
async function wellNaz() {
  if (F().c1_waterQ && !F().c1_water) { sfx.heal(); set('c1_water'); return say(['{name}は 井戸から 水を くんだ。', 'みずがめが 水で いっぱいに なった！\nおばあさんの ところへ もって いこう。']); }
  return say(tileLooks.w);
}
async function censusEvent() {
  set('c1_census');
  sfx.encounter();
  await say(['村の ひろばで、やくにんが 大きな こえで さけんで いる。', 'やくにん「ローマの こうてい アウグストゥスの めいれいだ！」', 'やくにん「みんな じぶんの ふるさとの 町へ いって、\n名前を とうろく しなさい！」\n（ルカ 2:1-3）', 'ページくん「ヨセフさんの ふるさとは ベツレヘム……。\nヨセフさんに はなしを きいて みよう！」']);
}
/* ---- ナザレの サブイベント ---- */
// てがみを とどける（ベツレヘムの おじいさんへ）
async function letterGirl() {
  const f = F();
  if (f.c1_letterDone) return say('むすめ「おじいちゃんに てがみ、とどけて くれたのね！\nほんとうに ありがとう！」');
  if (f.c1_letterQ) return say('むすめ「おじいちゃんは ベツレヘムの 東がわの 家に すんで いるの。\nてがみを よろしくね！」');
  await say(['むすめ「わたしの おじいちゃんは、ベツレヘムに すんで いるの。」', 'むすめ「とおくて、ずっと あえて いないの……。\nてがみを かいたんだけど、とどける 人が いなくて。」'], true);
  const c = await choose(['とどけて あげる！', 'ごめんね']); hide();
  if (c !== 0) return say('むすめ「そうよね……。もし ベツレヘムへ いく ことが あったら、おねがいね。」');
  give('letter'); set('c1_letterQ'); sfx.item();
  await say(['むすめ「ほんとう！？ ありがとう！」', 'まごの てがみを うけとった！', 'ページくん「ベツレヘムへ いったら、おじいさんを さがそう！」']);
}
// にげた にわとり
async function henLady() {
  const f = F(), n = [1, 2, 3].filter(i => f['c1_hen' + i]).length;
  if (f.c1_henDone) return say('おばさん「にわとりたち、げんきに たまごを うんで いるわ。ありがとう！」');
  if (f.c1_henQ && n >= 3) {
    set('c1_henDone'); giveGold(30); give('bread', 2); sfx.coin();
    return say(['おばさん「まあ！ 3わとも つかまえて くれたの！」', 'おばさん「おれいに 30デナリと、たまごの パンを あげるわ。」', '30デナリと パンを 2こ もらった！']);
  }
  if (f.c1_henQ) return say(`おばさん「にわとりは あと ${3 - n}わ。\n村の あちこちに いるはずよ。」`);
  set('c1_henQ');
  await say(['おばさん「たいへん！ とりごやの とびらが あいて、\nにわとりが 3わ にげちゃったの！」', 'おばさん「村の どこかに いるはず……。\nみつけたら はなしかけて つかまえて くれる？」', 'ページくん「にわとり さがし だね！ 村じゅうを さがそう！」']);
}
async function catchHen(i) {
  set('c1_hen' + i); sfx.item();
  const n = [1, 2, 3].filter(k => F()['c1_hen' + k]).length;
  await say(['にわとり「コケッ！ コケーッ！」', `{name}は にわとりを つかまえた！（${n}/3）`, n >= 3 ? 'ページくん「3わ ぜんぶ つかまえた！ おばさんに しらせよう！」' : 'ページくん「のこりも さがそう！」']);
}
// かくれんぼ
async function seeker() {
  const f = F(), n = [1, 2, 3].filter(i => f['c1_hide' + i]).length;
  if (f.c1_hideDone) return say('こども「また いっしょに あそぼうね！」');
  if (f.c1_hideQ && n >= 3) {
    set('c1_hideDone'); give('fish'); giveGold(15); sfx.coin();
    return say(['こども「すごい！ みんな みつけちゃった！」', 'こども「これ、ぼくの たからもの。あげる！」', 'やきざかなと 15デナリを もらった！']);
  }
  if (f.c1_hideQ) return say(`こども「あと ${3 - n}人 かくれてるよ。\n村の すみっこを さがしてね！」`);
  await say(['こども「ねえねえ、かくれんぼ しよう！」', 'こども「ともだちが 3人、村の すみっこに かくれてるの。\nみつけて くれる？」'], true);
  const c = await choose(['いいよ！', 'あとでね']); hide();
  if (c !== 0) return say('こども「ちぇっ。また こんどね。」');
  set('c1_hideQ'); await say(['こども「やったー！ もう いいよー！」', 'ページくん「村の すみっこ……。北の すみや、はたけの はしっこ かな？」']);
}
async function foundKid(i) {
  set('c1_hide' + i); sfx.ok();
  const n = [1, 2, 3].filter(k => F()['c1_hide' + k]).length;
  await say([['', 'こども「あーあ、みつかっちゃった！」', 'こども「えへへ、ここ いい ばしょだと おもったのに。」', 'こども「わっ！ よく わかったね！」'][i], `みつけた！（${n}/3）`]);
}
// ぶどうばたけの なまけモヤモヤ
async function farmer() {
  const f = F();
  if (f.c1_vine) return say('ぶどうの おじさん「モヤモヤが いなくなって、ぶどうが よく みのって いるよ。ありがとう！」');
  if (f.c1_vineQ) return say('ぶどうの おじさん「ぶどうばたけの おくに、なまけモヤモヤが すわりこんで いるんだ。」');
  set('c1_vineQ');
  await say(['ぶどうの おじさん「こまった こまった。」', 'ぶどうの おじさん「ぶどうばたけに なまけモヤモヤが すみついて、\nだれも しごとを する 気に ならないんだ。」', 'ぶどうの おじさん「おいはらって くれたら、ほしぶどうを あげるよ。」', 'ページくん「ぶどうばたけの おくだね。たたかう じゅんびを してから いこう！」']);
}
async function vineBattle() {
  await say('なまけモヤモヤが ぶどうの したで ごろごろ して いる。');
  const r = await battle('c1_lazy', { intro: 'なまけモヤモヤが おきあがった！' });
  if (r !== 'win') return;
  set('c1_vine'); give('raisin', 2); sfx.item();
  await say(['ぶどうの おじさん「やった！ ありがとう！」', 'ぶどうの おじさん「やくそくの ほしぶどうだよ。」', 'ほしぶどうを 2こ もらった！\n（しんこうが 40 かいふく する）']);
}
// かいどうの 先生の クイズ
async function rabbi() {
  const f = F();
  await say('先生「ようこそ、かいどうへ。\nここでは 神さまの ことばを まなぶのだよ。」');
  if (f.c1_rabbi) return say('先生「よく まなんだね。神さまの ことばは、いのちの パンだよ。」');
  await say('先生「わたしの しつもんに 3つ こたえられたら、\nごほうびを あげよう。ためして みるかね？」', true);
  const c = await choose(['ちょうせん する！', 'また こんど']); hide();
  if (c !== 0) return say('先生「いつでも おいで。」');
  const qs = [
    { q: '神さまが さいしょに\nつくった ものは？', c: ['ひかり', 'くだもの', 'さかな', '人'], ex: '神さまは「ひかりよ あれ」と 言われた。\n（創世記 1:3）' },
    { q: 'おおきな はこぶねを\nつくった 人は？', c: ['ノア', 'モーセ', 'ダビデ', 'ヨナ'], ex: 'ノアは 神さまの ことばに したがって\nはこぶねを つくった。（創世記 6章）' },
    { q: 'ダビデが たおした\nおおきな へいたいの 名前は？', c: ['ゴリアテ', 'サウル', 'ファラオ', 'ネブカドネザル'], ex: 'ダビデは 石ころ 1つで\nゴリアテに かった。（サムエル記上 17章）' },
  ];
  let ok = 0;
  for (const q of qs) {
    const ch = R.shuffle(q.c.map((t, i) => ({ t, ok: i === 0 })));
    const i = await choose(ch.map(x => x.t), { title: q.q, cls: 'wide grid2' });
    if (ch[i].ok) { ok++; sfx.good(); await say(['先生「せいかい！」', q.ex]); } else { sfx.bad(); await say([`先生「ざんねん。こたえは『${q.c[0]}』だよ。」`, q.ex]); }
  }
  if (ok < 3) return say(`先生「${ok}もん せいかい。よく がんばったね。\nまた ちょうせん しにおいで。」`);
  set('c1_rabbi'); give('raisin'); give('honey'); sfx.fanfare();
  await say(['先生「すばらしい！ ぜんもん せいかいだ！」', '先生「ごほうびに ほしぶどうと はちみつを あげよう。」', 'ほしぶどうと はちみつを もらった！']);
}
/* ---------- ヨセフと マリアの 家 ---------- */
maps.jhouse = {
  name: 'ヨセフの 家', bgm: 'village', ground: 'f',
  src: [
    '###########',
    '#fffffffff#',
    '#fXXffffff#',
    '#fffffffff#',
    '#fffffffff#',
    '#fffffffff#',
    '#####o#####',
  ],
  tileLooks: { X: 'ヨセフさんの しごとづくえ。つくりかけの いすが ある。' },
  chests: [{ x: 9, y: 1, id: 'c1_jh', item: 'bread', n: 2 }],
  warps: [{ x: 5, y: 6, to: 'nazareth', tx: 6, ty: 5, dir: 'down' }],
  npcs: [
    { id: 'joseph', x: 2, y: 3, pal: 'joseph', dir: 'up', when: f => !f.c1_depart, talk: talkJoseph },
    { id: 'mary', x: 7, y: 2, pal: 'mary', when: f => !f.c1_depart, talk: talkMary },
  ],
};
async function talkMary() {
  const f = F();
  if (!f.c1_mary) return maryStory();
  if (!f.c1_donkey) return say(['マリア「ベツレヘムまでは とおいけれど、\n神さまが いっしょだから だいじょうぶ。」']);
  return say('マリア「{name}、ろばを つれて きて くれて ありがとう。」');
}
async function maryStory() {
  await say([
    'マリア「あら、たびの 子ね。わたしは マリア。」',
    'マリア「ふしぎな はなしを きいて くれる？」',
    'マリア「ある日、神さまの 天使ガブリエルが わたしの ところに きたの。」\n（ルカ 1:26-27）',
  ]);
  sfx.light(); await flash(1.2, .7);
  await say([
    '天使「おめでとう、マリア。主が あなたと ともに おられます。」',
    '天使「あなたは 男の子を うみます。その子を イエスと なづけなさい。\nその子は 神さまの 子と よばれます。」\n（ルカ 1:28-35）',
    'マリア「わたしは びっくりして『どうして そんな ことが？』って きいたの。」',
    '天使「神さまに できない ことは なにひとつ ありません。」',
    'マリア「だから わたしは こたえたの。\n『わたしは 主の はしため。おことば どおりに なりますように』って。」\n（ルカ 1:38）',
  ]);
  await learnVerse(V.nothing);
  await say(['ヨセフ「わたしも ゆめで 天使に 言われたんだよ。」', 'ヨセフ「『マリアを つまに むかえなさい。その子を イエスと なづけなさい』と。」']);
  await learnVerse(V.jesusName);
  set('c1_mary');
  await say(['ページくん「すごい！ やくそくの すくいぬしが、もうすぐ うまれるんだ！」', '……そのとき、外が さわがしく なった。']);
}
async function talkJoseph() {
  const f = F();
  if (!f.c1_mary) return say(['ヨセフ「わたしは 大工の ヨセフ。」', 'ヨセフ「マリアの はなしを きいて あげて くれるかい？」']);
  if (!f.c1_census) return say('ヨセフ「外が さわがしいね。なにか あったのかな？」');
  if (!f.c1_donkeyQ) {
    set('c1_donkeyQ');
    return say([
      'ヨセフ「とうろくの めいれいか……。わたしは ダビデ王の 家の 子孫だから、\nふるさとの ベツレヘムへ いかなければ ならない。」\n（ルカ 2:4）',
      'ヨセフ「マリアは もうすぐ 赤ちゃんが うまれる。\nろばに のせて あげたいのだが……」',
      'ヨセフ「こまった ことに、うちの ろばが 村の 外へ にげて しまったんだ。」',
      'ヨセフ「{name}、ろばを さがして きて くれないか？\nみなみの みちの 北の ほうで 見た 人が いるそうだ。」',
      'ページくん「まかせて！ さがしに いこう！」',
    ]);
  }
  if (!f.c1_donkey) return say('ヨセフ「ろばは みなみの みちの 北がわで 見かけたそうだ。たのんだよ。」');
  // しゅっぱつ
  await say([
    'ヨセフ「ろばを つれて きて くれたのか！ ありがとう、{name}。」',
    'マリア「これで ベツレヘムまで いけるわ。」',
    'ヨセフ「{name}も いっしょに きて くれるかい？\nみちには モヤモヤが でるから、たよりに しているよ。」',
    'ページくん「もちろん！ ベツレヘムへ しゅっぱつだ！」',
  ]);
  setParty(['mary', 'joseph', 'donkey']);
  set('c1_depart');
  sfx.fanfare();
  await say(['マリアと ヨセフが なかまに なった！', 'ページくん「ベツレヘムは みなみの みちを ずっと すすんだ さきだよ。\nとちゅうに やすめる ところも あるよ。」']);
}

/* ---------- ベツレヘムへの みち ---------- */
maps.road = {
  name: 'ベツレヘムへの みち', bgm: 'field', bbg: 'field', houseBase: 's',
  src: [
    '^^^^^^^^^^^^^,,^^^^^^^^^^^^^',
    '^^TT.....T...,,....TT..TT^^^',
    '^T.......T...,,.........T.^^',
    '^T..TT.......,,....TT......^',
    '^...TT.......,,....TT......^',
    '^............,,............^',
    '^..T.........,,.........T..^',
    '^.....r......,,......r.....^',
    '^TT..........,,..........TT^',
    '^T...T.......,,......T....T^',
    '^....T.......,,,,,,,......^^',
    '^............,,....,......^^',
    '^TT..........,,....,...TT..^',
    '^T...........,,....,....T..^',
    '^^......HHHss,,ssss,HHHH..^^',
    '^^.....sHHHss,,sssssHHHHs.^^',
    '^T....ssIDHss,,sssssHVDHssT^',
    '^T....ssssssw,,ssssssssss.T^',
    '^T.....ssssss,,sssssssss..T^',
    '^^......sssss,,ssssss.....^^',
    '^^...........,,...........^^',
    '^....TT......,,......TT....^',
    '^....TT......,,......TT....^',
    '^^^..........,,..........^^^',
    '^^^^^^.......,,.......^^^^^^',
    '^^^^^^^^^^...,,...^^^^^^^^^^',
    '^^^^^^^^^^^^^,^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^,^^^^^^^^^^^^^^',
    '^^^^^^^^^^...,,...^^^^^^^^^^',
    '^^^^^........,,........^^^^^',
    '^^T..........,,..........T^^',
    '^T...T.......,,.......T...T^',
    '^T...........,,...........T^',
    '^TT..........,,..........TT^',
    '^^^TT........,,........TT^^^',
    '^^^^^^^^^^^^^,,^^^^^^^^^^^^^',
  ],
  tileLooks,
  enc: { rate: 1 / 13, list: ['c1_fear', 'c1_fear', 'c1_lazy'], zones: [{ x: 0, y: 19, w: 28, h: 17, list: ['c1_lazy', 'c1_anger', 'c1_greed'] }] },
  warps: [
    { x: 13, y: 0, to: 'nazareth', tx: 14, ty: 24, dir: 'up' },
    { x: 14, y: 0, to: 'nazareth', tx: 15, ty: 24, dir: 'up' },
    { x: 13, y: 35, to: 'bethlehem', tx: 16, ty: 1, dir: 'down' },
    { x: 14, y: 35, to: 'bethlehem', tx: 17, ty: 1, dir: 'down' },
  ],
  chests: [
    { x: 1, y: 5, id: 'c1_r1', item: 'bread', n: 3 },
    { x: 25, y: 12, id: 'c1_bag', item: 'bag' },
    { x: 26, y: 21, id: 'c1_r2', item: 'fig' },
    { x: 2, y: 32, id: 'c1_r3', gold: 30 },
  ],
  npcs: [
    { id: 'donkey', x: 22, y: 5, pal: 'donkey', wander: 1, when: f => f.c1_donkeyQ && !f.c1_donkey, talk: catchDonkey },
    sign(15, 1, 'かんばん「↑ ナザレ　↓ ベツレヘム」'),
    sign(15, 25, 'かんばん「この さき せまい やまみち」'),
    { id: 'travR', x: 11, y: 18, pal: 'trav', talk: travBag },
    people('innSignR', 10, 18, 'signInn', ['かんばん「INN ― たびびとの やど。ひとばん 6デナリ」'], { still: true }),
    people('womanR', 17, 18, 'woman', f => f.c1_depart ? ['「あなたたちも とうろくに いくの？\nどこも 人で いっぱいよ。」'] : ['「ここは たびびとの やどばよ。」', '「みなみの やまみちは せまくて あぶないの。」'], { wander: 1 }),
    people('kidR', 7, 19, 'kid', ['こども「おとうさんが『いのると しんこうが いる』って。」', 'こども「しんこうが なくなったら、いちじくを たべると いいんだって！」'], { wander: 1 }),
    { id: 'passGuard', x: 13, y: 26, pal: 'guard', when: f => !f.c1_depart, talk: () => say(['みはり「この さきは モヤモヤが でて あぶない。」', 'みはり「ひとりでは とおせないよ。」']) },
    { id: 'passBoss', x: 13, y: 26, pal: 'moya-c1_block', when: f => f.c1_depart && !f.c1_pass, talk: passBoss },
  ],
};
maps.road.warps.push(R.door(9, 16, 'road_inn', 'inn'), R.door(22, 16, 'road_shop', 'shop'));
maps.road_inn = R.makeRoom('inn', { id: 'road_inn', name: 'やどばの やどや', ret: { map: 'road', x: 9, y: 17 },
  keeper: { pal: 'inn', talk: () => inn(6, { text: 'やどやの 主人「INNへ ようこそ。\nひとばん 6デナリで やすめるよ。」' }) },
  npcs: [people('roadGuest', 7, 3, 'crowd2', f => f.c1_depart ? ['たびびと「わたしも とうろくに いく ところ。\nベツレヘムは 人で いっぱいらしいよ。」'] : ['たびびと「この さきの やまみちには、\n大きな モヤモヤが いるって うわさだ。」'], { wander: 1 })] });
maps.road_shop = R.makeRoom('shop', { id: 'road_shop', name: 'やどばの どうぐや', ret: { map: 'road', x: 22, y: 17 },
  keeper: { pal: 'merchant', talk: () => shop(['bread', 'fish', 'fig', 'antidote', 'bookmark', 'staff1', 'cloak1'], { greet: 'しょうにん「たびの おともに どうだい？」' }) } });
async function catchDonkey() {
  await say(['ろばが いた！ でも……', '草むらから モヤモヤが とびだして きた！']);
  const r = await battle('c1_lazy', { intro: 'なまけモヤモヤが ろばの まえに すわりこんで いる！' });
  if (r !== 'win') return;
  set('c1_donkey'); setParty(['donkey']); sfx.good();
  await say(['ろば「ヒヒーン！」', 'ろばが {name}に ついて きた！', 'ページくん「ヨセフさんの 家へ つれて かえろう！」']);
}
async function travBag() {
  const f = F();
  if (f.c1_bagDone) return say('たびびと「ふくろを ありがとう。たびの ぶじを いのって いるよ。」');
  if (hasItem('bag')) {
    takeItem('bag'); set('c1_bagDone'); giveGold(60); sfx.coin();
    return say(['たびびと「あっ、それは わたしの ふくろ！」', 'たびびと「ありがとう！ おれいに これを。」', '60 デナリ もらった！']);
  }
  await say(['たびびと「こまったなあ。ふくろを おとして しまったんだ。」', 'たびびと「北の 東がわ、木の あたりで やすんだ ときかな……」']);
}
async function passBoss() {
  await say(['大きな モヤモヤが せまい みちを ふさいで いる！', 'マリア「どうしましょう……」', 'ページくん「{name}、いのって たちむかおう！」']);
  const r = await battle('c1_block');
  if (r !== 'win') return;
  set('c1_pass');
  await say(['とおせんぼモヤモヤは はれて きえた！', 'ヨセフ「ありがとう、{name}。みちが ひらけたね。」']);
}

/* ---------- ベツレヘム ---------- */
const bethDark = f => (f.c1_visit && !f.c1_magi) ? .5 : (f.c1_flee && !f.c1_boss) ? .6 : 0;
maps.bethlehem = {
  name: 'ベツレヘム', bgm: f => bethDark(f) ? 'night' : 'town', houseBase: 'c', fill: '^',
  dark: bethDark,
  src: [
    '^^^^^^^^^^^^^^^^,,^^^^^^^^^^^^^^^^',
    '^WWWWWWWWWWWWWWW,,WWWWWWWWWWWWWWW^',
    '^WcHHHHccHHHHccccccccHHHHccHHHHcW^',
    '^WcHHHHccHHHHccccccccHHHHccHHHHcW^',
    '^WcHIDHccHVDHccccccccHYDHccHIDHcW^',
    '^WccccccccccccccccccccccccccccccW^',
    '^WcOOccccccccccccccccccccccccOOcW^',
    '^WcHHHHccccccccccccccccccccKJKccW^',
    '^WcHHHHccccccccccccccccccccQEQccW^',
    '^WcHIDHcccccccccwcccccccccccccccW^',
    '^WccccccccccccccccccccccccccccccW^',
    '^WcHHHcccHHHccccccccccHHHcccccccW^',
    '^WcHHHcccHHHccccccccccHHHccccccc,,',
    '^WcHDHcccHDHccccccccccHDHcccccccW^',
    '^WccccccccccccccccccccccccccccccW^',
    '^WccccccccccccccccccccccccccHHHcW^',
    '^WcxxxxxxxxxxccccHHHccccccccHDHcW^',
    '^WcxyyyyyyyyxccccHDHccccccccccccW^',
    '^WcxyyyyyyyyxcccccccccccccccccccW^',
    '^WcxyyyyyyyyxcccccccccccHHHHccccW^',
    '^WcxyyyyyyyyxcccccccccccHHHHccccW^',
    '^Wcxxxx,xxxxxcccccccccccHHDHccccW^',
    '^WccccccccccccccccccccccccccccccW^',
    '^WccccccccccccccccccccccccccccccW^',
    '^WWWWWWWWWWWWWWW,,WWWWWWWWWWWWWWW^',
    '^^^^^^^^^^^^^^^^,,^^^^^^^^^^^^^^^^',
  ],
  tileLooks: Object.assign({}, tileLooks, { y: 'むぎが みのって いる。ボアズの はたけ だ。', O: 'みずがめが ならんで いる。' }),
  looks: [{ x: 16, y: 9, run: wellBeth }],
  drawSky(c) {
    if (!(F().c1_visit && !F().c1_magi)) return;
    const x = 40 + Math.sin(G.t * .5) * 2, y = 16;
    R.glow(x, y, 26, 'rgba(255,250,200,A)', .8);
    c.fillStyle = '#fffbe0'; c.fillRect(x - 1, y - 7, 3, 15); c.fillRect(x - 7, y - 1, 15, 3); c.fillRect(x - 3, y - 3, 7, 7);
  },
  warps: [
    { x: 16, y: 0, to: 'road', tx: 13, ty: 34, dir: 'up', when: f => !(f.c1_flee && !f.c1_boss), deny: denyNorth },
    { x: 17, y: 0, to: 'road', tx: 14, ty: 34, dir: 'up', when: f => !(f.c1_flee && !f.c1_boss), deny: denyNorth },
    { x: 33, y: 12, to: 'hills', tx: 1, ty: 9, dir: 'right', when: f => f.c1_born, deny: () => say('ページくん「いまは マリアさんの ために、\nやすめる ところを さがそう！」') },
    { x: 16, y: 25, to: 'desert', tx: 14, ty: 1, dir: 'down', when: f => f.c1_flee, deny: () => say('もんばん「南は エジプトへ つづく さばくだ。\nようが ないなら いかない ほうが いい。」') },
    { x: 17, y: 25, to: 'desert', tx: 15, ty: 1, dir: 'down', when: f => f.c1_flee, deny: () => say('もんばん「南は エジプトへ つづく さばくだ。\nようが ないなら いかない ほうが いい。」') },
    { x: 26, y: 21, to: 'stable', tx: 5, ty: 5, dir: 'up', when: f => f.c1_inn3, deny: () => say('家畜小屋だ。いまは ようが ない みたい。') },
    { x: 4, y: 13, to: 'bhouse', tx: 5, ty: 5, dir: 'up', when: f => f.c1_magiGuide || f.c1_magi, deny: () => say('しらない 人の 家だ。かぎが かかって いる。') },
    { x: 28, y: 8, to: 'church' },
  ],
  npcs: [
    sign(15, 2, 'かんばん「ベツレヘム ― ダビデの 町」\n（「ベツレヘム」は「パンの 家」と いう いみ）'),
    people('registrar', 16, 7, 'soldier', f => f.c1_depart ? ['やくにん「とうろくは ここだ。名前は？」', 'やくにん「{name}？ ふしぎな 名前だな。どこの 町から きた？」', 'ページくん「（えへへ……ずっと 先の じだいから だよ）」'] : ['やくにん「とうろくは ここだ。」'], { when: f => !f.c1_born }),
    people('womanB', 12, 6, 'woman', f => f.c1_born ? ['「ゆうべ、ひつじかいたちが『天使を 見た！』って\nさわいで いたわ。」'] : ['「とうろくの ために 人が いっぱい。\nやどやは どこも まんいんよ。」'], { wander: 2 }),
    people('manB2', 20, 14, 'crowd', ['「わたしも ダビデの 家の 子孫で、\nとうろくに きたんだ。」'], { wander: 2 }),
    { id: 'kidB', x: 21, y: 19, pal: 'kid', wander: 1, talk: kidTop },
    people('oldB', 30, 10, 'old', ['おじいさん「ダビデ王も この ベツレヘムで うまれたのじゃ。\nひつじかい だったんじゃよ。」', 'おじいさん「東の 門の 先は、ひつじかいたちの 丘じゃ。」']),
    // 博士たち
    { id: 'magi1', x: 15, y: 8, pal: 'magi1', when: f => f.c1_visit && !f.c1_magiGuide, talk: magiTalk },
    { id: 'magi2', x: 16, y: 8, pal: 'magi2', when: f => f.c1_visit && !f.c1_magiGuide, talk: magiTalk },
    { id: 'magi3', x: 17, y: 8, pal: 'magi3', when: f => f.c1_visit && !f.c1_magiGuide, talk: magiTalk },
    people('guardS', 19, 23, 'guard', ['もんばん「南の 門の 先は さばく。エジプトへ つづいて いる。」'], { when: f => !f.c1_flee }),
    // サブイベント
    { id: 'naomi', x: 5, y: 22, pal: 'woman2', talk: naomi },
    people('ruthElder', 14, 18, 'old', ['おじいさん「むかし、ルツと いう 外国の 女の人が この はたけで\nおちた むぎを ひろって、しゅうとめの ナオミを たすけたんじゃ。」\n（ルツ記 2章）', 'おじいさん「はたけの 主人 ボアズは ルツに やさしく して、\nふたりは けっこん した。」', 'おじいさん「その ひまごが ダビデ王。\nそして その 家から、やくそくの すくいぬしが でるんじゃよ。」\n（ルツ記 4:17／マタイ 1:5-6）']),
    { id: 'sheaf1', x: 5, y: 18, pal: 'sheaf', still: true, when: f => f.c1_ruthQ && !f.c1_sheaf1, talk: () => pickSheaf(1) },
    { id: 'sheaf2', x: 9, y: 17, pal: 'sheaf', still: true, when: f => f.c1_ruthQ && !f.c1_sheaf2, talk: () => pickSheaf(2) },
    { id: 'sheaf3', x: 10, y: 20, pal: 'sheaf', still: true, when: f => f.c1_ruthQ && !f.c1_sheaf3, talk: () => pickSheaf(3) },
    { id: 'ringLady', x: 18, y: 10, pal: 'woman', talk: ringLady },
  ],
  async onEnter() {
    const f = F();
    if (f.c1_depart && !f.c1_beth) {
      set('c1_beth');
      await say(['ベツレヘムに ついた！', '町は とうろくに きた 人で いっぱいだ。', 'マリア「うっ……ヨセフ、赤ちゃんが うまれそう……」', 'ヨセフ「たいへんだ！ どこかで やすませて あげないと！」', 'ページくん「{name}、やどやを さがそう！\n『INN』の かんばんが ある たてものが やどやだよ。\n町には 3けん あるみたい！」']);
    }
  },
};
maps.bethlehem.warps.push(
  R.door(5, 4, 'beth_inn1', 'inn'), R.door(11, 4, 'beth_shop', 'shop'), R.door(23, 4, 'beth_bakery', 'shop'), R.door(29, 4, 'beth_inn2', 'inn'),
  R.door(5, 9, 'beth_inn3', 'inn'), R.door(10, 13, 'beth_store'), R.door(23, 13, 'beth_grandpa'), R.door(18, 17, 'beth_kid'), R.door(29, 16, 'beth_ring'),
);
maps.beth_inn1 = R.makeRoom('inn', { id: 'beth_inn1', name: 'やどや「ダビデの ほし」', bgm: 'town', ret: { map: 'bethlehem', x: 5, y: 5 }, keeper: { pal: 'inn', talk: () => innFull(1) },
  npcs: [people('b1guest', 4, 2, 'crowd2', ['とまりきゃく「ゆかで ねる ことに なっても、\nとまれる だけ ましさ。」'], { still: true }), people('b1guest2', 8, 3, 'trav', ['とまりきゃく「とうろくの ために、ガリラヤから 3日も あるいて きたんだ。」'], { wander: 1 })] });
maps.beth_inn2 = R.makeRoom('inn', { id: 'beth_inn2', name: 'やどや「パンの 家」', bgm: 'town', ret: { map: 'bethlehem', x: 29, y: 5 }, keeper: { pal: 'woman2', talk: () => innFull(2) },
  npcs: [people('b2guest', 6, 3, 'crowd', ['とまりきゃく「ここの やどの パンは とても おいしいよ。」'], { wander: 1 })] });
maps.beth_inn3 = R.makeRoom('inn', { id: 'beth_inn3', name: 'やどや「ひつじの いど」', bgm: 'town', ret: { map: 'bethlehem', x: 5, y: 10 }, keeper: { pal: 'inn', talk: inn3 } });
maps.beth_shop = R.makeRoom('shop', { id: 'beth_shop', name: 'ベツレヘムの どうぐや', bgm: 'town', ret: { map: 'bethlehem', x: 11, y: 5 },
  keeper: { pal: 'merchant', talk: () => shop(['bread', 'fish', 'fig', 'antidote', 'bookmark', 'staff1', 'cloak1', 'cloak2'], { greet: 'どうぐや「ベツレヘムの どうぐやへ ようこそ！」' }) } });
maps.beth_bakery = R.makeRoom('shop', { id: 'beth_bakery', name: 'ベツレヘムの パンや', bgm: 'town', ret: { map: 'bethlehem', x: 23, y: 5 }, keeper: { pal: 'baker', talk: bakerB } });
maps.beth_store = R.makeRoom('home', { id: 'beth_store', name: '町の くら', bgm: 'town', ret: { map: 'bethlehem', x: 10, y: 14 },
  chests: [{ x: 7, y: 2, id: 'c1_flour', item: 'flour' }, { x: 1, y: 2, id: 'c1_bs', gold: 25 }],
  npcs: [people('storeMan', 5, 3, 'guard', ['くらの ばんにん「ここは 町の くら。むぎや こむぎこを しまって いるんだ。」', 'くらの ばんにん「パンやさんに たのまれたなら、もって いって いいよ。」'], { dir: 'down' })] });
maps.beth_grandpa = R.makeRoom('home', { id: 'beth_grandpa', name: 'おじいさんの 家', bgm: 'town', ret: { map: 'bethlehem', x: 23, y: 14 },
  npcs: [{ id: 'grandpaB', x: 5, y: 2, pal: 'old', talk: grandpaB }] });
maps.beth_kid = R.makeRoom('home', { id: 'beth_kid', name: 'こどもの 家', bgm: 'town', ret: { map: 'bethlehem', x: 18, y: 18 },
  chests: [{ x: 7, y: 4, id: 'c1_bk', item: 'bread', n: 2 }],
  npcs: [people('kidMom', 3, 2, 'woman2', f => f.c1_topDone ? ['おかあさん「こまを みつけて くれたんですって？\nありがとう！」'] : ['おかあさん「うちの 子、こまを なくして しょんぼり しているの。」'], { wander: 1 })] });
maps.beth_ring = R.makeRoom('home', { id: 'beth_ring', name: 'ゆびわの 家', bgm: 'town', ret: { map: 'bethlehem', x: 29, y: 17 },
  npcs: [people('ringMan', 6, 2, 'crowd', f => f.c1_ringDone ? ['おっと「つまの ゆびわを みつけて くれて、ほんとうに ありがとう。」'] : ['おっと「つまが だいじな ゆびわを なくして、ずっと ないて いるんだ。」'], { wander: 1 })] });

async function denyNorth() { await say('ヨセフ「北へ もどっては だめだ。ヘロデの へいたいが くるかも しれない。\n南へ いそごう！」'); }
/* ---- ベツレヘムの サブイベント ---- */
// ルツの はたけ：むぎの たばを ひろう
async function naomi() {
  const f = F(), n = [1, 2, 3].filter(i => f['c1_sheaf' + i]).length;
  if (f.c1_ruthDone) return say('おばさん「むぎで パンを たくさん やけたわ。ほんとうに ありがとう。」');
  if (f.c1_ruthQ && n >= 3) {
    set('c1_ruthDone'); give('honey'); giveGold(30); sfx.coin();
    return say(['おばさん「まあ、むぎの たばを 3つも！」', 'おばさん「むかしの ルツみたいに、やさしい 子ね。」', 'おばさん「おれいに はちみつと 30デナリを どうぞ。」', 'はちみつと 30デナリを もらった！']);
  }
  if (f.c1_ruthQ) return say(`おばさん「むぎの たばは あと ${3 - n}つ。\nはたけの 中に のこって いるはずよ。」`);
  set('c1_ruthQ');
  await say(['おばさん「わたしは ひとりぐらし。むかしの ナオミみたいにね。」', 'おばさん「はたけの 人が、かりのこした むぎを\nひろって いいと 言って くれたの。」\n（レビ記 19:9）', 'おばさん「でも あしが わるくて……。\nむぎの たばを 3つ、ひろって きて くれる？」', 'ページくん「はたけの 入り口は 南がわだよ。いって みよう！」']);
}
async function pickSheaf(i) {
  set('c1_sheaf' + i); sfx.item();
  const n = [1, 2, 3].filter(k => F()['c1_sheaf' + k]).length;
  await say([`むぎの たばを ひろった！（${n}/3）`, n >= 3 ? 'ページくん「3つ そろった！ おばさんに もって いこう！」' : 'ページくん「まだ ほかにも あるよ！」']);
}
// いどに おちた ゆびわ
async function ringLady() {
  const f = F();
  if (f.c1_ringDone) return say('おくさん「ゆびわ、だいじに するわ。ありがとう！」');
  if (hasItem('ring')) {
    takeItem('ring'); set('c1_ringDone'); giveGold(40); give('raisin'); sfx.coin();
    return say(['おくさん「わたしの ゆびわ！ みつけて くれたのね！」', 'おくさん「これは おかあさんから もらった たからものなの。」', 'おくさん「おれいに 40デナリと ほしぶどうを どうぞ。」', '40デナリと ほしぶどうを もらった！']);
  }
  if (f.c1_ringQ) return say('おくさん「ひろばの いどの そばで おとしたの……。\nいどを しらべて みて くれる？」');
  set('c1_ringQ');
  await say(['おくさん「ああ、どうしましょう……」', 'おくさん「いどで 水を くんで いたら、きんの ゆびわが\nするっと ぬけて しまったの。」', 'ページくん「ひろばの いどを しらべて みよう！」']);
}
async function wellBeth() {
  const f = F();
  if (f.c1_ringQ && !f.c1_ringGot) {
    set('c1_ringGot'); give('ring'); sfx.item();
    return say(['{name}は いどの 中を のぞきこんだ。', 'つるべの ふちに、きらりと ひかる ものが ひっかかって いる！', 'きんの ゆびわを みつけた！']);
  }
  return say(tileLooks.w);
}
// まごの てがみ
async function grandpaB() {
  const f = F();
  if (f.c1_letterDone) return say('おじいさん「まごの てがみを まいにち よんで いるよ。」');
  if (hasItem('letter')) {
    takeItem('letter'); set('c1_letterDone'); giveGold(50); give('honey'); sfx.fanfare();
    return say(['おじいさん「なに？ ナザレの まごから てがみ じゃと！」', 'おじいさん「……『おじいちゃん、だいすき。いつか あいに いくね』……」', 'おじいさん「うう……ありがとう、ありがとう。\nこれは ほんの おれいじゃ。」', '50デナリと はちみつを もらった！']);
  }
  return say(['おじいさん「わしの まごは ナザレに すんで おる。」', 'おじいさん「げんきに して おるかのう……。」']);
}
// パンやの こむぎこ
async function bakerB() {
  const f = F();
  if (!f.c1_flourDone && hasItem('flour')) {
    takeItem('flour'); set('c1_flourDone'); give('bread', 3); give('fish', 2); sfx.item();
    await say(['パンやさん「こむぎこ！ くらから もって きて くれたのか！」', 'パンやさん「これで パンが やける。おれいだ、もって いきな！」', 'パンを 3こと やきざかなを 2こ もらった！']);
  } else if (!f.c1_flourQ && !f.c1_flourDone) {
    set('c1_flourQ');
    await say(['パンやさん「とうろくの 人が おおくて、パンが まにあわないんだ。」', 'パンやさん「町の くらに こむぎこが あるんだけど、\nいそがしくて とりに いけない。」', 'パンやさん「くらは 町の 西がわ、まんなかの 家だ。\nとって きて くれたら おれいを するよ！」']);
  }
  await shop(['bread', 'fish'], { greet: 'パンやさん「ベツレヘムは『パンの 家』と いう いみ なんだよ！」' });
}
async function innFull(n) {
  const f = F();
  if (f.c1_born) return inn(10, { text: 'やどやの 主人「やっと へやが あいたよ。ひとばん 10デナリだ。」' });
  if (!f.c1_beth) return say('やどやの 主人「いらっしゃい。」');
  set('c1_full' + n);
  await say(n === 1 ? ['やどやの 主人「わるいね、へやは もう いっぱいだよ。」', 'やどやの 主人「とうろくの 人たちで、町じゅう まんいんさ。」'] : ['やどやの おかみさん「ごめんなさいね。ゆかの すみまで 人が ねて いるの。」', 'やどやの おかみさん「ほかを あたって ちょうだい。」']);
  if (!f.c1_inn3) await say('ページくん「ほかの やどやも きいて みよう……」');
}
async function inn3() {
  const f = F();
  if (f.c1_born) return inn(10, { text: 'やどやの 主人「やっと へやが あいたよ。ひとばん 10デナリだ。」' });
  if (!f.c1_beth) return say('やどやの 主人「いらっしゃい。」');
  if (f.c1_inn3) return say('やどやの 主人「家畜小屋は 町の 南東だよ。わらは あたたかいはずだ。」');
  await say(['やどやの 主人「へやは…… もう いっぱいなんだ。」', 'マリア「…………」', 'やどやの 主人「……その 人、赤ちゃんが うまれそうなのかい？」', 'やどやの 主人「へやは ないが、うらの 家畜小屋なら つかって いいよ。\nわらが あるから、すこしは あたたかいだろう。」', 'ヨセフ「ありがとうございます！」', 'ページくん「家畜小屋は 町の 南東、とびらの ある たてものだよ！」']);
  set('c1_inn3');
}
async function kidTop() {
  const f = F();
  if (f.c1_topDone) return say('こども「こま、だいじに するね！」');
  if (hasItem('top')) {
    takeItem('top'); set('c1_topDone'); give('fish', 3); sfx.item();
    return say(['こども「ぼくの こま！ 見つけて くれたの？」', 'こども「ありがとう！ これ、おかあさんが やいた さかな。あげる！」', 'やきざかなを 3こ もらった！']);
  }
  if (f.c1_born) return say(['こども「ひつじかいの 丘で あそんで いたら、\nこまを なくしちゃった……」', 'こども「丘の 南の ほうだと おもうんだけど。」']);
  return say('こども「人が いっぱいで、あそぶ ところが ないや。」');
}

/* ---------- うまや（家畜小屋） ---------- */
maps.stable = {
  name: '家畜小屋', bgm: 'night', ground: ',',
  src: [
    '###########',
    '#hh,,,,,hh#',
    '#h,,,M,,,h#',
    '#,,,,,,,,,#',
    '#,,,,,,,,,#',
    '#,,,,,,,,,#',
    '#####o#####',
  ],
  tileLooks,
  warps: [{ x: 5, y: 6, to: 'bethlehem', tx: 26, ty: 22, dir: 'down' }],
  npcs: [
    { id: 'baby', x: 5, y: 2, pal: 'baby', still: true, when: f => f.c1_born && !f.c1_visit, talk: () => say(['かいばおけの 中で、赤ちゃんの イエスさまが\nすやすや ねむって いる。', 'ページくん「この 赤ちゃんが、神さまの おくって くださった すくいぬし なんだ……。」']) },
    { id: 'maryS', x: 4, y: 3, pal: 'mary', dir: 'up', when: f => f.c1_born && !f.c1_visit, talk: () => say(F().c1_angels ? ['マリア「ひつじかいたちが くるの？ まあ……。」'] : ['マリア「{name}、そばに いて くれて ありがとう。」', 'マリア「この子は イエス。神さまの やくそくの 子よ。」']) },
    { id: 'josephS', x: 6, y: 3, pal: 'joseph', dir: 'up', when: f => f.c1_born && !f.c1_visit, talk: () => say(['ヨセフ「{name}、ありがとう。おかげで ぶじに うまれたよ。」', 'ヨセフ「やどやも へやが あいた そうだ。\nつかれたら『INN』の やどやで やすみなさい。」']) },
    { id: 'donkeyS', x: 2, y: 4, pal: 'donkey', dir: 'right', when: f => f.c1_born && !f.c1_flee, talk: () => say('ろば「ヒヒン。」') },
    { id: 'sheepS', x: 8, y: 4, pal: 'sheep', dir: 'left', when: f => f.c1_born && !f.c1_flee, talk: () => say('ひつじ「メェ〜。」') },
    { id: 'shep1S', x: 3, y: 4, pal: 'shepherd', dir: 'up', when: f => f.c1_lamb && !f.c1_visit, talk: () => say('ひつじかい「天使の 言った とおりだ……！」') },
    { id: 'shep2S', x: 7, y: 4, pal: 'shepherd2', dir: 'up', when: f => f.c1_lamb && !f.c1_visit, talk: () => say('ひつじかい「ああ、神さま！」') },
  ],
  async onEnter() {
    const f = F();
    if (f.c1_inn3 && !f.c1_born) await birthEvent();
    else if (f.c1_lamb && !f.c1_visit) await shepherdsVisit();
  },
};
function drawBirth(c) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#02031a'); g.addColorStop(1, '#1e1a40');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 50; i++) { const x = (i * 97) % W, y = (i * 53) % 70; c.fillStyle = `rgba(255,250,220,${.3 + .5 * Math.abs(Math.sin(G.t + i))})`; c.fillRect(x, y, 1, 1); }
  // 星の ひかり
  const lg = c.createLinearGradient(0, 20, 0, 130); lg.addColorStop(0, 'rgba(255,250,200,.35)'); lg.addColorStop(1, 'rgba(255,250,200,0)');
  c.fillStyle = lg; c.beginPath(); c.moveTo(W / 2 - 2, 20); c.lineTo(W / 2 - 40, 130); c.lineTo(W / 2 + 40, 130); c.lineTo(W / 2 + 2, 20); c.fill();
  R.glow(W / 2, 18, 22, 'rgba(255,250,210,A)', .9);
  c.fillStyle = '#fffbe0'; c.fillRect(W / 2 - 1, 10, 3, 17); c.fillRect(W / 2 - 8, 17, 17, 3); c.fillRect(W / 2 - 3, 15, 7, 7);
  // うまや
  c.fillStyle = '#2a1a10'; c.beginPath(); c.moveTo(40, 80); c.lineTo(W / 2, 52); c.lineTo(W - 40, 80); c.lineTo(W - 46, 86); c.lineTo(46, 86); c.fill();
  c.fillStyle = '#4a3020'; c.fillRect(52, 86, 6, 60); c.fillRect(W - 58, 86, 6, 60);
  c.fillStyle = '#3a2a18'; c.fillRect(0, 146, W, H - 146);
  c.fillStyle = '#c8a040'; c.fillRect(40, 144, W - 80, 4);
  R.glow(W / 2, 128, 40, 'rgba(255,240,190,A)', .55);
  c.save(); c.translate(W / 2 - 54, 104); c.scale(2, 2); R.drawPerson(0, 0, 'right', 0, 'mary'); c.restore();
  c.save(); c.translate(W / 2 + 22, 102); c.scale(2, 2); R.drawPerson(0, 0, 'left', 0, 'joseph'); c.restore();
  c.save(); c.translate(W / 2 - 16, 112); c.scale(2, 2);
  c.fillStyle = '#141420'; c.fillRect(1, 6, 14, 8); c.fillStyle = '#7a5030'; c.fillRect(2, 7, 12, 6); c.fillStyle = '#e8c860'; c.fillRect(2, 6, 12, 2);
  R.drawPerson(0, -4, 'down', 0, 'baby'); c.restore();
}
/* ベツレヘムの 家畜小屋（ユーザーの 絵 img/scenes/nativity.jpg を そのまま つかって うごかす）
   カメラ：星 → 小屋の 中へ おりる → 赤ちゃんに よる。G.c1born で 赤ちゃんの 光が ひろがる */
const NATIV_IMG = new Image(); NATIV_IMG.src = 'img/scenes/nativity.jpg';
const NV = { w: 806, h: 1080, star: [506, 62], baby: [372, 662], mary: [318, 500], joseph: [528, 400], ox: [190, 436], donkey: [380, 402],
  straw: [[200, 745], [260, 770], [330, 735], [420, 720], [500, 705], [540, 760], [300, 940], [420, 980], [560, 960], [660, 1010], [240, 1010]] };
const NSP = Array.from({ length: 40 }, (_, i) => ({ a: (i * 0.618) % 1, b: (i * 0.377 + .13) % 1, c: (i * 0.731 + .5) % 1 }));
function drawNativityArt(c) {
  if (!NATIV_IMG.complete || !NATIV_IMG.naturalWidth) return drawBirth(c);
  const t = G.t, t0 = G.c1t0 || t, ez = p => p * p * (3 - 2 * p), lerp = (a, b, p) => a + (b - a) * p;
  const born = G.c1born ? ez(Math.min(1, (t - G.c1born) / 3)) : 0;
  const down = ez(Math.min(1, (t - t0) / 7)); // 星から 小屋の 中へ
  const near = G.c1born ? ez(Math.min(1, Math.max(0, (t - G.c1born - 2) / 14))) : 0; // 赤ちゃんに よって いく
  const s0 = [lerp(506, 420, down), lerp(150, 470, down), lerp(560, 806, down)], s1 = [390, 600, 520];
  let cx = lerp(s0[0], s1[0], near), cy = lerp(s0[1], s1[1], near), vw = lerp(s0[2], s1[2], near) + Math.sin(t * .5) * 5;
  const s = W / vw, FY = 70;
  cx = Math.max(W / 2 / s, Math.min(NV.w - W / 2 / s, cx));
  cy = Math.max(FY / s, Math.min(NV.h - (H - FY) / s, cy));
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  c.save(); c.translate(W / 2 - cx * s, FY - cy * s); c.scale(s, s);
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  c.drawImage(NATIV_IMG, 0, 0, NV.w, NV.h);
  const rad = (x, y, r, rgb, a) => { if (a <= 0 || r <= 0) return; const g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
  // うまれる まえは 赤ちゃんの まわりを すこし くらく
  if (born < 1) rad(NV.baby[0], NV.baby[1], 170, '6,4,10', .55 * (1 - born));
  c.globalCompositeOperation = 'lighter';
  // 星の かがやきと 下へ のびる 光
  const [sx, sy] = NV.star, tw = .8 + .2 * Math.sin(t * 2.3);
  rad(sx, sy, 90 * tw, '255,226,150', .5);
  c.strokeStyle = `rgba(255,240,200,${.55 * tw})`; c.lineWidth = 2;
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4 + t * .05, l = (i % 2 ? 26 : 54) * tw; c.beginPath(); c.moveTo(sx - Math.cos(a) * l, sy - Math.sin(a) * l); c.lineTo(sx + Math.cos(a) * l, sy + Math.sin(a) * l); c.stroke(); }
  const beam = c.createLinearGradient(sx, sy, NV.baby[0], NV.baby[1]);
  beam.addColorStop(0, `rgba(255,230,160,${.16 + .14 * born})`); beam.addColorStop(1, 'rgba(255,220,140,0)');
  c.fillStyle = beam; c.beginPath(); c.moveTo(sx - 4, sy); c.lineTo(sx + 4, sy); c.lineTo(NV.baby[0] + 60, NV.baby[1] - 40); c.lineTo(NV.baby[0] - 60, NV.baby[1] - 40); c.fill();
  // そらの 星が またたく
  for (let i = 0; i < 22; i++) { const p = NSP[i], x = 320 + p.a * 420, y = 20 + p.b * 220, a = .55 * Math.max(0, Math.sin(t * (1 + p.c) + i * 2.1)); if (a > 0) { c.fillStyle = `rgba(255,240,210,${a})`; c.fillRect(x - 1.2, y - 1.2, 2.4, 2.4); } }
  // 赤ちゃんの 光（うまれると ひろがって、マリアと ヨセフの かおを てらす）
  const pulse = .85 + .15 * Math.sin(t * 2.2);
  rad(NV.baby[0], NV.baby[1], (60 + 150 * born) * pulse, '255,230,160', (.25 + .45 * born) * pulse);
  rad(NV.mary[0], NV.mary[1], 70, '255,215,140', .18 * born * pulse);
  rad(NV.joseph[0], NV.joseph[1], 70, '255,215,140', .14 * born * pulse);
  // 光の つぶが 赤ちゃんから ふわっと のぼる
  NSP.forEach((p, i) => {
    const k = (p.a + t * (.05 + .04 * p.b)) % 1, x = NV.baby[0] + (p.c - .5) * 160 * (.4 + k) + Math.sin(t + i) * 6, y = NV.baby[1] - k * 260;
    const a = (.15 + .65 * born) * Math.sin(k * Math.PI);
    if (a > 0) { c.fillStyle = `rgba(255,240,195,${a})`; c.beginPath(); c.arc(x, y, 1.4 + p.b * 1.8, 0, 7); c.fill(); }
  });
  // わらが きらっと ひかる
  NV.straw.forEach(([x, y], i) => { const a = .4 * Math.max(0, Math.sin(t * 1.7 + i * 2.3)); if (a > 0) { c.fillStyle = `rgba(255,226,150,${a})`; c.fillRect(x - 7, y - .8, 14, 1.6); } });
  c.globalCompositeOperation = 'source-over';
  // うしと ろばの しろい いき
  [[NV.ox, 0], [NV.donkey, 1.7]].forEach(([[x, y], ph]) => {
    const k = ((t * .35 + ph) % 1), a = .16 * Math.sin(k * Math.PI);
    if (a > 0) rad(x + 8 + k * 26, y + 6 - k * 22, 10 + k * 22, '230,225,210', a);
  });
  c.restore();
}
R.c1art = Object.assign(R.c1art || {}, { drawNativityArt }); // たしかめ よう
async function birthEvent() {
  set('c1_born'); setParty([]);
  G.bgmLock = true; stopBgm(1);
  await say(['家畜小屋の 中は、わらの においが した。', 'マリアを わらの 上に やすませた。']);
  G.c1t0 = G.t; G.c1born = 0;
  await cut(drawNativityArt);
  G.c1t0 = G.t;
  await say('ベツレヘムの そらに、ひときわ あかるい 星が かがやいて いた。');
  G.c1born = G.t;
  sfx.light();
  playBgm('night');
  await say([
    '―― その夜。',
    'マリアは 男の子を うんだ。',
    'マリアは 赤ちゃんを 布で くるんで、\nかいばおけに ねかせた。\nやどやには ばしょが なかったからである。\n（ルカ 2:7）',
    'ヨセフ「この子の 名前は イエス。\n天使の 言った とおりに。」',
    'ページくん「イエスさまが…… うまれた……！」',
    'ページくん「神さまの 子が、こんな ちいさな 赤ちゃんに なって、\nわらの 上に きて くださったんだね。」',
  ]);
  await learnVerse(V.child);
  await endCut();
  G.bgmLock = false;
  R.healFull();
  await say(['ページくん「HPと しんこうが かいふくした！」', 'ページくん「あれ？ 町の 東の ほうが、なんだか あかるいよ。\n東の 門から 外へ でて みよう！」']);
}
async function shepherdsVisit() {
  await say([
    'ひつじかいたちは いそいで やって きて、\nかいばおけに ねて いる みどりごを 見つけた。\n（ルカ 2:16）',
    'ひつじかい「天使が 言った とおりだ……！」',
    'ひつじかい「この 子が、すくいぬし なんだ！」',
    'ひつじかいたちは 天使の ことばを みんなに つたえた。\n聞いた 人は みんな ふしぎに 思った。\n（ルカ 2:17-18）',
    'マリアは これらの ことを すべて\n心に とめて、思いめぐらして いた。\n（ルカ 2:19）',
    'ひつじかいたちは 神さまを ほめたたえながら\nかえって いった。\n（ルカ 2:20）',
  ]);
  set('c1_visit');
  await fadeOut(1);
  await wait(.5);
  await fadeIn(1);
  await say(['―― それから しばらく たった。', 'ヨセフたちは 町の 家に うつって くらす ことに した。', 'ページくん「ある 夜…… 町に ふしぎな 人たちが きたみたい！\n町の ひろばへ いって みよう！」']);
  await gotoMap('bethlehem', 26, 22, 'down');
}

/* ---------- ベツレヘムの 家（博士たちが くる） ---------- */
maps.bhouse = {
  name: 'ヨセフたちの 家', bgm: f => (f.c1_visit && !f.c1_magi) || (f.c1_flee && !f.c1_boss) ? 'night' : 'village', ground: 'f',
  src: [
    '###########',
    '#fffffffff#',
    '#ffffffXXf#',
    '#fffffffff#',
    '#fffffffff#',
    '#fffffffff#',
    '#####o#####',
  ],
  tileLooks: { X: 'テーブル。パンが のって いる。' },
  chests: [{ x: 1, y: 1, id: 'c1_bh', item: 'fig', n: 2 }],
  warps: [{ x: 5, y: 6, to: 'bethlehem', tx: 4, ty: 14, dir: 'down' }],
  npcs: [
    { id: 'maryH', x: 4, y: 2, pal: 'mary', when: f => f.c1_visit && !f.c1_flee, talk: () => say('マリア「{name}、いつも ありがとう。」') },
    { id: 'babyH', x: 5, y: 2, pal: 'baby', still: true, when: f => f.c1_visit && !f.c1_flee, talk: () => say('おさない イエスさまが こちらを 見て、にっこり わらった。') },
    { id: 'josephH', x: 6, y: 3, pal: 'joseph', when: f => f.c1_visit && !f.c1_flee, talk: () => say('ヨセフ「なんと ふしぎな ことが つづくのだろう。」') },
    { id: 'magiH1', x: 3, y: 4, pal: 'magi1', dir: 'up', when: f => f.c1_magiIn, talk: () => say('博士「なんと すばらしい……。」') },
    { id: 'magiH2', x: 5, y: 4, pal: 'magi2', dir: 'up', when: f => f.c1_magiIn, talk: () => say('博士「わたしたちの たびは むだでは なかった。」') },
    { id: 'magiH3', x: 7, y: 4, pal: 'magi3', dir: 'up', when: f => f.c1_magiIn, talk: () => say('博士「星が ここで とまったのです。」') },
  ],
  async onEnter() {
    const f = F();
    if (f.c1_magiGuide && !f.c1_magi) await magiWorship();
  },
};
async function magiTalk() {
  await say([
    '博士「こんばんは。わたしたちは 東の 国から きた 博士です。」',
    '博士「ユダヤ人の 王として うまれた かたは どこに おられますか？\nわたしたちは 東で その かたの 星を 見たので、おがみに きたのです。」\n（マタイ 2:2）',
    '博士「エルサレムの ヘロデ王は『見つけたら わたしに しらせて くれ。\nわたしも おがみに いくから』と 言いました。」\n（マタイ 2:8）',
    'ページくん「（ヘロデ王……。なんだか いやな よかんが する……）」',
    '博士「あっ、ごらんなさい！ 星が うごいて いく！」',
  ], true);
  const c = await choose(['いっしょに いこう！', 'ちょっと まって']); hide();
  if (c !== 0) return say('博士「星の しめす ところへ いかなければ。じゅんびが できたら 声を かけて ください。」');
  setParty(['magi1', 'magi2', 'magi3']); set('c1_magiGuide');
  sfx.fanfare();
  await say(['博士たちが ついて きた！', 'ページくん「星は…… 町の 西がわの 家の 上で とまって いるよ！\nヨセフさんたちの 家だ！」']);
}
async function magiWorship() {
  setParty([]); set('c1_magiIn');
  await say([
    '博士たちは 家に はいり、母マリアと いっしょに いる\nおさない イエスさまを 見た。',
    '博士たちは ひれふして、イエスさまを おがんだ。',
    'そして たからの はこを あけて、\nきん・にゅうこう・もつやくを ささげた。\n（マタイ 2:11）',
  ]);
  sfx.light(); await flash(1.0, .5);
  await learnVerse(V.star);
  await say([
    '博士「きんは 王さまへの おくりもの。」',
    '博士「にゅうこうは 神さまへ ささげる かおりの よい もの。」',
    '博士「もつやくは…… いつか くる かなしみの ための もの かも しれません。」',
    'ページくん「イエスさまは 王さまで、神さまで、\nそして……」',
  ]);
  await fadeOut(.8);
  set('c1_magiIn', false); set('c1_magi');
  await wait(.4);
  await fadeIn(.8);
  await say([
    '博士たちは ゆめで『ヘロデの ところへ もどるな』と つげられ、\nべつの みちを とおって 国へ かえって いった。\n（マタイ 2:12）',
    '―― その夜。',
  ]);
  // ヨセフの ゆめ
  sfx.dark();
  await fadeOut(.8);
  await wait(.5);
  sfx.light(); await flash(1.2, .8);
  await say([
    'ヨセフの ゆめに、主の 天使が あらわれた。',
    '天使「おきなさい。子どもと その 母を つれて、エジプトへ にげなさい。」',
    '天使「ヘロデが この 子の いのちを ねらって いる。\nわたしが しらせる まで、そこに いなさい。」\n（マタイ 2:13）',
  ]);
  await fadeIn(.8);
  await say([
    'ヨセフ「{name}、おきて くれ！ たいへんだ！」',
    'ヨセフ「ヘロデ王の 心は ねたみで いっぱいに なって しまった。\nいますぐ エジプトへ にげなければ ならない！」',
    'マリア「{name}、いっしょに きて くれる？」',
    'ページくん「もちろんさ！ 町の 南の 門から さばくへ でよう！」',
  ]);
  setParty(['joseph', 'mary']); set('c1_flee');
  sfx.fanfare();
  await say('ヨセフと マリア（と おさない イエスさま）が なかまに なった！');
}

/* ---------- ひつじかいの おか ---------- */
maps.hills = {
  name: 'ひつじかいの おか', bgm: 'night', bbg: 'night', dark: .58,
  src: [
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^TT.........^^^^^RRRRR^^^^^',
    '^T...........^^^^RRRCRRR^^^^',
    '^T..................,......^',
    '^..........TT.......,...TT.^',
    '^...................,......^',
    '^..xxxxxxxx.........,......^',
    '^..x::::::x.........,,,,...^',
    '^..x::::::x................^',
    ',,.x::::::x.......F........^',
    '^..x::::::x................^',
    '^..xxxx:xxx................^',
    '^..........................^',
    '^....TT..........TT........^',
    '^....TT..........TT........^',
    '^..........................^',
    '^^.......T.........T......^^',
    '^^^^......................^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
  ],
  tileLooks,
  enc: { rate: 1 / 15, list: ['c1_lonely', 'c1_sleepy', 'c1_greed'] },
  warps: [
    { x: 0, y: 9, to: 'bethlehem', tx: 32, ty: 12, dir: 'left' },
    { x: 20, y: 2, to: 'cave', tx: 11, ty: 17, dir: 'up', when: f => f.c1_angels, deny: () => say('くらい どうくつだ。いまは はいらなくて いい みたい。') },
  ],
  chests: [{ x: 25, y: 16, id: 'c1_top', item: 'top' }, { x: 4, y: 17, id: 'c1_h2', item: 'fig', n: 2 }],
  npcs: [
    { id: 'shep1', x: 17, y: 9, pal: 'shepherd', dir: 'right', when: f => !f.c1_lamb || f.c1_visit, talk: shepTalk },
    { id: 'shep2', x: 19, y: 9, pal: 'shepherd2', dir: 'left', when: f => !f.c1_lamb || f.c1_visit, talk: shepTalk },
    { id: 'shepChief', x: 18, y: 10, pal: 'old', dir: 'up', when: f => !f.c1_lamb || f.c1_visit, talk: shepChief },
    { id: 'sh1', x: 5, y: 8, pal: 'sheep', wander: 1, talk: () => say('ひつじ「メェ〜。」') },
    { id: 'sh2', x: 8, y: 9, pal: 'sheep', wander: 1, dir: 'left', talk: () => say('ひつじ「メェ〜。」') },
    { id: 'sh3', x: 6, y: 10, pal: 'sheep', wander: 1, talk: () => say('ひつじ「メェ〜。」') },
    { id: 'lambBack', x: 7, y: 8, pal: 'sheep', wander: 1, when: f => f.c1_lamb, talk: () => say('子ひつじ「メェ！」（げんきそうだ）') },
    { id: 'angel', x: 18, y: 7, pal: 'angel', when: f => f.c1_angelNow, talk: () => say('天使は やさしく ほほえんで いる。') },
    { id: 'angelA', x: 14, y: 6, pal: 'angel', when: f => f.c1_choir },
    { id: 'angelB', x: 22, y: 6, pal: 'angel', when: f => f.c1_choir },
    { id: 'angelC', x: 16, y: 5, pal: 'angel', when: f => f.c1_choir },
    { id: 'angelD', x: 20, y: 5, pal: 'angel', when: f => f.c1_choir },
  ],
  triggers: [{ x: 13, y: 6, w: 10, h: 7, when: f => f.c1_born && !f.c1_angels, run: angelsEvent }],
};
async function angelsEvent() {
  await say(['たきびの まわりで、ひつじかいたちが ひつじの ばんを して いる。', 'ひつじかい「おや、こんな よるに たびの 子かい？」']);
  G.bgmLock = true; stopBgm(.5);
  sfx.light(); set('c1_angelNow');
  await flash(1.6, .95);
  await say([
    'とつぜん、主の 天使が あらわれ、\n主の 栄光が まわりを てらした！',
    'ひつじかいたちは ひどく おそれた。',
    '天使「こわがらなくて よい。わたしは、すべての 人に あたえられる\n大きな よろこびを しらせに きたのです。」',
    '天使「きょう ダビデの 町で、あなたがたの ために\nすくいぬしが うまれました。この かたこそ 主 キリストです。」',
    '天使「あなたがたは、布に くるまって\nかいばおけに ねて いる みどりごを 見つける。\nそれが しるしです。」\n（ルカ 2:9-12）',
  ]);
  set('c1_choir'); sfx.fanfare(); playBgm('hope');
  await flash(.8, .5);
  await say([
    'すると とつぜん、天の 大ぜいの 天使たちが あらわれ、\n神さまを ほめたたえた。',
    '天使たち「いと高き ところに 栄光が 神に、\n地には へいわが、み心に かなう 人びとに あるように。」\n（ルカ 2:13-14）',
  ]);
  await learnVerse(V.savior);
  await fadeOut(.8);
  set('c1_angelNow', false); set('c1_choir', false); set('c1_angels');
  await fadeIn(.8);
  G.bgmLock = false;
  await say([
    'ひつじかい「さあ、ベツレヘムへ いって、\nその できごとを 見て こようじゃ ないか！」\n（ルカ 2:15）',
    'ひつじかいの かしら「まて！ 子ひつじが 1ぴき たりない！」',
    'ひつじかいの かしら「さっきの ひかりに おどろいて、\n北の どうくつへ にげこんで しまったようじゃ……」',
    'ひつじかいの かしら「あの どうくつには モヤモヤが すんで いる。\nひつじを おいて いく わけには……」',
    'ページくん「{name}、ぼくたちで さがしに いこう！\n北の どうくつだよ！」',
  ]);
}
async function shepTalk() {
  const f = F();
  if (f.c1_visit) return say(['ひつじかい「わたしたちは 天使を 見て、すくいぬしに あった！」', 'ひつじかい「神さまを ほめたたえずには いられないよ！」\n（ルカ 2:20）']);
  if (!f.c1_angels) return say('ひつじかい「よるは さむいねえ。たきびに あたって いきな。」');
  return say('ひつじかい「子ひつじを たのんだよ。北の どうくつだ。」');
}
async function staffReward() {
  set('c1_staff');
  await say('ひつじかいの かしら「おれいに この つえを もって おいき。\nひつじを まもる つえじゃ。」');
  if (R.ITEMS.staff2.atk > (R.ITEMS[G.save.wpn].atk || 0)) { G.save.wpn = 'staff2'; R.updateStatus(); R.writeSave(); sfx.item(); await say('ひつじかいの つえを もらって、そうびした！\n（こうげきが あがった）'); }
  else { giveGold(75); await say('ひつじかいの つえを もらった。……いまの ぶきの ほうが つよいので、うって 75デナリに した。'); }
}
async function shepChief() {
  const f = F();
  if (!f.c1_angels) return say('ひつじかいの かしら「ここは ひつじかいの おかじゃ。」');
  if (f.c1_lamb && !f.c1_staff) return staffReward();
  await say(['ひつじかいの かしら「たきびに あたって いきなされ。」', 'ひつじかいの かしら「つかれたら、ベツレヘムの『INN』の やどやで\nやすむと いい。」']);
}

/* ---------- どうくつ ---------- */
maps.cave = {
  name: 'ひつじかいの どうくつ', bgm: 'cave', bbg: 'cave', dark: .82, fill: 'R',
  src: [
    'RRRRRRRRRRRRRRRRRRRRRRRR',
    'RCCCCCRRRRRRRRRRRCCCCCCR',
    'RCRRRCRRRCCCCCCRRCRRRRCR',
    'RCRCCCRRRCRRRCRRRCCCCRCR',
    'RCRCRRRRRCRRRCCCCCRCRRCR',
    'RCCCRRCCCCRRRRRRRRRCCCCR',
    'RRRCRRCRRRRRCCCCCRRRRRCR',
    'RCCCRRCCCCCCCRRRCRRCCCCR',
    'RCRRRRRRRRRRCRRRCRRCRRRR',
    'RCCCCCCRCCCCCRRRCCCCRRRR',
    'RRRRRRCRRCRRRRRRRRRCRRRR',
    'RCCCCCCRRCCCCCCCCRRCCCCR',
    'RCRRRCRRRRRRRRRRCRRRRRCR',
    'RCCCCRRRRCCCCCCCCCCCCCCR',
    'RRRRCRRRRCRRRCRRRRRRRRRR',
    'RCCCCCCCCCRRRCCCCCCCCCCR',
    'RCRRRRRRRRRRRRRRRRRRRRCR',
    'RCCCCCCCCCCCCCCCCCCCCCCR',
    'RRRRRRRRRRRCRRRRRRRRRRRR',
    'RRRRRRRRRRRCRRRRRRRRRRRR',
  ],
  tileLooks: { R: 'ごつごつした いわかべだ。' },
  enc: { rate: 1 / 11, list: ['c1_grumble', 'c1_scared', 'c1_sleepy'] },
  warps: [{ x: 11, y: 19, to: 'hills', tx: 20, ty: 3, dir: 'down' }],
  chests: [{ x: 20, y: 3, id: 'c1_c1', item: 'cloak1' }, { x: 8, y: 9, id: 'c1_c2', gold: 40 }, { x: 14, y: 2, id: 'c1_c3', item: 'fig', n: 2 }, { x: 5, y: 12, id: 'c1_c4', item: 'fish', n: 2 }],
  npcs: [{ id: 'lamb', x: 21, y: 1, pal: 'sheep', dir: 'left', when: f => !f.c1_lamb, talk: lambBoss }],
  triggers: [{ x: 17, y: 1, w: 6, h: 1, when: f => !f.c1_lamb, run: lambBoss }],
};
async function lambBoss() {
  await say(['子ひつじが いた！ ぶるぶる ふるえて いる。', 'すると、どうくつの おくから 大きな かげが……！']);
  const r = await battle('c1_bigfear', { bg: 'cave' });
  if (r !== 'win') return;
  set('c1_lamb'); setParty(['sheep']); sfx.good();
  await say(['子ひつじ「メェ〜……」', '子ひつじが {name}に すりよって きた！', 'ページくん「よかった！ ひつじかいたちの ところへ つれて かえろう！」']);
  await say('ページくん「（イエスさまも いつか、『よい ひつじかい』と\nよばれる ように なるんだって。）」');
}
// 子ひつじを つれて おかへ もどったら
maps.hills.onEnter = async () => {
  const f = F();
  if (f.c1_lamb && !f.c1_lambBack) {
    set('c1_lambBack'); setParty([]);
    await say(['ひつじかい「子ひつじだ！ よかった、よかった！」', 'ひつじかいの かしら「ありがとう、{name}。これで 安心して いける。」']);
    await staffReward();
    await say(['ひつじかいの かしら「さあ みんな、ベツレヘムへ いこう！\nかいばおけの みどりごに あいに！」', 'ひつじかいたちは いそいで ベツレヘムへ むかった。', 'ページくん「ぼくたちも 家畜小屋へ もどろう！」']);
  }
};

/* ---------- エジプトへの さばく ---------- */
maps.desert = {
  name: 'エジプトへの さばく', bgm: 'desert', bbg: 'desert', ground: 'd', fill: '^', houseBase: 's',
  dark: f => (f.c1_boss ? 0 : .5),
  src: [
    '^^^^^^^^^^^^^^dd^^^^^^^^^^^^^^',
    '^^rrdddddddddddddddddddrr^^^^^',
    '^^dddddrrddddddddrrdddddd^^^^^',
    '^ddddddrrdddrrrrdddddrrddddd^^',
    '^ddrrddddddrrrrdddddrrddddddd^',
    '^ddrrdddddddddddddddrrddddddd^',
    '^ddddddrrrrrrrrrddddddddrrrdd^',
    '^dddddddddddddddddddddddrrrdd^',
    '^rrrrdddddP~~~PdLdrrrrrdddddd^',
    '^ddddddddsP~~~Psddddddddddddd^',
    '^ddddddddsssssssdddddrrrrdddd^',
    '^ddrrrrrddddddddddddddddrrddd^',
    '^ddddddrddddddrrrrrrddddddddd^',
    '^rrdddddddddddddddddddrrdddrr^',
    '^ddddddrrrrrdddddddddddddddd^^',
    '^dddddddddddddrrrrrrrrddddddd^',
    '^ddrrrddddddddddddddddddrrrdd^',
    '^dddddddrrrrrrrdddddddddddddd^',
    '^ddddddddddddddddddrrrrrddddd^',
    '^^^^^dddddddddddddddddddd^^^^^',
    '^^^^^^^^^^^^^dr^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^d^^^^^^^^^^^^^^^^',
  ],
  tileLooks: Object.assign({}, tileLooks, { '~': 'オアシスの いずみだ。すんだ 水が わいて いる。', r: 'さばくの 大きな いわだ。' }),
  enc: { rate: 1 / 12, list: ['c1_mean', 'c1_envy', 'c1_lie', 'c1_anger'] },
  warps: [
    { x: 14, y: 0, to: 'bethlehem', tx: 16, ty: 24, dir: 'up' },
    { x: 15, y: 0, to: 'bethlehem', tx: 17, ty: 24, dir: 'up' },
    { x: 13, y: 21, to: 'egypt', tx: 6, ty: 1, dir: 'down' },
  ],
  chests: [{ x: 1, y: 18, id: 'c1_d1', item: 'fish', n: 2 }, { x: 28, y: 7, id: 'c1_d2', gold: 50 }, { x: 5, y: 12, id: 'c1_d3', item: 'cloak2' }, { x: 22, y: 1, id: 'c1_d4', item: 'fig', n: 3 }],
  npcs: [
    { id: 'caravan', x: 10, y: 10, pal: 'merchant', still: true, talk: () => shop(['bread', 'fish', 'fig', 'antidote', 'bookmark', 'cloak2'], { greet: 'たびの しょうにん「こんな 夜ふけに さばくを？\nなにか ひつようかい？」' }) },
    people('caravanSign', 9, 10, 'signShop', ['かんばん「たびの しょうにん ― どうぐ・どくけしそう」'], { still: true }),
    { id: 'spring', x: 16, y: 9, pal: 'trav', still: true, talk: async () => { await say('らくだつかい「オアシスは さばくの たからもの。\nさばくの モヤモヤは どくを つかうから 気を つけて。」'); await inn(6, { text: 'らくだつかい「わたしの テントで やすんで いくかい？\nひとばん 6デナリだよ。」' }); } },
    { id: 'deBoss', x: 13, y: 20, pal: 'moya-c1_boss', when: f => !f.c1_boss, talk: deBoss },
  ],
};
async function deBoss() {
  G.bgmLock = true; stopBgm(.6); sfx.dark();
  R.shake(.6);
  await say([
    'まえから、つめたい 風が ふいて きた……',
    '？？？「まて……！ ゆるさぬ……！\nわたしより えらい 王など、いては ならぬ……！」',
    'ページくん「ヘロデ王の 心の『ねたみ』が、\n大きな モヤモヤに なって おいかけて きたんだ！」',
    'マリア「この子を まもって……！」',
    'ページくん「{name}、たちむかおう！\n神さまが きっと まもって くださる！」',
  ]);
  G.bgmLock = false;
  const r = await battle('c1_boss', { intro: 'ねたみの 大モヤモヤが たちふさがった！' });
  if (r !== 'win') { set('c1_bossSeen', false); return; }
  set('c1_boss');
  sfx.light(); await flash(1.2, .7);
  await say([
    'ねたみの 大モヤモヤは はれて きえた！',
    'さばくに 朝日が のぼって きた。',
    'ヨセフ「{name}、ありがとう。神さまが まもって くださった。」',
    'ページくん「この さきが エジプトだよ！」',
  ]);
}

/* ---------- エジプト ---------- */
maps.egypt = {
  name: 'エジプトの 町', bgm: 'desert', fill: '^', houseBase: 's',
  src: [
    '^^^^^^d^^^^^^^^^^^^^^^^^^s~~~^',
    '^zzzzzdzzzzzzzzzzzzzzzzzzs~~~^',
    '^zzzzzdzzzzzzzzzzzzzzzzzzs~~~^',
    '^zzzzzdzzzzzzzzzzzzzzzzzzs~~~^',
    '^PssssssssssPsssssssPsssss~~~^',
    '^sHHHHsssHHHHsssssssHHHsss~~~^',
    '^sHHHHsssHHHHsssKJKsHHHsss~~~^',
    '^sHIDHsssHVDHsssQEQsHDHsss~~~^',
    '^sssssssssssssssssssssssss~~~^',
    '^ssPsssXXsssXXsssPssssssss~~~^',
    '^sssssssssssssssssssssssss~~~^',
    '^sssssssss~~~~~sssssssssss~~~^',
    '^ssPssssss~~~~~sssssssssss~~~^',
    '^sssssssssssssssssssssssss~~~^',
    '^ssHHHsssssHHHsssssssHHHss~~~^',
    '^ssHDHsssssHDHsssssssHDHss~~~^',
    '^sssssssssssssssssssssssss~~~^',
    '^sssPsssssssssssssssssssvs~~~^',
    '^ssssssssssssssssssssssvvs~~~^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^~~~^',
  ],
  tileLooks: Object.assign({}, tileLooks, { '~': 'ナイル川だ。ゆったりと ながれて いる。', v: 'パピルスの くさだ。かみの ざいりょうに なる。', X: 'いちばの だいだ。くだものが ならんで いる。', z: 'とおくに 大きな ピラミッドが 見える。' }),
  looks: [{ x: 3, y: 9, run: palmTreasure }],
  drawUnder(c) {
    const pyr = (cx, base, w, h) => {
      c.fillStyle = '#141420'; c.beginPath(); c.moveTo(cx - w / 2 - 1, base); c.lineTo(cx, base - h - 1); c.lineTo(cx + w / 2 + 1, base); c.fill();
      c.fillStyle = '#ecc882'; c.beginPath(); c.moveTo(cx - w / 2, base); c.lineTo(cx, base - h); c.lineTo(cx, base); c.fill();
      c.fillStyle = '#b8904a'; c.beginPath(); c.moveTo(cx, base - h); c.lineTo(cx + w / 2, base); c.lineTo(cx, base); c.fill();
      c.fillStyle = 'rgba(110,70,30,.3)'; for (let y = base - h + 6; y < base; y += 5) { const k = (base - y) / h * w / 2; c.fillRect(cx - k, y, k * 2, 1); }
    };
    pyr(56, 62, 48, 26); pyr(240, 62, 120, 58); pyr(348, 62, 76, 40);
  },
  warps: [
    { x: 6, y: 0, to: 'desert', tx: 13, ty: 20, dir: 'up' }, { x: 17, y: 7, to: 'church' },
  ],
  chests: [{ x: 22, y: 18, id: 'c1_net', item: 'net' }],
  npcs: [
    { id: 'josephE', x: 5, y: 10, pal: 'joseph', when: f => !f.c1_return, talk: josephEgypt },
    { id: 'maryE', x: 6, y: 10, pal: 'mary', when: f => !f.c1_return, talk: () => say(['マリア「ここなら あんしんね。」', 'マリア「ヘロデ王に 見つからない ように、\n神さまが みちびいて くださったのね。」']) },
    { id: 'stall1', x: 7, y: 8, pal: 'egypt', still: true, talk: () => shop(['fig', 'raisin', 'honey'], { greet: 'くだものや「あまい いちじくに、ほしぶどう！\nナイルの はちみつも あるよ！」' }) },
    { id: 'stall2', x: 12, y: 8, pal: 'merchant', still: true, talk: () => shop(['bread', 'fish', 'antidote'], { greet: 'いちばの しょうにん「パンと さかなは いかが？\nさばくの どくには どくけしそうだよ！」' }) },
    people('stallSign', 10, 9, 'signShop', ['かんばん「いちば ― くだもの・パン・どくけしそう」'], { still: true }),
    people('egy1', 16, 10, 'egypt', ['「ここは ナイル川の ほとりの 町。\nむかし、ヨセフと いう ヘブル人が\nこの 国を すくった ことも あるんだよ。」\n（創世記 41章）', '「くわしい はなしは、北の 東がわの 家の\nかたりべに きくと いい。」'], { wander: 2 }),
    people('egy2', 17, 13, 'woman2', ['「たびの 人ね。ゆっくり して いって。」', '「ナイル川の おかげで、さばくの 中でも\nむぎが よく そだつのよ。」'], { wander: 1 }),
    { id: 'egyKid', x: 9, y: 16, pal: 'kid', wander: 1, talk: egyKid },
    { id: 'catLady', x: 6, y: 16, pal: 'woman2', talk: catLady },
    { id: 'egyCat', x: 25, y: 17, pal: 'cat', dir: 'left', when: f => f.c1_catQ && !f.c1_cat, talk: egyCat },
    { id: 'fisher', x: 25, y: 13, pal: 'trav', dir: 'right', talk: fisher },
    { id: 'lonely', x: 15, y: 13, pal: 'kid', talk: lonelyBoy },
  ],
  async onEnter() {
    const f = F();
    if (f.c1_boss && !f.c1_egypt) {
      set('c1_egypt'); setParty([]);
      await say(['エジプトに ついた！', 'ヨセフ「ここで しばらく くらそう。」', 'これは、主が 預言者を とおして\n『わたしは エジプトから わたしの 子を よびだした』と\n言われた ことが なる ためで あった。\n（マタイ 2:15）', 'ページくん「町を 見て まわったら、ヨセフさんに はなしかけてね。\nやどやは『INN』の かんばんの たてものだよ。」']);
    }
  },
};
maps.egypt.warps.push(R.door(4, 7, 'egy_inn', 'inn'), R.door(11, 7, 'egy_shop', 'shop'), R.door(21, 7, 'egy_story'), R.door(4, 15, 'egy_cat'), R.door(12, 15, 'egy_home'), R.door(22, 15, 'egy_fish'));
maps.egy_inn = R.makeRoom('inn', { id: 'egy_inn', name: 'エジプトの やどや', bgm: 'desert', ret: { map: 'egypt', x: 4, y: 8 },
  keeper: { pal: 'egypt', talk: () => inn(12, { text: 'やどやの 主人「INNへ ようこそ。\nひとばん 12デナリだよ。」' }) },
  npcs: [people('egyGuest', 7, 3, 'trav', ['たびびと「らくだに のって、とおい 国から きたんだ。」'], { wander: 1 })] });
maps.egy_shop = R.makeRoom('shop', { id: 'egy_shop', name: 'エジプトの どうぐや', bgm: 'desert', ret: { map: 'egypt', x: 11, y: 8 },
  keeper: { pal: 'egypt', talk: () => shop(['bread', 'fish', 'fig', 'antidote', 'bookmark', 'cloak2', 'staff2'], { greet: 'エジプトの しょうにん「ようこそ エジプトへ！」' }) } });
maps.egy_story = R.makeRoom('home', { id: 'egy_story', name: 'かたりべの 家', bgm: 'desert', ret: { map: 'egypt', x: 21, y: 8 },
  npcs: [{ id: 'storyteller', x: 5, y: 2, pal: 'old', dir: 'down', talk: storyteller }] });
maps.egy_cat = R.makeRoom('home', { id: 'egy_cat', name: 'ねこの 家', bgm: 'desert', ret: { map: 'egypt', x: 4, y: 16 },
  chests: [{ x: 7, y: 2, id: 'c1_ec', item: 'fig', n: 2 }],
  npcs: [{ id: 'kitten', x: 2, y: 2, pal: 'cat', dir: 'right', talk: () => say('こねこ「ミャア。」（おかあさんねこを まって いる みたいだ）') }] });
maps.egy_home = R.makeRoom('home', { id: 'egy_home', name: 'エジプトの 家', bgm: 'desert', ret: { map: 'egypt', x: 12, y: 16 },
  chests: [{ x: 1, y: 4, id: 'c1_eh', gold: 35 }],
  npcs: [people('egyMom', 5, 2, 'egypt', ['おかあさん「うちの 子が ひとりぼっちで、\nいつも 水路の そばに いるの。」', 'おかあさん「よかったら、なかよく して あげてね。」'], { wander: 1 })] });
maps.egy_fish = R.makeRoom('home', { id: 'egy_fish', name: 'りょうしの 小屋', bgm: 'desert', ret: { map: 'egypt', x: 22, y: 16 },
  chests: [{ x: 7, y: 4, id: 'c1_ef', item: 'fish', n: 2 }],
  npcs: [people('fishWife', 3, 2, 'woman', ['おくさん「おっとは ナイルの りょうし なの。」', 'おくさん「あみが ないと しごとに ならないのよ……。」'], { wander: 1 })] });
/* ---- エジプトの サブイベント ---- */
async function storyteller() {
  const f = F();
  if (f.c1_storyDone) return say('かたりべ「つらい ときも、神さまは わすれて いない。\nヨセフの おはなしを おぼえて おいて おくれ。」');
  await say([
    'かたりべ「ようこそ。むかしの おはなしを きいて いくかね？」',
    'かたりべ「むかし、ヨセフと いう わかものが いた。\nヤコブの 12人の 子どもの ひとりじゃ。」',
    'かたりべ「ヨセフは にいさんたちに ねたまれて、\nエジプトへ どれいと して うられて しまった。」\n（創世記 37章）',
    'かたりべ「でも 神さまは ヨセフと ともに おられた。\nヨセフは ファラオの ゆめを とき、エジプトの 大臣に なった。」\n（創世記 41章）',
    'かたりべ「ききんの とき、にいさんたちが 食べものを もとめて\nエジプトへ やって きた……。」',
  ], true);
  const c = await choose(['ヨセフは しかえし した', 'ヨセフは ゆるした'], { title: 'ヨセフは どうしたと おもう？', cls: 'wide' }); hide();
  if (c === 0) await say('かたりべ「ふふ、そう おもうかね。\nでも ヨセフは ちがったんじゃ。」');
  else { sfx.good(); await say('かたりべ「そのとおり！」'); }
  await say(['かたりべ「ヨセフは ないて、にいさんたちを だきしめ、ゆるしたんじゃ。」\n（創世記 45章）', 'かたりべ「そして こう 言った。」']);
  await learnVerse(V.good);
  set('c1_storyDone'); give('fig', 2);
  await say(['かたりべ「ねたみは わるい ことを うむ。\nでも 神さまは それさえ よい ことに かえて くださる。」', 'かたりべ「ききに きて くれた おれいに、いちじくを あげよう。」', 'いちじくを 2こ もらった！', 'ページくん「イエスさまの 家族も、ヨセフと おなじ ように\nエジプトで まもられて いるんだね。」']);
}
async function catLady() {
  const f = F();
  if (f.c1_catDone) return say('おばさん「ねこちゃん、もう にげないで いて くれるわ。ありがとう！」');
  if (f.c1_cat) {
    set('c1_catDone'); giveGold(50); sfx.coin();
    return say(['おばさん「まあ、うちの ねこ！ つれて きて くれたのね！」', 'ねこ「ニャーン。」', 'おばさん「こねこたちも よろこぶわ。おれいに 50デナリを どうぞ。」', '50デナリ もらった！']);
  }
  if (f.c1_catQ) return say('おばさん「ねこは 水が きらいなのに、\nなぜか 川の ほうへ いったみたいなの。」');
  set('c1_catQ');
  await say(['おばさん「うちの ねこが いなく なっちゃったの……。」', 'おばさん「家で こねこたちが まって いるのに。\nみかけたら つれて きて くれる？」', 'ページくん「どこに いったのかな。町じゅう さがして みよう！」']);
}
async function egyCat() {
  set('c1_cat'); sfx.item();
  await say(['ねこ「ニャッ！」', 'ねこは パピルスの くさむらで さかなを ねらって いた。', '{name}は ねこを そっと だきあげた。', 'ページくん「おばさんの ところへ つれて いこう！」']);
}
async function fisher() {
  const f = F();
  if (f.c1_netDone) return say('りょうし「あみの おかげで、きょうも たいりょうだ！」');
  if (hasItem('net')) {
    takeItem('net'); set('c1_netDone'); give('fish', 3); giveGold(20); sfx.coin();
    return say(['りょうし「おお！ それは おれの あみ！」', 'りょうし「みなみの パピルスの そばに あったのか。\nありがとう！ とれたての さかなを もって いきな！」', 'やきざかなを 3こと 20デナリ もらった！']);
  }
  return say(['りょうし「こまった……。きのうの かぜで、\nあみが どこかへ とんで いって しまったんだ。」', 'りょうし「川ぞいの 南の ほうかなあ……。」']);
}
async function lonelyBoy() {
  const f = F();
  if (f.c1_lonely) return say('こども「{name}、また あそぼうね！ もう さびしくないよ！」');
  await say(['こども「……ぼく、ずっと ひとりぼっち なんだ。」', 'こども「よその 国から きたから、だれも あそんで くれないの……。」']);
  sfx.dark(); R.shake(.4);
  await say('こどもの まわりに、くらい モヤモヤが あつまって きた！');
  const r = await battle('c1_lonely', { intro: 'さびしんぼモヤモヤが あらわれた！' });
  if (r !== 'win') return;
  set('c1_lonely'); give('honey'); sfx.fanfare();
  await say(['こども「あれ？ なんだか 心が あったかく なった！」', 'こども「ねえ、{name}。ぼくの ともだちに なって くれる？」', 'ページくん「もちろん！ イエスさまの 家族も、\nこの 国では よその 国の 人なんだよ。」', 'こども「わあ、うれしい！ これ、ぼくの たからものの はちみつ！」', 'はちみつを もらった！']);
}
async function egyKid() {
  if (F().c1_palm) return say('こども「ひみつの たから、みつけた？ えへへ。」');
  return say(['こども「ピラミッド、すごいでしょ！\nとおくに ある 大きな 三かくの おはか だよ！」', 'こども「あのね、ひみつ おしえて あげる。\nいちばの 西の やしの木の ねもとに、たからが うまってるんだって！」']);
}
async function palmTreasure() {
  if (F().c1_palm) return say('やしの木だ。ねもとには もう なにも ない。');
  set('c1_palm'); give('honey'); giveGold(40); sfx.item();
  await say(['やしの木の ねもとを しらべた。', 'すなの 中から つぼが でて きた！', 'はちみつと 40デナリを みつけた！']);
}
async function josephEgypt() {
  await say('ヨセフ「エジプトでの くらしにも なれて きたよ。」', true);
  const c = await choose(['じかんを すすめる', 'まだ 町を 見て まわる']); hide();
  if (c !== 0) return say('ヨセフ「ゆっくり 見て おいで。\nつかれたら『INN』の やどやで やすむと いい。」');
  // ナザレへ かえり、12年後の 神殿へ
  G.bgmLock = true; stopBgm(1);
  await fadeOut(1);
  await cut(R.CUTS.black, { fade: false });
  await fadeIn(.3);
  await say([
    '―― それから しばらく たって、ヘロデ王は しんだ。',
    'ゆめの 中で、主の 天使が ヨセフに あらわれた。',
    '天使「おきなさい。子どもと その 母を つれて、イスラエルの 地へ かえりなさい。」\n（マタイ 2:19-21）',
    'ヨセフたちは ガリラヤの ナザレの 町に かえって くらした。\n（マタイ 2:23）',
  ]);
  set('c1_return');
  await wait(.6);
  sfx.light();
  await say(['―― そして 12年が たった。', 'イエスさまが 12さいの とき、家族は すぎこしの まつりの ために\nエルサレムの 神殿へ のぼった。\n（ルカ 2:41-42）']);
  await say(['まつりが おわって かえる とちゅう、ヨセフと マリアは 気が ついた。', 'マリア「イエスが いない！」', 'ヨセフ「なかまの 中に いると 思って いたのに……！」\n（ルカ 2:43-45）', 'ページくん「たいへんだ！ エルサレムへ もどって さがそう！」']);
  G.bgmLock = false;
  G.fade = 1;
  R.setMap('temple', 14, 33, 'up');
  G.scene = 'map';
  await fadeIn(1);
  await say(['ここは エルサレムの 神殿。', 'マリア「3日も さがして いるのに……」', 'ページくん「神殿は とても ひろいね。\n入り口の にわ、女の にわ、そして いちばん おく……。」', 'ページくん「いろんな 人に きいて、おくへ すすもう！」']);
}

/* ---------- エルサレムの 神殿（入り口の にわ → 女の にわ → 先生たちの ところ） ----------
   じゅんばんに 3つの できごとを クリアすると おくへ すすめる。
   ① 入り口の にわ：にげた はとを 3わ つかまえる → まずしい 家族が はとを ささげられる（ルカ 2:24・レビ記 12:8）→ 門が ひらく
   ② 女の にわ：日が くれて くらい。ともしびを 4つ ともす（詩篇 119:105）→ おばあさんが アンナさんの はなしを する（ルカ 2:36-38）
   ③ ニカノルの門：レビびとの 聖書の しつもんに 3つ こたえる → 先生たちの まん中の イエスさまに あえる（ルカ 2:46-47） */
const DOVES = [[8, 31], [26, 27], [3, 23]];
const LAMPS = [[3, 11], [26, 11], [3, 18], [26, 18]];
const doveN = f => DOVES.filter((_, i) => f['c1_dove' + i]).length;
const lampN = f => LAMPS.filter((_, i) => f['c1_lamp' + i]).length;
Object.assign(R.ANIMALS, {
  lampOff: { rows: ['.........', '.........', '....s....', '..kYYYk..', '..kYYYk..', '...kyk...', '....y....', '....y....', '....y....', '...kyk...', '..kyyyk..', '.kyyyyyk.', '.kkkkkkk.'], pal: { y: '#c8a040', Y: '#6a5020', s: '#8a8a90' } },
  lampOn:  { rows: ['....o....', '...oro...', '...ror...', '..kyyyk..', '..kYYYk..', '...kyk...', '....y....', '....y....', '....y....', '...kyk...', '..kyyyk..', '.kyyyyyk.', '.kkkkkkk.'], pal: { y: '#f0c840', Y: '#a87a18', o: '#ffd24a', r: '#ff7a1a' } },
});
R.GLOWY.add('lampOn');
const C_ROW = 'WccccccccccccccccccccccccccccW', C_PIL = 'WcGccGccGccGccccccGccGccGccGcW';
const M_ROW = 'WmmmmmmmmmmmmmmmmmmmmmmmmmmmmW', M_PIL = 'WmGmmmGmmmmmmmmmmmmmmmmGmmmGmW';
maps.temple = {
  name: 'エルサレムの 神殿', bgm: 'temple', fill: 'W', houseBase: 'c',
  dark: f => (f.c1_tDoves && !f.c1_tLamps ? .5 : 0),
  src: [
    'WWWWWWWWWWWWWWWWWWWWWWWWWWWWWW', // 0
    M_ROW, M_PIL, M_ROW, M_ROW, M_PIL, M_ROW, M_ROW, M_PIL, //  1〜8　先生たちの ところ
    'WWWWWWWWWWWWWWmWWWWWWWWWWWWWWW', // 9　ニカノルの門
    M_ROW, M_ROW, M_ROW, 'WmmmXXXmmmmmmmmmmmmmmmmXXXmmmW', M_ROW, M_ROW, M_ROW, M_ROW, M_ROW, M_ROW, // 10〜19　女の にわ
    'WWWWWWWWWWWWWWcWWWWWWWWWWWWWWW', // 20　うつくしの門
    C_ROW, C_PIL, C_ROW, C_ROW, 'WccXXXccccccccccccccccccXXXccW', C_ROW, C_ROW, C_ROW, C_PIL, C_ROW, C_ROW, C_ROW, C_ROW, // 21〜33　入り口の にわ
    'WWWWWWWWWWWWWWccWWWWWWWWWWWWWW', // 34
  ],
  tileLooks: Object.assign({}, tileLooks, { X: 'ささげものを いれる はこや、しょうにんの だいだ。' }),
  warps: [
    { x: 14, y: 34, to: 'nazareth', tx: 14, ty: 24, dir: 'up', when: f => f.c1_clear, deny: () => say('マリア「イエスを 見つけるまで かえれないわ！」') },
    { x: 15, y: 34, to: 'nazareth', tx: 15, ty: 24, dir: 'up', when: f => f.c1_clear, deny: () => say('マリア「イエスを 見つけるまで かえれないわ！」') },
  ],
  npcs: [
    /* ---- 入り口の にわ ---- */
    { id: 'maryT', x: 13, y: 32, pal: 'mary', when: f => !f.c1_found, talk: () => say(F().c1_tDoves ? ['マリア「おくの にわへ 入れるのね。\nイエス……どうか ぶじで いて。」'] : ['マリア「イエス……どこに いるの……」']) },
    { id: 'josephT', x: 16, y: 32, pal: 'joseph', when: f => !f.c1_found, talk: () => say('ヨセフ「神殿の 中は ひろい。手分けして さがそう。」') },
    { id: 'poorDad', x: 20, y: 28, pal: 'trav', dir: 'left', talk: poorFamily },
    people('poorMom', 21, 28, 'woman', f => f.c1_tDoves ? ['おかあさん「この 子も、神さまに まもられて\n大きく なりますように。」'] : ['おかあさん「この 赤ちゃんが ぶじに うまれた おれいに、\n神さまに ささげものを しに きたの。」'], { dir: 'left' }),
    { id: 'doveSeller', x: 4, y: 24, pal: 'merchant', still: true, talk: doveSeller },
    { id: 'changer', x: 25, y: 24, pal: 'merchant', still: true, talk: () => shop(['bread', 'fish', 'fig', 'bookmark'], { greet: 'りょうがえやの しょうにん「とおくから きた 人の お金を\nとりかえて いるんだ。たびの どうぐも どうぞ。」' }) },
    ...DOVES.map(([x, y], i) => ({ id: 'dove' + i, x, y, pal: 'dove', wander: 2, when: f => !f['c1_dove' + i], talk: () => catchDove(i) })),
    { id: 'gate1', x: 14, y: 20, pal: 'guard', dir: 'down', when: f => !f.c1_tDoves, talk: () => say(['もんばん「この 先は『女の にわ』。いのる ための ばしょだ。」', 'もんばん「まつりで こんで いるから、ようじの ない 人は\n通せないよ。」', 'もんばん「男の子を さがして いる？ ……この にわで\n見かけた 人が いないか、きいて ごらん。」']) },
    people('gate1b', 13, 21, 'guard', ['もんばん「さがして いる 子が 見つかると いいね。」'], { dir: 'right', when: f => f.c1_tDoves }),
    people('pilgrim', 7, 28, 'crowd', ['じゅんれいの 人「すぎこしの まつりは、むかし 神さまが\nイスラエルを エジプトから すくい出した ことを\nおぼえる まつりだよ。」\n（出エジプト記 12:17）'], { wander: 1 }),
    people('simeonFriend', 22, 31, 'old', ['おじいさん「むかし シメオンと いう 人が、赤ちゃんを だいて\n『わたしの 目は あなたの すくいを 見ました』と\n言ったそうじゃ。」\n（ルカ 2:30）']),
    people('templeKid', 10, 26, 'kid', ['こども「すくいぬしは ベツレヘムで うまれるって、\nミカと いう よげんしゃが 言ったんだって！」\n（ミカ書 5:2）'], { wander: 1 }),
    /* ---- 女の にわ ---- */
    { id: 'prayGran', x: 14, y: 15, pal: 'woman2', dir: 'down', talk: prayGran },
    ...LAMPS.map(([x, y], i) => ({ id: 'lampOff' + i, x, y, pal: 'lampOff', still: true, when: f => !f['c1_lamp' + i], talk: () => lightLamp(i) })),
    ...LAMPS.map(([x, y], i) => ({ id: 'lampOn' + i, x, y, pal: 'lampOn', still: true, when: f => f['c1_lamp' + i], talk: () => say('ともしびが あかあかと もえて いる。') })),
    people('prayWoman', 8, 16, 'woman', ['女の 人「ここは『女の にわ』。女の 人も 男の 人も、\nここまで 入って いのれるのよ。」', '女の 人「あの はこには、みんなが 神さまへの\nささげものを いれるの。」']),
    people('prayMan', 21, 14, 'crowd2', ['おじさん「すぎこしの まつりの あいだ、\nこの にわは いのる 人で いっぱいさ。」'], { wander: 1 }),
    { id: 'gate2', x: 14, y: 9, pal: 'priest', dir: 'down', when: f => !f.c1_tQuiz, talk: leviteTalk },
    people('gate2b', 13, 10, 'priest', ['レビびと「あの 男の子と、ぜひ はなして ごらん。」'], { dir: 'right', when: f => f.c1_tQuiz }),
    /* ---- 先生たちの ところ ---- */
    { id: 'jesus12', x: 14, y: 3, pal: 'jesusKid', when: f => !f.c1_clear, talk: foundJesus },
    people('teach1', 13, 2, 'teacher', ['先生「この 子は なんと かしこいのだ。\nわたしたちの しつもんに みごとに こたえる。」\n（ルカ 2:47）'], { dir: 'down' }),
    people('teach2', 15, 2, 'teacher', ['先生「12さいで これほど 神さまの ことを わかって いるとは……。」'], { dir: 'down' }),
    people('teach3', 12, 4, 'teacher', ['先生「きいた ことも ない ような おはなしを する 子じゃ。」'], { dir: 'right' }),
    people('teach4', 16, 4, 'teacher', ['先生「この 子は いったい だれの 子だろう？」'], { dir: 'left' }),
    people('singer', 22, 6, 'priest', ['うたう レビびと「『主の 家に 行こう』と 言われた とき、\nわたしは よろこんだ。」\n（詩篇 122:1）'], { wander: 1 }),
  ],
};
async function poorFamily() {
  const f = F();
  if (f.c1_tDoves) return say(['おとうさん「ささげものが できたよ。\nほんとうに ありがとう。」', 'おとうさん「あの 男の子にも、あえると いいね。」']);
  if (f.c1_tDovesQ) return say(`おとうさん「はとは 3わ にげたらしい。\nにわの どこかに いるはずだよ。」（${doveN(f)}/3）`);
  set('c1_tDovesQ');
  return say([
    'おとうさん「こまったなあ……。」',
    'おとうさん「赤ちゃんが うまれた おれいに、神さまに\nささげものを しに きたんだ。」',
    'おとうさん「ひつじを ささげる お金は ないから、\nはとを 2わ ささげる つもりだったんだ。」\n（レビ記 12:8）',
    'おとうさん「ところが、はとやさんの かごが こわれて、\nはとが にげて しまったんだって……。」',
    'ページくん「にげた はとを つかまえて、\nはとやさんに かえして あげよう！」',
  ]);
}
async function doveSeller() {
  const f = F();
  if (f.c1_tDoves) return shop(['bread', 'fish', 'fig', 'bookmark'], { greet: 'はとやさん「ささげものの はとも あるよ。\nたびの どうぐも どうぞ。」' });
  if (doveN(f) >= DOVES.length) return dovesDone();
  set('c1_tDovesQ');
  return say(['はとやさん「たいへんだ！ かごが こわれて、\nはとが 3わ にげちゃったんだ！」', `はとやさん「にわの どこかに いるはずなんだけど……\nつかまえて きて くれないか？」（${doveN(f)}/3）`]);
}
async function catchDove(i) {
  if (!F().c1_tDovesQ) return say('はとが いる。……だれかの かごから にげて きたのかな？');
  set('c1_dove' + i); sfx.item();
  const n = doveN(F());
  await say([`{name}は はとを そっと つかまえた！（${n}/3）`].concat(n >= DOVES.length ? ['ページくん「3わ ぜんぶ つかまえた！\nはとやさんに かえしに いこう！」'] : []));
}
async function dovesDone() {
  await say(['はとやさん「わあ、3わとも つかまえて くれたのか！\nありがとう！」', 'はとやさん「あの まずしい 家族の はなしは きいたよ。\nおれいに、あの 人たちに はとを 2わ ただで あげよう。」']);
  await fadeOut(.4); set('c1_tDoves'); sfx.good(); await fadeIn(.4);
  await say([
    'おとうさん「ありがとう！ これで 神さまに\nかんしゃの ささげものが できる！」',
    'ページくん「マリアさんと ヨセフさんも、赤ちゃんの イエスさまを\nつれて きた とき、はとを 2わ ささげたんだよ。」\n（ルカ 2:22-24）',
    'おとうさん「そういえば……12さいくらいの 男の子が、\nおくの にわへ 入って いったよ。」',
    'おとうさん「目を かがやかせて、まるで じぶんの 家に\nかえって きた みたいだった。」',
    'もんばん「さがして いる 子か。よし、とおって いいぞ。」',
    '……いつのまにか、日が かたむいて きた。',
    'ページくん「くらく なって きたね。おくの にわへ いそごう！」',
  ]);
}
async function prayGran() {
  const f = F();
  if (f.c1_tLamps) return say(['おばあさん「『あなたの みことばは わたしの 足の ともしび、\nわたしの みちの ひかりです。』」\n（詩篇 119:105）', 'おばあさん「あの 子に、はやく あえると いいわね。」']);
  if (lampN(f) >= LAMPS.length) return lampsDone();
  if (f.c1_tLampQ) return say(`おばあさん「ともしびは 4つ あるの。\nにわの すみっこを 見て ごらん。」（${lampN(f)}/4）`);
  if (!f.c1_tDoves) return say('おばあさん「…………。」\n（しずかに いのって いる）');
  set('c1_tLampQ');
  return say([
    'おばあさんが しずかに いのって いる。',
    'おばあさん「わたしは まいにち、ここで いのって いるの。」',
    'おばあさん「まあ、男の子を さがして いるの？\n……くらくて、かおが よく 見えないわね。」',
    'おばあさん「ともしびの あぶらが きれて しまったの。\nこの あぶらで、4つの ともしびに 火を ともして くれる？」',
    'あぶらの つぼを あずかった！',
  ]);
}
async function lightLamp(i) {
  if (!F().c1_tLampQ) return say('ともしびの だいだ。あぶらが きれて、火が きえて いる。');
  set('c1_lamp' + i); sfx.light();
  const n = lampN(F());
  await say([`ともしびに 火を ともした！（${n}/4）`].concat(n >= LAMPS.length ? ['ページくん「4つ ぜんぶ ついた！\nおばあさんに しらせよう。」'] : []));
}
async function lampsDone() {
  set('c1_tLamps'); sfx.good();
  await say([
    'おばあさん「まあ、あかるく なった！ ありがとう。」',
    'おばあさん「『あなたの みことばは わたしの 足の ともしび、\nわたしの みちの ひかりです。』」\n（詩篇 119:105）',
    'おばあさん「……あかりの 中で 思い出したわ。\nわたしの おともだちの アンナさんの こと。」',
    'おばあさん「12年まえ、アンナさんは ここで 赤ちゃんを 見て、\n神さまに かんしゃ して、すくいを まって いる 人たちに\nその 子の ことを はなしたの。」\n（ルカ 2:36-38）',
    'おばあさん「あの ときの 赤ちゃんと おなじ 目を した 男の子が、\nこの 3日、おくの 門の 先で 先生たちと はなして いるわ。」',
    'ページくん「きっと イエスさまだ！ おくの 門へ いこう！」',
  ]);
}
async function leviteTalk() {
  await say(['レビびと「この 先は、先生たちが 聖書を おしえて いる ところだ。」', 'レビびと「先生たちの ところへ 行きたいなら、\n聖書の しつもんに 3つ こたえて ごらん。」']);
  const c = await choose(['こたえる', 'あとで']); hide();
  if (c !== 0) return say('レビびと「いつでも おいで。」');
  const QS = [
    { q: 'しつもん 1\nすぎこしの まつりは、神さまが イスラエルの 人を\nどこから すくい出した ことを おぼえる まつり？', c: ['エジプト', 'ローマ', 'バビロン'], ref: '出エジプト記 12:17' },
    { q: 'しつもん 2\n神さまが やくそくした すくいぬしが\nうまれる 町は どこ？', c: ['ベツレヘム', 'ナザレ', 'エリコ'], ref: 'ミカ書 5:2' },
    { q: 'しつもん 3\n「きけ、イスラエル。……あなたは 心を つくし、\nたましいを つくし、ちからを つくして、\n○○を あいしなさい。」○○に 入るのは？', c: ['あなたの 神、主', 'じぶん', 'たからもの'], ref: '申命記 6:4-5' },
  ];
  for (const q of QS) {
    for (;;) {
      const opts = R.shuffle(q.c.slice());
      const i = await choose(opts, { title: q.q }); hide();
      if (opts[i] === q.c[0]) { sfx.good(); await say(`レビびと「せいかい！」\n（${q.ref}）`); break; }
      sfx.bad(); await say('レビびと「おしい！ もう いちど かんがえて ごらん。」');
    }
  }
  set('c1_tQuiz'); sfx.fanfare();
  await say([
    'レビびと「みごとだ！ きみも あの 男の子に まけない くらい、\n神さまの ことばを よく しって いるね。」',
    'レビびと「3日まえから、先生たちの まん中に すわって、\nきいたり しつもん したり して いる 子が いるんだ。」\n（ルカ 2:46）',
    'レビびと「さあ、とおりなさい。」',
  ]);
}
async function foundJesus() {
  await say([
    'イエスさまが 先生たちの まん中に すわって、\nはなしを きいたり、しつもん したり して いた。\n（ルカ 2:46）',
    'イエスさま「{name}！ きて くれたんだね。」',
  ]);
  await fadeOut(.5); set('c1_found');
  await fadeIn(.5);
  await say([
    'マリアと ヨセフが かけよって きた。',
    'マリア「イエス、どうして こんな ことを したの？\nおとうさんも わたしも しんぱいして さがして いたのよ。」',
    'イエスさま「どうして わたしを さがしたのですか？\nわたしが 父の 家に いる ことを、\nごぞんじ なかったのですか？」\n（ルカ 2:48-49）',
    'ページくん「『父の 家』……。イエスさまは、神さまが\nほんとうの おとうさん だって、わかって いたんだね。」',
    'それから イエスさまは いっしょに ナザレに かえり、\nふたりに したがって くらした。\n（ルカ 2:51）',
  ]);
  sfx.light(); await flash(1, .6);
  await learnVerse(V.grow);
  set('c1_clear');
  await say(['ページくん「{name}、だい1しょうは これで おしまい！」', 'ページくん「つぎは 大きく なった イエスさまの おはなしだよ。\nページを めくろう！」']);
  await R.chapterClear(1);
}

/* ========== だい1しょう ========== */
R.addChapter({
  no: 1,
  rare: 'c1_rare',
  title: 'イエスさまの たんじょうと 子どもの ころ',
  gear: 'belt',
  start: { map: 'nazareth', x: 14, y: 22, dir: 'up' },
  maps, enemies, items, quiz,
  async intro() {
    R.setRest('nazareth', 6, 13);
    await say([
      '― ナザレの 村 ―',
      'ページくん「ここは ナザレ。いまから 2000年 いじょう まえの せかいだよ。」',
      'ページくん「むかしから 神さまは『すくいぬしを おくる』と\nやくそく して いたんだ。」',
      'ページくん「村の 北の 西がわに、マリアさんと いう 人の 家が あるよ。\nいって みよう！」',
      'ページくん「こまったら『メニュー』（Xキー）を ひらいて\n『ページくんに きく』を えらんでね。」',
      'ページくん「つかれたら、村の 東の やどの おばさんの ところで\nやすめるよ。」',
      'ページくん「それから、村の 西の『きょうかい』で いのると、\nぼうけんを きろく できるよ。」',
      'ページくん「きろく できるのは きょうかい だけ！\nやめる まえには かならず いのってね。」',
    ]);
  },
  hint(f) {
    if (!f.c1_mary) return '村の 北の 西がわ、ヨセフさんと マリアさんの 家へ いこう。';
    if (!f.c1_donkeyQ) return 'ヨセフさんに はなしを きこう。';
    if (!f.c1_donkey) return 'にげた ろばは、村の みなみの みちの 北がわ（東の ほう）に いるらしいよ。';
    if (!f.c1_depart) return 'ろばを つれて、ヨセフさんの 家へ もどろう。';
    if (!f.c1_pass) return 'みなみの みちを すすんで ベツレヘムへ。せまい やまみちに 大きな モヤモヤが いるよ。レベルを あげて いこう。';
    if (!f.c1_inn3) return 'ベツレヘムの やどやを さがそう。「INN」の かんばんが ある やどやを ぜんぶ まわって みて。';
    if (!f.c1_born) return '町の 南東の 家畜小屋へ いこう。';
    if (!f.c1_angels) return 'ベツレヘムの 東の 門から、ひつじかいの おかへ いって みよう。たきびの ところだよ。';
    if (!f.c1_lamb) return 'おかの 北の どうくつで、まいごの 子ひつじを さがそう。くらいから 気を つけてね。';
    if (!f.c1_lambBack) return '子ひつじを ひつじかいの おかへ つれて かえろう。';
    if (!f.c1_visit) return 'ベツレヘムの 家畜小屋へ もどろう。';
    if (!f.c1_magiGuide) return 'ベツレヘムの ひろばに いる 博士たちに はなしかけよう。';
    if (!f.c1_magi) return '博士たちを、町の 西がわの ヨセフさんたちの 家へ あんない しよう。';
    if (!f.c1_boss) return 'ベツレヘムの 南の 門から さばくを とおって エジプトへ にげよう。さばくの おわりに なにかが まって いる……。オアシスの らくだつかいの テントで やすめるよ。どくけしそうも わすれずに。';
    if (!f.c1_return) return 'エジプトの 町で、ヨセフさんに はなしかけよう。';
    if (!f.c1_tDoves) return f.c1_tDovesQ ? `にげた はとを つかまえて、入り口の にわの はとやさんに かえそう（${doveN(f)}/3）。` : '神殿の 入り口の にわで、こまって いる 家族に はなしを きこう。';
    if (!f.c1_tLamps) return f.c1_tLampQ ? (lampN(f) >= 4 ? 'いのって いる おばあさんに しらせよう。' : `女の にわの すみの ともしびに 火を ともそう（${lampN(f)}/4）。`) : '女の にわで、いのって いる おばあさんに はなしかけよう。';
    if (!f.c1_tQuiz) return 'おくの 門の レビびとの しつもんに こたえよう。';
    if (!f.c1_found) return '神殿の いちばん おくで、イエスさまを さがそう。';
    return 'だい2しょうを まってね！ それまで すきな ところを たんけん しよう。';
  },
});

/* ========== はじまり（せいしょの 中へ） ========== */
R.prologue = async () => {
  R.G.scene = 'cut'; R.G.cutDraw = R.CUTS.black; R.updateStatus();
  await say([
    '― ある 日曜日の よる ―',
    '{name}は 教会で もらった せいしょを ひらいた。',
    'すると……ページが きらきら ひかりはじめた！',
  ]);
  sfx.light(); await flash(1.2, .9);
  await say([
    '？？？「やあ、{name}！」',
    'ページくん「ぼくは ページくん。せいしょの 本から とびだして きたんだ。」',
    'ページくん「せいしょには、イエスさまの おはなしが いっぱい かいて あるんだよ。」',
    'ページくん「いっしょに せいしょの せかいに はいって、\nイエスさまの 一生を この目で 見に いこう！」',
    'ページくん「うまれた ときから、天に のぼられる ときまで……\nぜんぶで 7つの おはなし。7しょう あるんだ。」',
    'ページくん「とちゅうで『モヤモヤ』…… 心の 中の よくない 気もちが\nじゃまを してくるけど、いっしょなら だいじょうぶ！」',
    'ページくん「さあ、ページを めくるよ！」',
  ]);
  sfx.light(); await flash(1.6, 1);
};
})();
