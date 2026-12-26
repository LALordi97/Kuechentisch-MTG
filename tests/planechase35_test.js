// Planechase (26.12.2026, Paket 4): Ghirapur, New New York (für mich)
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
  const SD = "Sky Deck", MD = "Mojave Desert", KW = "Kerblam! Warehouse", PX = "Prahv", PN = "Panopticon";
  const pickTgt = async (name) => { for(let i = 0; i < 20 && !open(); i++) await wait(100); const b = [...d.querySelectorAll('#modalBox button, #modalBox .card')].find(e => e.textContent.includes(name)); if(b){ b.click(); await wait(100); } return !!b; };
  // Ghirapur: zu Beginn meines Kampfes wird der Stein ein 5/3-Fahrzeug mit Trampelschaden, Eile, Crew 2; bemannt eine Kreatur; im nächsten Zug vorbei
  ["Ghirapur", "New New York"].forEach(n => { w.__p = P[n]; check(ev('planeAuto(window.__p)'), `${n} gilt als automatisch`); });
  start([P["Ghirapur"], P[PX]]); w.__s = card('Stein', 'Artifact', ''); w.__b = card('Bär', 'Creature — Bear', '', 3, 3); ev('S.bf.push(window.__s, window.__b); commit()');
  ev('remindTriggers("combat", true)'); await wait(400); await drain(); await wait(200); await drain();
  check(ev('crewN(window.__s)') === 2 && !ev('isCreature(window.__s)') && ev('kwHas(window.__s, "trample") && kwHas(window.__s, "haste")'), `Ghirapur: Stein ist ein Fahrzeug mit Crew 2, Trampelschaden und Eile`);
  { const pr = ev('crewVehicle(window.__s, 2)'); await wait(200); await clickCard('Bär'); await wait(100); await click('Fertig'); await pr; await wait(200);
    check(ev('isCreature(window.__s)') && ev('power(window.__s)') === 5 && ev('tough(window.__s)') === 3 && ev('window.__b.tap'), `Ghirapur: bemannt ist der Stein eine 5/3-Kreatur (${ev('power(window.__s)')}/${ev('tough(window.__s)')})`); }
  ev('TURN = {active:me.id, n:6, starter:me.id, phase:0}; onMyTurnStart()'); await wait(300); await drain();
  check(!ev('isCreature(window.__s)') && ev('crewN(window.__s)') === 0 && ev('window.__s.pwO') === undefined, `Ghirapur: im nächsten Zug wieder ein gewöhnliches Artefakt`);
  // New New York: auch Fahrzeuge, 3/3 mit Flugfähigkeit und Crew 1
  start([P["New New York"], P[PX]]); w.__s = card('Stein', 'Artifact', ''); ev('S.bf.push(window.__s); commit()'); ev('remindTriggers("combat", true)'); await wait(400); await drain(); await wait(200); await drain();
  check(ev('crewN(window.__s)') === 1 && ev('kwHas(window.__s, "flying")') && ev('window.__s.pwO') === 3, `New New York: 3/3-Fahrzeug mit Flugfähigkeit und Crew 1`);
  // The Dining Car: Chaos – Fähigkeiten meiner Artefakt-Token kosten {2} weniger (Food gratis)
  w.__p = P["The Dining Car"]; check(ev('planeAuto(window.__p)'), `The Dining Car gilt als automatisch`);
  ev('window.__paid = []; { const _pf = payFor; payFor = async (x, ...r) => { window.__paid.push(String(x && x.mc)); return _pf(x, ...r); }; }');
  const food = async () => { await ev('makeTokens({t:"token", n:"a", desc:"Food", extra:"", tapped:false}, {n:"Test"}, {})'); w.__f = ev('S.bf.find(x => x.tok && /Food/.test(x.n + x.type) && !x.tap)'); w.__ab = ev('parseAbilities(window.__f).find(a => /Sacrifice/.test(a.cost || ""))');
    ev('window.__paid = []; S.life = 10'); const pr = ev('activateAbility(window.__f, window.__ab)'); await wait(400); await drain(); await pr; await wait(200); await drain(); return ev('window.__paid.join("|")'); };
  start([P["The Dining Car"], P[PX]]); await roll(0); await wait(300); await drain();
  { const paid = await food(); check(!/\{2\}/.test(paid) && ev('S.life') === 13, `The Dining Car: Food ohne {2} bezahlt (${paid}), 3 Leben`); }
  ev('TURN = {active:me.id, n:7, starter:me.id, phase:2}'); { const paid = await food(); check(/\{2\}/.test(paid), `The Dining Car: ohne Chaos kostet das Food wieder {2} (${paid})`); }
  // Nyx: Kreaturen (keine Token) sind auch Verzauberungen – Constellation gibt beim Bär 1 Leben, beim Token nicht
  w.__p = P["Nyx"]; check(ev('planeAuto(window.__p)'), `Nyx gilt als automatisch`);
  start([P["Nyx"], P[PX]]); w.__b = card('Bär', 'Creature — Bear', '', 2, 2); ev('S.hand.push(window.__b); S.life = 10; commit()');
  check(ev('typeMatch(window.__b, "Enchantment")') && !ev('typeMatch(card0 = newCard({n:"T", type:"Token Creature — Soldier", o:"", tok:true}), "Enchantment")'), `Nyx: Bär ist eine Verzauberung, Token nicht`);
  ev('moveCard(window.__b.u, "bf")'); await wait(400); await drain(); await wait(200); await drain();
  check(ev('S.life') === 11, `Nyx: Constellation – 1 Leben für den Bär (${ev('S.life')})`);
  await ev('makeTokens({t:"token", n:"a", desc:"1/1 white Soldier creature", extra:"", tapped:false}, {n:"Test"}, {})'); await wait(400); await drain();
  check(ev('S.life') === 11, `Nyx: kein Leben für das Token (${ev('S.life')})`);
  // Shy Town: beim Wechsel Scheu-Marke auf den Oger der KI; im Versorgungsschritt ein Warrior, den Cowards nicht blocken können
  w.__p = P["Shy Town"]; check(ev('planeAuto(window.__p)'), `Shy Town gilt als automatisch`);
  start([P[PX], P["Shy Town"], P[PN]]); w.__k = card('Oger', 'Creature — Ogre', '', 3, 3); w.__z = card('Zwerg', 'Creature — Dwarf', '', 1, 1); ev('BOT.bf.push(window.__k, window.__z); botChanged(); commit()');
  ev('planeswalk()'); for(let i = 0; i < 20 && !(open() && /Scheu-Marke/.test($('#modalBox').textContent)); i++) await wait(100); await clickCard('Oger'); await wait(300); await drain();
  check(ev('window.__k.coward') && ev('typeMatch(window.__k, "Coward")') && !ev('window.__z.coward'), `Shy Town: der Oger ist ein Coward`);
  ev('remindTriggers("upkeep", true)'); await wait(400); await drain(); await wait(200); await drain();
  { const wr = 'S.bf.find(x => x.tok && /Warrior/.test(x.n + x.type))'; check(ev(`!!${wr}`) && ev(`kwHas(${wr}, "haste")`), `Shy Town: Warrior-Token mit Eile`);
    w.__w = ev(wr); check(!ev('canBlock(window.__k, window.__w)') && ev('canBlock(window.__z, window.__w)'), `Shy Town: der Coward kann den Warrior nicht blocken, der Zwerg schon`); }
  // Forbidden Peach Orchard: tappe ich ein Nichtstandard-Land für Mana, erhält die KI ein Food; beim Standardland nicht
  w.__p = P["Forbidden Peach Orchard"]; check(ev('planeAuto(window.__p)'), `Forbidden Peach Orchard gilt als automatisch`);
  start([P["Forbidden Peach Orchard"], P[PX]]); w.__l = card('Wüste', 'Land', '{T}: Add {C}.'); w.__f = card('Wald', 'Basic Land — Forest', ''); ev('S.bf.push(window.__l, window.__f); commit()');
  { const food = () => ev('BOT.bf.filter(x => /Food/.test(x.n + x.type)).length'); const f0 = food();
    await ev('tapForMana(window.__l, {add:["C"]})'); await wait(300); await drain(); check(food() === f0 + 1, `Peach Orchard: Nichtstandard-Land – die KI erhält ein Food (${food() - f0})`);
    await ev('tapForMana(window.__f, {add:["G"]})'); await wait(300); await drain(); check(food() === f0 + 1, `Peach Orchard: Standardland – kein Food`); }
  // Mount Keralia: beim Wegwechseln 3 Schaden (3 Druckmarken) an jede Kreatur; nach dem Chaos sind meine geschützt
  w.__p = P["Mount Keralia"]; check(ev('planeAuto(window.__p)'), `Mount Keralia gilt als automatisch`);
  start([P["Mount Keralia"], P[PX], P[PN]]); w.__b = card('Bär', 'Creature — Bear', '', 2, 2); w.__r = card('Riese', 'Creature — Giant', '', 4, 4); w.__k = card('Oger', 'Creature — Ogre', '', 3, 3);
  ev('S.bf.push(window.__b, window.__r); BOT.bf.push(window.__k); S.pc.cur.c = 3; botChanged(); commit()'); ev('planeswalk()'); await wait(500); await drain(); await wait(300); await drain();
  check(!ev('S.bf.includes(window.__b)') && ev('S.bf.includes(window.__r)') && !ev('BOT.bf.includes(window.__k)'), `Mount Keralia: Bär und Oger sterben, der Riese überlebt`);
  start([P["Mount Keralia"], P[PX], P[PN]]); w.__b = card('Bär', 'Creature — Bear', '', 2, 2); w.__k = card('Oger', 'Creature — Ogre', '', 3, 3); ev('S.bf.push(window.__b); BOT.bf.push(window.__k); S.pc.cur.c = 3; botChanged(); commit()');
  await roll(0); await wait(300); await drain(); check(ev('(S.pc.keraliaSafe || []).includes(me.id)'), `Mount Keralia Chaos: ich bin geschützt`);
  ev('planeswalk()'); await wait(500); await drain(); await wait(300); await drain();
  check(ev('S.bf.includes(window.__b)') && !ev('BOT.bf.includes(window.__k)'), `Mount Keralia: mein Bär bleibt, der Oger stirbt`);
  // Izzet Steam Maze: mein Spontanzauber wird kopiert (2× 2 Leben); Chaos: Spontanzauber und Hexereien kosten {3} weniger
  w.__p = P["Izzet Steam Maze"]; check(ev('planeAuto(window.__p)'), `Izzet Steam Maze gilt als automatisch`);
  start([P["Izzet Steam Maze"], P[PX]]); w.__s = card('Heilung', 'Instant', 'You gain 2 life.'); w.__s.mc = ''; w.__s.cmc = 0; ev('S.hand.push(window.__s); S.life = 10; PC.coin = null; commit()');
  await ev('castSpell(window.__s.u)'); await wait(300); await drain(); check(ev('S.life') === 14, `Izzet Steam Maze: Zauber und Kopie – 4 Leben (${ev('S.life')})`);
  w.__t = card('Blitz', 'Sorcery', ''); w.__t.mc = '{3}{R}'; w.__t.cmc = 4; check(ev('costMods(window.__t).less') === 0, `Izzet Steam Maze: ohne Chaos keine Verbilligung`);
  await roll(0); await wait(300); await drain(); check(ev('costMods(window.__t).less') === 3, `Izzet Steam Maze Chaos: Hexerei kostet {3} weniger`);
  // Towashi: veränderte Kreaturen haben Trampelschaden und ziehen beim Kampfschaden; Chaos: drei +1/+1-Marken verteilen
  w.__p = P["Towashi"]; check(ev('planeAuto(window.__p)'), `Towashi gilt als automatisch`);
  start([P["Towashi"], P[PX]]); w.__b = card('Bär', 'Creature — Bear', '', 2, 2); w.__z = card('Zwerg', 'Creature — Dwarf', '', 1, 1); w.__b.c = 1; ev('S.bf.push(window.__b, window.__z); commit()');
  check(ev('kwHas(window.__b, "trample")') && !ev('kwHas(window.__z, "trample")'), `Towashi: nur der Bär mit Marke hat Trampelschaden`);
  { const h = ev('S.hand.length'); await mineEv({kind:"combatDamage", c:w.__b, pid:ev('BOT_ID'), much:3, first:true}); check(ev('S.hand.length') === h + 1, `Towashi: Kampfschaden des Bären – eine Karte`);
    await mineEv({kind:"combatDamage", c:w.__z, pid:ev('BOT_ID'), much:1, first:true}); check(ev('S.hand.length') === h + 1, `Towashi: der unveränderte Zwerg zieht nicht`); }
  ev('PC.roll = () => 0; S.pc.rolls = 0'); { const pr = ev('planarRoll()'); for(let k = 0; k < 3; k++){ await pickTgt('Zwerg'); await wait(150); } await pr; await wait(300); await drain();
    check(ev('window.__z.c') === 3, `Towashi Chaos: drei Marken auf den Zwerg (${ev('window.__z.c')})`); }
  // Talon Gates: Handkarte mit Zeitmarken = Manawert ins Exil; Chaos entfernt zwei, bei null wird sie gratis gewirkt
  w.__p = P["Talon Gates"]; check(ev('planeAuto(window.__p)'), `Talon Gates gilt als automatisch`);
  start([P["Talon Gates"], P[PX]]); w.__s = card('Heilung', 'Instant', 'You gain 2 life.'); w.__s.mc = '{1}{W}'; w.__s.cmc = 2; ev('S.hand.push(window.__s); S.life = 10; commit()');
  { const it = ev('abilMenuItems(window.__s, "hand").find(x => /^Talon Gates/.test(x.l))'); check(!!it, `Talon Gates: Menüpunkt in der Hand`); if(it){ it.f(); await wait(300); await drain(); }
    check(ev('S.ex.includes(window.__s) && window.__s.suspended && window.__s.time === 2'), `Talon Gates: Heilung mit 2 Zeitmarken im Exil`);
    await roll(0); await wait(400); await drain(); await wait(200); await drain();
    check(ev('S.life') === 12 && !ev('S.ex.includes(window.__s)'), `Talon Gates Chaos: zwei Marken weg, Heilung gratis gewirkt (${ev('S.life')})`); }
  // Skybreen: Zauber, die einen Kartentyp mit einer obersten Bibliothekskarte teilen, sind gesperrt (ich und die KI)
  w.__p = P["Skybreen"]; check(ev('planeAuto(window.__p)'), `Skybreen gilt als automatisch`);
  start([P["Skybreen"], P[PX]]); w.__b = card('Bär', 'Creature — Bear', '', 2, 2); w.__s = card('Blitz', 'Instant', '');
  check(!ev('skybreenBlock(window.__b)') && !ev('skybreenBlock(window.__s)'), `Skybreen: oben liegen nur Länder – nichts gesperrt`);
  w.__o = card('Oger', 'Creature — Ogre', '', 3, 3); ev('BOT.library.unshift(window.__o); botChanged()');
  check(ev('skybreenBlock(window.__b) && skybreenBlock(window.__b).n') === 'Oger' && !ev('skybreenBlock(window.__s)'), `Skybreen: oben bei der KI ein Oger – Kreaturen gesperrt, Spontanzauber nicht`);
  check(ev('withBot("bot", () => botCastLocked(window.__b))') === true, `Skybreen: auch die KI kann keine Kreatur wirken`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
