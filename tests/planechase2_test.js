// Planechase Etappe 2 (Nacht 18.12.2026): die KI würfelt, Auslöser der Ebene im Zug der KI gehören ihr, Dauereffekte «All creatures …» – Text aus oracle_planes.json (Scryfall)
const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const P = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'oracle_planes.json'), 'utf8')).map(([n, type, o]) => [n, {n, type, o, phen:/^Phenomenon/.test(type) || undefined}]));
const pl = n => { if(!P[n]) throw new Error('Ebene fehlt: ' + n); return P[n]; };
const open = () => !$('#modal').hidden;
const click = async t => { const b = [...d.querySelectorAll('#modalBox button')].find(b => b.textContent.trim().startsWith(t)); if(b){ b.click(); await wait(40); } return !!b; };
(async () => {
  $('#lName').value = 'Lukas'; $('#lSolo').click(); await wait(30); ev('closeModal()'); ev('LOOK.autoPay = false');
  ev('startBot("Test", "Test", Array(30).fill(0).map(() => ({n:"Island", type:"Basic Land — Island", o:""})))'); ev('injectBot(); commit()'); await wait(30);
  const S = () => ev('S');
  const drain = async () => { for(let i = 0; i < 8 && open(); i++){ if(!(await click('Weiter')) && !(await click('Ja')) && !(await click('Abbrechen')) && !(await click('Kein')) && !(await click('Nein'))) break; await wait(60); } };
  ev('PC.quiet = true');
  const start = deck => { w.__d = deck; ev('S.bf = []; S.hand = []; S.life = 20; BOT.bf = []; BOT.life = 20; S.pool = emptyPoolObj(); S.library = Array(20).fill(0).map(() => newCard({n:"Swamp", type:"Basic Land — Swamp", o:""})); TURN = {active:me.id, n:5, starter:me.id, phase:2}; pcStart(window.__d)'); };
  const mine = (n, pw, tg, extra = {}) => { w.__x = Object.assign(ev('newCard')({n, type:'Creature — Bear', o:'', pw, tg, mc:'{1}{G}', cmc:2, img:null}), extra); ev('S.bf.push(window.__x); commit()'); return w.__x; };
  const bots = (n, pw, tg, cmc = 2) => { w.__x = ev('newCard')({n, type:'Creature — Ogre', o:'', pw, tg, mc:'{2}{R}', cmc, img:null}); ev('BOT.bf.push(window.__x); commit()'); return w.__x; };
  const P_ = c => { w.__c = c; return ev('curPT(window.__c)') || ev('[effPower(window.__c), effTough(window.__c)]'); };
  const pt = c => { w.__c = c; const b = ev('lordBoost(window.__c)'); return [(c.pw || 0) + b.p, (c.tg || 0) + b.t]; };
  const kw = (c, k) => { w.__c = c; return !!ev(`kwHas(window.__c, "${k}")`); };

  // Prüfung: Ebenen mit bekannten Dauereffekten gelten jetzt als automatisch, Tazeem («Creatures can't block») weiterhin nicht
  for(const n of ['Krosa', 'Gavony', 'Onakke Catacomb', 'Megaflora Jungle']){ w.__p = pl(n); check(ev('planeAuto(window.__p)'), `${n} automatisch`); }
  w.__p = pl('Astral Arena'); check(!ev('planeAuto(window.__p)'), 'Astral Arena («No more than one creature can attack each combat») nicht automatisch');
  w.__p = pl('The Fourth Sphere'); check(ev('planeAuto(window.__p)'), 'The Fourth Sphere weiterhin automatisch');

  // Krosa: alle Kreaturen +2/+2 – meine und die der KI
  start([pl('Krosa'), pl('Gavony')]);
  { const a = mine('Bär', 2, 2), b = bots('Oger', 3, 3); check(pt(a).join() === '4,4' && pt(b).join() === '5,5', `Krosa: Bär 4/4, Oger 5/5 (${pt(a)}, ${pt(b)})`); }
  // Gavony: alle haben Wachsamkeit
  start([pl('Gavony'), pl('Krosa')]);
  { const a = mine('Bär', 2, 2), b = bots('Oger', 3, 3); check(kw(a, 'vigilance') && kw(b, 'vigilance') && !kw(a, 'flying'), 'Gavony: Wachsamkeit für beide, kein Fliegen'); }
  // Onakke Catacomb: Todesberührung für alle
  start([pl('Onakke Catacomb'), pl('Krosa')]);
  { const a = mine('Bär', 2, 2), b = bots('Oger', 3, 3); check(kw(a, 'deathtouch') && kw(b, 'deathtouch'), 'Onakke Catacomb: Todesberührung für beide'); }
  // Sokenzan: +1/+1 und Eile
  start([pl('Sokenzan'), pl('Krosa')]);
  { const a = mine('Bär', 2, 2), b = bots('Oger', 3, 3); check(pt(a).join() === '3,3' && kw(a, 'haste') && kw(b, 'haste') && pt(b).join() === '4,4', `Sokenzan: +1/+1 und Eile (${pt(a)}, ${pt(b)})`); }
  // Megaflora Jungle: nur Manawert 2 oder weniger
  start([pl('Megaflora Jungle'), pl('Krosa')]);
  { const a = mine('Bär', 2, 2), b = bots('Riese', 5, 5, 5); check(pt(a).join() === '4,4' && pt(b).join() === '5,5', `Megaflora Jungle: Bär (MW 2) 4/4, Riese (MW 5) 5/5 (${pt(a)}, ${pt(b)})`); }
  // Samut's Training Grounds: «Creatures you control have haste» gilt für den Spieler am Zug
  start([pl("Samut's Training Grounds"), pl('Krosa')]);
  { const a = mine('Bär', 2, 2), b = bots('Oger', 3, 3);
    check(kw(a, 'haste') && !kw(b, 'haste'), 'Samut: in meinem Zug haben meine Kreaturen Eile, die der KI nicht');
    ev('TURN.active = BOT_ID'); check(!kw(a, 'haste') && kw(b, 'haste'), 'Samut: im Zug der KI haben ihre Kreaturen Eile, meine nicht'); ev('TURN.active = me.id'); }

  // Samut's Training Grounds: «Creature spells cost {1} less to cast» für mich und die KI, nicht für Spontanzauber
  { w.__s = ev('newCard')({n:'Grizzly', type:'Creature — Bear', o:'', pw:2, tg:2, mc:'{1}{G}', cmc:2, img:null}); w.__i = ev('newCard')({n:'Shock', type:'Instant', o:'Shock deals 2 damage to any target.', mc:'{R}', cmc:1, img:null});
    check(ev('costMods(window.__s).less') === 1 && ev('costMods(window.__i).less') === 0, `Samut: meine Kreaturenzauber −1, Spontanzauber nicht (${ev('costMods(window.__s).less')}, ${ev('costMods(window.__i).less')})`);
    check(ev('botBoardLess(window.__s)') === 1 && ev('botBoardLess(window.__i)') === 0, `Samut: Kreaturenzauber der KI −1 (${ev('botBoardLess(window.__s)')})`); }
  // Tazeem: niemand kann blocken
  start([pl('Tazeem'), pl('Krosa')]);
  { const a = mine('Bär', 2, 2), b = bots('Oger', 3, 3); w.__a = a; w.__b = b;
    check(!ev('canBlock(window.__a, window.__b)') && !ev('canBlock(window.__b, window.__a)'), 'Tazeem: weder ich noch die KI können blocken');
    w.__p = pl('Tazeem'); check(ev('planeAuto(window.__p)'), 'Tazeem jetzt automatisch');
    ev('S.pc.on = false'); check(ev('canBlock(window.__a, window.__b)'), 'ohne Planechase: Blocken wieder erlaubt'); ev('S.pc.on = true'); }
  // Hedron Fields of Agadeem: Kreaturen mit Stärke 7 oder mehr blocken nicht
  start([pl('Hedron Fields of Agadeem'), pl('Krosa')]);
  { const a = mine('Riese', 7, 7), b = bots('Oger', 3, 3), c = mine('Bär', 2, 2); w.__a = a; w.__b = b; w.__c = c;
    check(!ev('canBlock(window.__a, window.__b)') && ev('canBlock(window.__c, window.__b)'), 'Hedron Fields: 7/7 blockt nicht, 2/2 schon');
    check(!ev('attackEligible()').includes(a) && ev('attackEligible()').includes(c), 'Hedron Fields: 7/7 greift nicht an, 2/2 schon');
    const g = bots('Titan', 8, 8); w.__g = g; check(ev('auraNoAttack(window.__g)'), 'Hedron Fields: 8/8 der KI darf nicht angreifen'); }
  // Celestine Reef: nur Flieger (und Inselwanderer) greifen an
  start([pl('Celestine Reef'), pl('Krosa')]);
  { const a = mine('Bär', 2, 2), f = mine('Vogel', 1, 1, {kwc:['flying']}); w.__p = pl('Celestine Reef');
    check(!ev('attackEligible()').includes(a) && ev('attackEligible()').includes(f), 'Celestine Reef: Bär greift nicht an, Vogel mit Fliegen schon'); }

  // Stairs to Infinity: kein Handkartenlimit, Wurf → ziehen, Chaos → oberste Karte des Ebenen-Decks ansehen, Phänomen unter das Deck
  { w.__p = pl('Stairs to Infinity'); check(ev('planeAuto(window.__p)'), 'Stairs to Infinity automatisch');
    start([pl('Stairs to Infinity'), pl('Mutual Epiphany'), pl('Krosa')]);
    ev('BOT.hand = Array(9).fill(0).map(() => newCard({n:"Island", type:"Basic Land — Island", o:""})); botDiscard7()'); check(ev('BOT.hand.length') === 9, `Stairs: die KI behält 9 Handkarten (${ev('BOT.hand.length')})`);
    ev('S.hand = Array(9).fill(0).map(() => newCard({n:"Swamp", type:"Basic Land — Swamp", o:""}))'); const pr = ev('handSizeCleanup()'); await wait(100); check(!open(), 'Stairs: ich muss nicht abwerfen'); await pr;
    ev('S.hand = []; PC.peek = top => !!top.phen; PC.roll = () => 0'); const pr2 = ev('planarRoll()'); await wait(300); await drain(); await pr2; await wait(200); await drain();
    check(S().hand.length === 1, `Stairs: Wurf → ich ziehe eine Karte (${S().hand.length})`);
    check(ev('S.pc.deck.map(p => p.n).join()') === 'Krosa,Mutual Epiphany', `Stairs: Chaos → Phänomen oben kommt unter das Deck (${ev('S.pc.deck.map(p => p.n).join()')})`);
    ev('TURN.active = BOT_ID; S.pc.rolls = 0; S.pc.rollKey = null; S.pc.deck = [S.pc.deck[1], S.pc.deck[0]]'); await ev('botPlanarRoll()'); await wait(100);
    check(ev('S.pc.deck.map(p => p.n).join()') === 'Krosa,Mutual Epiphany', `Stairs: auch die KI legt das Phänomen unter das Deck (${ev('S.pc.deck.map(p => p.n).join()')})`); ev('TURN.active = me.id; delete PC.peek'); }

  // Naya: die KI spielt in ihrem Zug alle Länder von der Hand
  { w.__p = pl('Naya'); start([pl('Naya'), pl('Krosa')]); ev('PC.roll = () => 3; BOT.bf = []; BOT.hand = Array(3).fill(0).map(() => newCard({n:"Mountain", type:"Basic Land — Mountain", o:""})); BOT.library = Array(20).fill(0).map(() => newCard({n:"Grizzly", type:"Creature — Bear", o:"", pw:2, tg:2, mc:"{1}{G}", cmc:2}))');
    ev('advanceTurn()'); for(let i = 0; i < 40 && ev('TURN.active') !== ev('me.id'); i++){ await wait(150); await drain(); }
    const n = ev('BOT.bf.filter(isLand).length'); check(n === 3, `Naya: die KI spielt alle drei Länder (${n})`);
    ev('PC.roll = () => 3; BOT.hand = Array(3).fill(0).map(() => newCard({n:"Mountain", type:"Basic Land — Mountain", o:""}))'); ev('S.pc.on = false'); ev('advanceTurn()'); for(let i = 0; i < 40 && ev('TURN.active') !== ev('me.id'); i++){ await wait(150); await drain(); }
    check(ev('BOT.bf.filter(isLand).length') === 4, `ohne Naya: nur ein Land pro Zug (${ev('BOT.bf.filter(isLand).length')})`); ev('S.pc.on = true'); }

  // die KI würfelt: Chaos auf The Fourth Sphere → die KI erhält den Zombie, ich nicht
  start([pl('The Fourth Sphere'), pl('Spectrox Mines'), pl('Krosa')]);
  { ev('TURN.active = BOT_ID; PC.roll = () => 0'); const r = await ev('botPlanarRoll()'); await wait(100); await drain();
    check(r === 'chaos' && ev('BOT.bf.some(c => /Zombie/.test(c.type || c.n))') && !S().bf.some(c => /Zombie/.test(c.type || '')), `KI-Chaos: Zombie bei der KI (${r}; KI: ${ev('BOT.bf.map(c => c.n).join()')}; ich: ${S().bf.map(c => c.n)})`);
    const r2 = await ev('botPlanarRoll()'); check(r2 === null, 'die KI würfelt nur einmal pro Zug'); }
  // die KI würfelt Planeswalk zu Spectrox Mines: die KI verliert 3 Leben und erhält den Schatz
  start([pl('The Fourth Sphere'), pl('Spectrox Mines'), pl('Krosa')]);
  { ev('TURN = {active:BOT_ID, n:6, starter:me.id, phase:2}; PC.roll = () => 1'); const l0 = S().life, b0 = ev('BOT.life'); const r = await ev('botPlanarRoll()'); await wait(150); await drain();
    check(r === 'walk' && ev('S.pc.cur.n') === 'Spectrox Mines', `KI-Planeswalk zu Spectrox Mines (${r}, ${ev('S.pc.cur.n')})`);
    check(ev('BOT.life') === b0 - 3 && ev('BOT.bf.some(c => /Treasure/.test(c.type || c.n))') && S().life === l0, `Spectrox Mines: die KI verliert 3 und erhält den Schatz, ich nicht (KI ${ev('BOT.life') - b0}, ich ${S().life - l0}; ${ev('BOT.bf.map(c => c.n).join()')})`); }
  // Phänomen im Zug der KI: Mutual Epiphany – alle ziehen vier, danach weiter
  start([pl('Krosa'), pl('Mutual Epiphany'), pl('Gavony')]);
  { ev('TURN = {active:BOT_ID, n:7, starter:me.id, phase:2}; PC.roll = () => 1'); ev('BOT.library = Array(20).fill(0).map(() => newCard({n:"Island", type:"Basic Land — Island", o:""}))');
    const h0 = S().hand.length, b0 = ev('BOT.hand.length'); await ev('botPlanarRoll()'); await wait(300); await drain(); await wait(200);
    check(ev('S.pc.cur.n') === 'Gavony' && ev('BOT.hand.length') === b0 + 4, `Phänomen im KI-Zug: KI zieht vier, weiter zu Gavony (${ev('BOT.hand.length') - b0}, ${ev('S.pc.cur.n')})`);
    check(S().hand.length === h0 + 4, `Phänomen im KI-Zug: ich ziehe auch vier (${S().hand.length - h0})`); }
  // meine Auslöser der Ebene feuern im Zug der KI nicht (Ten Wizards Mountain: «Whenever you roll the planar die»)
  start([pl('Ten Wizards Mountain'), pl('Krosa')]);
  { const a = mine('Bär', 2, 2); ev('TURN = {active:BOT_ID, n:8, starter:me.id, phase:2}; PC.roll = () => 3'); await ev('botPlanarRoll()'); await wait(200); await drain();
    check(!(a.c > 0), `Ten Wizards Mountain im KI-Zug: keine Marke auf meinem Bären (${a.c || 0})`); }
  // im Zug der KI: kein eigener Wurf über den Knopf; ganzer KI-Zug mit Planechase läuft durch
  start([pl('The Fourth Sphere'), pl('Krosa')]);
  { ev('TURN.active = me.id; PC.roll = () => 0; BOT.library = Array(20).fill(0).map(() => newCard({n:"Island", type:"Basic Land — Island", o:""}))');
    ev('advanceTurn()'); for(let i = 0; i < 40 && ev('TURN.active') !== ev('me.id'); i++){ await wait(150); await drain(); }
    check(ev('TURN.active') === ev('me.id'), 'ganzer KI-Zug mit Planechase endet wieder bei mir');
    check(ev('BOT.bf.some(c => /Zombie/.test(c.type || c.n))'), `im KI-Zug gewürfelt: Chaos → Zombie (${ev('BOT.bf.map(c => c.n).join()')})`); }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
