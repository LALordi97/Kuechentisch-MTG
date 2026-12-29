// Nacht 29.12.2026: Tymna the Weaver (zweite Hauptphase, Gegner mit Kampfschaden) für mich und die KI, Ninja Pizza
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
  ev('BOTS.bot2 = Object.assign(freshBot(), {active:true, deckName:"Zwei", library:Array(20).fill(0).map(() => newCard({n:"Island", type:"Basic Land — Island", o:""}))}); botChanged()');
  const drain = async () => { for(let i = 0; i < 8 && open(); i++){ if(!(await click('Weiter')) && !(await click('Ja')) && !(await click('OK'))) break; await wait(60); } };
  const C = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'night20261114_cards.json'), 'utf8')).concat(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'oracle_decks.json'), 'utf8'))).map(x => [x[0], x]));
  const mk = (n, pw, tg) => { const x = C[n]; return ev('newCard')({n:x[0], type:x[1], o:x[2], mc:x[3], cmc:x[4], pw, tg, img:null}); };
  const reset = () => ev('S.bf = []; S.hand = []; S.gy = []; S.life = 20; delete S.cdHit; S.library = Array(20).fill(0).map(() => newCard({n:"Swamp", type:"Basic Land — Swamp", o:""})); ["bot", "bot2"].forEach(id => { BOTS[id].bf = []; BOTS[id].hand = []; BOTS[id].life = 20; delete BOTS[id].cdHit; BOTS[id].library = Array(20).fill(0).map(() => newCard({n:"Island", type:"Basic Land — Island", o:""})); }); TURN = {active:me.id, n:5, starter:me.id, phase:3}; botChanged(); commit()');
  // ich: Tymna, zwei Gegner erhielten Kampfschaden → 2 Leben zahlen, 2 ziehen
  reset(); w.__t = mk('Tymna the Weaver', 2, 2); ev('S.bf.push(window.__t); commit()');
  ev('combatHitEvents([{a:window.__t, amount:2}], "bot"); combatHitEvents([{a:window.__t, amount:1}], "bot2"); combatHitEvents([{a:window.__t, amount:0}], "bot2")');
  check(ev('cdHitN(S)') === 2, `Kampfschaden an zwei Gegnern gemerkt (${ev('cdHitN(S)')})`);
  ev('setPhase(4)'); for(let i = 0; i < 20 && !open(); i++) await wait(50);
  check(open(), 'Tymna: Auslöser zu Beginn der zweiten Hauptphase');
  await drain(); await wait(300); await drain();
  check(ev('S.life') === 18 && ev('S.hand.length') === 2, `Tymna: 2 Leben bezahlt, 2 Karten gezogen (Leben ${ev('S.life')}, Hand ${ev('S.hand.length')})`);
  // ohne Kampfschaden: X = 0
  reset(); w.__t = mk('Tymna the Weaver', 2, 2); ev('S.bf.push(window.__t); commit()'); ev('setPhase(4)'); await wait(500); await drain(); await wait(200); await drain();
  check(ev('S.life') === 20 && ev('S.hand.length') === 0, `Tymna ohne Kampfschaden: nichts (Leben ${ev('S.life')}, Hand ${ev('S.hand.length')})`);
  // nicht in der ersten Hauptphase
  reset(); w.__t = mk('Tymna the Weaver', 2, 2); ev('S.bf.push(window.__t); TURN.phase = 1; commit()'); ev('combatHitEvents([{a:window.__t, amount:2}], "bot")'); ev('setPhase(2)'); await wait(400);
  check(!open(), 'Tymna: kein Auslöser in der ersten Hauptphase'); await drain();
  // Ninja Pizza: Food zu Beginn der zweiten Hauptphase
  reset(); w.__p = mk('Ninja Pizza'); ev('S.bf.push(window.__p); commit()'); ev('setPhase(4)'); await wait(500); await drain(); await wait(200); await drain();
  check(ev('S.bf.filter(x => /Food/.test(x.type || "") && x.tok).length') === 1, `Ninja Pizza: ein Food-Token (${ev('S.bf.map(x => x.n).join(", ")')})`);
  // KI: Tymna, Kampfschaden an mich und KI 2 → zahlt 2, zieht 2
  reset(); ev('useBot("bot")'); w.__k = mk('Tymna the Weaver', 2, 2); ev('BOT.bf.push(window.__k); botChanged()');
  ev('withBot("bot", () => { botHits([{a:window.__k, amount:2}], me.id); botHits([{a:window.__k, amount:2}], "bot2"); })');
  check(ev('withBot("bot", () => cdHitN(BOT))') === 2, 'KI: Kampfschaden an zwei Gegnern gemerkt');
  { const h0 = ev('BOTS.bot.hand.length'); ev('withBot("bot", () => botTrig("main2", {}))'); check(ev('BOTS.bot.life') === 18 && ev('BOTS.bot.hand.length') === h0 + 2, `KI-Tymna: zahlt 2 Leben, zieht 2 (Leben ${ev('BOTS.bot.life')})`); }
  // Kraum: ich ziehe, wenn ein Gegner seinen zweiten Zauber im Zug wirkt (nicht beim ersten und dritten)
  reset(); w.__kr = mk("Kraum, Ludevic's Opus", 4, 4); ev('S.bf.push(window.__kr); commit()');
  for(const nth of [1, 2, 3]){ ev(`abilEvent({kind:"oppCast", c:newCard({n:"Opt", type:"Instant", o:"Scry 1. Draw a card."}), opp:true, pid:"bot", nth:${nth}})`); await wait(300); await drain(); await wait(100); }
  check(ev('S.hand.length') === 1, `Kraum: genau eine Karte beim zweiten Zauber des Gegners (${ev('S.hand.length')})`);
  // ohne nth: über OPP_COUNT gezählt (wie im echten Spiel)
  reset(); w.__kr = mk("Kraum, Ludevic's Opus", 4, 4); ev('S.bf.push(window.__kr); TURN = {active:"bot", n:7, starter:me.id, phase:2}; commit()');
  for(let i = 0; i < 2; i++){ ev(`abilEvent({kind:"oppCast", c:newCard({n:"Opt", type:"Instant", o:"Scry 1. Draw a card."}), opp:true, pid:"bot2"})`); await wait(300); await drain(); await wait(100); }
  check(ev('S.hand.length') === 1, `Kraum: zweiter Zauber von KI 2 (gezählt) – eine Karte (${ev('S.hand.length')})`);
  // «a player casts …» und «with mana value …»: lösen jetzt aus (vorher nie)
  const fired = async (name, evs) => { reset(); w.__x = mk(name, 5, 5); ev('S.bf.push(window.__x); TURN = {active:"bot", n:Math.floor(Math.random() * 1e6), starter:me.id, phase:2}; commit()');
    const n0 = [...d.querySelectorAll("#log > *, .log > *")].length; for(const e of evs) ev(e); await wait(400); const dlg = open() && $('#modalBox').textContent.includes(name.split(',')[0].split(' //')[0]);
    const lg = [...d.querySelectorAll("#log > *, .log > *")].slice(n0).map(e => e.textContent).join(' | '); await drain(); await wait(100); await drain(); ev('closeModal()'); return dlg || lg.includes(name.split(' //')[0] + ' löst aus') || lg.includes(name.split(',')[0].split(' //')[0]); };
  const opt = (k = 'oppCast') => `abilEvent({kind:"${k}", c:newCard({n:"Opt", type:"Instant", o:"Scry 1. Draw a card.", mc:"{U}", cmc:1}), opp:${k === 'oppCast'}, pid:${k === 'oppCast' ? '"bot"' : 'me.id'}})`;
  const bear = `abilEvent({kind:"oppCast", c:newCard({n:"Bear", type:"Creature — Bear", o:"", mc:"{1}{G}", cmc:2}), opp:true, pid:"bot"})`;
  const big = `abilEvent({kind:"oppCast", c:newCard({n:"Wrath", type:"Sorcery", o:"Destroy all creatures.", mc:"{2}{W}{W}", cmc:4}), opp:true, pid:"bot"})`;
  check(await fired('Niv-Mizzet, Parun', [opt()]), 'Niv-Mizzet, Parun: Spontanzauber eines Gegners löst aus');
  check(await fired('Niv-Mizzet, Parun', [opt('cast')]), 'Niv-Mizzet, Parun: mein eigener Spontanzauber löst aus');
  check(!(await fired('Niv-Mizzet, Parun', [bear])), 'Niv-Mizzet, Parun: Kreaturenzauber löst nicht aus');
  check(await fired('Magebane Lizard', [opt()]), 'Magebane Lizard: Nichtkreaturenzauber eines Gegners löst aus');
  check(await fired('Scalding Viper // Steam Clean', [opt()]), 'Scalding Viper: Zauber mit Manawert 1 löst aus');
  check(!(await fired('Scalding Viper // Steam Clean', [big])), 'Scalding Viper: Manawert 4 löst nicht aus');
  check(await fired('Pollywog Prodigy', [opt()]), 'Pollywog Prodigy: Manawert 1 < Stärke 5 löst aus');
  check(!(await fired('Pollywog Prodigy', [bear])), 'Pollywog Prodigy: Kreaturenzauber löst nicht aus');
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
