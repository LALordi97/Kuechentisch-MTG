// KI verbessern (16.12.2026, Paket 5): weitere Eintritts-Auslöser der KI (Golgari Rot Farm, Reclamation Sage, Goblin Matron, Goblin Ringleader, Monarch, The Meathook Massacre, Wan Shi Tong …). Kartentext aus oracle_decks.json (Scryfall).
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


  const etb = (n, x = {}) => { const c = kiReal(n, x); Object.assign(c, x); w.__b = c; ev('withBot("bot", () => { botEtb(window.__b); botScan(); })'); return c; };
  const libAdd = (n, type, cmc = 1, mc = '{R}') => { w.__x = ev('newCard')({n, type, o:'', mc, cmc, pw:2, tg:2, img:null}); ev('BOT.library.unshift(window.__x)'); };

  reset(); { lands(2, 'Basic Land — Swamp'); ev('BOT.bf[0].tap = true'); etb('Golgari Rot Farm'); check(ev('BOT.bf.filter(isLand).length') === 2 && num('BOT.hand.length') === 1 && has('BOT.bf', 'Golgari Rot Farm'), 'Golgari Rot Farm: ein anderes Land zurück auf die Hand'); }
  reset(); { mine('Ring', 'Artifact', '{T}: Add {C}{C}.', '{1}', 1); mine('Elf', 'Creature — Elf', '', '{G}', 1, 1, 1); etb('Reclamation Sage', {pw:2, tg:1}); check(inGy('Ring') && onBf('Elf'), 'Reclamation Sage zerstört mein Artefakt'); }
  reset(); { mine('Ring', 'Artifact', '{T}: Add {C}{C}.', '{1}', 1); mine('Hymne', 'Enchantment', 'Creatures you control get +1/+1.', '{1}{W}{W}', 3); etb('Angel of the Ruins', {pw:5, tg:7}); check(has('S.ex', 'Ring') && has('S.ex', 'Hymne'), 'Angel of the Ruins verbannt beides'); }
  reset(); { lib(5); libAdd('Goblin-Häuptling', 'Creature — Goblin'); etb('Goblin Matron', {pw:1, tg:1}); check(has('BOT.hand', 'Goblin-Häuptling'), 'Goblin Matron: Goblin auf die Hand'); }
  reset(); { lib(5); libAdd('Goblin A', 'Creature — Goblin'); libAdd('Goblin B', 'Creature — Goblin'); libAdd('Riese', 'Creature — Giant'); etb('Goblin Ringleader', {pw:2, tg:2}); check(has('BOT.hand', 'Goblin A') && has('BOT.hand', 'Goblin B') && !has('BOT.hand', 'Riese') && num('BOT.library.length') === 6, 'Goblin Ringleader: alle Goblins aus den obersten vier'); }
  reset(); { lib(5); libAdd('Blitz', 'Instant'); etb('Augur of Bolas', {pw:1, tg:3}); check(has('BOT.hand', 'Blitz') && num('BOT.library.length') === 5, 'Augur of Bolas: Spontanzauber auf die Hand'); }
  reset(); { lib(9); libAdd('Elfe', 'Creature — Elf', 1, '{G}'); etb('Elvish Harbinger', {pw:1, tg:2}); check(ev('BOT.library[0].n') === 'Elfe', 'Elvish Harbinger: Elf oben auf die Bibliothek'); }
  reset(); { lib(9); ev('S.monarch = true'); etb('Thorn of the Black Rose', {pw:1, tg:3}); check(ev('BOT.monarch') === true && !ev('S.monarch'), 'Thorn of the Black Rose: KI wird Monarch, ich nicht mehr'); ev('BOT.monarch = false'); }
  reset(); { mine('Elf', 'Creature — Elf', '', '{G}', 1, 1, 1); mine('Riese', 'Creature — Giant', '', '{4}', 4, 4, 4); kiCre('Wicht', 1, 1); kiCre('Riesin', 4, 4); const m = etb('The Meathook Massacre', {lastX:2}); await wait(40); check(inGy('Elf') && onBf('Riese') && !has('BOT.bf', 'Wicht') && has('BOT.bf', 'Riesin'), 'The Meathook Massacre (X = 2): alle mit Widerstand 2 oder weniger sterben'); check(num('S.life') === 19 && num('BOT.life') === 21, `… und die eigenen Auslöser zählen (${num('S.life')}/${num('BOT.life')})`); }
  reset(); { lib(9); const t = etb('Wan Shi Tong, Librarian', {pw:1, tg:1, lastX:4}); check(t.c === 4 && num('BOT.hand.length') === 2, `Wan Shi Tong (X = 4): vier Marken, zwei Karten (${t.c}/${num('BOT.hand.length')})`); }
  reset(); { mine('Riese', 'Creature — Giant', '', '{4}', 4, 4, 4); etb('Floodpits Drowner', {pw:2, tg:1}); const r = ev('S.bf[0]'); check(r.tap && r.stun === 1, 'Floodpits Drowner: getappt mit Betäubungsmarke'); }
  reset(); { mine('Bär', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); mine('Koloss', 'Creature — Golem', '', '{9}', 9, 9, 9); etb('Apex Altisaur', {pw:10, tg:10}); check(inGy('Koloss') && onBf('Bär'), 'Apex Altisaur kämpft gegen die beste Kreatur, die sie schlägt'); }
  reset(); { lib(5); w.__g = ev('newCard')({n:'Waldland', type:'Basic Land — Forest', o:'', img:null}); ev('BOT.gy.push(window.__g)'); etb('Titania, Protector of Argoth', {pw:5, tg:3}); check(has('BOT.bf', 'Waldland'), 'Titania: Land aus dem Friedhof'); }
  reset(); { lands(3, 'Basic Land — Forest'); etb('Avenger of Zendikar', {pw:5, tg:5}); check(toks('Plant') === 3, `Avenger of Zendikar: eine Pflanze je Land (${toks('Plant')})`); }
  reset(); { w.__g = ev('newCard')({n:'Alt', type:'Sorcery', o:'', img:null}); ev('S.gy.push(window.__g); S.library = []'); etb('Endurance', {pw:3, tg:4}); check(num('S.gy.length') === 0 && num('S.library.length') === 1, 'Endurance: mein Friedhof unter die Bibliothek'); }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
