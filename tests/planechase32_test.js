// Planechase (26.12.2026): Chaotic Aether, Fixed Point in Time, Interplanar Tunnel, The Fertile Lands of Saulvinia, Pools of Becoming (ich und die KI)
const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const P = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'oracle_planes.json'), 'utf8')).map(([n, type, o]) => [n, {n, type, o, img:null, phen:/Phenomenon/.test(type)}]));
const open = () => !$('#modal').hidden;
const click = async t => { const b = [...d.querySelectorAll('#modalBox button')].find(b => b.textContent.trim().startsWith(t)); if(b){ b.click(); await wait(40); } return !!b; };
(async () => {
  $('#lName').value = 'Lukas'; $('#lSolo').click(); await wait(30); ev('closeModal()'); ev('LOOK.autoPay = false');
  ev('startBot("Test", "Test", Array(30).fill(0).map(() => ({n:"Island", type:"Basic Land — Island", o:""})))'); ev('injectBot(); commit()'); await wait(30);
  const drain = async () => { for(let i = 0; i < 8 && open(); i++){ if(!(await click('Weiter')) && !(await click('Ja')) && !(await click('OK'))) break; await wait(60); } };
  ev('PC.quiet = true');
  const clickCard = async (name) => { const el = [...d.querySelectorAll('#modalBox .card')].find(e => !name || e.textContent.includes(name)); if(el){ el.click(); await wait(40); } return !!el; };
  const start = (deck, act = 'me.id') => { w.__d = deck; ev(`S.bf = []; S.hand = []; S.gy = []; S.life = 20; S.pool = emptyPoolObj(); S.library = Array(20).fill(0).map(() => newCard({n:"Swamp", type:"Basic Land — Swamp", o:""})); BOT.bf = []; BOT.hand = []; BOT.life = 20; BOT.library = Array(20).fill(0).map(() => newCard({n:"Island", type:"Basic Land — Island", o:""})); TURN = {active:${act}, n:5, starter:me.id, phase:2}; pcStart(window.__d)`); };
  const card = (n, type, o = '', pw, tg) => ev('newCard')({n, type, o, pw, tg, mc:'{1}', cmc:1, img:null});
  const mineEv = async (e) => { w.__e = e; ev('abilEvent(window.__e)'); await wait(250); await drain(); await wait(100); };
  const roll = async (r) => { ev(`PC.roll = () => ${r}; S.pc.rolls = 0`); const pr = ev('planarRoll()'); await wait(300); await drain(); const x = await pr; await wait(200); await drain(); return x; };
  const CA = "Chaotic Aether", FP = "Fixed Point in Time", IT = "Interplanar Tunnel", FL = "The Fertile Lands of Saulvinia", PB = "Pools of Becoming", FS = "The Fourth Sphere", PX = "Prahv", PN = "Panopticon";
  [CA, FP, IT, FL, PB].forEach(n => { w.__p = P[n]; check(!!P[n] && ev('planeAuto(window.__p)'), `${n} gilt als automatisch`); });
  // Chaotic Aether: leere Würfe sind Chaos, bis jemand von einer Ebene wegwechselt
  start([P[FS], P[CA], P[PX], P[PN]]); ev('planeswalk()'); await wait(400); await drain(); await wait(300); await drain();
  check(ev('S.pc.cur.n') === PX && ev('!!S.pc.chaotic'), `Chaotic Aether: danach auf Prahv, Wirkung aktiv (${ev('S.pc.cur.n')})`);
  check(await roll(3) === 'chaos', `Chaotic Aether: leerer Wurf zählt als Chaos`);
  check(await roll(1) === 'walk' && ev('S.pc.cur.n') === PN && !ev('!!S.pc.chaotic'), `Chaotic Aether: endet beim Ebenenwechsel (${ev('S.pc.cur.n')})`);
  check(await roll(3) === 'blank', `Chaotic Aether: danach ist leer wieder leer`);
  // Fixed Point in Time: bis zu meinem nächsten Zug wird aus Planeswalk Chaos
  start([P[FS], P[FP], P[PX], P[PN]]); ev('planeswalk()'); await wait(400); await drain(); await wait(300); await drain();
  check(ev('S.pc.cur.n') === PX && ev('pcFixedOn()'), `Fixed Point in Time: aktiv auf Prahv`);
  check(await roll(1) === 'chaos' && ev('S.pc.cur.n') === PX, `Fixed Point in Time: Planeswalk wird zu Chaos`);
  ev('TURN = {active:BOT_ID, n:5, starter:me.id, phase:2}'); check(ev('pcFixedOn()'), `Fixed Point in Time: im Zug der KI noch aktiv`);
  ev('TURN = {active:me.id, n:6, starter:me.id, phase:2}'); check(!ev('pcFixedOn()'), `Fixed Point in Time: in meinem nächsten Zug vorbei`);
  check(await roll(1) === 'walk' && ev('S.pc.cur.n') === PN, `Fixed Point in Time: danach wieder Ebenenwechsel`);
  // Interplanar Tunnel: ich wähle Panopticon aus fünf Ebenen, dorthin geht der Wechsel
  start([P[FS], P[IT], P[PX], P['Tazeem'], P[FL], P[PB], P[PN], P['Naya']]); const h0 = ev('S.hand.length'); ev('planeswalk()');
  for(let i = 0; i < 20 && !(open() && /oben auf das Ebenen-Deck/.test($('#modalBox').textContent)); i++){ await wait(100); if(open() && !/oben auf das Ebenen-Deck/.test($('#modalBox').textContent)) await click('Weiter'); }
  check(ev('[...document.querySelectorAll("#modalBox .card")].length') === 5, `Interplanar Tunnel: fünf Ebenen zur Wahl (${ev('[...document.querySelectorAll("#modalBox .card")].length')})`);
  await clickCard(PN); await wait(400); await drain(); await wait(300); await drain();
  check(ev('S.pc.cur.n') === PN && ev('S.hand.length') === h0 + 1, `Interplanar Tunnel: Wechsel nach Panopticon (${ev('S.pc.cur.n')}), dort eine Karte gezogen`);
  check(ev('S.pc.deck.some(p => p.n === "Naya")') && ev('S.pc.deck.length') === 7, `Interplanar Tunnel: alle übrigen Karten wieder im Ebenen-Deck`);
  // The Fertile Lands of Saulvinia: Chaos deckt Panopticon auf (Phänomen davor übersprungen) → ich ziehe
  start([P[FL], P[CA], P[PN], P[PX]]); { const h = ev('S.hand.length'); check(await roll(0) === 'chaos', `Fertile Lands: Chaos gewürfelt`);
    check(ev('S.hand.length') === h + 1, `Fertile Lands: Chaos auf Panopticon – ich ziehe eine Karte (${ev('S.hand.length') - h})`);
    check(ev('S.pc.cur.n') === FL && ev('S.pc.deck.map(p => p.n).join("|")') === [PX, CA, PN].join('|'), `Fertile Lands: aufgedeckte Karten unten (${ev('S.pc.deck.map(p => p.n).join("|")')})`); }
  // Pools of Becoming: Chaos bei den drei obersten (Zombie von The Fourth Sphere, Karte von Panopticon)
  start([P[PB], P[FS], P[PN], P[CA], P[PX]]); { const h = ev('S.hand.length'); await roll(0); await wait(300); await drain();
    check(ev('S.bf.filter(x => x.tok && /Zombie/.test(x.n + x.type)).length') === 1, `Pools of Becoming: Chaos von The Fourth Sphere – Zombie`);
    check(ev('S.hand.length') === h + 1, `Pools of Becoming: Chaos von Panopticon – eine Karte`);
    check(ev('S.pc.deck.map(p => p.n).join("|")') === [PX, FS, PN, CA].join('|'), `Pools of Becoming: die drei kommen unter das Ebenen-Deck`); }
  // Pools of Becoming Endschritt: drei Handkarten unter die Bibliothek, drei neue ziehen
  start([P[PB], P[PX]]); ev('S.hand = ["A", "B", "C"].map(n => newCard({n, type:"Instant", o:""})); commit()'); ev('remindTriggers("end", true)'); await wait(400); await drain(); await wait(200); await drain();
  check(ev('S.hand.length') === 3 && ev('S.hand.every(x => x.n === "Swamp")') && ev('S.library.slice(-3).map(x => x.n).join("")') === 'ABC', `Pools of Becoming Endschritt: Hand getauscht (${ev('S.hand.map(x => x.n).join(",")')})`);
  // KI: Chaotic Aether und Fixed Point in Time, Pools-Endschritt im Zug der KI
  start([P[FS], P[CA], P[PX], P[PN]], 'BOT_ID'); ev('planeswalk()'); await wait(400);
  check(ev('!!S.pc.chaotic') && ev('S.pc.cur.n') === PX, `KI: Chaotic Aether wirkt (${ev('S.pc.cur.n')})`);
  ev('PC.roll = () => 4; S.pc.rolls = 0'); check(await ev('withBot("bot", () => botPlanarRoll())') === 'chaos', `KI: leerer Wurf ist Chaos`);
  start([P[FS], P[FP], P[PX], P[PN]], 'BOT_ID'); ev('planeswalk()'); await wait(400);
  check(ev('pcFixedOn()') && ev('S.pc.fixed.pid') === ev('BOT_ID'), `KI: Fixed Point in Time für die KI`);
  ev('PC.roll = () => 1; S.pc.rolls = 0'); check(await ev('withBot("bot", () => botPlanarRoll())') === 'chaos' && ev('S.pc.cur.n') === PX, `KI: Planeswalk wird Chaos`);
  start([P[PB], P[PX]], 'BOT_ID'); ev('BOT.hand = ["A", "B"].map(n => newCard({n, type:"Instant", o:""})); botChanged()'); ev('withBot("bot", () => botTrig("end", {}))'); await wait(200);
  check(ev('BOT.hand.length') === 2 && ev('BOT.hand.every(x => x.n === "Island")'), `KI: Pools of Becoming tauscht die Hand (${ev('BOT.hand.map(x => x.n).join(",")')})`);
  // Alesha's Arena: beim Angriff kommt eine Kreatur mit Stärke 2 oder weniger aus dem Friedhof getappt und angreifend
  ["Alesha's Arena", "Tarnation"].forEach(n => { w.__p = P[n]; check(!!P[n] && ev('planeAuto(window.__p)'), `${n} gilt als automatisch`); });
  start([P["Alesha's Arena"], P[PX]]); w.__a = card('Angreifer', 'Creature — Soldier', '', 3, 3); w.__g = card('Goblin', 'Creature — Goblin', '', 2, 1); w.__r = card('Riese', 'Creature — Giant', '', 5, 5);
  ev('S.bf.push(window.__a); S.gy.push(window.__g, window.__r); commit()'); ev('S.atkJoin = []; markOnAttack([window.__a])'); for(let i = 0; i < 15 && !open(); i++) await wait(100);
  check(ev('[...document.querySelectorAll("#modalBox .card")].length') === 1, `Alesha's Arena: nur der Goblin steht zur Wahl`);
  await clickCard('Goblin'); await wait(300); await drain();
  check(ev('S.bf.includes(window.__g)') && ev('window.__g.tap') && ev('S.atkJoin.some(j => j.u === window.__g.u)'), `Alesha's Arena: Goblin getappt und angreifend`);
  // Tarnation: wer ein Verbrechen begeht, darf eine Karte ziehen
  start([P["Tarnation"], P[PX]]); { const h = ev('S.hand.length'); ev('abilEvent({kind:"crime"})'); await wait(300); await drain(); await wait(200); await drain();
    check(ev('S.hand.length') === h + 1, `Tarnation: mein Verbrechen – ich ziehe (${ev('S.hand.length') - h})`); }
  start([P["Tarnation"], P[PX]], 'BOT_ID'); { const h = ev('BOT.hand.length'); ev('withBot("bot", () => botTrig("crime", {}))'); await wait(100);
    check(ev('BOT.hand.length') === h + 1, `Tarnation: Verbrechen der KI – die KI zieht (${ev('BOT.hand.length') - h})`); }
  // Celestine Reef: nach dem Chaos verliere ich bei 0 Leben nicht, bis ein Spieler die Ebene wechselt
  w.__p = P["Celestine Reef"]; check(ev('planeAuto(window.__p)'), `Celestine Reef gilt als automatisch`);
  start([P["Celestine Reef"], P[PX]]); ev('S.lostAnnounced = false'); await roll(0); await wait(200); await drain();
  ev('S.life = -2; commit()'); check(!ev('S.lostAnnounced') && ev('S.pc.reef') === ev('me.id'), `Celestine Reef: mit -2 Leben noch im Spiel`);
  await roll(1); await wait(200); await drain(); check(ev('S.lostAnnounced') && !ev('S.pc.reef'), `Celestine Reef: nach dem Ebenenwechsel verloren`); ev('S.lostAnnounced = false; S.life = 20; commit()');
  // City of the Daleks: Chaos – ein 3/3 Dalek mit Bedrohlichkeit und Eile pro Gegner, am Ende geopfert
  w.__p = P["City of the Daleks"]; check(ev('planeAuto(window.__p)'), `City of the Daleks gilt als automatisch`);
  start([P["City of the Daleks"], P[PX]]); await roll(0); await wait(300); await drain();
  { const dk = 'S.bf.filter(x => x.tok && /Dalek/.test(x.n + x.type))'; check(ev(dk + '.length') === ev('liveOpps().length') && ev(dk + '.length') >= 1, `City of the Daleks: ${ev(dk + '.length')} Dalek(s)`);
    check(ev(dk + '.every(x => kwHas(x, "menace") && kwHas(x, "haste") && power(x) === 3)'), `City of the Daleks: Bedrohlichkeit, Eile, 3/3`);
    check(ev('(S.delayed || []).some(d => d.action === "sacrifice" && d.when === "end")'), `City of the Daleks: Opfern am Ende vorgemerkt`); }
  // Unyaro: im Zug des Wechsels am Ende alle Kreaturen enttappen und ausphasen, bis jemand die Ebene wechselt
  w.__p = P["Unyaro"]; check(ev('planeAuto(window.__p)'), `Unyaro gilt als automatisch`);
  start([P[PX], P["Unyaro"], P[PN]]); w.__b = card('Bär', 'Creature — Bear', '', 2, 2); w.__k = card('Oger', 'Creature — Ogre', '', 3, 3); ev('window.__b.tap = true; S.bf.push(window.__b); BOT.bf.push(window.__k); botChanged(); commit()');
  ev('planeswalk()'); await wait(300); await drain(); check(ev('S.pc.cur.n') === 'Unyaro', `Unyaro: Wechsel`);
  ev('remindTriggers("end", true)'); await wait(400); await drain(); await wait(200); await drain();
  check(ev('window.__b.phased && !window.__b.tap && window.__k.phased'), `Unyaro: mein Bär und der Oger der KI phasen aus`);
  ev('TURN = {active:me.id, n:6, starter:me.id, phase:0}; onMyTurnStart()'); await wait(300); await drain(); check(ev('window.__b.phased'), `Unyaro: bleibt beim Enttappen ausgephast`);
  await roll(1); await wait(200); await drain(); check(!ev('window.__b.phased') && !ev('window.__k.phased') && ev('S.pc.cur.n') === PN, `Unyaro: nach dem Ebenenwechsel wieder da`);
  start([P[PX], P["Unyaro"]]); ev('planeswalk()'); await wait(300); await drain(); w.__b = card('Bär', 'Creature — Bear', '', 2, 2); ev('S.bf.push(window.__b); commit()'); ev('TURN = {active:me.id, n:6, starter:me.id, phase:2}');
  ev('remindTriggers("end", true)'); await wait(400); await drain(); check(!ev('window.__b.phased'), `Unyaro: in einem späteren Zug nichts`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
