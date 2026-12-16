// KI verbessern (16.12.2026): ausgelöste Fähigkeiten der KI (Zauber wirken, Prowess, Landfall, Eintreten, Sterben, Kampfschaden, Versorgung, Kampfbeginn, Endsegment). Kartentext aus oracle_decks.json (Scryfall).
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

  // 1: Zauber-Auslöser
  reset(); { lands(6, 'Basic Land — Island'); lib(20); const p = kiReal('Harmonic Prodigy', {pw:1, tg:3}); cast(spell()); check(ev('power')(p) === 2 && ev('tough')(p) === 4, `Prowess: Harmonic Prodigy 2/4 (${ev('power')(p)}/${ev('tough')(p)})`);
    cast(hand('Bär', 'Creature — Bear', '{U}', 1, '', {pw:2, tg:2})); check(ev('power')(p) === 2, 'Prowess: nicht bei Kreaturenzaubern'); ev('withBot("bot", () => botClearEot())'); check(ev('power')(p) === 1, 'Prowess endet am Zugende'); }
  reset(); { lands(6, 'Basic Land — Island'); lib(20); kiReal('Guttersnipe', {pw:2, tg:2}); kiReal('Murmuring Mystic', {pw:1, tg:5}); kiReal('Archmage Emeritus', {pw:2, tg:2}); cast(spell());
    check(num('S.life') === 18 && toks('Bird') === 1 && num('BOT.hand.length') === 1, `Guttersnipe 2 Schaden, Murmuring Mystic Vogel, Archmage Emeritus zieht (Leben ${num('S.life')}, Vögel ${toks('Bird')}, Hand ${num('BOT.hand.length')})`);
    check(ev('BOT.bf.find(c => c.tok && /Bird/.test(c.type))').kw.includes('Flying'), 'Vogel-Token fliegt'); cast(hand('Ring', 'Artifact', '{1}', 1)); check(num('S.life') === 18 && toks('Bird') === 1, 'Artefakt löst «instant or sorcery» nicht aus'); }
  reset(); { lands(6, 'Basic Land — Island'); lib(20); const v = kiReal('Vivi Ornitier', {pw:0, tg:3}); kiReal('Beast Whisperer', {pw:2, tg:3}); cast(spell()); check(v.c === 1 && num('S.life') === 19, `Vivi Ornitier: Marke und 1 Schaden (${v.c}, Leben ${num('S.life')})`);
    cast(hand('Bär', 'Creature — Bear', '{U}', 1)); check(num('BOT.hand.length') === 1 && v.c === 1, 'Beast Whisperer zieht beim Kreaturenzauber, Vivi nicht'); }
  reset(); { lands(6, 'Basic Land — Swamp'); lib(20); const b = kiReal("Bontu's Monument"); cast(hand('Wicht', 'Creature — Spirit', '{B}', 1)); check(num('S.life') === 19 && num('BOT.life') === 21, "Bontu's Monument: 1 Leben Verlust und Gewinn"); }
  reset(); { w.TURN; lands(6, 'Basic Land — Island'); lib(20); ev('TURN = {...TURN, n:31}; commit()'); kiReal('Cori-Steel Cutter'); cast(spell()); check(toks('Monk') === 0, 'Cori-Steel Cutter: erster Zauber nicht'); cast(spell()); const c = ev('BOT.bf.find(c => c.n === "Cori-Steel Cutter")'), m = ev('BOT.bf.find(c => /Monk/.test(c.type))'); check(!!m && c.eq === m.u, 'Cori-Steel Cutter: zweiter Zauber → Monk-Token, Ausrüstung angelegt'); }
  reset(); { lands(6, 'Basic Land — Swamp'); ev('BOT.cz = []'); w.__e = ev('newCard')({...OD['Edgar Markov'], img:null}); ev('BOT.cz.push(window.__e)'); cast(hand('Vampir', 'Creature — Vampire', '{B}', 1)); check(toks('Vampire') === 1, 'Edgar Markov (Eminence): Vampir-Token aus der Kommandozone'); ev('BOT.cz = []'); }

  // 2: Landfall und Eintreten
  const landIn = () => { w.__l = ev('newCard')({n:'Forest', type:'Basic Land — Forest', o:'', img:null}); ev('BOT.hand = [window.__l]; BOT.landPlayed = false; withBot("bot", () => botPlayLand())'); };
  reset(); { lib(20); kiReal('Tireless Provisioner', {pw:3, tg:2}); kiReal('Tatyova, Benthic Druid', {pw:3, tg:3}); kiReal('Rampaging Baloths', {pw:6, tg:6}); const ch = kiReal("Sazh's Chocobo", {pw:0, tg:1}); landIn();
    check(toks('Treasure') === 1 && num('BOT.life') === 21 && num('BOT.hand.length') === 1 && toks('Beast') === 1 && ch.c === 1, `Landfall: Treasure, +1 Leben, Karte, Beast-Token, Marke (${toks('Treasure')}/${num('BOT.life')}/${num('BOT.hand.length')}/${toks('Beast')}/${ch.c})`); }
  reset(); { lib(20); lands(6, 'Basic Land — Forest'); ev('botScan()'); kiReal('Scute Swarm', {pw:1, tg:1}); landIn(); check(ev('BOT.bf.filter(c => c.n === "Scute Swarm").length') === 2, 'Scute Swarm: ab sechs Ländern Kopie von sich'); }
  reset(); { lib(20); kiReal('Hedron Crab', {pw:0, tg:2}); ev('S.library = Array(10).fill(0).map((_, i) => newCard({n:"K" + i, type:"Sorcery", o:"", img:null}))'); landIn(); check(num('S.library.length') === 7 && num('S.gy.length') === 3, 'Hedron Crab: ich mahle drei'); }
  reset(); { kiReal('Terror of the Peaks', {pw:5, tg:4}); kiReal('Impact Tremors'); mine('Elf', 'Creature — Elf', '', '{G}', 1, 5, 5); ev('S.life = 20'); kiCre('Riese', 5, 5); ev('botChanged()');
    check(inGy('Elf') && num('S.life') === 19, `Terror of the Peaks tötet die 5/5, Impact Tremors 1 Schaden (Leben ${num('S.life')})`); }
  reset(); { lib(20); const l = kiReal('Lathliss, Dragon Queen', {pw:6, tg:6}); kiReal('Elemental Bond'); w.__x = ev('newCard')({n:'Drache', type:'Creature — Dragon', o:'Flying', mc:'{3}{R}', cmc:4, pw:4, tg:4, img:null}); ev('BOT.bf.push(window.__x); botChanged()'); check(toks('Dragon') === 1 && num('BOT.hand.length') === 2, `Lathliss: Drachen-Token (keine Schleife), Elemental Bond zieht 2 (${toks('Dragon')}, ${num('BOT.hand.length')})`); }
  reset(); { kiReal('Essence Warden', {pw:1, tg:1}); ev('botTokens("1/1 green Insect", 3)'); ev('botChanged()'); check(num('BOT.life') === 23, 'Essence Warden: +3 Leben bei drei Token'); }

  // 3: Sterben
  reset(); { kiReal('Zulaport Cutthroat', {pw:1, tg:1}); const b = kiReal('Blood Artist', {pw:0, tg:1}); const x = kiCre('Opfer', 1, 1); die(x); check(num('S.life') === 18 && num('BOT.life') === 22, `Zulaport Cutthroat und Blood Artist (${num('S.life')}/${num('BOT.life')})`);
    ev('botDieAll(BOT.bf.slice())'); check(num('S.life') === 14 && num('BOT.life') === 26, `gleichzeitig sterbend sehen sie einander (${num('S.life')}/${num('BOT.life')})`); }
  reset(); { lib(20); const x = kiCre('Träger', 1, 1), s = kiReal('Skullclamp'); s.eq = x.u; die(x); check(num('BOT.hand.length') === 2 && !s.eq, 'Skullclamp: zieht zwei'); }
  reset(); { const e = kiReal('Elenda, the Dusk Rose', {pw:1, tg:1}); die(kiCre('Opfer', 1, 1)); check(e.c === 1, 'Elenda: Marke, wenn eine andere Kreatur stirbt'); die(e); check(toks('Vampire') === 2, `Elenda: zwei Vampire (Stärke beim Sterben) (${toks('Vampire')})`); }
  reset(); { lib(20); const m = kiReal('Meren of Clan Nel Toth', {pw:3, tg:4}); ev('BOT.exp = 0'); const x = kiCre('Riese', 5, 5); die(x); check(num('BOT.exp') === 1, 'Meren: Erfahrungsmarke'); trig('end'); check(has('BOT.hand', 'Riese'), 'Meren: zu teure Kreatur auf die Hand'); }
  reset(); { mine('Elf', 'Creature — Elf', '', '{G}', 1, 1, 1); kiReal('Grave Pact'); die(kiCre('Opfer', 1, 1)); check(inGy('Elf'), 'Grave Pact: ich opfere eine Kreatur'); }

  // 4: Kampfschaden
  const fight = (c, n = 1) => { w.__a = [].concat(c); ev('withBot("bot", () => resolveCombat(window.__a, new Map(), true))'); };
  reset(); { lib(20); fight(kiReal('Psychic Frog', {pw:1, tg:2})); check(num('BOT.hand.length') === 1 && num('S.life') === 19, 'Psychic Frog: zieht bei Kampfschaden'); }
  reset(); { ev('S.library = [newCard({n:"Oben", type:"Sorcery", o:"", img:null})]'); fight(kiReal('Ragavan, Nimble Pilferer', {pw:2, tg:1})); check(toks('Treasure') === 1 && has('S.ex', 'Oben'), 'Ragavan: Treasure, oberste Karte verbannt'); }
  reset(); { fight([kiReal('Old Gnawbone', {pw:7, tg:7}), kiCre('Wicht', 2, 2)]); check(toks('Treasure') === 9, `Old Gnawbone: 9 Treasures (${toks('Treasure')})`); }
  reset(); { mine('Elf', 'Creature — Elf', '', '{G}', 1, 1, 1); mine('Koloss', 'Creature — Golem', '', '{9}', 9, 9, 9); fight(kiReal('Balefire Dragon', {pw:6, tg:6})); check(inGy('Elf') && onBf('Koloss'), 'Balefire Dragon: 6 Schaden an jede meiner Kreaturen'); }
  reset(); { const x = kiCre('Träger', 3, 3), s = kiReal('Sword of Feast and Famine'); s.eq = x.u; lands(2, 'Basic Land — Forest'); ev('BOT.bf.filter(isLand).forEach(l => { l.tap = true; })'); w.__h = ev('newCard')({n:'Handkarte', type:'Sorcery', o:'', img:null}); ev('S.hand = [window.__h]'); fight(x); check(inGy('Handkarte') && ev('BOT.bf.filter(isLand).every(l => !l.tap)'), 'Sword of Feast and Famine: ich werfe ab, Länder enttappt'); }

  // 5: Versorgung, Kampfbeginn, Endsegment
  reset(); { lib(20); kiReal('Phyrexian Arena'); kiReal('Bitterblossom'); trig('upkeep'); check(num('BOT.life') === 18 && num('BOT.hand.length') === 1 && toks('Faerie') === 1, `Phyrexian Arena und Bitterblossom (Leben ${num('BOT.life')}, Hand ${num('BOT.hand.length')}, Faerie ${toks('Faerie')})`); }
  reset(); { lib(20); kiReal('The Scarab God', {pw:5, tg:5}); kiCre('Zombie', 2, 2, {type:'Creature — Zombie'}); kiCre('Zombie', 2, 2, {type:'Creature — Zombie'}); trig('upkeep'); check(num('S.life') === 18, `The Scarab God: X = 2 (Leben ${num('S.life')})`); }
  reset(); { kiReal('Legion Warboss', {pw:2, tg:2}); trig('combat'); const g = ev('BOT.bf.find(c => c.tok)'); check(!!g && !g.sick, 'Legion Warboss: Goblin mit Eile'); }
  reset(); { const o = kiReal('Ouroboroid', {pw:1, tg:3}), x = kiCre('Elf', 1, 1); trig('combat'); check(o.c === 1 && x.c === 1, 'Ouroboroid: X Marken auf jede Kreatur'); trig('combat'); check(o.c === 3 && x.c === 3, 'Ouroboroid: danach X = 2'); }
  reset(); { ev('TURN = {...TURN, n:33}; commit()'); kiReal('Resplendent Angel', {pw:3, tg:3}); ev('botScan()'); trig('end'); check(toks('Angel') === 0, 'Resplendent Angel: ohne Lebensgewinn nichts'); ev('BOT.life += 5; botScan()'); trig('end'); check(toks('Angel') === 1, 'Resplendent Angel: nach 5 Leben ein Engel'); }
  reset(); { lib(20); const r = kiReal('The One Ring'); trig('main1'); check(r.c === 1 && num('BOT.hand.length') === 1 && r.tap, 'The One Ring: erste Bürdemarke, zieht 1'); r.tap = false; trig('upkeep'); check(num('BOT.life') === 19, 'The One Ring: 1 Leben im Versorgungssegment'); trig('main1'); check(r.c === 2 && num('BOT.hand.length') === 3, 'The One Ring: zweite Marke, zieht 2'); }
  reset(); { lib(20); kiReal('Black Market Connections'); trig('main1'); check(num('BOT.life') === 14 && toks('Treasure') === 1 && num('BOT.hand.length') === 1 && toks('Shapeshifter') === 1, `Black Market Connections: alle drei Modi (Leben ${num('BOT.life')})`); ev('BOT.life = 5'); trig('main1'); check(num('BOT.life') === 5, 'Black Market Connections: bei wenig Leben nichts'); }
  reset(); { kiReal('Court of Grace'); ev('BOT.monarch = false'); trig('upkeep'); check(toks('Spirit') === 1 && toks('Angel') === 0, 'Court of Grace: Geist ohne Monarch'); ev('BOT.monarch = true'); trig('upkeep'); check(toks('Angel') === 1 && toks('Spirit') === 1, 'Court of Grace: Engel als Monarch'); ev('BOT.monarch = false'); }

  // 6: mit Claude als KI aus; Schleifenschutz; unbekannter Text tut nichts
  reset(); { w.__k = ev('AI.key'); ev('AI.key = "x"; AI.useClaude = true'); kiReal('Impact Tremors'); kiCre('Bär', 2, 2); check(num('S.life') === 20, 'Claude-KI: keine automatischen Auslöser'); ev('AI.key = window.__k; AI.useClaude = false'); }
  reset(); { ev('TURN = {...TURN, n:34}; commit()'); kiCre('Schleife', 1, 1, {o:'Whenever a creature you control enters, create a 1/1 green Saproling creature token.'}); ev('S.life = 20; botScan()'); kiCre('Start', 1, 1); check(num('BOT.bf.length') < 200, `Endlosschleife bricht ab (${num('BOT.bf.length')} Karten)`); ev('TURN = {...TURN, n:35}; commit()'); }
  reset(); { lib(5); kiReal('Phyrexian Arena', {n:'Rätsel', o:'At the beginning of your upkeep, you draw a card and win the lottery.'}); trig('upkeep'); check(num('BOT.hand.length') === 0, 'teilweise unverstandener Text: nichts'); }
  // 7: zwei KI – «each opponent» trifft auch die andere KI
  reset(); { ev('startBot("Zwei", "Test", Array(30).fill(0).map(() => ({n:"Island", type:"Basic Land — Island", o:""})), "bot2")'); ev('useBot("bot"); injectBot(); commit()'); ev('BOTS.bot2.life = 20'); ev('S.life = 20'); lands(3, 'Basic Land — Island'); lib(20); kiReal('Guttersnipe', {pw:2, tg:2}); cast(spell()); check(num('S.life') === 18 && num('BOTS.bot2.life') === 18, `Guttersnipe trifft mich und die andere KI (${num('S.life')}/${num('BOTS.bot2.life')})`); }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
