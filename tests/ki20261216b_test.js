// KI verbessern (16.12.2026, Paket 2): die KI reagiert auf meine Zauber, meine gezogenen Karten und meine Kreaturen (Rhystic Study, Smothering Tithe, Orcish Bowmasters, Blood Artist …). Kartentext aus oracle_decks.json (Scryfall).
const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const OD = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'oracle_decks.json'), 'utf8')).map(([n, type, o, mc, cmc]) => [n, {n, type, o, mc, cmc}]));
(async () => {
  $('#lName').value = 'Lukas'; $('#lSolo').click(); await wait(30); ev('closeModal()');
  ev('startBot("Test", "Test", Array(30).fill(0).map(() => ({n:"Island", type:"Basic Land — Island", o:""})))'); ev('injectBot(); commit()'); await wait(30);
  const reset = () => { ev('BOT.bf = []; BOT.hand = []; BOT.gy = []; BOT.life = 20; S.bf = []; S.hand = []; S.gy = []; S.life = 20; TURN = {active:BOT_ID, n:30, starter:BOT_ID, phase:2}; botChanged(); commit()'); };
  const lands = (k, type) => { for(let i = 0; i < k; i++){ w.__l = ev('newCard')({n:'Land' + i, type, o:'', img:null}); ev('BOT.bf.push(window.__l)'); } };
  const real = n => { w.__h = ev('newCard')({...OD[n], img:null}); ev('BOT.hand.push(window.__h); botChanged()'); return w.__h; };
  const mine = (n, type, o, mc, cmc, pw, tg) => { w.__m = ev('newCard')({n, type, o, mc, cmc, pw, tg, img:null}); ev('S.bf.push(window.__m); commit()'); return w.__m; };


  const kiCre = (n, pw, tg, extra = {}) => { w.__b = ev('newCard')({n, type:'Creature — Giant', o:'', mc:'{4}{B}', cmc:5, pw, tg, img:null, ...extra}); ev('BOT.bf.push(window.__b); botChanged()'); return w.__b; };
  const lib = k => ev(`BOT.library = Array(${k}).fill(0).map((_, i) => newCard({n:"Island" + i, type:"Basic Land — Island", o:"", img:null}))`);

  const pw = (n, loy) => { w.__pw = ev('newCard')({n, type:'Legendary Planeswalker — Test', o:'+1: Draw a card.', mc:'{2}{U}{U}', cmc:4, loy, img:null}); w.__pw.c = loy; w.__pw.cn = 'loyalty'; ev('S.bf.push(window.__pw); commit()'); return w.__pw; };
  const tok = (n, p, t) => { const x = mine(n, 'Token Creature — Soldier', '', '', 0, p, t); x.tok = true; return x; };
  const eot = async () => { ev('TURN = {active:me.id, n:30, starter:BOT_ID, phase:4}'); ev('withBot("bot", () => botEotPlays())'); await wait(50); };
  const onBf = n => ev(`S.bf.some(c => c.n === ${JSON.stringify(n)})`), inGy = n => ev(`S.gy.some(c => c.n === ${JSON.stringify(n)})`);


  const has = (z, n) => ev(`${z}.some(c => c.n === ${JSON.stringify(n)})`), num = e => ev(e), kiReal = (n, x = {}) => { w.__b = ev('newCard')({...OD[n], img:null, ...x}); ev('BOT.bf.push(window.__b); botScan()'); return w.__b; };
  const hand = (n, type, mc, cmc, o = '', x = {}) => { w.__h = ev('newCard')({n, type, o, mc, cmc, img:null, ...x}); ev('BOT.hand.push(window.__h)'); return w.__h; };
  const cast = c => { w.__c = c; const r = ev('withBot("bot", () => botCastHeur(window.__c))'); return r; };
  const toks = t => ev(`BOT.bf.filter(c => c.tok && new RegExp(${JSON.stringify(t)}).test(c.type + c.n)).length`);
  const die = c => { w.__d = c; ev('botToZone(window.__d, "gy")'); };
  const spell = () => hand('Testzauber', 'Sorcery', '{U}', 1, 'Scry 1.');
  const trig = (k, e = '{}') => ev(`withBot("bot", () => botTrig(${JSON.stringify(k)}, ${e}))`);

  const myCast = (n, type, cmc = 1) => { w.__c = ev('newCard')({n, type, o:'', mc:'{1}', cmc, img:null}); ev('abilEvent({kind:"cast", c:window.__c})'); };
  const myLib = k => ev(`S.library = Array(${k}).fill(0).map((_, i) => newCard({n:"K" + i, type:"Sorcery", o:"", img:null}))`);
  const myTurn = n => ev(`TURN = {active:me.id, n:${n}, starter:BOT_ID, phase:3}; commit()`);
  const clickBtn = t => { const b = [...d.querySelectorAll('#modalBox button')].find(b => b.textContent.includes(t)); if(b) b.click(); return !!b; };
  const myLands = k => { for(let i = 0; i < k; i++){ w.__m = ev('newCard')({n:'Island', type:'Basic Land — Island', o:'', img:null}); ev('S.bf.push(window.__m)'); } ev('commit()'); };

  // 1: Rhystic Study – ohne Mana keine Frage, mit Mana werde ich gefragt
  reset(); { lib(20); myTurn(40); kiReal('Rhystic Study'); myCast('Blitz', 'Instant'); await wait(40); check(num('BOT.hand.length') === 1 && $('#modal').hidden, `Rhystic Study: ohne Mana zieht die KI ohne Frage (${num('BOT.hand.length')})`);
    myLands(2); myCast('Blitz', 'Instant'); await wait(40); check(!$('#modal').hidden && clickBtn('{1} zahlen'), 'Rhystic Study: Frage «{1} zahlen?»'); await wait(60); check(num('BOT.hand.length') === 1 && ev('S.bf.filter(c => c.tap).length') === 1, `bezahlt: KI zieht nicht, ein Land getappt (${num('BOT.hand.length')}/${ev('S.bf.filter(c => c.tap).length')})`);
    myCast('Bär', 'Creature — Bear'); await wait(40); clickBtn('Nicht zahlen'); await wait(60); check(num('BOT.hand.length') === 2, 'nicht bezahlt: KI zieht'); }
  // 2: Mystic Remora nur bei Nichtkreaturzaubern, Esper Sentinel nur beim ersten
  reset(); { lib(20); myTurn(41); kiReal('Mystic Remora'); myCast('Bär', 'Creature — Bear'); await wait(40); check(num('BOT.hand.length') === 0, 'Mystic Remora: Kreaturenzauber löst nicht aus'); myCast('Blitz', 'Instant'); await wait(40); check(num('BOT.hand.length') === 1, 'Mystic Remora: Spontanzauber, KI zieht'); }
  reset(); { lib(20); myTurn(42); kiReal('Esper Sentinel', {pw:1, tg:1}); myCast('Bär', 'Creature — Bear'); myCast('Blitz', 'Instant'); await wait(40); myCast('Blitz', 'Instant'); await wait(40); check(num('BOT.hand.length') === 1, `Esper Sentinel: nur der erste Nichtkreaturzauber (${num('BOT.hand.length')})`); }
  // 3: Kambal, Lotho, Ledger Shredder
  reset(); { lib(20); myTurn(43); kiReal('Kambal, Consul of Allocation', {pw:2, tg:3}); kiReal('Lotho, Corrupt Shirriff', {pw:2, tg:1}); myCast('Blitz', 'Instant'); await wait(40); check(num('S.life') === 18 && num('BOT.life') === 22 && toks('Treasure') === 0, `Kambal: 2 Leben (${num('S.life')}/${num('BOT.life')})`); myCast('Bär', 'Creature — Bear'); await wait(40); check(toks('Treasure') === 1 && num('BOT.life') === 21, 'Lotho: mein zweiter Zauber → Treasure, 1 Leben'); }
  // 4: Ziehen – Sheoldred, Smothering Tithe, Orcish Bowmasters
  reset(); { myTurn(44); myLib(20); kiReal('Sheoldred, the Apocalypse', {pw:4, tg:5}); ev('draw(2)'); await wait(40); check(num('S.life') === 16, `Sheoldred: 2 Leben je gezogene Karte (${num('S.life')})`); lib(5); ev('withBot("bot", () => botDraw(1))'); check(num('BOT.life') === 22, 'Sheoldred: KI erhält beim Ziehen 2 Leben'); }
  reset(); { myTurn(45); myLib(20); kiReal('Smothering Tithe'); ev('draw(3)'); await wait(40); check(toks('Treasure') === 3, `Smothering Tithe: drei Treasures ohne Mana (${toks('Treasure')})`); myLands(5); ev('draw(3)'); await wait(40); check(clickBtn('2-mal zahlen'), 'Smothering Tithe: eine Frage für alle drei Karten, höchstens 2-mal bezahlbar'); await wait(60); check(toks('Treasure') === 4 && ev('S.bf.filter(c => c.tap).length') === 4, `zweimal bezahlt: ein Treasure (${toks('Treasure')})`); }
  reset(); { ev('TURN = {active:me.id, n:46, starter:BOT_ID, phase:2}; commit()'); myLib(20); mine('Elf', 'Creature — Elf', '', '{G}', 1, 1, 1); kiReal('Orcish Bowmasters', {pw:1, tg:1}); ev('draw(1)'); await wait(40); check(onBf('Elf') && toks('Army') === 0, 'Orcish Bowmasters: erste Karte im Ziehschritt nicht'); ev('draw(1)'); await wait(40); check(inGy('Elf') && toks('Army') === 1, 'Orcish Bowmasters: danach 1 Schaden und Amass'); ev('draw(1)'); await wait(40); const a = ev('BOT.bf.find(c => /Army/.test(c.type))'); check(a.c === 2 && num('S.life') === 19, `Bowmasters: Armee wächst, Schaden ins Gesicht (${a.c}, Leben ${num('S.life')})`); }
  reset(); { lib(5); lands(2, 'Basic Land — Swamp'); mine('Elf', 'Creature — Elf', '', '{G}', 1, 1, 1); const b = real('Orcish Bowmasters'); b.pw = 1; b.tg = 1; cast(b); check(inGy('Elf') && toks('Army') === 1, 'Orcish Bowmasters beim Eintreten: 1 Schaden und Amass'); }
  reset(); { myTurn(47); lib(20); myLib(9); kiReal('Faerie Mastermind', {pw:2, tg:1}); ev('draw(1)'); await wait(30); check(num('BOT.hand.length') === 0, 'Faerie Mastermind: erste Karte nicht'); ev('draw(2)'); await wait(30); check(num('BOT.hand.length') === 1, 'Faerie Mastermind: zweite Karte, KI zieht genau eine'); }
  // 5: meine Kreaturen treten ein oder sterben
  reset(); { myTurn(48); kiReal('Authority of the Consuls'); kiReal('Blood Artist', {pw:0, tg:1}); kiReal('The Meathook Massacre'); w.__h = ev('newCard')({n:'Elf', type:'Creature — Elf', o:'', mc:'{G}', cmc:1, pw:1, tg:1, img:null}); ev('S.hand.push(window.__h); moveCard(window.__h.u, "bf")'); await wait(40); check(num('BOT.life') === 21, `Authority of the Consuls: +1 Leben (${num('BOT.life')})`);
    ev('moveCard(window.__h.u, "gy")'); await wait(40); check(num('S.life') === 19 && num('BOT.life') === 23, `Blood Artist und The Meathook Massacre bei meiner Kreatur (${num('S.life')}/${num('BOT.life')})`); }
  reset(); { myTurn(49); kiReal('Zulaport Cutthroat', {pw:1, tg:1}); const e = mine('Elf', 'Creature — Elf', '', '{G}', 1, 1, 1); await wait(20); w.__e = e; ev('moveCard(window.__e.u, "gy")'); await wait(40); check(num('S.life') === 20, 'Zulaport Cutthroat: nur eigene Kreaturen'); }
  // 6: andere KI
  reset(); { ev('startBot("Zwei", "Test", Array(30).fill(0).map(() => ({n:"Island", type:"Basic Land — Island", o:""})), "bot2")'); ev('useBot("bot"); injectBot(); commit()'); await wait(30); lib(20); kiReal('Rhystic Study'); const h0 = num('BOT.hand.length'); w.__z = ev('newCard')({n:'Ring', type:'Artifact', o:'', mc:'{0}', cmc:0, img:null}); ev('BOTS.bot2.hand = [window.__z]; TURN = {active:"bot2", n:50, starter:BOT_ID, phase:3}; withBot("bot2", () => botCastHeur(window.__z))'); await wait(40); check(num('BOT.hand.length') === h0 + 1, `Rhystic Study: Zauber einer anderen KI (${num('BOT.hand.length') - h0})`); }
  // 7: Claude-KI
  reset(); { ev('AI.key = "x"; AI.useClaude = true'); lib(9); kiReal('Rhystic Study'); const h0 = num('BOT.hand.length'); myCast('Blitz', 'Instant'); await wait(40); check(num('BOT.hand.length') === h0, 'Claude-KI: keine automatische Reaktion'); ev('AI.key = ""; AI.useClaude = false'); }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
