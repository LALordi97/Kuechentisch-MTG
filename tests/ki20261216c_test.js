// KI verbessern (16.12.2026, Paket 3): Angriffs-Auslöser anderer Karten («Whenever you attack», «a Dragon you control attacks», Ausrüstung) und weitere eigene (Krenko, Kalonian Hydra, Primeval Titan …). Kartentext aus oracle_decks.json (Scryfall).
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


  const atk = (cs, victim) => { w.__a = [].concat(cs); w.__v = victim || ev('me.id'); ev('withBot("bot", () => { botAtkTriggers(window.__a); botTrig("attack", {atk:window.__a, victim:window.__v}); window.__a.slice().forEach(c => botTrig("attack", {c, atk:window.__a, victim:window.__v})); })'); };
  const P = c => ev('power')(c);

  reset(); { const d1 = kiCre('Drache', 4, 4, {type:'Creature — Dragon'}), d2 = kiCre('Drache', 4, 4, {type:'Creature — Dragon'}), g = kiCre('Riese', 4, 4); kiReal('Utvara Hellkite', {pw:6, tg:6}); kiReal('Atarka, World Render', {pw:6, tg:4}); atk([d1, d2, g]);
    check(toks('Dragon') === 2, `Utvara Hellkite: je angreifender Drache ein 6/6 (${toks('Dragon')})`); check(ev('kwHas')(d1, 'double strike') && !ev('kwHas')(g, 'double strike'), 'Atarka: Drachen mit Doppelschlag, Riese nicht'); ev('botClearEot()'); check(!ev('kwHas')(d1, 'double strike'), 'Doppelschlag endet am Zugende'); }
  reset(); { const v1 = kiCre('Vampir', 2, 2, {type:'Creature — Vampire'}), v2 = kiCre('Vampir', 2, 2, {type:'Creature — Vampire'}); kiReal('Sanctum Seeker', {pw:3, tg:4}); kiReal('Mavren Fein, Dusk Apostle', {pw:2, tg:2}); atk([v1, v2]); check(num('S.life') === 18 && num('BOT.life') === 22, `Sanctum Seeker: je Vampir 1 Leben (${num('S.life')}/${num('BOT.life')})`); check(toks('Vampire') === 1, 'Mavren Fein: ein Token pro Angriff'); }
  reset(); { const a = kiCre('Elf', 1, 1, {type:'Creature — Elf'}), b = kiCre('Elf', 1, 1, {type:'Creature — Elf'}), g = kiCre('Riese', 4, 4); kiReal('Shared Animosity'); atk([a, b, g]); check(P(a) === 2 && P(b) === 2 && P(g) === 4, `Shared Animosity: +1 je Angreifer mit gleichem Typ (${P(a)}/${P(b)}/${P(g)})`); }
  reset(); { const k = kiReal('Krenko, Tin Street Kingpin', {pw:1, tg:2}); atk(k); check(k.c === 1 && toks('Goblin') === 2, `Krenko: Marke, dann zwei Goblins (${k.c}, ${toks('Goblin')})`); }
  reset(); { const k = kiReal('Kalonian Hydra', {pw:0, tg:0}); k.c = 4; atk(k); check(k.c === 8, `Kalonian Hydra: 8 Marken (${k.c})`); }
  reset(); { const k = kiReal('Goblin Piledriver', {pw:1, tg:2}), g = kiCre('Goblin', 1, 1, {type:'Creature — Goblin'}); atk([k, g]); check(P(k) === 3, `Goblin Piledriver: +2 je anderer angreifender Goblin (${P(k)})`); }
  reset(); { lib(5); const x = kiCre('Träger', 2, 2), s = kiReal('Sword of the Animist'); s.eq = x.u; ev('BOT.bf.length'); atk(x); check(ev('BOT.bf.filter(c => isLand(c) && c.tap).length') === 1 && num('BOT.library.length') === 4, 'Sword of the Animist: ein Standardland getappt'); }
  reset(); { lib(5); const t = kiReal('Primeval Titan', {pw:6, tg:6}); atk(t); check(ev('BOT.bf.filter(isLand).length') === 2, 'Primeval Titan: zwei Länder'); }
  reset(); { const a = kiCre('Riese', 4, 4), b = kiCre('Riese', 4, 4); lib(9); kiReal('Firemane Commando', {pw:4, tg:3}); kiReal('Twenty-Toed Toad', {pw:2, tg:2}); atk(a); check(num('BOT.hand.length') === 0, 'Firemane Commando: ein Angreifer reicht nicht'); atk([a, b]); check(num('BOT.hand.length') === 2, `«Whenever you attack with two or more creatures»: zieht (${num('BOT.hand.length')})`); }
  reset(); { const s = kiReal('Smaug the Magnificent', {pw:6, tg:6}); ev('botTokens("Treasure", 3)'); atk(s); check(num('S.life') === 17, `Smaug: 3 Schaden für drei Treasures (${num('S.life')})`); }
  reset(); { const u = kiReal('Ureni of the Unwritten', {pw:7, tg:7}); lib(7); w.__x = ev('newCard')({n:'Bibliotheksdrache', type:'Creature — Dragon', o:'', mc:'{5}{R}', cmc:6, pw:6, tg:6, img:null}); ev('BOT.library.push(window.__x)'); atk(u); check(has('BOT.bf', 'Bibliotheksdrache') && num('BOT.library.length') === 7, 'Ureni: Drache aus den obersten acht ins Spiel'); }
  // ganzer KI-Zug: Versorgung, Landfall, Kampfbeginn, Angriff, Endsegment ohne Absturz
  reset(); { lib(20); ev('TURN = {active:BOT_ID, n:60, starter:BOT_ID, phase:2}; BOT.turn = 5; BOT.active = true'); kiReal('Phyrexian Arena'); kiReal('Legion Warboss', {pw:2, tg:2}); kiReal('Rampaging Baloths', {pw:6, tg:6}); kiReal('Jin-Gitaxias, Core Augur', {pw:5, tg:4}); w.__l = ev('newCard')({n:'Forest', type:'Basic Land — Forest', o:'', img:null}); ev('BOT.hand = [window.__l]; botScan()');
    const p = ev('botTurn()'); for(let i = 0; i < 40; i++){ await wait(20); const b = [...d.querySelectorAll('#modalBox button')].find(x => /Blocker bestätigen/.test(x.textContent)); if(b && !$('#modal').hidden) b.click(); } await p;
    check(num('BOT.life') === 19 && toks('Goblin') === 1 && toks('Beast') === 1 && num('BOT.hand.length') === 7 && num('S.life') < 20, `ganzer Zug: Arena, Goblin, Beast, Handlimit 7 nach Jin-Gitaxias, Angriff (Leben ${num('BOT.life')}, ${toks('Goblin')}, ${toks('Beast')}, Hand ${num('BOT.hand.length')}, ich ${num('S.life')})`); }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
